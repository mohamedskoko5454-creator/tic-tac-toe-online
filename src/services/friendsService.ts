/**
 * Friends Service - Real Supabase Version
 * 
 * Works with Supabase for real online friend system
 */

import { supabase } from '../supabaseClient';

export interface Friend {
    id: string; // User ID
    friendshipId?: string; // DB Friendship ID
    name: string;
    avatar: string;
    friendCode: string;
    addedAt: number;
    isOnline?: boolean;
    lastSeen?: string;
}

export const DEMO_CODES = [
    { code: 'TEST1234', name: 'Test Player', avatar: '🤖' },
    { code: 'GAME2024', name: 'Game Master', avatar: '🎮' },
    { code: 'PLAYNOW1', name: 'Pro Gamer', avatar: '🏆' },
    { code: 'COOLDUDE', name: 'Cool Dude', avatar: '😎' }
];

export interface FriendRequest {
    id: string;
    fromId: string;
    fromName: string;
    fromAvatar: string;
    fromCode: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: number;
}

export interface UserProfile {
    id: string;
    user_id: string;
    friend_code: string;
    username: string;
    avatar: string;
    is_online: boolean;
    last_seen: string;
    total_games: number;
    total_wins: number;
    total_coins: number;
}

const CODE_KEY = 'game-hub-friend-code';
const USER_ID_KEY = 'saadoun_user_id';
const PROFILE_KEY = 'game-hub-profile';

/**
 * Generate unique friend code (8 characters)
 */
export function generateFriendCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
}

/**
 * Get or create user ID
 */
export function getUserId(): string {
    let id = localStorage.getItem(USER_ID_KEY);
    if (!id) {
        id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem(USER_ID_KEY, id);
    }
    return id;
}

/**
 * Get or create my friend code
 */
export function getMyFriendCode(): string {
    let code = localStorage.getItem(CODE_KEY);
    if (!code) {
        code = generateFriendCode();
        localStorage.setItem(CODE_KEY, code);
    }
    return code;
}

/**
 * Get my profile for sharing
 */
export function getMyProfile(): { name: string; avatar: string; code: string } {
    const saved = localStorage.getItem(PROFILE_KEY);
    const code = getMyFriendCode();

    if (saved) {
        try {
            const profile = JSON.parse(saved);
            return { name: profile.name || 'لاعب', avatar: profile.avatar || '👤', code };
        } catch {
            //
        }
    }

    // Return a default "New Player" profile but don't save it yet
    const userId = getUserId();
    const shortId = userId.split('_')[1] || '123';
    return { name: `User${shortId.substring(0, 4)}`, avatar: '👤', code };
}

/**
 * Set my profile
 */
export function setMyProfile(name: string, avatar: string): void {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, avatar }));
    // Also update in Supabase
    registerOrUpdateUser(name, avatar);
}

/**
 * Register or update user in Supabase
 */
export async function registerOrUpdateUser(username?: string, avatar?: string): Promise<UserProfile | null> {
    const userId = getUserId();
    const friendCode = getMyFriendCode();
    const profile = getMyProfile();

    const userData = {
        user_id: userId,
        friend_code: friendCode,
        username: username || profile.name,
        avatar: avatar || profile.avatar,
        is_online: true,
        last_seen: new Date().toISOString(),
    };

    try {
        // Try to upsert (insert or update)
        const { data, error } = await supabase
            .from('users')
            .upsert(userData, { onConflict: 'user_id' })
            .select()
            .single();

        if (error) {
            console.error('Error registering user:', error);
            return null;
        }

        return data as UserProfile;
    } catch (err) {
        console.error('Error in registerOrUpdateUser:', err);
        return null;
    }
}

/**
 * Update online status
 */
export async function updateOnlineStatus(isOnline: boolean): Promise<void> {
    const userId = getUserId();

    try {
        await supabase
            .from('users')
            .update({
                is_online: isOnline,
                last_seen: new Date().toISOString()
            })
            .eq('user_id', userId);
    } catch (err) {
        console.error('Error updating online status:', err);
    }
}

/**
 * Find player by friend code from Supabase (Online Only)
 */
export async function findPlayerByCode(code: string): Promise<{
    name: string;
    avatar: string;
    code: string;
    userId: string;
} | null> {
    const normalizedCode = code.toUpperCase().trim();
    const myCode = getMyFriendCode();

    // Check demo codes
    const demo = DEMO_CODES.find(d => d.code === normalizedCode);
    if (demo) {
        return {
            name: demo.name,
            avatar: demo.avatar,
            code: demo.code,
            userId: `demo_${demo.code}`
        };
    }

    // Can't add yourself
    if (normalizedCode === myCode) {
        return null;
    }

    try {
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('friend_code', normalizedCode)
            .maybeSingle();

        if (error || !data) {
            console.log('User not found in database');
            return null;
        }

        return {
            name: data.username,
            avatar: data.avatar,
            code: data.friend_code,
            userId: data.user_id,
        };
    } catch (err) {
        console.error('Error finding player:', err);
        return null;
    }
}

/**
 * Send friend request via Supabase
 */
export async function sendFriendRequest(toUserId: string): Promise<boolean> {
    const userId = getUserId();

    try {
        const { error } = await supabase
            .from('friendships')
            .insert({
                user1_id: userId,
                user2_id: toUserId,
                status: 'pending',
            });

        if (error) {
            console.error('Error sending friend request:', error);
            return false;
        }

        return true;
    } catch (err) {
        console.error('Error in sendFriendRequest:', err);
        return false;
    }
}

/**
 * Accept friend request
 */
export async function acceptFriendRequest(friendshipId: string): Promise<boolean> {
    try {
        const { error } = await supabase
            .from('friendships')
            .update({
                status: 'accepted',
                accepted_at: new Date().toISOString()
            })
            .eq('id', friendshipId);

        if (error) {
            console.error('Error accepting friend request:', error);
            return false;
        }

        return true;
    } catch (err) {
        console.error('Error in acceptFriendRequest:', err);
        return false;
    }
}

/**
 * Reject friend request
 */
export async function rejectFriendRequest(friendshipId: string): Promise<boolean> {
    try {
        const { error } = await supabase
            .from('friendships')
            .delete()
            .eq('id', friendshipId);

        return !error;
    } catch (err) {
        console.error('Error in rejectFriendRequest:', err);
        return false;
    }
}

/**
 * Get pending friend requests
 */
export async function getFriendRequests(): Promise<FriendRequest[]> {
    const userId = getUserId();

    try {
        const { data, error } = await supabase
            .from('friendships')
            .select('*')
            .eq('user2_id', userId)
            .eq('status', 'pending');

        if (error || !data) return [];

        // Get user info for each request
        const requests: FriendRequest[] = [];
        for (const friendship of data) {
            const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('user_id', friendship.user1_id)
                .maybeSingle();

            if (userData) {
                requests.push({
                    id: friendship.id,
                    fromId: friendship.user1_id,
                    fromName: userData.username,
                    fromAvatar: userData.avatar,
                    fromCode: userData.friend_code,
                    status: friendship.status,
                    createdAt: new Date(friendship.created_at).getTime(),
                });
            }
        }

        return requests;
    } catch (err) {
        console.error('Error getting friend requests:', err);
        return [];
    }
}

/**
 * Get friends list from Supabase
 */
export async function getFriendsFromDB(): Promise<Friend[]> {
    const userId = getUserId();

    try {
        // Get all friendships where user is either party
        // First get friendships where user is user1
        const { data: friendships1, error: err1 } = await supabase
            .from('friendships')
            .select('*')
            .eq('user1_id', userId)
            .eq('status', 'accepted');

        // Then get friendships where user is user2
        const { data: friendships2, error: err2 } = await supabase
            .from('friendships')
            .select('*')
            .eq('user2_id', userId)
            .eq('status', 'accepted');

        if ((err1 && err2) || (!friendships1 && !friendships2)) return [];

        const allFriendships = [...(friendships1 || []), ...(friendships2 || [])];
        const friends: Friend[] = [];

        for (const friendship of allFriendships) {
            // Get the other user's ID
            const friendUserId = friendship.user1_id === userId
                ? friendship.user2_id
                : friendship.user1_id;

            // Get friend's profile
            const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('user_id', friendUserId)
                .maybeSingle();

            if (userData) {
                friends.push({
                    id: friendUserId, // User ID
                    friendshipId: friendship.id,
                    name: userData.username,
                    avatar: userData.avatar,
                    friendCode: userData.friend_code,
                    addedAt: new Date(friendship.accepted_at || friendship.created_at).getTime(),
                    isOnline: userData.is_online,
                    lastSeen: userData.last_seen,
                });
            }
        }

        return friends;
    } catch (err) {
        console.error('Error getting friends:', err);
        return [];
    }
}

/**
 * Get friends list (cached locally + from DB)
 */
export function getFriends(): Friend[] {
    const saved = localStorage.getItem('game-hub-friends');
    if (!saved) return [];
    try {
        return JSON.parse(saved);
    } catch {
        return [];
    }
}

/**
 * Refresh friends from DB and cache locally
 */
export async function refreshFriends(): Promise<Friend[]> {
    const friends = await getFriendsFromDB();
    localStorage.setItem('game-hub-friends', JSON.stringify(friends));
    return friends;
}

/**
 * Add a friend (local fallback + DB)
 */
export async function addFriend(friendData: {
    name: string;
    avatar: string;
    friendCode: string;
    userId?: string;
}): Promise<Friend | null> {
    const userId = getUserId();
    const myCode = getMyFriendCode();



    // Can't add yourself
    if (friendData.friendCode === myCode) {
        throw new Error('لا يمكنك إضافة نفسك!');
    }

    // Check if already friends locally
    const friends = getFriends();
    if (friends.find(f => f.friendCode === friendData.friendCode)) {
        throw new Error('هذا اللاعب صديقك بالفعل!');
    }

    // If we have the target user's ID, create friendship in DB
    if (friendData.userId) {
        try {
            // Check if friendship already exists
            const { data: existing } = await supabase
                .from('friendships')
                .select('*')
                .or(`and(user1_id.eq.${userId},user2_id.eq.${friendData.userId}),and(user1_id.eq.${friendData.userId},user2_id.eq.${userId})`)
                .maybeSingle();

            if (existing) {
                // If exists but not accepted, update it
                if (existing.status !== 'accepted') {
                    await supabase
                        .from('friendships')
                        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
                        .eq('id', existing.id);
                }

                const newFriend: Friend = {
                    id: friendData.userId, // Use Real User ID
                    friendshipId: existing.id,
                    name: friendData.name,
                    avatar: friendData.avatar,
                    friendCode: friendData.friendCode,
                    addedAt: Date.now(),
                    isOnline: false,
                };

                // Update local cache carefully
                const existsLocally = friends.find(f => f.id === newFriend.id);
                if (!existsLocally) {
                    friends.push(newFriend);
                    localStorage.setItem('game-hub-friends', JSON.stringify(friends));
                }

                return newFriend;
            }

            const { data, error } = await supabase
                .from('friendships')
                .insert({
                    user1_id: userId,
                    user2_id: friendData.userId,
                    status: 'accepted', // Direct add = accepted
                    accepted_at: new Date().toISOString(),
                })
                .select()
                .single();

            if (data && !error) {
                const newFriend: Friend = {
                    id: friendData.userId, // Use Real User ID (Remote Peer ID), not friendship ID
                    friendshipId: data.id,
                    name: friendData.name,
                    avatar: friendData.avatar,
                    friendCode: friendData.friendCode,
                    addedAt: Date.now(),
                    isOnline: false,
                };

                friends.push(newFriend);
                localStorage.setItem('game-hub-friends', JSON.stringify(friends));

                return newFriend;
            }
        } catch (err) {
            console.error('DB error:', err);
            throw new Error('فشل الاتصال بقاعدة البيانات');
        }
    }

    // Only fallback for demo users
    if (friendData.userId && friendData.userId.startsWith('demo_')) {
        const newFriend: Friend = {
            id: friendData.userId,
            name: friendData.name,
            avatar: friendData.avatar,
            friendCode: friendData.friendCode,
            addedAt: Date.now(),
            isOnline: false,
        };
        friends.push(newFriend);
        localStorage.setItem('game-hub-friends', JSON.stringify(friends));
        return newFriend;
    }

    throw new Error('فشل إضافة الصديق (User ID not found)');
}

/**
 * Remove a friend
 */
export async function removeFriend(friendId: string): Promise<boolean> {
    const userId = getUserId();
    const friends = getFriends();
    const friend = friends.find(f => f.id === friendId);

    // Try to remove from DB
    try {
        if (friend && friend.friendshipId) {
            await supabase
                .from('friendships')
                .delete()
                .eq('id', friend.friendshipId);
        } else {
            // Fallback: Delete by user relationship
            await supabase
                .from('friendships')
                .delete()
                .or(`and(user1_id.eq.${userId},user2_id.eq.${friendId}),and(user1_id.eq.${friendId},user2_id.eq.${userId})`);
        }
    } catch (err) {
        console.error('Error removing from DB:', err);
    }

    // Remove from local storage
    const currentFriends = getFriends();
    const filtered = currentFriends.filter(f => f.id !== friendId);

    if (filtered.length === currentFriends.length) {
        return false;
    }

    localStorage.setItem('game-hub-friends', JSON.stringify(filtered));
    return true;
}

/**
 * Update friend info
 */
export function updateFriend(friendId: string, updates: Partial<Friend>): Friend | null {
    const friends = getFriends();
    const index = friends.findIndex(f => f.id === friendId);

    if (index === -1) return null;

    friends[index] = { ...friends[index], ...updates };
    localStorage.setItem('game-hub-friends', JSON.stringify(friends));

    return friends[index];
}

/**
 * Get online friends
 */
export function getOnlineFriends(): Friend[] {
    return getFriends().filter(f => f.isOnline);
}

/**
 * Get friend by ID
 */
export function getFriendById(id: string): Friend | null {
    return getFriends().find(f => f.id === id) || null;
}

/**
 * Get friend by code
 */
export function getFriendByCode(code: string): Friend | null {
    return getFriends().find(f => f.friendCode === code) || null;
}

/**
 * Get friend count
 */
export function getFriendCount(): number {
    return getFriends().length;
}

/**
 * Clear all friends (for testing)
 */
export function clearAllFriends(): void {
    localStorage.removeItem('game-hub-friends');
}

/**
 * Refresh friend online status from DB
 */
export async function refreshFriendsOnlineStatus(): Promise<Friend[]> {
    const friends = getFriends();

    for (let i = 0; i < friends.length; i++) {
        try {
            const { data } = await supabase
                .from('users')
                .select('is_online, last_seen')
                .eq('friend_code', friends[i].friendCode)
                .maybeSingle();

            if (data) {
                friends[i].isOnline = data.is_online;
                friends[i].lastSeen = data.last_seen;
            }
        } catch {
            // Keep current status
        }
    }

    localStorage.setItem('game-hub-friends', JSON.stringify(friends));
    return friends;
}

/**
 * Initialize user (call on app start)
 */
export async function initializeUser(): Promise<void> {
    await registerOrUpdateUser();
    await refreshFriends();
}

/**
 * Cleanup on app close
 */
export async function cleanupUser(): Promise<void> {
    await updateOnlineStatus(false);
}
