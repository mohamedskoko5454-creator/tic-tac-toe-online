/**
 * Quiz Service
 * 
 * Questions and categories for quiz game
 */

import { ALL_QUESTIONS, getQuestionsByCategory, getTotalQuestionCount, getQuestionCountByCategory } from './questionsDatabase';

export interface QuizQuestion {
    id: string;
    question: string;
    answers: string[];
    correctIndex: number;
    category: QuizCategory;
    difficulty: 'easy' | 'medium' | 'hard';
    points: number;
}

export type QuizCategory = 'general' | 'sports' | 'science' | 'history' | 'geography' | 'entertainment';

export interface CategoryInfo {
    name: string;
    emoji: string;
    color: string;
    icon: string;
}

export const QUIZ_CATEGORIES: Record<QuizCategory, CategoryInfo> = {
    general: { name: 'معلومات عامة', emoji: '🧠', color: 'from-purple-500 to-indigo-500', icon: '💡' },
    sports: { name: 'رياضة', emoji: '⚽', color: 'from-green-500 to-teal-500', icon: '🏆' },
    science: { name: 'علوم', emoji: '🔬', color: 'from-blue-500 to-cyan-500', icon: '🧪' },
    history: { name: 'تاريخ', emoji: '📜', color: 'from-amber-500 to-orange-500', icon: '🏛️' },
    geography: { name: 'جغرافيا', emoji: '🌍', color: 'from-emerald-500 to-green-500', icon: '🗺️' },
    entertainment: { name: 'ترفيه', emoji: '🎬', color: 'from-pink-500 to-rose-500', icon: '🎭' },
};

/**
 * Get random questions from the database
 */
export function getRandomQuestions(count: number = 10, category?: QuizCategory): QuizQuestion[] {
    let questions = category ? getQuestionsByCategory(category) : [...ALL_QUESTIONS];

    // Shuffle using Fisher-Yates
    for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    return questions.slice(0, count);
}

/**
 * Get questions by difficulty
 */
export function getQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard', count: number = 5, category?: QuizCategory): QuizQuestion[] {
    let questions = category ? getQuestionsByCategory(category) : [...ALL_QUESTIONS];
    questions = questions.filter(q => q.difficulty === difficulty);

    // Shuffle
    for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    return questions.slice(0, count);
}

/**
 * Get mixed difficulty questions
 */
export function getMixedQuestions(count: number = 10, category?: QuizCategory): QuizQuestion[] {
    const easy = getQuestionsByDifficulty('easy', Math.ceil(count * 0.4), category);
    const medium = getQuestionsByDifficulty('medium', Math.ceil(count * 0.35), category);
    const hard = getQuestionsByDifficulty('hard', Math.ceil(count * 0.25), category);

    const mixed = [...easy, ...medium, ...hard];

    // Shuffle
    for (let i = mixed.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }

    return mixed.slice(0, count);
}

/**
 * Get question stats
 */
export function getQuestionStats() {
    return {
        total: getTotalQuestionCount(),
        byCategory: getQuestionCountByCategory(),
    };
}

// Re-export for convenience
export { ALL_QUESTIONS, getQuestionsByCategory, getTotalQuestionCount };
