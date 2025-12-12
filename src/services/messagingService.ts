/**
 * Messaging Service - Online Only (Supabase)
 * 
 * Real-time chat using Supabase database - No local storage!
 */

import { supabase } from '../supabaseClient';

export interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    timestamp: string;
    read: boolean;
    type: 'text' | 'emoji' | 'game-invite';
    gameType?: string;
    roomCode?: string;
}

export interface Conversation {
    friendId: string;
    friendName: string;
    friendAvatar: string;
    lastMessage: string;
    lastMessageTime: string;
    unreadCount: number;
}

// Quick replies
export const QUICK_REPLIES = [
    '👋 مرحباً!',
    '🎮 هل نلعب؟',
    '👍 موافق!',
    '⏰ انتظر قليلاً',
    '🎉 رائع!',
    '😄 هههه',
    '👏 أحسنت!',
    '🏆 انت الأفضل!',
];

const USER_ID_KEY = 'saadoun_user_id';

// Get or create user ID
export function getUserId(): string {
    let id = localStorage.getItem(USER_ID_KEY);
    if (!id) {
        id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        localStorage.setItem(USER_ID_KEY, id);
    }
    return id;
}

// Mapper from DB to App Model
function mapDBMessage(dbMsg: any): Message {
    return {
        id: dbMsg.id,
        senderId: dbMsg.sender_id,
        receiverId: dbMsg.receiver_id,
        content: dbMsg.content,
        timestamp: dbMsg.created_at,
        read: dbMsg.read,
        type: dbMsg.type as any || 'text',
        gameType: dbMsg.game_type,
        roomCode: dbMsg.room_code
    };
}

// Demo messages storage (persistent)
let demoMessages: Record<string, Message[]> = {};

try {
    const saved = localStorage.getItem('demo-messages');
    if (saved) {
        demoMessages = JSON.parse(saved);
    }
} catch (e) {
    console.error('Failed to load demo messages', e);
}

/**
 * Handle Demo User Interactions
 */
function isDemoUser(userId: string): boolean {
    return userId.startsWith('demo_');
}

function getDemoConversation(friendId: string, myId: string): Message[] {
    const key = [friendId, myId].sort().join('-');
    return demoMessages[key] || [];
}

function saveDemoMessage(friendId: string, myId: string, msg: Message) {
    const key = [friendId, myId].sort().join('-');
    if (!demoMessages[key]) demoMessages[key] = [];
    demoMessages[key].push(msg);
    localStorage.setItem('demo-messages', JSON.stringify(demoMessages));
}

// Fetch conversation messages from Supabase
export async function fetchConversation(friendId: string): Promise<Message[]> {
    const userId = getUserId();

    // Handle Demo Users locally
    if (isDemoUser(friendId)) {
        return getDemoConversation(friendId, userId);
    }

    try {
        // Get messages for this conversation
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .or(`and(sender_id.eq.${userId},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${userId})`)
            .order('created_at', { ascending: true });

        if (error) {
            // If table doesn't exist, return empty (fail gracefully)
            if (error.code === '42P01') return [];
            console.error('Error fetching messages:', error);
            return [];
        }

        return (data || []).map(mapDBMessage);
    } catch (err) {
        console.error('Error fetching conversation:', err);
        return [];
    }
}

// Send a message via Supabase
export async function sendMessage(
    receiverId: string,
    content: string,
    type: Message['type'] = 'text',
    gameType?: string,
    roomCode?: string
): Promise<Message | null> {
    const userId = getUserId();

    const newMessage: Message = {
        id: `msg-${Date.now()}`,
        senderId: userId,
        receiverId: receiverId,
        content,
        timestamp: new Date().toISOString(),
        read: false,
        type,
        gameType,
        roomCode
    };

    // Handle Demo User
    if (isDemoUser(receiverId)) {
        saveDemoMessage(receiverId, userId, newMessage);

        // Simulate reply after 1s
        setTimeout(() => {
            const replyMsg: Message = {
                id: `msg-${Date.now() + 1}`,
                senderId: receiverId,
                receiverId: userId,
                content: getRandomReply(),
                timestamp: new Date().toISOString(),
                read: false,
                type: 'text'
            };
            saveDemoMessage(receiverId, userId, replyMsg);
            // We can't easily trigger the subscription callback here without a customized event emitter
            // but the UI handles polling/refresh so it should appear
        }, 1500);

        return newMessage;
    }

    const dbMessage = {
        sender_id: userId,
        receiver_id: receiverId,
        content,
        type,
        game_type: gameType,
        room_code: roomCode,
        read: false
    };

    try {
        const { data, error } = await supabase
            .from('messages')
            .insert(dbMessage)
            .select()
            .single();

        if (error) {
            console.error('Error sending message:', error);
            return null;
        }
        return mapDBMessage(data);
    } catch (err) {
        console.error('Error sending message:', err);
        return null;
    }
}

function getRandomReply() {
    const replies = [
        "أهلاً! كيف حالك؟",
        "هل تريد اللعب؟",
        "أنا مشغول قليلاً الآن 😅",
        "واو! هذا رائع 🔥",
        "هيا بنا نلعب!",
        "أحسنت!",
        "سأعود لاحقاً 👋"
    ];
    return replies[Math.floor(Math.random() * replies.length)];
}

// Mark messages as read
export async function markAsRead(friendId: string): Promise<void> {
    const userId = getUserId();

    if (isDemoUser(friendId)) {
        const msgs = getDemoConversation(friendId, userId);
        let changed = false;
        msgs.forEach(m => {
            if (m.receiverId === userId && !m.read) {
                m.read = true;
                changed = true;
            }
        });
        if (changed) {
            localStorage.setItem('demo-messages', JSON.stringify(demoMessages));
        }
        return;
    }

    try {
        await supabase
            .from('messages')
            .update({ read: true })
            .eq('sender_id', friendId)
            .eq('receiver_id', userId)
            .eq('read', false);
    } catch (err) {
        console.error('Error marking as read:', err);
    }
}

// Get conversations list
export async function getConversationsList(friends: Array<{ id: string, name: string, avatar: string }>): Promise<Conversation[]> {
    const userId = getUserId();

    if (friends.length === 0) return [];

    try {
        let allMessages: Message[] = [];

        // Fetch from Supabase only if table exists (handled by try/catch)
        const { data: sentMsgs, error: err1 } = await supabase
            .from('messages')
            .select('*')
            .eq('sender_id', userId)
            .order('created_at', { ascending: false });

        const { data: receivedMsgs, error: err2 } = await supabase
            .from('messages')
            .select('*')
            .eq('receiver_id', userId)
            .order('created_at', { ascending: false });

        if (!err1 && !err2) {
            // Combine unique messages
            allMessages = [...(sentMsgs || []), ...(receivedMsgs || [])].map(mapDBMessage);
        }

        // Add Demo messages
        Object.keys(demoMessages).forEach(key => {
            if (key.includes(userId)) {
                allMessages.push(...demoMessages[key]);
            }
        });

        // Helper to get unique IDs involved
        const otherUserIds = new Set<string>();
        allMessages.forEach(msg => {
            if (msg.senderId !== userId) otherUserIds.add(msg.senderId);
            if (msg.receiverId !== userId) otherUserIds.add(msg.receiverId);
        });

        // Identify unknown users (not in friends list)
        const friendIds = new Set(friends.map(f => f.id));
        const unknownIds = Array.from(otherUserIds).filter(id => !friendIds.has(id) && !id.startsWith('demo_'));

        // Fetch unknown users details
        let unknownUsers: any[] = [];
        if (unknownIds.length > 0) {
            const { data } = await supabase
                .from('users')
                .select('user_id, username, avatar')
                .in('user_id', unknownIds);
            unknownUsers = data || [];
        }

        // Combine known friends and unknown users
        const allParticipants = [
            ...friends,
            ...unknownUsers.map(u => ({
                id: u.user_id,
                name: u.username || 'مستخدم غير معروف',
                avatar: u.avatar || '👤'
            }))
        ];

        // Group by participant
        return allParticipants.map(participant => {
            const participantMessages = allMessages.filter(m =>
                (m.senderId === userId && m.receiverId === participant.id) ||
                (m.senderId === participant.id && m.receiverId === userId)
            );

            if (participantMessages.length === 0) return null;

            // Sort desc to get latest
            participantMessages.sort((a, b) =>
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
            );

            const lastMsg = participantMessages[0];

            const unread = participantMessages.filter(m =>
                m.senderId === participant.id &&
                m.receiverId === userId &&
                !m.read
            ).length;

            return {
                friendId: participant.id,
                friendName: participant.name,
                friendAvatar: participant.avatar,
                lastMessage: lastMsg?.content || '',
                lastMessageTime: lastMsg?.timestamp || '',
                unreadCount: unread,
            };
        })
            .filter((c): c is Conversation => c !== null) // Remove nulls (friends with no messages)
            .sort((a, b) => {
                if (!a.lastMessageTime) return 1;
                if (!b.lastMessageTime) return -1;
                return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
            });
    } catch (err) {
        console.error('Error fetching conversations:', err);
        return [];
    }
}

// Subscribe to new messages (uses Supabase Realtime)
export function subscribeToConversation(
    friendId: string,
    onNewMessage: (message: Message) => void
): () => void {
    const userId = getUserId();

    // Subscribe to ALL events (INSERT, UPDATE) on the messages table
    const channel = supabase
        .channel(`chat_tracking_${userId}_${friendId}_${Date.now()}`)
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'messages',
            },
            (payload) => {
                const newMsg = payload.new as any;
                if (!newMsg || !newMsg.id) return; // Safety check

                // Client-side filter: Check if message is part of this conversation
                if (
                    (newMsg.sender_id === friendId && newMsg.receiver_id === userId) ||
                    (newMsg.sender_id === userId && newMsg.receiver_id === friendId)
                ) {
                    onNewMessage(mapDBMessage(newMsg));
                }
            }
        )
        .subscribe((status) => {
            console.log(`Messaging Subscription Status for friend ${friendId}:`, status);
        });

    return () => {
        supabase.removeChannel(channel);
    };
}

// Subscribe to all new messages
export function subscribeToAllMessages(onNewMessage: (message: Message) => void): () => void {
    const userId = getUserId();

    const channel = supabase
        .channel(`global_messages_${userId}_${Date.now()}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
            },
            (payload) => {
                const newMsg = payload.new;
                if (newMsg.receiver_id === userId) {
                    onNewMessage(mapDBMessage(newMsg));
                }
            }
        )
        .subscribe((status) => {
            console.log('Global Message Subscription Status:', status);
        });

    return () => {
        supabase.removeChannel(channel);
    };
}

// Format time ago for messages
export function messageTimeAgo(timestamp: string): string {
    if (!timestamp) return '';

    const now = new Date();
    const then = new Date(timestamp);
    const diffMs = now.getTime() - then.getTime();

    const mins = Math.floor(diffMs / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return 'الآن';
    if (mins < 60) return `${mins} د`;
    if (hours < 24) return `${hours} س`;
    if (days < 7) return `${days} ي`;
    return then.toLocaleDateString('ar');
}

// Get unread count for all conversations
export async function getTotalUnreadCount(): Promise<number> {
    const userId = getUserId();

    try {
        const { count, error } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('receiver_id', userId)
            .eq('read', false);

        if (error) return 0;
        return count || 0;
    } catch {
        return 0;
    }
}
