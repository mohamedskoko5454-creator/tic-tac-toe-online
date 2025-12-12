/**
 * Friends Page - Improved Version
 * 
 * Manage friends with better UI and demo codes
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { playClick, playPop, playCoin, playJoin } from '../services/soundService';
import {
    Friend,
    getFriends,
    getMyFriendCode,
    addFriend,
    removeFriend,
    findPlayerByCode,
    DEMO_CODES,
} from '../services/friendsService';
import { sendMessage } from '../services/messagingService';
import { toast } from '@/components/ui/use-toast';

const FriendsPage: React.FC = () => {
    const navigate = useNavigate();

    const [friends, setFriends] = useState<Friend[]>([]);
    const [myCode, setMyCode] = useState('');
    const [searchCode, setSearchCode] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchResult, setSearchResult] = useState<{ name: string; avatar: string; code: string } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [showCode, setShowCode] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showDemoCodes, setShowDemoCodes] = useState(false);

    // Load friends and code
    useEffect(() => {
        setFriends(getFriends());
        setMyCode(getMyFriendCode());
    }, []);

    /**
     * Search for player by code
     */
    const handleSearch = async () => {
        const code = searchCode.trim().toUpperCase();

        if (code.length < 6) {
            setError('الكود يجب أن يكون 8 أحرف على الأقل');
            return;
        }

        if (code === myCode) {
            setError('لا يمكنك إضافة نفسك! 😄');
            return;
        }

        // Check if already friends
        if (friends.some(f => f.friendCode === code)) {
            setError('هذا اللاعب صديقك بالفعل!');
            return;
        }

        setIsSearching(true);
        setError(null);
        setSuccess(null);
        setSearchResult(null);
        playClick();

        try {
            const result = await findPlayerByCode(code);
            if (result) {
                setSearchResult(result);
                playPop();
            } else {
                setError('لم يتم العثور على لاعب بهذا الكود');
            }
        } catch {
            setError('حدث خطأ أثناء البحث');
        } finally {
            setIsSearching(false);
        }
    };

    /**
     * Add friend from search result
     */
    const handleAddFriend = async () => {
        if (!searchResult) return;

        try {
            const newFriend = await addFriend({
                name: searchResult.name,
                avatar: searchResult.avatar,
                friendCode: searchResult.code,
                userId: (searchResult as any).userId,
            });

            if (newFriend) {
                setFriends(prev => [...prev, newFriend]);
                setSearchResult(null);
                setSearchCode('');
                setSuccess(`تمت إضافة ${newFriend.name} بنجاح! 🎉`);
                playJoin();

                // Send a welcome message automatically
                await sendMessage(newFriend.id, 'مرحباً! لقد أضفتك للأصدقاء 👋', 'text');
            }

            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            setError(err.message || 'فشل إضافة الصديق');
        }
    };

    /**
     * Use demo code
     */
    const useDemoCode = (code: string) => {
        setSearchCode(code);
        setShowDemoCodes(false);
        playClick();
    };

    /**
     * Remove friend
     */
    const handleRemoveFriend = async (friendId: string, friendName: string) => {
        if (confirm(`هل أنت متأكد من حذف ${friendName} من قائمة الأصدقاء؟`)) {
            playClick();
            await removeFriend(friendId);
            setFriends(prev => prev.filter(f => f.id !== friendId));
            toast({
                title: "تم الحذف",
                description: `تم إزالة ${friendName} من الأصدقاء`,
                duration: 2000,
            });
        }
    };

    /**
     * Copy friend code
     */
    const handleCopyCode = () => {
        navigator.clipboard.writeText(myCode);
        setCopied(true);
        playCoin();
        toast({
            title: "تم النسخ!",
            description: "تم نسخ كود الصداقة للنشر",
            duration: 2000,
        });
        setTimeout(() => setCopied(false), 2000);
    };

    /**
     * Share code
     */
    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'العب معي!',
                    text: `أضفني كصديق في لعبة الألعاب! كود صداقتي هو: ${myCode}`,
                });
                playPop();
            } catch {
                handleCopyCode();
            }
        } else {
            handleCopyCode();
        }
    };

    /**
     * Invite friend to game (Sends message + Navigates)
     */
    const inviteToGame = async (friend: Friend, gamePath: string, gameName: string, gameEmoji: string) => {
        playClick();

        // Show immediate feedback
        toast({
            title: "جاري الإرسال...",
            description: `دعوة ${friend.name} للعب ${gameName}`,
            duration: 1500,
        });

        try {
            // Send actual invite message
            await sendMessage(
                friend.id,
                `🎮 دعوة للعب ${gameName} ${gameEmoji}\nهل تقبل التحدي؟`,
                'game-invite',
                gamePath
            );

            // Navigate to game
            navigate(gamePath);
        } catch (e) {
            console.error('Invite failed', e);
            // Navigate anyway
            navigate(gamePath);
        }
    };

    return (
        <div className="min-h-screen bg-background pb-32">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b shadow-sm px-4 py-3 pt-safe transition-all">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/profile" className="btn-icon w-10 h-10 rounded-full bg-muted/50 hover:bg-muted flex items-center justify-center transition-all" onClick={() => playClick()}>←</Link>
                    <div className="text-center">
                        <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">الأصدقاء</h1>
                        <p className="text-[10px] text-muted-foreground font-medium">{friends.length} صديق</p>
                    </div>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 space-y-6">

                {/* My Code Section */}
                <div className="bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-3xl p-1 border border-primary/10 shadow-sm animate-slide-up">
                    <div className="bg-card/80 backdrop-blur-sm rounded-[20px] p-5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">🔑</span>
                                <div>
                                    <h2 className="font-bold text-base">كود الصداقة الخاص بك</h2>
                                    <p className="text-xs text-muted-foreground">شارك هذا الكود لإضافة أصدقاء</p>
                                </div>
                            </div>
                            <button
                                onClick={handleShare}
                                className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:scale-110 transition-transform"
                            >
                                📤
                            </button>
                        </div>

                        <div
                            onClick={handleCopyCode}
                            className="bg-muted/50 rounded-2xl p-4 text-center border-2 border-dashed border-primary/20 cursor-pointer hover:bg-primary/5 hover:border-primary/40 transition-all active:scale-[0.98]"
                        >
                            <p className="text-3xl font-mono font-black tracking-widest text-primary animate-pulse-slow">
                                {myCode}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-2 font-medium">
                                {copied ? '✅ تم النسخ!' : 'اضغط للنسخ'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Add Friend Section */}
                <div className="space-y-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <div className="flex items-center justify-between px-1">
                        <h3 className="font-bold text-lg">إضافة صديق جديد</h3>
                        <button
                            onClick={() => setShowDemoCodes(!showDemoCodes)}
                            className="text-xs text-primary font-bold hover:underline"
                        >
                            {showDemoCodes ? 'إخفاء المقترحات' : '✨ مقترحات'}
                        </button>
                    </div>

                    <div className="relative">
                        <input
                            type="text"
                            value={searchCode}
                            onChange={(e) => {
                                setSearchCode(e.target.value.toUpperCase());
                                setError(null);
                                setSuccess(null);
                            }}
                            placeholder="أدخل كود الصديق (مثال: AB12CD)"
                            className="w-full bg-card border-2 border-border/50 focus:border-primary/50 text-center font-mono text-lg tracking-widest py-4 rounded-2xl shadow-sm outline-none transition-all"
                            maxLength={8}
                            dir="ltr"
                        />
                        <button
                            onClick={handleSearch}
                            disabled={isSearching || searchCode.length < 6}
                            className="absolute right-2 top-2 bottom-2 aspect-square bg-primary text-primary-foreground rounded-xl flex items-center justify-center disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground transition-all hover:scale-105 active:scale-95 shadow-md"
                        >
                            {isSearching ? <span className="animate-spin">⌛</span> : '🔍'}
                        </button>
                    </div>

                    {/* Feedback Messages */}
                    {error && (
                        <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-xl text-center font-medium animate-in slide-in-from-top-2">
                            ⚠️ {error}
                        </div>
                    )}
                    {success && (
                        <div className="bg-green-500/10 text-green-600 text-sm p-3 rounded-xl text-center font-medium animate-in slide-in-from-top-2">
                            ✅ {success}
                        </div>
                    )}

                    {/* Search Result Card */}
                    {searchResult && (
                        <div className="bg-card border-2 border-primary/20 rounded-2xl p-4 flex items-center justify-between gap-4 animate-in zoom-in-95 duration-200 shadow-md">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-2xl shadow-inner">
                                    {searchResult.avatar}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="font-bold truncate">{searchResult.name}</h4>
                                    <p className="text-xs text-muted-foreground font-mono">{searchResult.code}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleAddFriend}
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
                            >
                                إضافة +
                            </button>
                        </div>
                    )}

                    {/* Demo Codes suggestions */}
                    {showDemoCodes && (
                        <div className="bg-card/50 rounded-2xl p-4 border border-border/50 animate-in fade-in slide-in-from-top-4">
                            <p className="text-xs text-muted-foreground mb-3 font-medium">لاعبون مقترحون (بوتات تجريبية):</p>
                            <div className="flex flex-wrap gap-2">
                                {DEMO_CODES.map((demo) => (
                                    <button
                                        key={demo.code}
                                        onClick={() => useDemoCode(demo.code)}
                                        className="bg-background border hover:border-primary/50 px-3 py-1.5 rounded-lg text-xs font-mono transition-all active:scale-95 flex items-center gap-2"
                                    >
                                        <span>{demo.code}</span>
                                        <span className="opacity-50">|</span>
                                        <span>{demo.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <hr className="border-border/50 border-dashed my-6" />

                {/* Friends List */}
                <div className="space-y-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                    <h3 className="font-bold text-lg px-1">قائمة الأصدقاء</h3>

                    {friends.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center opacity-70">
                            <div className="w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mb-4 text-4xl grayscale">
                                👥
                            </div>
                            <p className="font-medium">لا يوجد أصدقاء بعد</p>
                            <p className="text-sm text-muted-foreground mt-1 max-w-[200px]">أضف أصدقاءك للعب والدردشة معهم!</p>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {friends.map((friend) => (
                                <div key={friend.id} className="group bg-card hover:bg-muted/30 border border-border/50 rounded-2xl p-4 transition-all hover:shadow-md hover:scale-[1.01]">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="relative">
                                            <span className="text-4xl filter drop-shadow-sm group-hover:scale-110 transition-transform block">{friend.avatar}</span>
                                            {friend.isOnline && (
                                                <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-card"></span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-lg truncate">{friend.name}</h4>
                                            <p className={`text-xs ${friend.isOnline ? 'text-green-600 font-medium' : 'text-muted-foreground'}`}>
                                                {friend.isOnline ? 'متصل الآن' : 'غير متصل'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Link
                                                to={`/messages/${friend.id}`}
                                                className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-all active:scale-90"
                                                title="محادثة"
                                            >
                                                💬
                                            </Link>
                                            <button
                                                onClick={() => handleRemoveFriend(friend.id, friend.name)}
                                                className="w-9 h-9 rounded-full bg-muted text-muted-foreground flex items-center justify-center hover:bg-destructive/10 hover:text-destructive transition-all active:scale-90 opacity-0 group-hover:opacity-100"
                                                title="حذف"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </div>

                                    {/* Quick Actions */}
                                    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                                        <button
                                            onClick={() => inviteToGame(friend, '/xo', 'إكس أو', '❌⭕')}
                                            className="flex-shrink-0 bg-secondary/50 hover:bg-secondary text-secondary-foreground px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                                        >
                                            <span>❌⭕</span> إكس أو
                                        </button>
                                        <button
                                            onClick={() => inviteToGame(friend, '/connect4', 'توصيل 4', '🔴🟡')}
                                            className="flex-shrink-0 bg-secondary/50 hover:bg-secondary text-secondary-foreground px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                                        >
                                            <span>🔴🟡</span> توصيل 4
                                        </button>
                                        <button
                                            onClick={() => inviteToGame(friend, '/rps', 'حجرة ورقة', '✊✋')}
                                            className="flex-shrink-0 bg-secondary/50 hover:bg-secondary text-secondary-foreground px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                                        >
                                            <span>✊✋</span> حجرة ورقة
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default FriendsPage;
