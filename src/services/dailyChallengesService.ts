/**
 * Daily Challenges Service - Enhanced Version
 * 
 * Manages daily challenges and rewards with proper tracking
 */

export interface Challenge {
    id: string;
    title: string;
    description: string;
    emoji: string;
    type: 'wins' | 'games' | 'streak' | 'time' | 'score';
    target: number;
    progress: number;
    reward: number;
    isCompleted: boolean;
    expiresAt: number;
}

export interface DailyData {
    date: string;
    challenges: Challenge[];
    completedCount: number;
    streak: number;
    totalRewards: number;
}

export interface GameStats {
    totalGamesPlayed: number;
    totalWins: number;
    currentStreak: number;
    bestStreak: number;
    lastPlayedDate: string;
}

const STORAGE_KEY = 'daily-challenges';
const STREAK_KEY = 'daily-streak';
const STATS_KEY = 'game-stats';
const COINS_KEY = 'total-coins';

/**
 * Get today's date string
 */
function getTodayString(): string {
    return new Date().toISOString().split('T')[0];
}

/**
 * Get game stats
 */
export function getGameStats(): GameStats {
    const saved = localStorage.getItem(STATS_KEY);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch {
            // Invalid data
        }
    }
    return {
        totalGamesPlayed: 0,
        totalWins: 0,
        currentStreak: 0,
        bestStreak: 0,
        lastPlayedDate: '',
    };
}

/**
 * Update game stats
 */
export function updateGameStats(won: boolean): GameStats {
    const stats = getGameStats();
    const today = getTodayString();

    stats.totalGamesPlayed++;

    if (won) {
        stats.totalWins++;

        // Update streak
        if (stats.lastPlayedDate === today) {
            stats.currentStreak++;
        } else {
            stats.currentStreak = 1;
        }

        if (stats.currentStreak > stats.bestStreak) {
            stats.bestStreak = stats.currentStreak;
        }
    } else {
        stats.currentStreak = 0;
    }

    stats.lastPlayedDate = today;
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));

    // Update challenges
    updateChallengeProgress('games', 1);
    if (won) {
        updateChallengeProgress('wins', 1);
        updateChallengeProgress('streak', stats.currentStreak);
    }

    return stats;
}

/**
 * Generate daily challenges based on date
 */
function generateChallenges(dateString: string): Challenge[] {
    const seed = dateString.split('-').reduce((a, b) => a + parseInt(b), 0);

    const allChallenges: Omit<Challenge, 'id' | 'progress' | 'isCompleted' | 'expiresAt'>[] = [
        { title: 'الفائز الأول', description: 'احصل على فوزك الأول اليوم', emoji: '🏆', type: 'wins', target: 1, reward: 10 },
        { title: 'ثلاثة انتصارات', description: 'افز 3 مرات اليوم', emoji: '🥇', type: 'wins', target: 3, reward: 30 },
        { title: 'خمس مباريات', description: 'العب 5 مباريات', emoji: '🎮', type: 'games', target: 5, reward: 20 },
        { title: 'سلسلة البداية', description: 'احصل على سلسلة من 2', emoji: '🔥', type: 'streak', target: 2, reward: 25 },
        { title: 'اللاعب النشط', description: 'العب 10 مباريات', emoji: '⚡', type: 'games', target: 10, reward: 50 },
        { title: 'البطل', description: 'افز 5 مرات', emoji: '👑', type: 'wins', target: 5, reward: 60 },
        { title: 'ثلاث مباريات', description: 'العب 3 مباريات', emoji: '🎲', type: 'games', target: 3, reward: 15 },
        { title: 'فوزين متتاليين', description: 'افز مرتين', emoji: '✌️', type: 'wins', target: 2, reward: 20 },
        { title: 'مبتدئ', description: 'العب مباراة واحدة', emoji: '🌟', type: 'games', target: 1, reward: 5 },
        { title: 'الماراثون', description: 'العب 15 مباراة', emoji: '🏃', type: 'games', target: 15, reward: 75 },
    ];

    const selected: Challenge[] = [];
    const usedIndices = new Set<number>();

    // Get 3 unique indices based on seed
    let idx = seed;
    while (selected.length < 3) {
        idx = (idx * 7 + 11) % allChallenges.length;
        if (!usedIndices.has(idx)) {
            usedIndices.add(idx);

            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);

            selected.push({
                ...allChallenges[idx],
                id: `${dateString}-${selected.length}`,
                progress: 0,
                isCompleted: false,
                expiresAt: tomorrow.getTime(),
            });
        }
    }

    return selected;
}

/**
 * Get today's challenges
 */
export function getDailyChallenges(): DailyData {
    const today = getTodayString();
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
        try {
            const data: DailyData = JSON.parse(saved);
            if (data.date === today) {
                return data;
            }
        } catch {
            // Invalid data, regenerate
        }
    }

    // Generate new challenges for today
    const streakData = localStorage.getItem(STREAK_KEY);
    let streak = 0;

    if (streakData) {
        try {
            const { lastDate, count } = JSON.parse(streakData);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastDate === yesterday.toISOString().split('T')[0]) {
                streak = count;
            }
        } catch {
            streak = 0;
        }
    }

    const newData: DailyData = {
        date: today,
        challenges: generateChallenges(today),
        completedCount: 0,
        streak,
        totalRewards: 0,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    return newData;
}

/**
 * Update challenge progress
 */
export function updateChallengeProgress(
    type: Challenge['type'],
    value: number
): { challenge: Challenge | null; completed: boolean; reward: number } {
    const data = getDailyChallenges();
    let completedChallenge: Challenge | null = null;
    let reward = 0;

    data.challenges = data.challenges.map(challenge => {
        if (challenge.isCompleted) return challenge;
        if (challenge.type !== type) return challenge;

        let newProgress = challenge.progress;

        if (type === 'wins' || type === 'games') {
            newProgress += value;
        } else if (type === 'streak') {
            // For streak, take the max value
            newProgress = Math.max(newProgress, value);
        } else if (type === 'time' || type === 'score') {
            // For time/score, lower is better
            if (value <= challenge.target && challenge.progress === 0) {
                newProgress = challenge.target;
            }
        }

        const isNowCompleted = newProgress >= challenge.target;

        if (isNowCompleted && !challenge.isCompleted) {
            completedChallenge = {
                ...challenge,
                progress: newProgress,
                isCompleted: true,
            };
            reward = challenge.reward;
            data.completedCount++;
            data.totalRewards += reward;

            // Add coins immediately
            addCoins(reward);
        }

        return {
            ...challenge,
            progress: Math.min(newProgress, challenge.target),
            isCompleted: isNowCompleted,
        };
    });

    // Update streak if all challenges completed
    if (data.completedCount === 3) {
        const streakData = {
            lastDate: data.date,
            count: data.streak + 1,
        };
        localStorage.setItem(STREAK_KEY, JSON.stringify(streakData));
        data.streak = streakData.count;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    return {
        challenge: completedChallenge,
        completed: !!completedChallenge,
        reward,
    };
}

/**
 * Get total coins earned
 */
export function getTotalCoins(): number {
    const saved = localStorage.getItem(COINS_KEY);
    return saved ? parseInt(saved) : 100; // Start with 100 coins
}

/**
 * Add coins
 */
export function addCoins(amount: number): number {
    const current = getTotalCoins();
    const newTotal = current + amount;
    localStorage.setItem(COINS_KEY, newTotal.toString());
    return newTotal;
}

/**
 * Spend coins
 */
export function spendCoins(amount: number): boolean {
    const current = getTotalCoins();
    if (current < amount) return false;

    localStorage.setItem(COINS_KEY, (current - amount).toString());
    return true;
}

/**
 * Get challenge streak
 */
export function getChallengeStreak(): number {
    const data = getDailyChallenges();
    return data.streak;
}

/**
 * Format time remaining
 */
export function getTimeRemaining(): string {
    const now = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const diff = tomorrow.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}س ${minutes}د`;
}

/**
 * Record a game play (call this after each game)
 */
export function recordGamePlay(won: boolean): void {
    updateGameStats(won);
}

/**
 * Record score achievement
 */
export function recordScore(score: number, type: 'time' | 'score' = 'score'): void {
    updateChallengeProgress(type, score);
}

/**
 * Get coins (alias for getTotalCoins for backward compatibility)
 */
export function getCoins(): number {
    return getTotalCoins();
}

/**
 * Set coins directly (for testing or rewards)
 */
export function setCoins(amount: number): void {
    localStorage.setItem(COINS_KEY, amount.toString());
}

