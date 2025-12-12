/**
 * Achievements Component
 * 
 * Displays player achievements, badges, and progress
 */

import React, { useState } from 'react';
import {
    Achievement,
    getAllAchievementsWithStatus,
    getAchievementProgress,
    getTotalPoints,
    getPlayerLevel,
    checkAchievements
} from '../services/achievementService';
import { playClick, playAchievement } from '../services/soundService';
import { PlayerProfile } from '../types/player';

interface AchievementsProps {
    profile: PlayerProfile;
    isOpen: boolean;
    onClose: () => void;
}

const Achievements: React.FC<AchievementsProps> = ({ profile, isOpen, onClose }) => {
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    if (!isOpen) return null;

    const stats = {
        wins: profile.wins,
        games_played: profile.games_played,
        best_streak: profile.best_streak,
        current_streak: profile.current_streak,
    };

    const allAchievements = getAllAchievementsWithStatus(stats);
    const unlockedAchievements = allAchievements.filter(a => a.unlocked);
    const totalPoints = getTotalPoints(unlockedAchievements);
    const playerLevel = getPlayerLevel(totalPoints);

    const categories = [
        { id: 'all', name: 'الكل', emoji: '🏅' },
        { id: 'wins', name: 'الانتصارات', emoji: '🏆' },
        { id: 'games', name: 'المباريات', emoji: '🎮' },
        { id: 'streaks', name: 'السلاسل', emoji: '🔥' },
        { id: 'special', name: 'خاصة', emoji: '⭐' },
    ];

    const filteredAchievements = selectedCategory === 'all'
        ? allAchievements
        : allAchievements.filter(a => a.category === selectedCategory);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 safe-area-inset">
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => { playClick(); onClose(); }}
            />

            <div className="relative w-full max-w-lg max-h-[90vh] overflow-hidden bg-card rounded-3xl shadow-cartoon-lg animate-slide-up flex flex-col">
                {/* Header */}
                <div className="p-4 border-b-4 border-border flex items-center justify-between sticky top-0 bg-card z-10">
                    <h2 className="text-xl font-bold text-gradient flex items-center gap-2">
                        <span>🏅</span> الإنجازات
                    </h2>
                    <button
                        onClick={() => { playClick(); onClose(); }}
                        className="btn-icon w-10 h-10 text-lg"
                    >
                        ✕
                    </button>
                </div>

                {/* Level Card */}
                <div className="p-4 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 border-b-2 border-border">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl shadow-cartoon">
                            {playerLevel.emoji}
                        </div>
                        <div className="flex-1">
                            <p className="text-lg font-bold">{playerLevel.title}</p>
                            <p className="text-sm text-muted-foreground">المستوى {playerLevel.level}</p>

                            {/* Progress bar */}
                            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                                    style={{ width: `${playerLevel.progress}%` }}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {totalPoints} نقطة • {playerLevel.progress}% للمستوى التالي
                            </p>
                        </div>
                    </div>
                </div>

                {/* Stats summary */}
                <div className="p-4 grid grid-cols-3 gap-2 border-b-2 border-border">
                    <div className="text-center">
                        <p className="text-2xl font-black text-success">{unlockedAchievements.length}</p>
                        <p className="text-xs text-muted-foreground">مفتوحة</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-black text-muted-foreground">{allAchievements.length - unlockedAchievements.length}</p>
                        <p className="text-xs text-muted-foreground">مقفلة</p>
                    </div>
                    <div className="text-center">
                        <p className="text-2xl font-black text-accent">{totalPoints}</p>
                        <p className="text-xs text-muted-foreground">نقطة</p>
                    </div>
                </div>

                {/* Category tabs */}
                <div className="p-2 flex gap-1 overflow-x-auto border-b-2 border-border">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => { playClick(); setSelectedCategory(cat.id); }}
                            className={`px-3 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${selectedCategory === cat.id
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted hover:bg-muted/80'
                                }`}
                        >
                            {cat.emoji} {cat.name}
                        </button>
                    ))}
                </div>

                {/* Achievements list */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {filteredAchievements.map((achievement) => {
                        const progress = getAchievementProgress(achievement, stats);

                        return (
                            <div
                                key={achievement.id}
                                className={`p-4 rounded-xl border-2 transition-all ${achievement.unlocked
                                        ? 'bg-success/10 border-success/30'
                                        : 'bg-muted/50 border-border opacity-70'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${achievement.unlocked ? 'bg-success/20' : 'bg-muted grayscale'
                                        }`}>
                                        {achievement.emoji}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold">{achievement.name}</p>
                                            {achievement.unlocked && (
                                                <span className="text-success text-sm">✓</span>
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">{achievement.description}</p>

                                        {/* Progress bar for locked achievements */}
                                        {!achievement.unlocked && progress > 0 && (
                                            <div className="mt-2">
                                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary/50 transition-all duration-300"
                                                        style={{ width: `${progress}%` }}
                                                    />
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-1">{progress}%</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Achievements;
