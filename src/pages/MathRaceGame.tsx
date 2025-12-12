/**
 * Math Race Game
 * 
 * Solve math problems as fast as you can
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins, getTotalCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type Operator = '+' | '-' | '×';
type Difficulty = 'easy' | 'medium' | 'hard';

interface Problem {
    a: number;
    b: number;
    operator: Operator;
    answer: number;
    options: number[];
}

const MathRaceGame: React.FC = () => {
    const [gameState, setGameState] = useState<'loading' | 'menu' | 'playing' | 'result'>('loading');
    const [difficulty, setDifficulty] = useState<Difficulty>('easy');
    const [problem, setProblem] = useState<Problem | null>(null);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [totalAnswered, setTotalAnswered] = useState(0);
    const [correctAnswers, setCorrectAnswers] = useState(0);
    const [highScore, setHighScore] = useState(0);

    useEffect(() => {
        const saved = localStorage.getItem('math_race_highscore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    const generateProblem = useCallback((): Problem => {
        let a: number, b: number, operator: Operator, answer: number;

        switch (difficulty) {
            case 'easy':
                a = Math.floor(Math.random() * 10) + 1;
                b = Math.floor(Math.random() * 10) + 1;
                operator = Math.random() > 0.5 ? '+' : '-';
                if (operator === '-' && b > a) [a, b] = [b, a];
                break;
            case 'medium':
                a = Math.floor(Math.random() * 20) + 5;
                b = Math.floor(Math.random() * 20) + 5;
                operator = ['+', '-', '×'][Math.floor(Math.random() * 3)] as Operator;
                if (operator === '-' && b > a) [a, b] = [b, a];
                if (operator === '×') {
                    a = Math.floor(Math.random() * 10) + 2;
                    b = Math.floor(Math.random() * 10) + 2;
                }
                break;
            case 'hard':
                a = Math.floor(Math.random() * 50) + 10;
                b = Math.floor(Math.random() * 50) + 10;
                operator = ['+', '-', '×'][Math.floor(Math.random() * 3)] as Operator;
                if (operator === '-' && b > a) [a, b] = [b, a];
                if (operator === '×') {
                    a = Math.floor(Math.random() * 12) + 3;
                    b = Math.floor(Math.random() * 12) + 3;
                }
                break;
        }

        switch (operator!) {
            case '+': answer = a + b; break;
            case '-': answer = a - b; break;
            case '×': answer = a * b; break;
        }

        // Generate wrong options
        const options: number[] = [answer!];
        while (options.length < 4) {
            const offset = Math.floor(Math.random() * 20) - 10;
            const wrong = answer! + offset;
            if (wrong !== answer && wrong >= 0 && !options.includes(wrong)) {
                options.push(wrong);
            }
        }

        // Shuffle options
        options.sort(() => Math.random() - 0.5);

        return { a, b, operator: operator!, answer: answer!, options };
    }, [difficulty]);

    const startGame = () => {
        playClick();
        setScore(0);
        setStreak(0);
        setTimeLeft(60);
        setTotalAnswered(0);
        setCorrectAnswers(0);
        setProblem(generateProblem());
        setGameState('playing');
    };

    useEffect(() => {
        if (gameState !== 'playing') return;

        const timer = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timer);
                    setGameState('result');
                    if (score > highScore) {
                        setHighScore(score);
                        localStorage.setItem('math_race_highscore', String(score));
                    }
                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState, score, highScore]);

    const handleAnswer = (answer: number) => {
        if (!problem) return;

        setTotalAnswered(t => t + 1);

        if (answer === problem.answer) {
            playPop();
            const streakBonus = streak >= 3 ? streak * 2 : 0;
            const points = 10 + streakBonus;
            setScore(s => s + points);
            setStreak(s => s + 1);
            setCorrectAnswers(c => c + 1);
        } else {
            playLose();
            setStreak(0);
        }

        setProblem(generateProblem());
    };

    // ========== LOADING ==========
    if (gameState === 'loading') {
        return (
            <GameLoading
                gameName="سباق الرياضيات"
                gameEmoji="🧮"
                gameColor="from-blue-500 to-indigo-600"
                onComplete={() => setGameState('menu')}
                tips={[
                    'السلسلة الصحيحة تضاعف النقاط! 🔥',
                    'لديك 60 ثانية فقط! ⏰',
                    'ركز على الدقة أولاً! 🎯',
                ]}
            />
        );
    }

    // Menu
    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-background pb-20">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-2xl font-bold text-gradient">🔢 سباق الرياضيات</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                    <div className="text-center mb-8 mt-8 animate-slide-up">
                        <div className="text-7xl mb-4">🧮</div>
                        <h2 className="text-2xl font-bold mb-2">سباق الرياضيات</h2>
                        <p className="text-muted-foreground">حل أكبر عدد من المسائل في 60 ثانية!</p>
                    </div>

                    <div className="card-cartoon p-4 mb-6 text-center">
                        <p className="text-xl font-bold text-primary">🏆 أعلى نتيجة</p>
                        <p className="text-3xl font-black">{highScore}</p>
                    </div>

                    {/* Difficulty Selection */}
                    <div className="w-full mb-6">
                        <p className="font-bold mb-3 text-center">اختر الصعوبة:</p>
                        <div className="grid grid-cols-3 gap-3">
                            {[
                                { level: 'easy' as Difficulty, label: 'سهل', emoji: '🟢' },
                                { level: 'medium' as Difficulty, label: 'متوسط', emoji: '🟡' },
                                { level: 'hard' as Difficulty, label: 'صعب', emoji: '🔴' },
                            ].map(d => (
                                <button
                                    key={d.level}
                                    onClick={() => { playClick(); setDifficulty(d.level); }}
                                    className={`p-3 rounded-xl text-center font-bold transition-all ${difficulty === d.level
                                        ? 'bg-primary text-white scale-105'
                                        : 'bg-card border-2 border-border'
                                        }`}
                                >
                                    <span className="text-xl block">{d.emoji}</span>
                                    <span>{d.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={startGame}
                        className="btn-primary px-12 py-4 text-xl"
                    >
                        🚀 ابدأ السباق
                    </button>
                </main>
            </div>
        );
    }

    // Result
    if (gameState === 'result') {
        const accuracy = totalAnswered > 0 ? Math.round((correctAnswers / totalAnswered) * 100) : 0;
        const earnedCoins = Math.floor(score / 10);

        if (earnedCoins > 0) {
            addCoins(earnedCoins);
        }

        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-7xl mb-4">🏁</div>
                    <h2 className="text-3xl font-bold mb-2">انتهى الوقت!</h2>

                    <div className="grid grid-cols-2 gap-4 my-6">
                        <div className="text-center">
                            <p className="text-3xl font-black text-primary">{score}</p>
                            <p className="text-muted-foreground">النقاط</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-success">{correctAnswers}</p>
                            <p className="text-muted-foreground">صحيح</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black">{accuracy}%</p>
                            <p className="text-muted-foreground">الدقة</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-amber-500">{highScore}</p>
                            <p className="text-muted-foreground">الأعلى</p>
                        </div>
                    </div>

                    {earnedCoins > 0 && (
                        <div className="bg-yellow-500/20 text-yellow-600 p-4 rounded-xl mb-6">
                            <p className="font-bold text-lg">🪙 +{earnedCoins} عملة!</p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 سباق جديد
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
    return (
        <div className="min-h-screen bg-background pb-20">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <div className="text-center">
                        <p className="text-2xl font-bold">{score}</p>
                        <p className="text-xs text-muted-foreground">النقاط</p>
                    </div>
                    <div className={`text-3xl font-black ${timeLeft <= 10 ? 'text-destructive animate-pulse' : ''}`}>
                        ⏱️ {timeLeft}
                    </div>
                    <div className="text-center">
                        {streak >= 3 && (
                            <p className="text-orange-500 font-bold">🔥 {streak}</p>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {problem && (
                    <>
                        {/* Problem */}
                        <div className="card-cartoon p-8 mb-8 text-center w-full animate-fade-in">
                            <p className="text-5xl font-black">
                                {problem.a} {problem.operator} {problem.b} = ?
                            </p>
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-2 gap-4 w-full">
                            {problem.options.map((option, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleAnswer(option)}
                                    className="p-6 rounded-2xl bg-gradient-to-br from-primary to-accent text-white font-black text-3xl shadow-xl hover:scale-105 active:scale-95 transition-transform"
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default MathRaceGame;
