/**
 * Lucky Wheel Service
 * 
 * Daily spin to win coins
 */

export interface WheelPrize {
    id: number;
    coins: number;
    emoji: string;
    color: string;
    probability: number; // Weight for selection
}

export const WHEEL_PRIZES: WheelPrize[] = [
    { id: 1, coins: 5, emoji: '🪙', color: '#FFD700', probability: 30 },
    { id: 2, coins: 10, emoji: '💰', color: '#FFA500', probability: 25 },
    { id: 3, coins: 20, emoji: '💎', color: '#00CED1', probability: 20 },
    { id: 4, coins: 50, emoji: '🎁', color: '#FF69B4', probability: 12 },
    { id: 5, coins: 100, emoji: '🏆', color: '#9932CC', probability: 8 },
    { id: 6, coins: 200, emoji: '👑', color: '#FF4500', probability: 4 },
    { id: 7, coins: 500, emoji: '🌟', color: '#FFD700', probability: 1 },
];

const LAST_SPIN_KEY = 'lucky-wheel-last-spin';
const STREAK_KEY = 'lucky-wheel-streak';

/**
 * Check if can spin today
 */
export function canSpinToday(): boolean {
    const lastSpin = localStorage.getItem(LAST_SPIN_KEY);
    if (!lastSpin) return true;

    const today = new Date().toISOString().split('T')[0];
    return lastSpin !== today;
}

/**
 * Get time until next spin
 */
export function getTimeUntilNextSpin(): string {
    if (canSpinToday()) return 'الآن!';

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
 * Get spin streak
 */
export function getSpinStreak(): number {
    const data = localStorage.getItem(STREAK_KEY);
    if (!data) return 0;

    try {
        const { lastDate, count } = JSON.parse(data);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        const today = new Date().toISOString().split('T')[0];

        if (lastDate === today || lastDate === yesterdayStr) {
            return count;
        }
        return 0;
    } catch {
        return 0;
    }
}

/**
 * Spin the wheel and get prize
 */
export function spinWheel(): WheelPrize {
    // Record the spin
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem(LAST_SPIN_KEY, today);

    // Update streak
    const currentStreak = getSpinStreak();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const lastSpin = localStorage.getItem(LAST_SPIN_KEY + '-prev');
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = 1;
    if (lastSpin === yesterdayStr) {
        newStreak = currentStreak + 1;
    }

    localStorage.setItem(LAST_SPIN_KEY + '-prev', today);
    localStorage.setItem(STREAK_KEY, JSON.stringify({ lastDate: today, count: newStreak }));

    // Select prize based on probability
    const totalWeight = WHEEL_PRIZES.reduce((sum, p) => sum + p.probability, 0);
    let random = Math.random() * totalWeight;

    for (const prize of WHEEL_PRIZES) {
        random -= prize.probability;
        if (random <= 0) {
            return prize;
        }
    }

    return WHEEL_PRIZES[0]; // Fallback
}

/**
 * Get wheel prize index for animation
 */
export function getPrizeIndex(prize: WheelPrize): number {
    return WHEEL_PRIZES.findIndex(p => p.id === prize.id);
}
