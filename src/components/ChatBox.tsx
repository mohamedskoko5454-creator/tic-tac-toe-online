/**
 * Chat Box Component
 * 
 * In-game chat with real-time messaging and emoji reactions
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ChatMessage, QUICK_EMOJIS, GAME_REACTIONS } from '../types/chat';
import {
    sendMessage,
    getRoomMessages,
    subscribeToMessages,
    unsubscribeFromMessages
} from '../services/chatService';
import { playClick } from '../services/soundService';

interface ChatBoxProps {
    roomId: string;
    playerName: string;
    playerRole: 'X' | 'O' | 'spectator';
    isOpen: boolean;
    onClose: () => void;
    onNewMessage?: () => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({
    roomId,
    playerName,
    playerRole,
    isOpen,
    onClose,
    onNewMessage
}) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [showEmojis, setShowEmojis] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const subscriptionRef = useRef<RealtimeChannel | null>(null);

    // Scroll to bottom when new messages arrive
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    // Load initial messages
    useEffect(() => {
        if (roomId) {
            getRoomMessages(roomId).then(setMessages);
        }
    }, [roomId]);

    // Subscribe to new messages
    useEffect(() => {
        if (!roomId) return;

        subscriptionRef.current = subscribeToMessages(roomId, (newMessage) => {
            setMessages(prev => [...prev, newMessage]);
            onNewMessage?.();
            setTimeout(scrollToBottom, 100);
        });

        return () => {
            if (subscriptionRef.current) {
                unsubscribeFromMessages(subscriptionRef.current);
            }
        };
    }, [roomId, onNewMessage, scrollToBottom]);

    // Scroll to bottom on messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    const handleSendMessage = async (text: string, type: 'text' | 'emoji' = 'text') => {
        if (!text.trim() || isSending) return;

        playClick();
        setIsSending(true);
        setInputValue('');
        setShowEmojis(false);

        try {
            await sendMessage({
                room_id: roomId,
                sender_name: playerName,
                sender_role: playerRole,
                message: text.trim(),
                message_type: type,
            });
        } catch (error) {
            console.error('Failed to send message:', error);
        } finally {
            setIsSending(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(inputValue);
        }
    };

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'X': return 'text-player-x bg-player-x/10';
            case 'O': return 'text-player-o bg-player-o/10';
            default: return 'text-muted-foreground bg-muted';
        }
    };

    const getRoleEmoji = (role: string) => {
        switch (role) {
            case 'X': return '✕';
            case 'O': return '○';
            default: return '👁';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-md bg-card rounded-2xl shadow-cartoon border-4 border-black/10 overflow-hidden animate-slide-up">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-accent p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl animate-bounce-subtle">💬</span>
                        <h3 className="font-bold text-white text-lg">الدردشة</h3>
                        <span className="bg-white/20 text-white text-xs px-2 py-0.5 rounded-full">
                            {messages.length} رسالة
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white transition-colors text-2xl hover:rotate-90 duration-300"
                    >
                        ✕
                    </button>
                </div>

                {/* Messages */}
                <div className="h-72 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-background/50 to-background">
                    {messages.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            <span className="text-4xl block mb-2 animate-float">💭</span>
                            <p>لا توجد رسائل بعد</p>
                            <p className="text-sm">كن أول من يرسل!</p>
                        </div>
                    ) : (
                        messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex gap-2 animate-slide-up ${msg.sender_name === playerName ? 'flex-row-reverse' : ''
                                    }`}
                            >
                                {/* Avatar */}
                                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                  ${getRoleColor(msg.sender_role)}
                  font-bold text-lg shadow-sm
                `}>
                                    {getRoleEmoji(msg.sender_role)}
                                </div>

                                {/* Message bubble */}
                                <div className={`
                  max-w-[75%] rounded-2xl px-3 py-2 shadow-sm
                  ${msg.sender_name === playerName
                                        ? 'bg-primary text-white rounded-tr-sm'
                                        : 'bg-muted rounded-tl-sm'
                                    }
                  ${msg.message_type === 'emoji' ? 'text-3xl bg-transparent shadow-none' : ''}
                  ${msg.message_type === 'system' ? 'bg-accent/20 text-accent text-center w-full text-sm' : ''}
                `}>
                                    {msg.message_type !== 'system' && msg.sender_name !== playerName && (
                                        <p className="text-xs font-medium opacity-70 mb-0.5">
                                            {msg.sender_name}
                                        </p>
                                    )}
                                    <p className={msg.message_type === 'emoji' ? '' : 'text-sm'}>
                                        {msg.message}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Quick Reactions */}
                {showEmojis && (
                    <div className="px-4 py-2 bg-muted/50 border-t border-border animate-slide-up">
                        <div className="flex flex-wrap gap-2 justify-center">
                            {QUICK_EMOJIS.map((emoji) => (
                                <button
                                    key={emoji}
                                    onClick={() => handleSendMessage(emoji, 'emoji')}
                                    className="text-2xl hover:scale-125 active:scale-90 transition-transform"
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-2 justify-center mt-2 pt-2 border-t border-border">
                            {GAME_REACTIONS.map((reaction) => (
                                <button
                                    key={reaction.emoji}
                                    onClick={() => handleSendMessage(`${reaction.emoji} ${reaction.label}`, 'text')}
                                    className="bg-card px-2 py-1 rounded-lg text-sm hover:bg-primary hover:text-white transition-all shadow-sm"
                                >
                                    {reaction.emoji} {reaction.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="p-3 border-t border-border bg-card flex gap-2">
                    <button
                        onClick={() => setShowEmojis(!showEmojis)}
                        className={`
              w-10 h-10 rounded-xl flex items-center justify-center text-xl
              transition-all hover:scale-110 active:scale-95
              ${showEmojis ? 'bg-primary text-white' : 'bg-muted hover:bg-muted/80'}
            `}
                    >
                        😊
                    </button>

                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="اكتب رسالة..."
                        className="flex-1 px-4 py-2 rounded-xl bg-muted border-2 border-transparent focus:border-primary focus:outline-none transition-all text-sm"
                        maxLength={500}
                        disabled={isSending}
                    />

                    <button
                        onClick={() => handleSendMessage(inputValue)}
                        disabled={!inputValue.trim() || isSending}
                        className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center
                       hover:opacity-90 active:scale-95 transition-all
                       disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSending ? (
                            <span className="animate-spin">⟳</span>
                        ) : (
                            <span className="text-lg">➤</span>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatBox;
