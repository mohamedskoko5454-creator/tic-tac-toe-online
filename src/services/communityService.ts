/**
 * Community Service
 * 
 * Handles community posts with Supabase integration
 */

import { supabase } from '../supabaseClient';

export interface CommunityPost {
    id: string;
    author_id: string;
    author_name: string;
    author_avatar: string;
    title: string;
    content: string;
    category: 'question' | 'discussion' | 'tip' | 'bug' | 'suggestion';
    likes: number;
    comments_count: number;
    is_hot: boolean;
    is_pinned: boolean;
    created_at: string;
}

export interface CommunityComment {
    id: string;
    post_id: string;
    author_id: string;
    author_name: string;
    author_avatar: string;
    content: string;
    likes: number;
    created_at: string;
}

const POSTS_KEY = 'community_posts_cache';
const USER_KEY = 'community_user';

// Local user info
export function getCommunityUser(): { id: string; name: string; avatar: string } {
    const saved = localStorage.getItem(USER_KEY);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch { }
    }

    // Generate new user
    const user = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: 'مستخدم',
        avatar: '👤',
    };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
}

export function setCommunityUser(name: string, avatar: string): void {
    const user = getCommunityUser();
    user.name = name;
    user.avatar = avatar;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Local posts storage (for demo/offline)
function getLocalPosts(): CommunityPost[] {
    const saved = localStorage.getItem(POSTS_KEY);
    if (!saved) return [];
    try {
        return JSON.parse(saved);
    } catch {
        return [];
    }
}

function saveLocalPosts(posts: CommunityPost[]): void {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
}

/**
 * Fetch all posts
 */
export async function fetchPosts(): Promise<CommunityPost[]> {
    try {
        const { data, error } = await supabase
            .from('community_posts')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;

        // Cache locally
        if (data) {
            saveLocalPosts(data);
            return data;
        }

        return getLocalPosts();
    } catch (err) {
        console.log('Using local posts:', err);
        return getLocalPosts();
    }
}

/**
 * Fetch posts by category
 */
export async function fetchPostsByCategory(category: string): Promise<CommunityPost[]> {
    try {
        const { data, error } = await supabase
            .from('community_posts')
            .select('*')
            .eq('category', category)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;
        return data || [];
    } catch (err) {
        return getLocalPosts().filter(p => p.category === category);
    }
}

/**
 * Create a new post
 */
export async function createPost(
    title: string,
    content: string,
    category: CommunityPost['category']
): Promise<CommunityPost | null> {
    const user = getCommunityUser();

    const newPost: Omit<CommunityPost, 'id'> = {
        author_id: user.id,
        author_name: user.name,
        author_avatar: user.avatar,
        title,
        content,
        category,
        likes: 0,
        comments_count: 0,
        is_hot: false,
        is_pinned: false,
        created_at: new Date().toISOString(),
    };

    try {
        const { data, error } = await supabase
            .from('community_posts')
            .insert(newPost)
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (err) {
        // Save locally
        const localPost: CommunityPost = {
            ...newPost,
            id: `local_${Date.now()}`,
        };
        const posts = getLocalPosts();
        posts.unshift(localPost);
        saveLocalPosts(posts);
        return localPost;
    }
}

/**
 * Like a post
 */
export async function likePost(postId: string): Promise<boolean> {
    const user = getCommunityUser();

    try {
        // Add like record
        const { error: likeError } = await supabase
            .from('post_likes')
            .insert({ post_id: postId, user_id: user.id });

        if (likeError) {
            // Already liked - unlike
            await supabase
                .from('post_likes')
                .delete()
                .eq('post_id', postId)
                .eq('user_id', user.id);
            return false;
        }

        return true;
    } catch (err) {
        // Handle locally
        const posts = getLocalPosts();
        const post = posts.find(p => p.id === postId);
        if (post) {
            post.likes += 1;
            saveLocalPosts(posts);
        }
        return true;
    }
}

/**
 * Fetch comments for a post
 */
export async function fetchComments(postId: string): Promise<CommunityComment[]> {
    try {
        const { data, error } = await supabase
            .from('community_comments')
            .select('*')
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (err) {
        return [];
    }
}

/**
 * Add a comment
 */
export async function addComment(postId: string, content: string): Promise<CommunityComment | null> {
    const user = getCommunityUser();

    const newComment = {
        post_id: postId,
        author_id: user.id,
        author_name: user.name,
        author_avatar: user.avatar,
        content,
        likes: 0,
    };

    try {
        const { data, error } = await supabase
            .from('community_comments')
            .insert(newComment)
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (err) {
        return null;
    }
}

/**
 * Delete a post (owner only)
 */
export async function deletePost(postId: string): Promise<boolean> {
    const user = getCommunityUser();

    try {
        const { error } = await supabase
            .from('community_posts')
            .delete()
            .eq('id', postId)
            .eq('author_id', user.id);

        if (error) throw error;

        // Remove from local cache
        const posts = getLocalPosts().filter(p => p.id !== postId);
        saveLocalPosts(posts);

        return true;
    } catch (err) {
        // Try local
        const posts = getLocalPosts().filter(p => p.id !== postId);
        saveLocalPosts(posts);
        return true;
    }
}

/**
 * Get liked posts IDs
 */
export function getLikedPosts(): Set<string> {
    const saved = localStorage.getItem('liked_posts');
    if (!saved) return new Set();
    try {
        return new Set(JSON.parse(saved));
    } catch {
        return new Set();
    }
}

/**
 * Toggle local like
 */
export function toggleLocalLike(postId: string): boolean {
    const likes = getLikedPosts();
    const isLiked = likes.has(postId);

    if (isLiked) {
        likes.delete(postId);
    } else {
        likes.add(postId);
    }

    localStorage.setItem('liked_posts', JSON.stringify([...likes]));
    return !isLiked;
}

/**
 * Format time ago
 */
export function timeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'الآن';
    if (seconds < 3600) return `منذ ${Math.floor(seconds / 60)} دقيقة`;
    if (seconds < 86400) return `منذ ${Math.floor(seconds / 3600)} ساعة`;
    if (seconds < 604800) return `منذ ${Math.floor(seconds / 86400)} يوم`;

    return date.toLocaleDateString('ar');
}
