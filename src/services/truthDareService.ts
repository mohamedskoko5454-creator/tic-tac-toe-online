/**
 * Truth or Dare Service
 * 
 * Massive questions and challenges database for the game
 */

import { TRUTH_QUESTIONS as DATA_TRUTH_QUESTIONS, DARE_CHALLENGES as DATA_DARE_CHALLENGES } from '../data/partyGamesData';

export interface Question {
    id: string;
    type: 'truth' | 'dare';
    text: string;
    category: 'mild' | 'medium' | 'spicy';
}

// Helper to distribute questions across categories randomly or uniformly
const mapToQuestion = (text: string, type: 'truth' | 'dare', index: number, isAdult: boolean): Question => {
    let category: 'mild' | 'medium' | 'spicy' = 'mild';

    if (isAdult) {
        category = 'spicy';
    } else {
        // Simple distribution for safe questions
        // 0-30% mild, 30-70% medium, 70-100% spicy (for safe but intense ones)
        // Or just randomize between mild and medium for standard safe questions
        const rand = Math.random();
        if (rand < 0.6) category = 'mild';
        else category = 'medium';
    }

    return {
        id: `${type[0]}_${isAdult ? 'adult' : 'safe'}_${index}`,
        type,
        text,
        category
    };
};

const TRUTH_LIST: Question[] = [
    ...DATA_TRUTH_QUESTIONS.safe.map((t, i) => mapToQuestion(t, 'truth', i, false)),
    ...DATA_TRUTH_QUESTIONS.adults.map((t, i) => mapToQuestion(t, 'truth', i, true))
];

const DARE_LIST: Question[] = [
    ...DATA_DARE_CHALLENGES.safe.map((d, i) => mapToQuestion(d, 'dare', i, false)),
    ...DATA_DARE_CHALLENGES.adults.map((d, i) => mapToQuestion(d, 'dare', i, true))
];

// Export constants
export const TRUTH_QUESTIONS = TRUTH_LIST;
export const DARE_CHALLENGES = DARE_LIST;

/**
 * Get random question based on type and category
 */
export function getRandomQuestion(
    type: 'truth' | 'dare' | 'random',
    category: 'mild' | 'medium' | 'spicy' | 'all' = 'all',
    excludeIds: string[] = []
): Question {
    let questions: Question[] = [];

    if (type === 'truth' || type === 'random') {
        questions = [...questions, ...TRUTH_QUESTIONS];
    }
    if (type === 'dare' || type === 'random') {
        questions = [...questions, ...DARE_CHALLENGES];
    }

    // Filter by category
    if (category !== 'all') {
        questions = questions.filter(q => q.category === category);
    }

    // Exclude already used questions
    const availableQuestions = questions.filter(q => !excludeIds.includes(q.id));

    if (availableQuestions.length === 0) {
        // Fallback: pick any from the filtered list to allow repeats if exhausted
        const fallbackList = questions;
        if (fallbackList.length === 0) {
            return { id: 'fallback', type: 'truth', text: 'قل الحقيقة: هل تستمتع باللعبة؟', category: 'mild' };
        }
        return fallbackList[Math.floor(Math.random() * fallbackList.length)];
    }

    return availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
}

/**
 * Get category display info
 */
export function getCategoryInfo(category: 'mild' | 'medium' | 'spicy'): {
    name: string;
    emoji: string;
    color: string;
} {
    switch (category) {
        case 'mild':
            return { name: 'خفيف', emoji: '😊', color: 'text-green-500' };
        case 'medium':
            return { name: 'متوسط', emoji: '😏', color: 'text-yellow-500' };
        case 'spicy':
            return { name: 'حار', emoji: '🔥', color: 'text-red-500' };
    }
}

/**
 * Get question count
 */
export function getQuestionCount(): { truths: number; dares: number; total: number } {
    return {
        truths: TRUTH_QUESTIONS.length,
        dares: DARE_CHALLENGES.length,
        total: TRUTH_QUESTIONS.length + DARE_CHALLENGES.length,
    };
}

/**
 * Spinning animation duration in ms
 */
export const SPIN_DURATION = 3000;

/**
 * Calculate random spin result
 */
export function spinBottle(playerCount: number, excludeIndex?: number): number {
    let result = Math.floor(Math.random() * playerCount);
    while (result === excludeIndex && playerCount > 1) {
        result = Math.floor(Math.random() * playerCount);
    }
    return result;
}
