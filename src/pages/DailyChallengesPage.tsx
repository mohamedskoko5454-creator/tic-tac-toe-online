/**
 * Daily Challenges Page - Enhanced Version
 * 
 * View and complete daily challenges with real-time updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playCoin, playAchievement } from '../services/soundService';
import {
    getDailyChallenges,
    getTimeRemaining,
    getTotalCoins,
    getGameStats,
    DailyData,
    Challenge,
    GameStats,
} from '../services/dailyChallengesService';

const DailyChallengesPage: React.FC = () => {
    const [data, setData] = useState<DailyData | null>(null);
    const [stats, setStats] = useState<GameStats | null>(null);
    const [timeRemaining, setTimeRemaining] = useState('');
    const [totalCoins, setTotalCoins] = useState(0);
    const [showReward, setShowReward] = useState<{ challenge: Challenge; amount: number } | null>(null);

    // Load challenges and stats
    const loadData = useCallback(() => {
        setData(getDailyChallenges());
        setStats(getGameStats());
        setTotalCoins(getTotalCoins());
    }, []);

    useEffect(() => {
        loadData();

        // Poll for updates every 5 seconds
        const interval = setInterval(loadData, 5000);
        return () => clearInterval(interval);
    }, [loadData]);

    // Update timer
    useEffect(() => {
        const updateTimer = () => setTimeRemaining(getTimeRemaining());
        updateTimer();
        const interval = setInterval(updateTimer, 60000);
        return () => clearInterval(interval);
    }, []);

    if (!data) return null;

    const completedAll = data.completedCount === 3;

    return (
        <div className="min-h-screen bg-background safe-area-inset pb-24">
            <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/profile" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">🎯 التحديات اليومية</h1>
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-1.5 rounded-full font-bold text-sm flex items-center gap-1">
                        <span>💰</span>
                        <span className="text-amber-900">{totalCoins}</span>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4">
                {/* Header stats */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="card-cartoon p-3 text-center animate-slide-up">
                        <span className="text-2xl block mb-1">⏰</span>
                        <p className="text-xs text-muted-foreground">ينتهي في</p>
                        <p className="font-bold text-sm">{timeRemaining}</p>
                    </div>
                    <div className="card-cartoon p-3 text-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <span className="text-2xl block mb-1">🔥</span>
                        <p className="text-xs text-muted-foreground">السلسلة</p>
                        <p className="font-bold text-lg">{data.streak} يوم</p>
                    </div>
                    <div className="card-cartoon p-3 text-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <span className="text-2xl block mb-1">✅</span>
                        <p className="text-xs text-muted-foreground">مكتمل</p>
                        <p className="font-bold text-lg">{data.completedCount}/3</p>
                    </div>
                </div>

                {/* Game Stats */}
                {stats && (
                    <div className="card-cartoon p-4 mb-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10 animate-slide-up">
                        <h3 className="font-bold mb-3 flex items-center gap-2">
                            <span>📊</span> إحصائياتك اليوم
                        </h3>
                        <div className="grid grid-cols-4 gap-2 text-center text-sm">
                            <div>
                                <p className="text-2xl font-bold text-primary">{stats.totalGamesPlayed}</p>
                                <p className="text-xs text-muted-foreground">مباراة</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-green-500">{stats.totalWins}</p>
                                <p className="text-xs text-muted-foreground">فوز</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-orange-500">{stats.currentStreak}</p>
                                <p className="text-xs text-muted-foreground">سلسلة</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-purple-500">{stats.bestStreak}</p>
                                <p className="text-xs text-muted-foreground">أفضل</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Streak bonus banner */}
                {data.streak >= 3 && (
                    <div className="card-cartoon p-4 mb-6 bg-gradient-to-r from-orange-500/20 to-red-500/20 border-2 border-orange-500/30 animate-slide-up">
                        <div className="flex items-center gap-3">
                            <span className="text-4xl">🔥</span>
                            <div>
                                <p className="font-bold">سلسلة {data.streak} يوم!</p>
                                <p className="text-sm text-muted-foreground">
                                    استمر لتحصل على مكافآت إضافية
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* All completed banner */}
                {completedAll && (
                    <div className="card-cartoon p-4 mb-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-2 border-green-500/30 animate-slide-up">
                        <div className="text-center">
                            <span className="text-5xl block mb-2">🎉</span>
                            <p className="font-bold text-lg text-success">أكملت كل التحديات!</p>
                            <p className="text-sm text-muted-foreground">
                                عد غداً لتحديات جديدة
                            </p>
                        </div>
                    </div>
                )}

                {/* Challenges list */}
                <div className="space-y-4">
                    {data.challenges.map((challenge, index) => (
                        <div
                            key={challenge.id}
                            className={`card-cartoon p-4 animate-slide-up transition-all ${challenge.isCompleted ? 'opacity-75 bg-green-500/5' : ''
                                }`}
                            style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                        >
                            <div className="flex items-start gap-4">
                                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-3xl ${challenge.isCompleted
                                    ? 'bg-success/20'
                                    : 'bg-gradient-to-br from-primary/20 to-accent/20'
                                    }`}>
                                    {challenge.isCompleted ? '✅' : challenge.emoji}
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <h3 className="font-bold">{challenge.title}</h3>
                                        <div className="flex items-center gap-1 text-yellow-600">
                                            <span>🪙</span>
                                            <span className="font-bold">{challenge.reward}</span>
                                        </div>
                                    </div>

                                    <p className="text-sm text-muted-foreground mb-2">
                                        {challenge.description}
                                    </p>

                                    {/* Progress bar */}
                                    <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                                        <div
                                            className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${challenge.isCompleted
                                                ? 'bg-success'
                                                : 'bg-gradient-to-r from-primary to-accent'
                                                }`}
                                            style={{
                                                width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                                        <span>
                                            {challenge.progress} / {challenge.target}
                                        </span>
                                        {challenge.isCompleted && (
                                            <span className="text-success font-bold">مكتمل! +{challenge.reward}🪙</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* How it works */}
                <div className="mt-6 card-cartoon p-4 bg-primary/5 animate-fade-in">
                    <p className="font-bold mb-2">💡 كيف تعمل التحديات؟</p>
                    <ul className="text-sm text-muted-foreground space-y-2">
                        <li className="flex items-start gap-2">
                            <span>🎮</span>
                            <span>العب أي لعبة لتقدم في تحدي "المباريات"</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span>🏆</span>
                            <span>افز في الألعاب لتقدم في تحدي "الانتصارات"</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span>🔥</span>
                            <span>افز بشكل متتالي لتقدم في تحدي "السلسلة"</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span>🪙</span>
                            <span>أكمل التحديات لتحصل على عملات!</span>
                        </li>
                    </ul>
                </div>

                {/* Play CTA */}
                <div className="mt-6 text-center">
                    <Link to="/" onClick={() => playClick()}>
                        <button className="btn-primary px-8 py-4 text-lg">
                            🎮 ابدأ اللعب الآن
                        </button>
                    </Link>
                </div>
            </main>

            {/* Reward popup */}
            {showReward && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="card-cartoon p-8 text-center animate-pop-in max-w-sm">
                        <span className="text-6xl block mb-4">🎉</span>
                        <h2 className="text-2xl font-bold mb-2">تحدٍ مكتمل!</h2>
                        <p className="text-muted-foreground mb-4">{showReward.challenge.title}</p>

                        <div className="flex items-center justify-center gap-2 text-3xl font-bold text-yellow-600 mb-6">
                            <span>🪙</span>
                            <span>+{showReward.amount}</span>
                        </div>

                        <button
                            onClick={() => {
                                playClick();
                                setShowReward(null);
                            }}
                            className="btn-primary px-8"
                        >
                            رائع!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DailyChallengesPage;
