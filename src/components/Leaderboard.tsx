/**
 * Leaderboard Component
 * 
 * Displays the global leaderboard with top players
 */

import React, { useState, useEffect } from 'react';
import { LeaderboardEntry } from '../types/player';
import { getLeaderboard, getPlayerRank } from '../services/profileService';

interface LeaderboardProps {
    playerName?: string;
    isOpen: boolean;
    onClose: () => void;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ playerName, isOpen, onClose }) => {
    const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
    const [myRank, setMyRank] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isOpen) {
            setIsLoading(true);
            Promise.all([
                getLeaderboard(10),
                playerName ? getPlayerRank(playerName) : Promise.resolve(null)
            ]).then(([leaderboard, rank]) => {
                setEntries(leaderboard);
                setMyRank(rank);
                setIsLoading(false);
            }).catch(() => setIsLoading(false));
        }
    }, [isOpen, playerName]);

    const getRankEmoji = (rank: number) => {
        switch (rank) {
            case 1: return '🥇';
            case 2: return '🥈';
            case 3: return '🥉';
            default: return `#${rank}`;
        }
    };

    const getRankStyle = (rank: number) => {
        switch (rank) {
            case 1: return 'bg-gradient-to-r from-yellow-400 to-amber-500 text-white';
            case 2: return 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800';
            case 3: return 'bg-gradient-to-r from-amber-600 to-orange-700 text-white';
            default: return 'bg-muted';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-lg bg-card rounded-2xl shadow-cartoon border-4 border-black/10 overflow-hidden animate-slide-up">
                {/* Header */}
                <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 p-6 text-center relative overflow-hidden">
                    {/* Animated stars */}
                    <div className="absolute inset-0 overflow-hidden">
                        {[...Array(5)].map((_, i) => (
                            <span
                                key={i}
                                className="absolute text-white/30 animate-float"
                                style={{
                                    left: `${10 + i * 20}%`,
                                    top: `${Math.random() * 100}%`,
                                    animationDelay: `${i * 0.2}s`,
                                    fontSize: `${12 + Math.random() * 8}px`
                                }}
                            >
                                ⭐
                            </span>
                        ))}
                    </div>

                    <span className="text-5xl block mb-2 animate-bounce-subtle relative z-10">🏆</span>
                    <h2 className="text-2xl font-bold text-white drop-shadow-lg relative z-10">
                        لوحة المتصدرين
                    </h2>
                    {myRank && (
                        <p className="text-white/90 mt-2 relative z-10">
                            ترتيبك: <span className="font-bold text-lg">{getRankEmoji(myRank)}</span>
                        </p>
                    )}

                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors text-2xl hover:rotate-90 duration-300 z-10"
                    >
                        ✕
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 max-h-96 overflow-y-auto">
                    {isLoading ? (
                        <div className="text-center py-8">
                            <span className="text-4xl animate-spin inline-block">⟳</span>
                            <p className="text-muted-foreground mt-2">جاري التحميل...</p>
                        </div>
                    ) : entries.length === 0 ? (
                        <div className="text-center py-8">
                            <span className="text-4xl block mb-2 animate-float">🎮</span>
                            <p className="text-muted-foreground">لا يوجد لاعبون بعد</p>
                            <p className="text-sm text-muted-foreground">كن أول من يفوز!</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {entries.map((entry) => (
                                <div
                                    key={entry.player_name}
                                    className={`
                    flex items-center gap-3 p-3 rounded-xl transition-all
                    hover:scale-[1.02] hover:shadow-md
                    ${entry.player_name.toLowerCase() === playerName?.toLowerCase()
                                            ? 'ring-2 ring-primary bg-primary/5'
                                            : 'bg-muted/50'
                                        }
                  `}
                                >
                                    {/* Rank */}
                                    <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-bold
                    ${getRankStyle(entry.rank)}
                    shadow-sm
                  `}>
                                        {entry.rank <= 3 ? (
                                            <span className="text-xl">{getRankEmoji(entry.rank)}</span>
                                        ) : (
                                            <span className="text-sm">{entry.rank}</span>
                                        )}
                                    </div>

                                    {/* Avatar */}
                                    <div className="text-2xl">
                                        {entry.avatar}
                                    </div>

                                    {/* Name & Stats */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-foreground truncate">
                                                {entry.player_name}
                                            </p>
                                            {entry.best_streak >= 3 && (
                                                <span className="text-xs bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded-full">
                                                    🔥 {entry.best_streak}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground">
                                            {entry.games_played} مباراة
                                        </p>
                                    </div>

                                    {/* Win Rate */}
                                    <div className="text-right">
                                        <p className="font-bold text-success text-lg">
                                            {entry.win_rate.toFixed(1)}%
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {entry.wins}W / {entry.losses}L
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer Legend */}
                <div className="p-3 bg-muted/50 border-t border-border flex justify-center gap-4 text-xs text-muted-foreground">
                    <span>🥇 الأول</span>
                    <span>🥈 الثاني</span>
                    <span>🥉 الثالث</span>
                    <span>🔥 سلسلة انتصارات</span>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
