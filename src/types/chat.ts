/**
 * Chat Types for Tic Tac Toe Online
 * 
 * Types for the in-game chat feature
 */

export type MessageType = 'text' | 'emoji' | 'reaction' | 'system';

export interface ChatMessage {
    id: string;
    room_id: string;
    sender_name: string;
    sender_role: 'X' | 'O' | 'spectator';
    message: string;
    message_type: MessageType;
    created_at: string;
}

export interface NewChatMessage {
    room_id: string;
    sender_name: string;
    sender_role: 'X' | 'O' | 'spectator';
    message: string;
    message_type?: MessageType;
}

// Quick emoji reactions
export const QUICK_EMOJIS = ['👍', '👏', '😄', '😮', '🎉', '💪', '🔥', '😎'];

// Fun stickers/reactions for the game
export const GAME_REACTIONS = [
    { emoji: '🎯', label: 'Nice move!' },
    { emoji: '😱', label: 'Oh no!' },
    { emoji: '🤔', label: 'Hmm...' },
    { emoji: '😅', label: 'Oops!' },
    { emoji: '🏆', label: 'Champion!' },
    { emoji: '⚡', label: 'Fast!' },
    { emoji: '🎲', label: 'Lucky!' },
    { emoji: '💀', label: 'GG!' },
];
