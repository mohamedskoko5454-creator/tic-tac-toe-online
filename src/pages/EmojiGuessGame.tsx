/**
 * Emoji Guess Game
 * 
 * Guess what the emoji represents!
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';

interface EmojiPuzzle {
    emojis: string;
    answer: string;
    category: string;
    options: string[];
}

import { EMOJI_GUESSES } from '../data/wordGamesData';

// Helper to generate options for a puzzle
// Since the data only has the answer, we need to pick random wrong answers from the same category
const generateOptions = (puzzle: any, allPuzzles: any[]): string[] => {
    const correctAnswer = puzzle.answer;
    const category = puzzle.category;

    // Get all other answers from the same category
    const otherAnswers = allPuzzles
        .filter(p => p.category === category && p.answer !== correctAnswer)
        .map(p => p.answer);

    // Shuffle and pick 3 wrong answers
    const wrongAnswers = otherAnswers
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

    // If we don't have enough wrong answers from the same category, pick from any category
    if (wrongAnswers.length < 3) {
        const anyOtherAnswers = allPuzzles
            .filter(p => p.answer !== correctAnswer && !wrongAnswers.includes(p.answer))
            .map(p => p.answer)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3 - wrongAnswers.length);
        wrongAnswers.push(...anyOtherAnswers);
    }

    // Combine correct answer and wrong answers, then shuffle
    return [...wrongAnswers, correctAnswer].sort(() => Math.random() - 0.5);
};

const PUZZLES: EmojiPuzzle[] = EMOJI_GUESSES.map(p => ({
    emojis: p.emojis,
    answer: p.answer,
    category: p.category,
    options: [] // Placeholder, will be generated dynamically
}));

const EmojiGuessGame: React.FC = () => {
    const [gameState, setGameState] = useState<'menu' | 'playing' | 'result'>('menu');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [shuffledPuzzles, setShuffledPuzzles] = useState<EmojiPuzzle[]>([]);
    const [answered, setAnswered] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [highScore, setHighScore] = useState(0);

    useEffect(() => {
        const saved = localStorage.getItem('emoji_guess_highscore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    const startGame = () => {
        playClick();
        const shuffled = [...PUZZLES].sort(() => Math.random() - 0.5);
        // Shuffle and generate options for each puzzle
        shuffled.forEach(p => {
            // We pass PUZZLES as the source for distractors
            p.options = generateOptions(p, PUZZLES);
        });
        setShuffledPuzzles(shuffled);
        setCurrentIndex(0);
        setScore(0);
        setLives(3);
        setAnswered(false);
        setSelectedAnswer(null);
        setGameState('playing');
    };

    const handleAnswer = (answer: string) => {
        if (answered) return;

        setAnswered(true);
        setSelectedAnswer(answer);

        const puzzle = shuffledPuzzles[currentIndex];

        if (answer === puzzle.answer) {
            playPop();
            setScore(s => s + 10);
        } else {
            playLose();
            setLives(l => l - 1);
        }

        setTimeout(() => {
            if (lives <= 1 && answer !== puzzle.answer) {
                // Game over
                const finalScore = score + (answer === puzzle.answer ? 10 : 0);
                if (finalScore > highScore) {
                    setHighScore(finalScore);
                    localStorage.setItem('emoji_guess_highscore', String(finalScore));
                }
                if (finalScore > 0) {
                    addCoins(Math.floor(finalScore / 10));
                }
                playVictory();
                setGameState('result');
            } else if (currentIndex >= shuffledPuzzles.length - 1) {
                // Won!
                const finalScore = score + (answer === puzzle.answer ? 10 : 0);
                if (finalScore > highScore) {
                    setHighScore(finalScore);
                    localStorage.setItem('emoji_guess_highscore', String(finalScore));
                }
                addCoins(Math.floor(finalScore / 10));
                playVictory();
                setGameState('result');
            } else {
                // Next question
                setCurrentIndex(i => i + 1);
                setAnswered(false);
                setSelectedAnswer(null);
            }
        }, 1500);
    };

    // Menu
    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-2xl font-bold text-gradient">🤔 احزر الإيموجي</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 flex flex-col items-center mt-8">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-6xl mb-4 flex justify-center gap-2">
                            <span>🧩</span>
                            <span>❓</span>
                            <span>🎯</span>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">احزر الإيموجي</h2>
                        <p className="text-muted-foreground">ماذا تمثل هذه الإيموجيات؟</p>
                    </div>

                    <div className="card-cartoon p-6 mb-6 text-center">
                        <p className="text-lg font-bold text-primary">🏆 أعلى نتيجة</p>
                        <p className="text-4xl font-black">{highScore}</p>
                    </div>

                    <button onClick={startGame} className="btn-primary px-12 py-4 text-xl">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // Result
    if (gameState === 'result') {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-6xl mb-4">🎉</div>
                    <h2 className="text-2xl font-bold mb-2">أحسنت!</h2>

                    <div className="grid grid-cols-2 gap-4 my-6">
                        <div className="text-center">
                            <p className="text-3xl font-black text-primary">{score}</p>
                            <p className="text-muted-foreground">النقاط</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-amber-500">{highScore}</p>
                            <p className="text-muted-foreground">الأعلى</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 لعب مرة أخرى
                        </button>
                        <Link to="/" onClick={() => playClick()}>
                            <button className="btn-secondary w-full py-3">
                                🏠 العودة للرئيسية
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Playing
    const puzzle = shuffledPuzzles[currentIndex];

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <div className="text-center">
                        <p className="text-xl font-bold">{score}</p>
                        <p className="text-xs text-muted-foreground">النقاط</p>
                    </div>
                    <div className="flex gap-1">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <span key={i} className={`text-2xl ${i < lives ? '' : 'opacity-20'}`}>
                                ❤️
                            </span>
                        ))}
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-bold">{currentIndex + 1}/{shuffledPuzzles.length}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {/* Category */}
                <div className="bg-primary/20 text-primary px-4 py-1 rounded-full mb-4 font-bold text-sm">
                    {puzzle.category}
                </div>

                {/* Emoji display */}
                <div className="card-cartoon p-8 mb-6 text-center w-full">
                    <p className="text-6xl">{puzzle.emojis}</p>
                </div>

                {/* Options */}
                <div className="grid grid-cols-2 gap-3 w-full">
                    {puzzle.options.map((option, i) => {
                        const isCorrect = option === puzzle.answer;
                        const isSelected = option === selectedAnswer;

                        return (
                            <button
                                key={i}
                                onClick={() => handleAnswer(option)}
                                disabled={answered}
                                className={`
                                    p-4 rounded-xl font-bold text-lg transition-all
                                    ${answered
                                        ? isCorrect
                                            ? 'bg-success text-white scale-105'
                                            : isSelected
                                                ? 'bg-destructive text-white'
                                                : 'bg-muted opacity-50'
                                        : 'bg-card border-2 border-border hover:bg-primary hover:text-white active:scale-95'
                                    }
                                `}
                            >
                                {option}
                            </button>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default EmojiGuessGame;
