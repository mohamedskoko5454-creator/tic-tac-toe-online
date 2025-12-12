/**
 * Chat Service
 * 
 * Handles all chat-related operations with Supabase
 */

import { supabase } from '../supabaseClient';
import { ChatMessage, NewChatMessage } from '../types/chat';
import { RealtimeChannel } from '@supabase/supabase-js';

// Check if chat table exists
let chatTableExists: boolean | null = null;

async function checkChatTable(): Promise<boolean> {
    if (chatTableExists !== null) return chatTableExists;

    try {
        const { error } = await supabase
            .from('chat_messages')
            .select('id')
            .limit(1);

        chatTableExists = !error || !error.message.includes('relation');
        return chatTableExists;
    } catch {
        chatTableExists = false;
        return false;
    }
}

/**
 * Send a chat message
 */
export async function sendMessage(message: NewChatMessage): Promise<ChatMessage | null> {
    const tableExists = await checkChatTable();

    if (!tableExists) {
        console.warn('Chat table does not exist. Please run fix_xo_chat.sql');
        return null;
    }

    const { data, error } = await supabase
        .from('chat_messages')
        .insert({
            room_id: message.room_id,
            sender_name: message.sender_name,
            sender_role: message.sender_role,
            message: message.message,
            message_type: message.message_type || 'text',
        })
        .select()
        .single();

    if (error) {
        console.error('Error sending message:', error);
        throw new Error('Failed to send message');
    }

    return data as ChatMessage;
}

/**
 * Get chat messages for a room
 */
export async function getRoomMessages(roomId: string, limit: number = 50): Promise<ChatMessage[]> {
    const tableExists = await checkChatTable();
    if (!tableExists) return [];

    const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true })
        .limit(limit);

    if (error) {
        console.error('Error fetching messages:', error);
        return [];
    }

    return data as ChatMessage[];
}

/**
 * Subscribe to new messages in a room
 */
export function subscribeToMessages(
    roomId: string,
    onNewMessage: (message: ChatMessage) => void
): RealtimeChannel {
    const channel = supabase
        .channel(`chat-${roomId}`)
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'chat_messages',
                filter: `room_id=eq.${roomId}`,
            },
            (payload) => {
                onNewMessage(payload.new as ChatMessage);
            }
        )
        .subscribe();

    return channel;
}

/**
 * Unsubscribe from messages
 */
export async function unsubscribeFromMessages(channel: RealtimeChannel): Promise<void> {
    await supabase.removeChannel(channel);
}

/**
 * Send a system message (for game events)
 */
export async function sendSystemMessage(
    roomId: string,
    message: string
): Promise<ChatMessage | null> {
    try {
        return await sendMessage({
            room_id: roomId,
            sender_name: 'System',
            sender_role: 'spectator',
            message,
            message_type: 'system',
        });
    } catch {
        return null;
    }
}
