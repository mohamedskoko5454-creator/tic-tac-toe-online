/**
 * Math Race Questions Database
 */

export interface MathQuestion {
    question: string;
    answer: number;
    difficulty: 'easy' | 'medium' | 'hard';
}

// Generate dynamic math questions
export function generateMathQuestion(difficulty: 'easy' | 'medium' | 'hard'): MathQuestion {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

    let a: number, b: number, c: number;
    let question: string;
    let answer: number;

    const operations = difficulty === 'easy'
        ? ['+', '-']
        : difficulty === 'medium'
            ? ['+', '-', '×']
            : ['+', '-', '×', '÷'];

    const op = operations[rand(0, operations.length - 1)];

    switch (difficulty) {
        case 'easy':
            a = rand(1, 20);
            b = rand(1, 20);
            if (op === '+') {
                question = `${a} + ${b} = ?`;
                answer = a + b;
            } else {
                if (a < b) [a, b] = [b, a];
                question = `${a} - ${b} = ?`;
                answer = a - b;
            }
            break;

        case 'medium':
            if (op === '×') {
                a = rand(2, 12);
                b = rand(2, 12);
                question = `${a} × ${b} = ?`;
                answer = a * b;
            } else if (op === '+') {
                a = rand(10, 99);
                b = rand(10, 99);
                question = `${a} + ${b} = ?`;
                answer = a + b;
            } else {
                a = rand(20, 99);
                b = rand(10, a);
                question = `${a} - ${b} = ?`;
                answer = a - b;
            }
            break;

        case 'hard':
            if (op === '÷') {
                b = rand(2, 12);
                answer = rand(2, 12);
                a = b * answer;
                question = `${a} ÷ ${b} = ?`;
            } else if (op === '×') {
                a = rand(10, 25);
                b = rand(10, 25);
                question = `${a} × ${b} = ?`;
                answer = a * b;
            } else if (op === '+') {
                a = rand(100, 500);
                b = rand(100, 500);
                question = `${a} + ${b} = ?`;
                answer = a + b;
            } else {
                a = rand(200, 500);
                b = rand(50, a);
                question = `${a} - ${b} = ?`;
                answer = a - b;
            }
            break;
    }

    return { question: question!, answer: answer!, difficulty };
}

// Pre-generated questions for variety
export const MATH_QUESTIONS: MathQuestion[] = [
    // Easy
    { question: "5 + 7 = ?", answer: 12, difficulty: 'easy' },
    { question: "15 - 8 = ?", answer: 7, difficulty: 'easy' },
    { question: "9 + 4 = ?", answer: 13, difficulty: 'easy' },
    { question: "18 - 9 = ?", answer: 9, difficulty: 'easy' },
    { question: "6 + 8 = ?", answer: 14, difficulty: 'easy' },
    { question: "20 - 7 = ?", answer: 13, difficulty: 'easy' },
    { question: "3 + 9 = ?", answer: 12, difficulty: 'easy' },
    { question: "14 - 6 = ?", answer: 8, difficulty: 'easy' },
    { question: "11 + 5 = ?", answer: 16, difficulty: 'easy' },
    { question: "17 - 8 = ?", answer: 9, difficulty: 'easy' },

    // Medium
    { question: "7 × 8 = ?", answer: 56, difficulty: 'medium' },
    { question: "45 + 37 = ?", answer: 82, difficulty: 'medium' },
    { question: "9 × 6 = ?", answer: 54, difficulty: 'medium' },
    { question: "83 - 29 = ?", answer: 54, difficulty: 'medium' },
    { question: "12 × 7 = ?", answer: 84, difficulty: 'medium' },
    { question: "67 + 45 = ?", answer: 112, difficulty: 'medium' },
    { question: "8 × 9 = ?", answer: 72, difficulty: 'medium' },
    { question: "91 - 38 = ?", answer: 53, difficulty: 'medium' },
    { question: "11 × 11 = ?", answer: 121, difficulty: 'medium' },
    { question: "78 + 56 = ?", answer: 134, difficulty: 'medium' },

    // Hard
    { question: "144 ÷ 12 = ?", answer: 12, difficulty: 'hard' },
    { question: "23 × 17 = ?", answer: 391, difficulty: 'hard' },
    { question: "324 + 187 = ?", answer: 511, difficulty: 'hard' },
    { question: "81 ÷ 9 = ?", answer: 9, difficulty: 'hard' },
    { question: "456 - 189 = ?", answer: 267, difficulty: 'hard' },
    { question: "15 × 15 = ?", answer: 225, difficulty: 'hard' },
    { question: "121 ÷ 11 = ?", answer: 11, difficulty: 'hard' },
    { question: "18 × 22 = ?", answer: 396, difficulty: 'hard' },
    { question: "500 - 237 = ?", answer: 263, difficulty: 'hard' },
    { question: "196 ÷ 14 = ?", answer: 14, difficulty: 'hard' },
];

/**
 * Color Match / Stroop Game Words
 */
export const COLOR_WORDS = [
    { word: "أحمر", color: "red", arabic: "أحمر" },
    { word: "أزرق", color: "blue", arabic: "أزرق" },
    { word: "أخضر", color: "green", arabic: "أخضر" },
    { word: "أصفر", color: "yellow", arabic: "أصفر" },
    { word: "برتقالي", color: "orange", arabic: "برتقالي" },
    { word: "بنفسجي", color: "purple", arabic: "بنفسجي" },
    { word: "وردي", color: "pink", arabic: "وردي" },
    { word: "أسود", color: "black", arabic: "أسود" },
    { word: "أبيض", color: "white", arabic: "أبيض" },
    { word: "رمادي", color: "gray", arabic: "رمادي" },
];

export const COLORS_MAP: Record<string, string> = {
    'red': '#ef4444',
    'blue': '#3b82f6',
    'green': '#22c55e',
    'yellow': '#eab308',
    'orange': '#f97316',
    'purple': '#a855f7',
    'pink': '#ec4899',
    'black': '#171717',
    'white': '#ffffff',
    'gray': '#6b7280',
};

/**
 * Reaction Game Shapes
 */
export const REACTION_SHAPES = ['🔴', '🟢', '🔵', '🟡', '🟣', '🟠', '⬜', '⬛'];

/**
 * Number Guess Hints
 */
export const NUMBER_HINTS = {
    higher: ['أعلى!', 'أكبر!', 'زد!', 'فوق!'],
    lower: ['أقل!', 'أصغر!', 'قلل!', 'تحت!'],
    hot: ['🔥 قريب جداً!', '🔥 ساخن!', '🔥 حار!'],
    warm: ['👍 قريب', '👍 دافئ', '👍 ممتاز'],
    cold: ['❄️ بعيد', '❄️ بارد', '❄️ ابعد'],
};
