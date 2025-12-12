/**
 * Profile Page
 * 
 * Shows user stats, achievements, and settings
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { playClick, playPop } from '../services/soundService';
import { getTotalCoins } from '../services/dailyChallengesService';
import Achievements from '../components/Achievements';
import StatsCharts from '../components/StatsCharts';

const ProfilePage: React.FC = () => {
    const { profile } = useAuth();
    const { currentTheme, setTheme, themes } = useTheme();
    const navigate = useNavigate();

    const [totalCoins, setTotalCoins] = useState(0);
    const [showAchievements, setShowAchievements] = useState(false);
    const [showCharts, setShowCharts] = useState(false);

    useEffect(() => {
        setTotalCoins(getTotalCoins());
    }, []);

    const playerName = profile?.player_name || localStorage.getItem('playerName') || 'لاعب';
    const isGuest = !profile || profile.id.startsWith('local-');

    const stats = {
        games: profile?.games_played || 0,
        wins: profile?.wins || 0,
        losses: profile?.losses || 0,
        draws: profile?.draws || 0,
        streak: profile?.current_streak || 0,
        bestStreak: profile?.best_streak || 0,
    };

    const winRate = stats.games > 0 ? Math.round((stats.wins / stats.games) * 100) : 0;

    return (
        <div className="min-h-screen bg-background page-scroll">
            {/* Compact Header */}
            <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-lg border-b-2 border-primary/20 px-4 py-2">
                <div className="max-w-lg mx-auto flex items-center justify-between">
                    <Link to="/" onClick={() => playClick()} className="text-xl">
                        ←
                    </Link>
                    <h1 className="text-lg font-bold">الملف الشخصي</h1>
                    <Link to="/settings" onClick={() => playClick()} className="text-xl">
                        ⚙️
                    </Link>
                </div>
            </header>

            <main className="max-w-lg mx-auto p-3 relative z-10">
                {/* Profile Card - Compact */}
                <div className="card-cartoon p-4 text-center mb-3">
                    {/* Avatar + Name inline */}
                    <div className="flex items-center justify-center gap-3 mb-3">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl border-2 border-white shadow-lg">
                            {profile?.avatar || '👤'}
                        </div>
                        <div className="text-right">
                            <h2 className="text-xl font-bold">{playerName}</h2>
                            {isGuest && (
                                <p className="text-xs text-amber-500">حساب ضيف</p>
                            )}
                            <span className="inline-block bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                                المستوى {Math.floor(stats.wins / 5) + 1}
                            </span>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-2">
                        <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-2">
                            <p className="text-xl font-black text-blue-500">{stats.games}</p>
                            <p className="text-[10px] text-muted-foreground">مباريات</p>
                        </div>
                        <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-2">
                            <p className="text-xl font-black text-green-500">{stats.wins}</p>
                            <p className="text-[10px] text-muted-foreground">انتصارات</p>
                        </div>
                        <div className="bg-amber-100 dark:bg-amber-900/30 rounded-lg p-2">
                            <p className="text-xl font-black text-amber-500">{winRate}%</p>
                            <p className="text-[10px] text-muted-foreground">معدل الفوز</p>
                        </div>
                    </div>
                </div>

                {/* Action Cards - 4 columns */}
                <div className="grid grid-cols-4 gap-2 mb-3">
                    {/* Coins */}
                    <Link
                        to="/wheel"
                        onClick={() => playClick()}
                        className="card-cartoon p-2 text-center active:scale-95 transition-transform"
                    >
                        <span className="text-2xl block">🪙</span>
                        <p className="text-xs font-bold text-amber-500">{totalCoins}</p>
                    </Link>

                    {/* Achievements */}
                    {profile && (
                        <button
                            onClick={() => { playClick(); setShowAchievements(true); }}
                            className="card-cartoon p-2 text-center active:scale-95 transition-transform"
                        >
                            <span className="text-2xl block">🏆</span>
                            <p className="text-xs font-bold">الإنجازات</p>
                        </button>
                    )}

                    {/* Stats */}
                    {profile && (
                        <button
                            onClick={() => { playClick(); setShowCharts(true); }}
                            className="card-cartoon p-2 text-center active:scale-95 transition-transform"
                        >
                            <span className="text-2xl block">📊</span>
                            <p className="text-xs font-bold">الإحصاء</p>
                        </button>
                    )}

                    {/* Messages */}
                    <Link
                        to="/messages"
                        onClick={() => playClick()}
                        className="card-cartoon p-2 text-center active:scale-95 transition-transform"
                    >
                        <span className="text-2xl block">💬</span>
                        <p className="text-xs font-bold">الرسائل</p>
                    </Link>

                    {/* Friends */}
                    <Link
                        to="/friends"
                        onClick={() => playClick()}
                        className="card-cartoon p-2 text-center active:scale-95 transition-transform"
                    >
                        <span className="text-2xl block">👥</span>
                        <p className="text-xs font-bold">الأصدقاء</p>
                    </Link>
                </div>

                {/* Theme Selection - Compact */}
                <div className="card-cartoon p-3 mb-3">
                    <h3 className="font-bold text-sm mb-2 flex items-center gap-1">
                        <span>🎨</span> اختر الثيم
                    </h3>
                    <div className="grid grid-cols-4 gap-1.5">
                        {themes.map(theme => (
                            <button
                                key={theme.name}
                                onClick={() => { playClick(); setTheme(theme.name); }}
                                className={`p-2 rounded-lg text-center transition-all ${currentTheme.name === theme.name
                                    ? 'bg-primary text-white'
                                    : 'bg-muted'
                                    }`}
                            >
                                <span className="text-lg">{theme.emoji}</span>
                                <p className="text-[9px] mt-0.5">{theme.label}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-2 gap-2 pb-20">
                    <Link
                        to="/challenges"
                        onClick={() => playClick()}
                        className="card-cartoon p-3 flex items-center gap-2 active:scale-95 transition-transform"
                    >
                        <span className="text-xl">🎯</span>
                        <span className="font-bold text-sm">التحديات</span>
                    </Link>
                    <Link
                        to="/settings"
                        onClick={() => playClick()}
                        className="card-cartoon p-3 flex items-center gap-2 active:scale-95 transition-transform"
                    >
                        <span className="text-xl">⚙️</span>
                        <span className="font-bold text-sm">الإعدادات</span>
                    </Link>
                </div>
            </main>

            {/* Modals */}
            {profile && (
                <>
                    <Achievements
                        profile={profile}
                        isOpen={showAchievements}
                        onClose={() => setShowAchievements(false)}
                    />
                    <StatsCharts
                        profile={profile}
                        isOpen={showCharts}
                        onClose={() => setShowCharts(false)}
                    />
                </>
            )}
        </div>
    );
};

export default ProfilePage;

