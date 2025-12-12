/**
 * Messages Page - Enhanced Chat Interface
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { playClick, playPop, playMessage } from '../services/soundService';
import { getFriends, Friend } from '../services/friendsService';
import {
    Message,
    fetchConversation,
    sendMessage,
    markAsRead,
    getConversationsList,
    Conversation,
    messageTimeAgo,
    QUICK_REPLIES,
    getUserId,
    subscribeToConversation,
} from '../services/messagingService';

const MessagesPage: React.FC = () => {
    const { friendId } = useParams<{ friendId?: string }>();
    const navigate = useNavigate();
    const [friends, setFriends] = useState<Friend[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [showQuickReplies, setShowQuickReplies] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const userId = getUserId();

    // Load friends from local storage
    const loadFriends = useCallback(() => {
        const loadedFriends = getFriends();
        setFriends(loadedFriends);
        return loadedFriends;
    }, []);

    // Load conversations list
    const loadConversations = useCallback(async () => {
        const loadedFriends = loadFriends();

        if (loadedFriends.length === 0) {
            setConversations([]);
            return;
        }

        const friendsForConvo = loadedFriends.map(f => ({
            id: f.id,
            name: f.name,
            avatar: f.avatar || '👤'
        }));

        try {
            const convs = await getConversationsList(friendsForConvo);
            setConversations(convs);
        } catch (err) {
            console.error('Error loading conversations:', err);
        }
    }, [loadFriends]);

    // Initial Load
    useEffect(() => {
        loadConversations();

        // Refresh every 5 seconds
        const interval = setInterval(loadConversations, 5000);
        return () => clearInterval(interval);
    }, [loadConversations]);

    // Handle friend selection (UI only)
    useEffect(() => {
        if (!friendId) {
            setSelectedFriend(null);
            return;
        }

        const friend = friends.find(f => f.id === friendId);
        if (friend) {
            setSelectedFriend(friend);
        } else {
            // Check conversations for non-friends
            const conv = conversations.find(c => c.friendId === friendId);
            if (conv) {
                setSelectedFriend({
                    id: conv.friendId,
                    name: conv.friendName,
                    avatar: conv.friendAvatar,
                    friendCode: '',
                    addedAt: 0,
                    isOnline: false
                });
            } else if (!selectedFriend) {
                // Temporary placeholder
                setSelectedFriend({
                    id: friendId,
                    name: 'جاري التحميل...',
                    avatar: '👤',
                    friendCode: '',
                    addedAt: 0,
                    isOnline: false
                });
            }
        }
    }, [friendId, friends, conversations]); // UI Dependencies

    // Load messages & Subscribe (Logic)
    useEffect(() => {
        if (!friendId) return;

        console.log('Starting chat session with:', friendId);

        // 1. Initial Fetch
        fetchMessages(friendId, true);

        // 2. Realtime Subscription
        const unsubscribe = subscribeToConversation(friendId, (newMsg) => {
            console.log('New message received:', newMsg);
            setMessages(prev => {
                if (prev.some(m => m.id === newMsg.id)) return prev;
                playMessage();
                return [...prev, newMsg];
            });
            markAsRead(friendId);
        });

        // 3. Polling / Auto-Refresh (Backup)
        const interval = setInterval(() => {
            fetchMessages(friendId, false);
        }, 3000);

        return () => {
            console.log('Ending chat session');
            unsubscribe();
            clearInterval(interval);
        };
    }, [friendId]); // Removed 'friends' dependency to prevent loops

    // Load messages for a friend (Silent or with loading)
    const fetchMessages = useCallback(async (fId: string, showLoading = false) => {
        if (showLoading) {
            setIsLoading(true);
            setError(null);
        }

        try {
            const msgs = await fetchConversation(fId);
            setMessages(msgs);
            await markAsRead(fId);
        } catch (err) {
            console.error('Failed to fetch messages:', err);
            if (showLoading) setError('فشل تحميل الرسائل');
        } finally {
            if (showLoading) setIsLoading(false);
        }
    }, []);

    // Load messages wrapper
    const loadMessages = useCallback((fId: string) => {
        fetchMessages(fId, true);
    }, [fetchMessages]);

    // Focus input when entering chat
    useEffect(() => {
        if (friendId && inputRef.current) {
            inputRef.current.focus();
        }
    }, [friendId]);

    // Scroll to bottom when messages change
    useEffect(() => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }, [messages]);



    // Send message
    const handleSend = async () => {
        if (!newMessage.trim() || !selectedFriend || isSending) return;

        playPop();
        setIsSending(true);
        const content = newMessage.trim();
        setNewMessage('');
        setShowQuickReplies(false);

        try {
            const sent = await sendMessage(selectedFriend.id, content);

            if (sent) {
                setMessages(prev => [...prev, sent]);
            } else {
                setError('فشل إرسال الرسالة');
            }
        } catch {
            setError('فشل إرسال الرسالة');
        } finally {
            setIsSending(false);
            inputRef.current?.focus();
        }
    };

    // Send quick reply
    const handleQuickReply = async (reply: string) => {
        if (!selectedFriend || isSending) return;

        playPop();
        setIsSending(true);
        setShowQuickReplies(false);

        try {
            const sent = await sendMessage(selectedFriend.id, reply);
            if (sent) {
                setMessages(prev => [...prev, sent]);
            }
        } catch {
            // Ignore
        } finally {
            setIsSending(false);
        }
    };

    // Select conversation
    const selectConversation = (fId: string) => {
        playClick();
        navigate(`/messages/${fId}`);
    };

    // Back to list
    const goBackToList = () => {
        playClick();
        navigate('/messages');
    };

    // ===============================
    // CONVERSATION LIST VIEW
    // ===============================
    if (!friendId) {
        return (
            <div className="flex flex-col h-screen overflow-hidden bg-background">
                <header className="flex-none bg-card/95 backdrop-blur-sm border-b shadow-sm z-20 px-4 py-3">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon w-10 h-10 rounded-full bg-muted/50 hover:bg-muted transition-all">←</Link>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">الرسائل</h1>
                        <button
                            onClick={() => { loadConversations(); playClick(); }}
                            className="btn-icon w-10 h-10 rounded-full bg-muted/50 hover:bg-muted transition-all hover:rotate-180"
                        >
                            🔄
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 pb-24 scroll-smooth">
                    <div className="max-w-md mx-auto space-y-4">
                        {friends.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 animate-fade-in px-8 text-center">
                                <div className="w-32 h-32 bg-primary/5 rounded-full flex items-center justify-center mb-6 animate-pulse">
                                    <span className="text-6xl">👥</span>
                                </div>
                                <h2 className="text-2xl font-bold mb-3">لا يوجد أصدقاء بعد</h2>
                                <p className="text-muted-foreground mb-8 leading-relaxed">
                                    أضف أصدقاء لتتمكن من الدردشة واللعب معهم أونلاين!
                                </p>
                                <Link to="/friends" className="w-full">
                                    <button className="btn-primary w-full py-4 rounded-2xl shadow-lg shadow-primary/20 transform hover:scale-[1.02] transition-all" onClick={() => playClick()}>
                                        ➕ إضافة صديق جديد
                                    </button>
                                </Link>
                            </div>
                        ) : conversations.length === 0 || conversations.every(c => !c.lastMessageTime) ? (
                            <div className="space-y-4 animate-slide-up">
                                <div className="bg-muted/30 rounded-2xl p-4 text-center mb-6 border border-dashed border-border/50">
                                    <p className="text-muted-foreground font-medium">
                                        👋 اختر صديقاً لبدء محادثة جديدة
                                    </p>
                                </div>

                                {friends.map((friend, i) => (
                                    <button
                                        key={friend.id}
                                        onClick={() => selectConversation(friend.id)}
                                        className="w-full bg-card hover:bg-muted/50 p-4 rounded-2xl border border-border/50 flex items-center gap-4 transition-all hover:scale-[1.01] hover:shadow-md group"
                                        style={{ animationDelay: `${i * 0.05}s` }}
                                    >
                                        <div className="relative">
                                            <span className="text-4xl filter drop-shadow-sm transition-transform group-hover:scale-110 block">{friend.avatar}</span>
                                            {friend.isOnline && (
                                                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-card shadow-sm"></span>
                                            )}
                                        </div>
                                        <div className="flex-1 text-right">
                                            <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{friend.name}</h3>
                                            <p className={`text-sm ${friend.isOnline ? 'text-green-500 font-medium' : 'text-muted-foreground'}`}>
                                                {friend.isOnline ? '🟢 متصل الآن' : '⚪ غير متصل'}
                                            </p>
                                        </div>
                                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                            💬
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-3 animate-slide-up">
                                {conversations.filter(c => c.lastMessageTime).map((conv, i) => (
                                    <button
                                        key={conv.friendId}
                                        onClick={() => selectConversation(conv.friendId)}
                                        className="w-full bg-card hover:bg-muted/50 p-4 rounded-2xl border border-border/50 flex items-center gap-4 transition-all hover:shadow-md group relative overflow-hidden"
                                    >
                                        <div className="relative flex-shrink-0">
                                            <span className="text-4xl filter drop-shadow-sm">{conv.friendAvatar}</span>
                                            {friends.find(f => f.id === conv.friendId)?.isOnline && (
                                                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-card"></span>
                                            )}
                                        </div>

                                        <div className="flex-1 text-right min-w-0">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <h3 className="font-bold text-base text-foreground truncate group-hover:text-primary transition-colors">
                                                    {conv.friendName}
                                                </h3>
                                                <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full whitespace-nowrap">
                                                    {messageTimeAgo(conv.lastMessageTime)}
                                                </span>
                                            </div>
                                            <p className={`text-sm truncate pr-1 ${conv.unreadCount > 0 ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
                                                {conv.unreadCount > 0 ? '📩 ' : ''}{conv.lastMessage}
                                            </p>
                                        </div>

                                        {conv.unreadCount > 0 ? (
                                            <div className="flex flex-col items-center justify-center min-w-[24px]">
                                                <span className="bg-primary text-primary-foreground text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-sm animate-pulse">
                                                    {conv.unreadCount}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="text-muted-foreground/30 group-hover:text-primary transition-colors">
                                                <span className="text-xl">›</span>
                                            </div>
                                        )}
                                    </button>
                                ))}

                                {/* Show friends without messages below separator */}
                                {friends.filter(f => !conversations.some(c => c.friendId === f.id && c.lastMessageTime)).length > 0 && (
                                    <>
                                        <div className="relative py-4">
                                            <div className="absolute inset-0 flex items-center">
                                                <span className="w-full border-t border-dashed border-border"></span>
                                            </div>
                                            <div className="relative flex justify-center text-xs uppercase">
                                                <span className="bg-background px-2 text-muted-foreground">أصدقاء آخرون</span>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {friends.filter(f => !conversations.some(c => c.friendId === f.id && c.lastMessageTime)).map((friend, i) => (
                                                <button
                                                    key={friend.id}
                                                    onClick={() => selectConversation(friend.id)}
                                                    className="w-full bg-card/50 hover:bg-card p-3 rounded-xl border border-transparent hover:border-border/50 flex items-center gap-3 transition-all opacity-80 hover:opacity-100"
                                                >
                                                    <span className="text-2xl">{friend.avatar}</span>
                                                    <div className="flex-1 text-right overflow-hidden">
                                                        <span className="font-medium text-sm truncate block">{friend.name}</span>
                                                    </div>
                                                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-xs">
                                                        Start
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        );
    }

    // ===============================
    // CHAT VIEW
    // ===============================
    return (
        <div className="fixed inset-0 z-50 bg-background flex flex-col">
            {/* Header */}
            <header className="flex-none bg-card/90 backdrop-blur-md border-b shadow-sm z-30 px-4 py-2 pt-safe transition-all">
                <div className="max-w-md mx-auto flex items-center gap-2">
                    <button
                        onClick={goBackToList}
                        className="btn-icon w-10 h-10 rounded-full bg-muted/50 hover:bg-primary/10 hover:text-primary transition-all flex items-center justify-center group"
                    >
                        <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
                    </button>

                    {selectedFriend ? (
                        <div className="flex items-center gap-3 flex-1 min-w-0 bg-muted/30 border border-transparent hover:border-border/50 hover:bg-muted/50 py-1.5 px-2 pl-4 rounded-full transition-all cursor-pointer group">
                            <div className="relative flex-shrink-0">
                                <span className="text-3xl filter drop-shadow-sm transform group-hover:scale-110 transition-transform block">{selectedFriend.avatar}</span>
                                {selectedFriend.isOnline && (
                                    <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-[2.5px] border-card shadow-sm animate-pulse-slow"></span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <h2 className="font-bold text-base truncate leading-tight text-foreground group-hover:text-primary transition-colors">{selectedFriend.name}</h2>
                                <p className={`text-[11px] truncate leading-tight font-medium ${selectedFriend.isOnline ? 'text-green-600' : 'text-muted-foreground'}`}>
                                    {selectedFriend.isOnline ? '🟢 متصل الآن' : selectedFriend.lastSeen ? `ظهر ${messageTimeAgo(selectedFriend.lastSeen)}` : 'غير متصل'}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 min-w-0 p-2">
                            <h2 className="font-bold text-lg animate-pulse text-muted-foreground">جاري التوصيل...</h2>
                        </div>
                    )}

                    <div className="flex items-center gap-1">
                        <button
                            onClick={() => loadMessages(friendId!)}
                            className={`btn-icon w-10 h-10 rounded-full bg-muted/50 hover:bg-primary/10 hover:text-primary transition-all flex items-center justify-center ${isLoading ? 'animate-spin' : 'hover:rotate-180'}`}
                            disabled={isLoading}
                            title="تحديث المحادثة"
                        >
                            🔄
                        </button>
                    </div>
                </div>
            </header>

            {/* Error Message */}
            {error && (
                <div className="absolute top-24 left-4 right-4 z-40 flex justify-center pointer-events-none">
                    <div className="bg-destructive/90 backdrop-blur text-white px-4 py-2 rounded-2xl shadow-lg text-sm font-bold animate-bounce-in flex items-center gap-2 pointer-events-auto">
                        <span>❌ {error}</span>
                        <button onClick={() => setError(null)} className="ml-2 opacity-80 hover:opacity-100">✕</button>
                    </div>
                </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-4 scroll-smooth bg-gradient-to-b from-background to-muted/20">
                <div className="max-w-md mx-auto w-full min-h-full flex flex-col justify-end pb-32">
                    {isLoading && messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center flex-1 py-12 opacity-50">
                            <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mb-4"></div>
                            <p className="text-sm font-medium text-muted-foreground">جاري جلب الرسائل...</p>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center flex-1 py-12 text-center animate-fade-in">
                            <div className="w-28 h-28 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse ring-4 ring-background shadow-xl">
                                <span className="text-6xl filter drop-shadow-md">👋</span>
                            </div>
                            <h3 className="text-2xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">بداية رائعة!</h3>
                            <p className="text-muted-foreground text-sm max-w-[240px] leading-relaxed mb-8">
                                هذه بداية محادثتك مع <span className="font-bold text-foreground">{selectedFriend?.name}</span>. قل مرحباً!
                            </p>
                            <button
                                onClick={() => handleQuickReply('👋 مرحباً!')}
                                className="btn-primary px-8 py-3 rounded-full shadow-lg shadow-primary/25 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all"
                            >
                                👋 إرسال "مرحباً"
                            </button>
                        </div>
                    ) : (
                        messages.map((msg, i) => {
                            const isMe = msg.senderId === userId;
                            const showDate = i === 0 ||
                                new Date(msg.timestamp).toDateString() !== new Date(messages[i - 1].timestamp).toDateString();

                            return (
                                <React.Fragment key={msg.id}>
                                    {showDate && (
                                        <div className="flex justify-center my-6 sticky top-2 z-10 opacity-90 pointer-events-none">
                                            <span className="bg-card/80 backdrop-blur border text-muted-foreground text-[10px] px-3 py-1 rounded-full font-bold shadow-sm">
                                                {new Date(msg.timestamp).toLocaleDateString('ar', { weekday: 'long', day: 'numeric', month: 'short' })}
                                            </span>
                                        </div>
                                    )}
                                    <div className={`flex w-full ${isMe ? 'justify-start' : 'justify-end'} animate-in slide-in-from-bottom-2 duration-300`}>
                                        <div
                                            className={`max-w-[85%] px-4 py-2.5 shadow-sm transform transition-transform hover:scale-[1.01] ${isMe
                                                ? 'bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-2xl rounded-tr-sm'
                                                : 'bg-card border border-border/50 text-card-foreground rounded-2xl rounded-tl-sm'
                                                } ${msg.type === 'game-invite' ? 'ring-2 ring-yellow-400/50 bg-yellow-50 dark:bg-yellow-900/20' : ''}`}
                                        >
                                            {msg.type === 'game-invite' && (
                                                <div className="flex items-center gap-2 text-xs font-bold text-yellow-600 dark:text-yellow-400 mb-1 border-b border-yellow-200 dark:border-yellow-800 pb-1">
                                                    <span>🎮</span> دعوة للعب
                                                </div>
                                            )}
                                            <div className="text-[15px] whitespace-pre-wrap leading-relaxed break-words">{msg.content}</div>

                                            {/* Game Join Button */}
                                            {msg.type === 'game-invite' && msg.gameType && (
                                                <button
                                                    onClick={() => {
                                                        playClick();
                                                        navigate(msg.gameType!);
                                                    }}
                                                    className="mt-2 w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold py-2 px-4 rounded-xl shadow-md transform active:scale-95 transition-all flex items-center justify-center gap-2"
                                                >
                                                    <span>🎮</span> العب الآن
                                                </button>
                                            )}

                                            <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                                <span>{new Date(msg.timestamp).toLocaleTimeString('ar', { hour: 'numeric', minute: '2-digit' })}</span>
                                                {isMe && <span>{msg.read ? '✓✓' : '✓'}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </React.Fragment>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} className="h-4" />
                </div>
            </div>

            {/* Quick Replies Area - Fixed above input */}
            <div className={`fixed bottom-[72px] left-0 right-0 z-50 transition-all duration-300 ${showQuickReplies ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
                {showQuickReplies && (
                    <div className="max-w-md mx-auto px-4 pb-2">
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide bg-card/80 backdrop-blur-md p-2 rounded-2xl border shadow-lg">
                            {QUICK_REPLIES.map((reply, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleQuickReply(reply)}
                                    disabled={isSending}
                                    className="flex-shrink-0 px-4 py-2 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary rounded-xl text-sm font-bold transition-colors whitespace-nowrap active:scale-95"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area - STRICTLY FIXED BOTTOM */}
            <div className="fixed bottom-0 left-0 right-0 bg-card border-t z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.1)] pb-safe">
                <div className="max-w-md mx-auto w-full p-3 flex items-end gap-2">
                    <button
                        onClick={() => setShowQuickReplies(!showQuickReplies)}
                        className={`btn-icon w-10 h-10 rounded-full flex-shrink-0 transition-colors ${showQuickReplies ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                        title="ردود سريعة"
                    >
                        ⚡
                    </button>

                    <div className="flex-1 bg-muted/30 rounded-2xl border focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20 transition-all flex items-center min-h-[44px]">
                        <textarea
                            ref={inputRef as any}
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                            onKeyDown={e => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="اكتب رسالة..."
                            className="bg-transparent border-none w-full px-4 py-3 max-h-32 focus:ring-0 resize-none overflow-hidden text-base leading-snug"
                            dir="auto"
                            rows={1}
                            style={{ minHeight: '44px' }}
                            disabled={isSending}
                        />
                    </div>

                    <button
                        onClick={handleSend}
                        disabled={!newMessage.trim() || isSending}
                        className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all transform ${!newMessage.trim() && !isSending ? 'bg-muted text-muted-foreground opacity-50 cursor-not-allowed' : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 active:scale-95 shadow-md'}`}
                    >
                        {isSending ? (
                            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            // Send Icon
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 ml-0.5">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MessagesPage;
