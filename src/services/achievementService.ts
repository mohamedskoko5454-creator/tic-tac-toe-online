/**
 * Achievements System
 * 
 * Badges and achievements for players
 */

export interface Achievement {
    id: string;
    name: string;
    description: string;
    emoji: string;
    category: 'wins' | 'games' | 'streaks' | 'special';
    requirement: number;
    unlocked?: boolean;
    unlockedAt?: string;
}

export interface PlayerAchievements {
    achievements: string[]; // Array of unlocked achievement IDs
    totalPoints: number;
}

// All available achievements
export const ACHIEVEMENTS: Achievement[] = [
    // Wins achievements
    { id: 'first_win', name: 'الفوز الأول', description: 'فز بأول مباراة', emoji: '🎉', category: 'wins', requirement: 1 },
    { id: 'wins_5', name: 'المنافس', description: 'فز بـ 5 مباريات', emoji: '⚔️', category: 'wins', requirement: 5 },
    { id: 'wins_10', name: 'المحارب', description: 'فز بـ 10 مباريات', emoji: '🗡️', category: 'wins', requirement: 10 },
    { id: 'wins_25', name: 'البطل', description: 'فز بـ 25 مباراة', emoji: '🏆', category: 'wins', requirement: 25 },
    { id: 'wins_50', name: 'الأسطورة', description: 'فز بـ 50 مباراة', emoji: '👑', category: 'wins', requirement: 50 },
    { id: 'wins_100', name: 'الإله', description: 'فز بـ 100 مباراة', emoji: '⚡', category: 'wins', requirement: 100 },

    // Games played achievements
    { id: 'games_1', name: 'البداية', description: 'العب أول مباراة', emoji: '🎮', category: 'games', requirement: 1 },
    { id: 'games_10', name: 'المتحمس', description: 'العب 10 مباريات', emoji: '🔥', category: 'games', requirement: 10 },
    { id: 'games_25', name: 'المدمن', description: 'العب 25 مباراة', emoji: '💪', category: 'games', requirement: 25 },
    { id: 'games_50', name: 'المحترف', description: 'العب 50 مباراة', emoji: '🎯', category: 'games', requirement: 50 },
    { id: 'games_100', name: 'الخبير', description: 'العب 100 مباراة', emoji: '🌟', category: 'games', requirement: 100 },

    // Streak achievements
    { id: 'streak_3', name: 'الساخن', description: '3 انتصارات متتالية', emoji: '🔥', category: 'streaks', requirement: 3 },
    { id: 'streak_5', name: 'المهيمن', description: '5 انتصارات متتالية', emoji: '💫', category: 'streaks', requirement: 5 },
    { id: 'streak_7', name: 'الوحش', description: '7 انتصارات متتالية', emoji: '👹', category: 'streaks', requirement: 7 },
    { id: 'streak_10', name: 'لا يُوقف', description: '10 انتصارات متتالية', emoji: '🚀', category: 'streaks', requirement: 10 },

    // Special achievements
    { id: 'perfect_game', name: 'لعبة مثالية', description: 'فز بـ 3 حركات فقط', emoji: '⭐', category: 'special', requirement: 1 },
    { id: 'comeback', name: 'العودة', description: 'فز بعد خسارتين متتاليتين', emoji: '🦅', category: 'special', requirement: 1 },
    { id: 'ai_slayer', name: 'قاتل الآلة', description: 'اهزم AI المستحيل', emoji: '🤖', category: 'special', requirement: 1 },
    { id: 'speed_demon', name: 'البرق', description: 'فز في أقل من 10 ثوان', emoji: '⚡', category: 'special', requirement: 1 },
    { id: 'social', name: 'الاجتماعي', description: 'العب مع 5 لاعبين مختلفين', emoji: '🤝', category: 'special', requirement: 5 },
];

/**
 * Check which achievements are unlocked based on player stats
 */
export function checkAchievements(stats: {
    wins: number;
    games_played: number;
    best_streak: number;
    current_streak: number;
}): Achievement[] {
    const unlocked: Achievement[] = [];

    for (const achievement of ACHIEVEMENTS) {
        let isUnlocked = false;

        switch (achievement.category) {
            case 'wins':
                isUnlocked = stats.wins >= achievement.requirement;
                break;
            case 'games':
                isUnlocked = stats.games_played >= achievement.requirement;
                break;
            case 'streaks':
                isUnlocked = stats.best_streak >= achievement.requirement;
                break;
            // Special achievements need to be tracked separately
        }

        if (isUnlocked) {
            unlocked.push({ ...achievement, unlocked: true });
        }
    }

    return unlocked;
}

/**
 * Get all achievements with unlock status
 */
export function getAllAchievementsWithStatus(stats: {
    wins: number;
    games_played: number;
    best_streak: number;
}): Achievement[] {
    const unlocked = checkAchievements(stats);
    const unlockedIds = new Set(unlocked.map(a => a.id));

    return ACHIEVEMENTS.map(achievement => ({
        ...achievement,
        unlocked: unlockedIds.has(achievement.id)
    }));
}

/**
 * Get achievement progress percentage
 */
export function getAchievementProgress(achievement: Achievement, stats: {
    wins: number;
    games_played: number;
    best_streak: number;
}): number {
    let current = 0;

    switch (achievement.category) {
        case 'wins':
            current = stats.wins;
            break;
        case 'games':
            current = stats.games_played;
            break;
        case 'streaks':
            current = stats.best_streak;
            break;
        default:
            return 0;
    }

    return Math.min(100, Math.round((current / achievement.requirement) * 100));
}

/**
 * Get total achievement points
 */
export function getTotalPoints(unlockedAchievements: Achievement[]): number {
    return unlockedAchievements.reduce((total, achievement) => {
        // Points based on category difficulty
        const categoryPoints: Record<string, number> = {
            'games': 10,
            'wins': 20,
            'streaks': 30,
            'special': 50
        };
        return total + (categoryPoints[achievement.category] || 10);
    }, 0);
}

/**
 * Get player level based on points
 */
export function getPlayerLevel(points: number): {
    level: number;
    title: string;
    emoji: string;
    nextLevel: number;
    progress: number;
} {
    const levels = [
        { min: 0, title: 'مبتدئ', emoji: '🌱' },
        { min: 50, title: 'لاعب', emoji: '🎮' },
        { min: 100, title: 'متحمس', emoji: '🔥' },
        { min: 200, title: 'محترف', emoji: '⭐' },
        { min: 350, title: 'خبير', emoji: '💎' },
        { min: 500, title: 'بطل', emoji: '🏆' },
        { min: 750, title: 'أسطورة', emoji: '👑' },
        { min: 1000, title: 'إله', emoji: '⚡' },
    ];

    let currentLevel = levels[0];
    let levelIndex = 0;

    for (let i = levels.length - 1; i >= 0; i--) {
        if (points >= levels[i].min) {
            currentLevel = levels[i];
            levelIndex = i;
            break;
        }
    }

    const nextLevel = levels[levelIndex + 1]?.min || currentLevel.min + 100;
    const prevLevel = currentLevel.min;
    const progress = Math.round(((points - prevLevel) / (nextLevel - prevLevel)) * 100);

    return {
        level: levelIndex + 1,
        title: currentLevel.title,
        emoji: currentLevel.emoji,
        nextLevel,
        progress: Math.min(100, Math.max(0, progress))
    };
}
