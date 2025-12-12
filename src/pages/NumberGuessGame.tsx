/**
 * Number Guess Game
 * 
 * Guess the secret number!
 */

import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playWrong } from '../services/soundService';

type Difficulty = 'easy' | 'medium' | 'hard';

const DIFFICULTY_CONFIG: Record<Difficulty, { max: number; attempts: number }> = {
    easy: { max: 50, attempts: 10 },
    medium: { max: 100, attempts: 7 },
    hard: { max: 200, attempts: 5 },
};

const NumberGuessGame: React.FC = () => {
    const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
    const [secretNumber, setSecretNumber] = useState(0);
    const [guess, setGuess] = useState('');
    const [attempts, setAttempts] = useState<number[]>([]);
    const [attemptsLeft, setAttemptsLeft] = useState(0);
    const [hint, setHint] = useState<'higher' | 'lower' | 'correct' | null>(null);
    const [gameOver, setGameOver] = useState(false);
    const [won, setWon] = useState(false);

    /**
     * Start game
     */
    const startGame = useCallback((diff: Difficulty) => {
        const config = DIFFICULTY_CONFIG[diff];
        setDifficulty(diff);
        setSecretNumber(Math.floor(Math.random() * config.max) + 1);
        setAttempts([]);
        setAttemptsLeft(config.attempts);
        setHint(null);
        setGameOver(false);
        setWon(false);
        setGuess('');
        playClick();
    }, []);

    /**
     * Make a guess
     */
    const makeGuess = () => {
        const num = parseInt(guess);
        if (isNaN(num) || !difficulty) return;

        const config = DIFFICULTY_CONFIG[difficulty];
        if (num < 1 || num > config.max) return;

        setAttempts(prev => [...prev, num]);
        setAttemptsLeft(prev => prev - 1);
        setGuess('');

        if (num === secretNumber) {
            setHint('correct');
            setGameOver(true);
            setWon(true);
            playVictory();
        } else if (num < secretNumber) {
            setHint('higher');
            playPop();
            if (attemptsLeft <= 1) {
                setGameOver(true);
                setWon(false);
                playWrong();
            }
        } else {
            setHint('lower');
            playPop();
            if (attemptsLeft <= 1) {
                setGameOver(true);
                setWon(false);
                playWrong();
            }
        }
    };

    // Difficulty selection
    if (!difficulty) {
        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🔢 احزر الرقم</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-6xl mb-4 animate-bounce-subtle">🔢</div>
                        <h2 className="text-2xl font-bold mb-2">اختر المستوى</h2>
                        <p className="text-muted-foreground">احزر الرقم السري!</p>
                    </div>

                    <div className="w-full max-w-sm space-y-4">
                        {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => {
                            const config = DIFFICULTY_CONFIG[diff];
                            const info = {
                                easy: { name: 'سهل', emoji: '😊', color: 'from-green-500 to-emerald-500' },
                                medium: { name: 'متوسط', emoji: '🤔', color: 'from-yellow-500 to-orange-500' },
                                hard: { name: 'صعب', emoji: '😤', color: 'from-red-500 to-pink-500' },
                            }[diff];

                            return (
                                <button
                                    key={diff}
                                    onClick={() => startGame(diff)}
                                    className="card-cartoon p-4 w-full flex items-center gap-4 hover:scale-105 transition-transform"
                                >
                                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-3xl shadow-cartoon`}>
                                        {info.emoji}
                                    </div>
                                    <div className="text-right flex-1">
                                        <h3 className="font-bold text-lg">{info.name}</h3>
                                        <p className="text-sm text-muted-foreground">
                                            1-{config.max} • {config.attempts} محاولات
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </main>
            </div>
        );
    }

    const config = DIFFICULTY_CONFIG[difficulty];

    return (
        <div className="min-h-screen bg-background safe-area-inset flex flex-col">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <button onClick={() => setDifficulty(null)} className="btn-icon">←</button>
                    <div className="text-center">
                        <p className={`text-xl font-bold ${attemptsLeft <= 2 ? 'text-destructive' : ''}`}>
                            ❤️ {attemptsLeft}
                        </p>
                    </div>
                    <button onClick={() => startGame(difficulty)} className="btn-icon">🔄</button>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4">
                {!gameOver ? (
                    <div className="w-full max-w-sm animate-slide-up">
                        <div className="text-center mb-6">
                            <p className="text-muted-foreground mb-2">فكر برقم بين</p>
                            <p className="text-4xl font-bold text-primary">1 - {config.max}</p>
                        </div>

                        {/* Hint */}
                        {hint && !gameOver && (
                            <div className={`card-cartoon p-4 mb-6 text-center ${hint === 'higher' ? 'bg-blue-500/20' : 'bg-orange-500/20'
                                }`}>
                                <span className="text-4xl block mb-2">
                                    {hint === 'higher' ? '⬆️' : '⬇️'}
                                </span>
                                <p className="font-bold text-lg">
                                    {hint === 'higher' ? 'الرقم أكبر!' : 'الرقم أصغر!'}
                                </p>
                            </div>
                        )}

                        {/* Input */}
                        <div className="card-cartoon p-4 mb-6">
                            <input
                                type="number"
                                value={guess}
                                onChange={(e) => setGuess(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && makeGuess()}
                                placeholder="أدخل تخمينك..."
                                className="game-input mobile-input text-center text-2xl font-bold"
                                min={1}
                                max={config.max}
                            />
                            <button
                                onClick={makeGuess}
                                disabled={!guess}
                                className="btn-primary w-full mt-4"
                            >
                                🎯 تخمين!
                            </button>
                        </div>

                        {/* Previous guesses */}
                        {attempts.length > 0 && (
                            <div className="card-cartoon p-4">
                                <p className="text-sm text-muted-foreground mb-2">محاولاتك:</p>
                                <div className="flex flex-wrap gap-2">
                                    {attempts.map((num, i) => (
                                        <span
                                            key={i}
                                            className={`px-3 py-1 rounded-full text-sm font-bold ${num < secretNumber
                                                    ? 'bg-blue-500/20 text-blue-500'
                                                    : 'bg-orange-500/20 text-orange-500'
                                                }`}
                                        >
                                            {num} {num < secretNumber ? '⬆️' : '⬇️'}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center animate-slide-up">
                        <span className="text-8xl block mb-6">
                            {won ? '🎉' : '😢'}
                        </span>
                        <h2 className={`text-3xl font-bold mb-4 ${won ? 'text-success' : 'text-destructive'}`}>
                            {won ? 'أحسنت!' : 'للأسف!'}
                        </h2>

                        <div className="card-cartoon p-4 mb-6">
                            <p className="text-muted-foreground">الرقم السري كان:</p>
                            <p className="text-4xl font-bold text-primary">{secretNumber}</p>
                            {won && (
                                <p className="text-sm text-muted-foreground mt-2">
                                    في {attempts.length} محاولة(ات)
                                </p>
                            )}
                        </div>

                        <div className="flex gap-3 justify-center">
                            <button onClick={() => startGame(difficulty)} className="btn-primary px-6">
                                🔄 حاول مجدداً
                            </button>
                            <button onClick={() => setDifficulty(null)} className="btn-secondary px-6">
                                🎚️ تغيير المستوى
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default NumberGuessGame;

