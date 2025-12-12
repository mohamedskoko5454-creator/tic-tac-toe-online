/**
 * Saadoun Hub
 * 
 * Main landing page showing all available games
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playCoin } from '../services/soundService';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getDailyChallenges, getTotalCoins, getTimeRemaining } from '../services/dailyChallengesService';
import { getFriends } from '../services/friendsService';

interface GameCard {
    id: string;
    name: string;
    nameAr: string;
    description: string;
    emoji: string;
    color: string;
    route: string;
    isNew?: boolean;
    isHot?: boolean;
    players: string;
    category: 'solo' | 'multiplayer' | 'party' | 'brain';
}

const games: GameCard[] = [
    // ألعاب جماعية
    {
        id: 'xo',
        name: 'Tic Tac Toe',
        nameAr: 'إكس أو',
        description: 'العب ضد صديق أو الكمبيوتر',
        emoji: '❌⭕',
        color: 'from-blue-500 to-purple-500',
        route: '/xo',
        players: '2 لاعب',
        category: 'multiplayer',
        isHot: true,
    },
    {
        id: 'truth-dare',
        name: 'Truth or Dare',
        nameAr: 'صراحة أو جرأة',
        description: 'دوّر الزجاجة واختر!',
        emoji: '🍾',
        color: 'from-pink-500 to-red-500',
        route: '/truth-dare',
        players: '2-12 لاعب',
        category: 'party',
        isHot: true,
    },
    {
        id: 'spy',
        name: 'Spy Game',
        nameAr: 'الجاسوس',
        description: 'اكتشف من هو الجاسوس!',
        emoji: '🕵️',
        color: 'from-gray-700 to-gray-900',
        route: '/spy',
        players: '3-12 لاعب',
        category: 'party',
    },
    {
        id: 'rps',
        name: 'Rock Paper Scissors',
        nameAr: 'حجر ورقة مقص',
        description: 'اللعبة الكلاسيكية!',
        emoji: '✊✋✌️',
        color: 'from-green-500 to-teal-500',
        route: '/rps',
        players: '1-2 لاعب',
        category: 'multiplayer',
    },
    {
        id: 'word-guess',
        name: 'Word Guess',
        nameAr: 'احزر الكلمة',
        description: 'اوصف الكلمة بدون قولها!',
        emoji: '🔤',
        color: 'from-yellow-500 to-orange-500',
        route: '/word-guess',
        players: '4+ لاعب',
        category: 'party',
    },
    // ألعاب فردية
    {
        id: 'memory',
        name: 'Memory Game',
        nameAr: 'لعبة الذاكرة',
        description: 'اعثر على الأزواج المتطابقة',
        emoji: '🧩',
        color: 'from-indigo-500 to-purple-500',
        route: '/memory',
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'reaction',
        name: 'Reaction Game',
        nameAr: 'سرعة رد الفعل',
        description: 'اختبر سرعة ردك!',
        emoji: '⚡',
        color: 'from-amber-500 to-red-500',
        route: '/reaction',
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'number-guess',
        name: 'Number Guess',
        nameAr: 'احزر الرقم',
        description: 'اكتشف الرقم السري!',
        emoji: '🔢',
        color: 'from-cyan-500 to-blue-500',
        route: '/number-guess',
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'quiz',
        name: 'Quiz Game',
        nameAr: 'اختبر معلوماتك',
        description: '3 أوضاع ممتعة!',
        emoji: '🧠',
        color: 'from-violet-500 to-purple-500',
        route: '/quiz',
        isHot: true,
        players: '1 لاعب',
        category: 'brain',
    },
    // ألعاب جديدة
    {
        id: 'song-guess',
        name: 'Song Guess',
        nameAr: 'احزر الأغنية',
        description: 'اختبر معرفتك بالأغاني!',
        emoji: '🎵',
        color: 'from-pink-500 to-rose-500',
        route: '/song-guess',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'math-race',
        name: 'Math Race',
        nameAr: 'سباق الرياضيات',
        description: 'حل المسائل بسرعة!',
        emoji: '🔢',
        color: 'from-orange-500 to-pink-500',
        route: '/math-race',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'color-match',
        name: 'Color Match',
        nameAr: 'طابق الألوان',
        description: 'لا تنخدع بالألوان!',
        emoji: '🎨',
        color: 'from-pink-400 to-purple-500',
        route: '/color-match',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'emoji-guess',
        name: 'Emoji Guess',
        nameAr: 'احزر الإيموجي',
        description: 'خمّن من الإيموجي!',
        emoji: '🤔',
        color: 'from-yellow-400 to-amber-500',
        route: '/emoji-guess',
        isNew: true,
        players: '1-4 لاعب',
        category: 'party',
    },
    {
        id: 'word-scramble',
        name: 'Word Scramble',
        nameAr: 'ترتيب الحروف',
        description: 'رتب الحروف المبعثرة!',
        emoji: '�',
        color: 'from-teal-500 to-cyan-500',
        route: '/word-scramble',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'hangman',
        name: 'Hangman',
        nameAr: 'الرجل المشنوق',
        description: 'خمّن الكلمة قبل فوات الأوان!',
        emoji: '😵',
        color: 'from-gray-500 to-slate-700',
        route: '/hangman',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'would-you-rather',
        name: 'Would You Rather',
        nameAr: 'هل تفضل',
        description: 'اختيارات صعبة!',
        emoji: '🤷',
        color: 'from-rose-500 to-pink-500',
        route: '/would-you-rather',
        isNew: true,
        players: '2+ لاعب',
        category: 'party',
    },
    {
        id: 'never-have-i',
        name: 'Never Have I Ever',
        nameAr: 'لم أفعل قط',
        description: 'اكتشف أسرار أصدقائك!',
        emoji: '🙈',
        color: 'from-purple-500 to-indigo-500',
        route: '/never-have-i-ever',
        isNew: true,
        players: '3+ لاعب',
        category: 'party',
    },
    {
        id: 'luck-games',
        name: 'Luck Games',
        nameAr: 'ألعاب الحظ',
        description: 'نرد، عملة، كرة سحرية 🎱',
        emoji: '🍀',
        color: 'from-green-400 to-emerald-600',
        route: '/luck-games',
        isNew: true,
        players: '1+ لاعب',
        category: 'party',
    },
    {
        id: 'snake',
        name: 'Snake',
        nameAr: 'الثعبان',
        description: 'اللعبة الكلاسيكية المحبوبة! 🐍',
        emoji: '🐍',
        color: 'from-green-600 to-emerald-900',
        route: '/snake',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: '2048',
        name: '2048',
        nameAr: '2048',
        description: 'ادمج الأرقام لتصل إلى 2048! 🔢',
        emoji: '🔢',
        color: 'from-yellow-400 to-orange-500',
        route: '/2048',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
    // Classic Board Games
    {
        id: 'domino',
        name: 'Domino',
        nameAr: 'الدومينو',
        description: 'اللعبة الكلاسيكية!',
        emoji: '🁡',
        color: 'from-amber-600 to-amber-800',
        route: '/domino',
        isNew: true,
        isHot: true,
        players: '1-2 لاعب',
        category: 'multiplayer',
    },
    {
        id: 'connect4',
        name: 'Connect 4',
        nameAr: 'كونكت 4',
        description: 'صل 4 قطع لتفوز!',
        emoji: '🔴',
        color: 'from-blue-600 to-blue-900',
        route: '/connect4',
        isNew: true,
        players: '1-2 لاعب',
        category: 'multiplayer',
    },
    {
        id: 'checkers',
        name: 'Checkers',
        nameAr: 'الداما',
        description: 'اقفز واكسب!',
        emoji: '⬛',
        color: 'from-amber-700 to-amber-900',
        route: '/checkers',
        isNew: true,
        players: '1-2 لاعب',
        category: 'multiplayer',
    },
    {
        id: 'uno',
        name: 'UNO',
        nameAr: 'أونو',
        description: 'تخلص من أوراقك!',
        emoji: '🃏',
        color: 'from-red-500 to-yellow-500',
        route: '/uno',
        isNew: true,
        isHot: true,
        players: '1-4 لاعب',
        category: 'party',
    },
    {
        id: 'chess',
        name: 'Chess',
        nameAr: 'الشطرنج',
        description: 'لعبة الملوك!',
        emoji: '♔',
        color: 'from-gray-700 to-gray-900',
        route: '/chess',
        isNew: true,
        isHot: true,
        players: '1-2 لاعب',
        category: 'brain',
    },
    // New Games
    {
        id: 'liars',
        name: 'Liars Game',
        nameAr: 'لعبة الكذابين',
        description: 'اكتشف الكذاب بينكم!',
        emoji: '🎭',
        color: 'from-red-600 to-orange-600',
        route: '/liars',
        isNew: true,
        isHot: true,
        players: '3-12 لاعب',
        category: 'party',
    },
    {
        id: 'guess-answer',
        name: 'Guess Answer',
        nameAr: 'خمن جوابهم',
        description: 'خمن إجابات أصدقائك!',
        emoji: '❓',
        color: 'from-purple-500 to-pink-600',
        route: '/guess-answer',
        isNew: true,
        isHot: true,
        players: '2-8 لاعب',
        category: 'party',
    },
    {
        id: 'speed-tap',
        name: 'Speed Tap',
        nameAr: 'لعبة السرعة',
        description: 'اضغط أسرع ما يمكن!',
        emoji: '⚡',
        color: 'from-yellow-500 to-red-600',
        route: '/speed-tap',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'color-tap',
        name: 'Color Tap',
        nameAr: 'لعبة الألوان',
        description: 'اضغط على اللون الصحيح!',
        emoji: '🎨',
        color: 'from-pink-500 to-purple-600',
        route: '/color-tap',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'quick-quiz',
        name: 'Quick Quiz',
        nameAr: 'الأسئلة السريعة',
        description: 'أجب أسرع واكسب أكثر!',
        emoji: '🧠',
        color: 'from-blue-500 to-indigo-600',
        route: '/quick-quiz',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'higher-lower',
        name: 'Higher Lower',
        nameAr: 'أعلى أو أقل',
        description: 'خمن الرقم التالي!',
        emoji: '🔢',
        color: 'from-green-500 to-blue-600',
        route: '/higher-lower',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'number-memory',
        name: 'Number Memory',
        nameAr: 'ذاكرة الأرقام',
        description: 'احفظ الأرقام واكتبها!',
        emoji: '🧠',
        color: 'from-purple-500 to-pink-600',
        route: '/number-memory',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'word-chain',
        name: 'Word Chain',
        nameAr: 'سلسلة الكلمات',
        description: 'كون أطول سلسلة!',
        emoji: '🔗',
        color: 'from-orange-500 to-red-600',
        route: '/word-chain',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'true-false',
        name: 'True False',
        nameAr: 'صح أم خطأ',
        description: 'هل العبارة صحيحة؟',
        emoji: '✓✗',
        color: 'from-green-500 to-red-500',
        route: '/true-false',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'whack-a-mole',
        name: 'Whack A Mole',
        nameAr: 'صيد الحيوانات',
        description: 'اضغط عليها قبل أن تختفي!',
        emoji: '🔨',
        color: 'from-amber-600 to-orange-700',
        route: '/whack-a-mole',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'flappy-bird',
        name: 'Flappy Bird',
        nameAr: 'طائر القفز',
        description: 'اضغط للقفز وتجنب الأنابيب!',
        emoji: '🐦',
        color: 'from-sky-400 to-blue-500',
        route: '/flappy-bird',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'space-shooter',
        name: 'Space Shooter',
        nameAr: 'حرب الفضاء',
        description: 'دافع عن المجرة!',
        emoji: '🚀',
        color: 'from-blue-600 to-indigo-800',
        route: '/space-shooter',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'piano-tiles',
        name: 'Piano Tiles',
        nameAr: 'عزف البيانو',
        description: 'لا تضغط على البلاط الأبيض!',
        emoji: '🎹',
        color: 'from-gray-800 to-black',
        route: '/piano-tiles',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'dino-run',
        name: 'Dino Runner',
        nameAr: 'الديناصور',
        description: 'اركض وتجاوز العقبات!',
        emoji: '🦖',
        color: 'from-emerald-600 to-green-700',
        route: '/dino-run',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'hiding-game',
        name: 'Where is it?',
        nameAr: 'أين هو؟',
        description: 'ابحث عن الشكل المختفي!',
        emoji: '🔎',
        color: 'from-purple-600 to-indigo-700',
        route: '/hiding-game',
        isNew: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'scratch-card',
        name: 'Scratch Card',
        nameAr: 'بطاقات الحظ',
        description: 'احك واربح!',
        emoji: '🎫',
        color: 'from-amber-500 to-yellow-600',
        route: '/scratch-card',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
    {
        id: 'match-pairs',
        name: 'Match Pairs',
        nameAr: 'التطابق',
        description: 'ابحث عن الأزواج!',
        emoji: '🎴',
        color: 'from-teal-500 to-cyan-600',
        route: '/match-pairs',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'emoji-puzzle',
        name: 'Emoji Puzzle',
        nameAr: 'لغز الإيموجي',
        description: 'خمّن من الإيموجي!',
        emoji: '🧩',
        color: 'from-purple-500 to-pink-600',
        route: '/emoji-puzzle',
        isNew: true,
        isHot: true,
        players: '1 لاعب',
        category: 'brain',
    },
    {
        id: 'reaction-time',
        name: 'Reaction Time',
        nameAr: 'سرعة الاستجابة',
        description: 'اختبر سرعتك!',
        emoji: '⚡',
        color: 'from-green-500 to-teal-600',
        route: '/reaction-time',
        isNew: true,
        players: '1 لاعب',
        category: 'solo',
    },
];

const categories = [
    { id: 'all', name: 'الكل', emoji: '🎮' },
    { id: 'hot', name: 'الأكثر شعبية', emoji: '🔥' },
    { id: 'new', name: 'جديد', emoji: '✨' },
    { id: 'party', name: 'حفلات', emoji: '🎉' },
    { id: 'brain', name: 'ذكاء', emoji: '🧠' },
    { id: 'solo', name: 'فردي', emoji: '👤' },
    { id: 'multiplayer', name: 'جماعي', emoji: '👥' },
    { id: 'board', name: 'الطاولة', emoji: '🎲' },
];

const GamesHub: React.FC = () => {
    const { currentTheme } = useTheme();
    const { profile } = useAuth();

    const [dailyData, setDailyData] = useState<{ completedCount: number; streak: number } | null>(null);
    const [coins, setCoins] = useState(0);
    const [friendsCount, setFriendsCount] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const data = getDailyChallenges();
        setDailyData({ completedCount: data.completedCount, streak: data.streak });
        setCoins(getTotalCoins());
        setFriendsCount(getFriends().length);
    }, []);

    const filteredGames = games.filter(game => {
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesName = game.name.toLowerCase().includes(query) || game.nameAr.includes(query);
            const matchesDescription = game.description.toLowerCase().includes(query);
            if (!matchesName && !matchesDescription) return false;
        }

        // Category filter
        if (selectedCategory === 'all') return true;
        if (selectedCategory === 'hot') return game.isHot;
        if (selectedCategory === 'new') return game.isNew;
        return game.category === selectedCategory;
    });

    return (
        <div className="min-h-screen bg-background pb-24">
            {/* Background decorations */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 right-10 text-8xl animate-float opacity-20">🎮</div>
                <div className="absolute bottom-40 left-5 text-6xl animate-bounce-subtle opacity-15">🎲</div>
            </div>

            {/* Header - Enhanced Design */}
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-xl border-b border-border/50 shadow-sm">
                <div className="max-w-2xl mx-auto p-3">
                    <div className="flex items-center justify-between">
                        {/* Logo & Title */}
                        <div className="flex items-center gap-2">
                            <div className="w-11 h-11 rounded-xl overflow-hidden shadow-lg">
                                <img src="/logo.png" alt="Saadoun Hub" className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <h1 className="app-logo text-lg">
                                    Saadoun Hub
                                </h1>
                                <p className="text-[10px] text-muted-foreground -mt-0.5">مركز الألعاب العربي ⭐</p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                            {/* Daily Reward Button */}
                            <Link
                                to="/wheel"
                                onClick={() => playClick()}
                                className="relative group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg shadow-lg group-hover:scale-110 transition-all">
                                    🎁
                                </div>
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full" />
                            </Link>

                            {/* Messages */}
                            <Link
                                to="/messages"
                                onClick={() => playClick()}
                                className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center text-lg border border-blue-500/30 hover:scale-110 hover:bg-blue-500/30 transition-all"
                            >
                                💬
                            </Link>

                            {/* Coins display */}
                            <Link
                                to="/shop"
                                onClick={() => playClick()}
                                className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-amber-900 px-3 py-1.5 rounded-full font-bold shadow-lg shadow-amber-500/30 hover:scale-105 hover:shadow-amber-500/50 transition-all"
                            >
                                <span className="text-lg drop-shadow-sm">💰</span>
                                <span className="text-sm font-black">{coins.toLocaleString()}</span>
                            </Link>

                            {/* Profile link */}
                            <Link
                                to="/profile"
                                onClick={() => playClick()}
                                className="w-11 h-11 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-xl border-2 border-white/20 hover:scale-110 hover:border-primary/50 transition-all shadow-lg"
                            >
                                {profile?.avatar || '👤'}
                            </Link>
                        </div>
                    </div>

                    {/* Search Bar - Optional */}
                    <div className="mt-3 relative">
                        <input
                            type="text"
                            placeholder="🔍 ابحث عن لعبة..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full px-4 py-2.5 pl-10 rounded-xl bg-muted/50 border border-border/50 focus:border-primary/50 focus:bg-card outline-none transition-all text-sm"
                        />
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-2xl mx-auto p-4 relative z-10">
                {/* Welcome message */}
                <div className="text-center mb-4 animate-fade-in">
                    <p className="text-xl text-foreground">
                        {profile ? (
                            <>مرحباً <span className="font-bold text-primary">{profile.player_name}</span>! 👋</>
                        ) : (
                            <>مرحباً بك في Saadoun Hub! 🎉</>
                        )}
                    </p>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-6 gap-2 mb-6">
                    {/* Daily Challenges */}
                    <Link
                        to="/challenges"
                        onClick={() => playClick()}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30 border-2 border-orange-300/50 hover:scale-105 transition-transform"
                    >
                        <span className="text-2xl">🎯</span>
                        <span className="text-xs font-bold text-orange-700 dark:text-orange-300">تحديات</span>
                    </Link>

                    {/* Lucky Wheel */}
                    <Link
                        to="/wheel"
                        onClick={() => playClick()}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 border-2 border-yellow-300/50 hover:scale-105 transition-transform"
                    >
                        <span className="text-2xl">🎡</span>
                        <span className="text-xs font-bold text-yellow-700 dark:text-yellow-300">العجلة</span>
                    </Link>

                    {/* Shop */}
                    <Link
                        to="/shop"
                        onClick={() => playClick()}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border-2 border-purple-300/50 hover:scale-105 transition-transform"
                    >
                        <span className="text-2xl">🛒</span>
                        <span className="text-xs font-bold text-purple-700 dark:text-purple-300">المتجر</span>
                    </Link>

                    {/* Community */}
                    <Link
                        to="/community"
                        onClick={() => playClick()}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gradient-to-br from-green-100 to-teal-100 dark:from-green-900/30 dark:to-teal-900/30 border-2 border-green-300/50 hover:scale-105 transition-transform"
                    >
                        <span className="text-2xl">🌍</span>
                        <span className="text-xs font-bold text-green-700 dark:text-green-300">المجتمع</span>
                    </Link>

                    {/* Friends */}
                    <Link
                        to="/friends"
                        onClick={() => playClick()}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 border-2 border-blue-300/50 hover:scale-105 transition-transform"
                    >
                        <span className="text-2xl">👥</span>
                        <span className="text-xs font-bold text-blue-700 dark:text-blue-300">أصدقاء</span>
                    </Link>

                    {/* Settings */}
                    <Link
                        to="/settings"
                        onClick={() => playClick()}
                        className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-gradient-to-br from-gray-100 to-slate-100 dark:from-gray-900/30 dark:to-slate-900/30 border-2 border-gray-300/50 hover:scale-105 transition-transform"
                    >
                        <span className="text-2xl">⚙️</span>
                        <span className="text-xs font-bold text-gray-700 dark:text-gray-300">إعدادات</span>
                    </Link>
                </div>

                {/* Category Filter */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => { playClick(); setSelectedCategory(cat.id); }}
                            className={`flex-shrink-0 flex items-center gap-1 px-4 py-2 rounded-full font-bold transition-all ${selectedCategory === cat.id
                                ? 'bg-primary text-white scale-105'
                                : 'bg-card border-2 border-border hover:bg-muted'
                                }`}
                        >
                            <span>{cat.emoji}</span>
                            <span className="text-sm">{cat.name}</span>
                        </button>
                    ))}
                </div>

                {/* Section title */}
                <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">🎮</span>
                    <h2 className="text-xl font-bold text-foreground">الألعاب</h2>
                    <span className="text-muted-foreground">({filteredGames.length})</span>
                </div>

                {/* Games grid */}
                <div className="grid grid-cols-2 gap-4">
                    {filteredGames.map((game, index) => (
                        <Link
                            key={game.id}
                            to={game.route}
                            onClick={() => playClick()}
                            className="group relative animate-fade-in"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            <div className={`
                                relative overflow-hidden rounded-3xl
                                bg-gradient-to-br ${game.color}
                                p-4 h-36
                                border-4 border-white/30
                                shadow-xl
                                transform transition-all duration-300
                                hover:scale-105 hover:-rotate-1
                                active:scale-95
                            `}>
                                {/* Emoji background */}
                                <div className="absolute -right-4 -bottom-4 text-6xl opacity-30 group-hover:scale-110 transition-transform">
                                    {game.emoji.split('').slice(0, 2).join('')}
                                </div>

                                {/* Content */}
                                <div className="relative z-10 h-full flex flex-col">
                                    <div className="text-3xl mb-2 transform group-hover:scale-110 transition-transform">
                                        {game.emoji}
                                    </div>
                                    <h3 className="text-white font-bold text-lg leading-tight">
                                        {game.nameAr}
                                    </h3>
                                    <p className="text-white/80 text-xs mt-1">
                                        {game.description}
                                    </p>
                                    <div className="mt-auto">
                                        <span className="text-white/90 text-xs bg-white/20 px-2 py-0.5 rounded-full">
                                            👥 {game.players}
                                        </span>
                                    </div>
                                </div>

                                {/* New badge */}
                                {game.isNew && (
                                    <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                                        جديد!
                                    </div>
                                )}

                                {/* Hot badge */}
                                {game.isHot && !game.isNew && (
                                    <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                                        🔥 شائع
                                    </div>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default GamesHub;
