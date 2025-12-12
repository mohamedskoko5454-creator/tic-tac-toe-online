/**
 * Color Match Game
 * 
 * Don't get fooled by the colors - match the text!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

const COLORS = [
    { name: 'أحمر', color: '#ef4444' },
    { name: 'أزرق', color: '#3b82f6' },
    { name: 'أخضر', color: '#22c55e' },
    { name: 'أصفر', color: '#eab308' },
    { name: 'بنفسجي', color: '#a855f7' },
    { name: 'برتقالي', color: '#f97316' },
];

interface Challenge {
    text: string;  // Color name displayed
    displayColor: string;  // Color the text is displayed in
    correctColor: string;  // The actual color we're asking about
}

type Mode = 'text' | 'color';  // text = match the word, color = match the display color

const ColorMatchGame: React.FC = () => {
    const [gameState, setGameState] = useState<'loading' | 'menu' | 'playing' | 'result'>('loading');
    const [mode, setMode] = useState<Mode>('text');
    const [challenge, setChallenge] = useState<Challenge | null>(null);
    const [options, setOptions] = useState<string[]>([]);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [streak, setStreak] = useState(0);
    const [highScore, setHighScore] = useState(0);
    const [round, setRound] = useState(0);
    const [answered, setAnswered] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('color_match_highscore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    const generateChallenge = useCallback(() => {
        const textColor = COLORS[Math.floor(Math.random() * COLORS.length)];
        const displayColor = COLORS[Math.floor(Math.random() * COLORS.length)];

        const correctAnswer = mode === 'text' ? textColor.name : displayColor.name;

        // Generate options (including correct one)
        const allOptions = [correctAnswer];
        while (allOptions.length < 4) {
            const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)].name;
            if (!allOptions.includes(randomColor)) {
                allOptions.push(randomColor);
            }
        }

        setChallenge({
            text: textColor.name,
            displayColor: displayColor.color,
            correctColor: correctAnswer,
        });
        setOptions(allOptions.sort(() => Math.random() - 0.5));
        setAnswered(false);
    }, [mode]);

    const startGame = () => {
        playClick();
        setScore(0);
        setLives(3);
        setStreak(0);
        setRound(0);
        generateChallenge();
        setGameState('playing');
    };

    const handleAnswer = (answer: string) => {
        if (answered || !challenge) return;
        setAnswered(true);
        setRound(r => r + 1);

        if (answer === challenge.correctColor) {
            playPop();
            const bonus = streak >= 3 ? streak * 2 : 0;
            setScore(s => s + 10 + bonus);
            setStreak(s => s + 1);

            setTimeout(() => {
                generateChallenge();
            }, 500);
        } else {
            playLose();
            setStreak(0);
            setLives(l => {
                const newLives = l - 1;
                if (newLives <= 0) {
                    setTimeout(() => {
                        setGameState('result');
                        if (score > highScore) {
                            setHighScore(score);
                            localStorage.setItem('color_match_highscore', String(score));
                        }
                    }, 500);
                } else {
                    setTimeout(() => {
                        generateChallenge();
                    }, 500);
                }
                return newLives;
            });
        }
    };

    // ========== LOADING ==========
    if (gameState === 'loading') {
        return (
            <GameLoading
                gameName="طابق الألوان"
                gameEmoji="🎨"
                gameColor="from-pink-500 to-purple-600"
                onComplete={() => setGameState('menu')}
                tips={[
                    'اقرأ النص ولا تنظر للون! 👀',
                    'ركز جيداً! 🎯',
                    'السرعة تزيد مع الوقت! ⚡',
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
                        <h1 className="text-2xl font-bold text-gradient">🎨 طابق الألوان</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                    <div className="text-center mb-8 mt-8 animate-slide-up">
                        <div className="text-7xl mb-4">🎨</div>
                        <h2 className="text-2xl font-bold mb-2">طابق الألوان</h2>
                        <p className="text-muted-foreground">لا تنخدع بالألوان!</p>
                    </div>

                    <div className="card-cartoon p-4 mb-6 text-center">
                        <p className="text-xl font-bold text-primary">🏆 أعلى نتيجة</p>
                        <p className="text-3xl font-black">{highScore}</p>
                    </div>

                    {/* Mode Selection */}
                    <div className="w-full mb-6">
                        <p className="font-bold mb-3 text-center">اختر الوضع:</p>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => { playClick(); setMode('text'); }}
                                className={`p-4 rounded-xl text-center font-bold transition-all ${mode === 'text'
                                    ? 'bg-primary text-white scale-105'
                                    : 'bg-card border-2 border-border'
                                    }`}
                            >
                                <span className="text-2xl block mb-2">📝</span>
                                <span>طابق النص</span>
                                <p className="text-xs text-muted-foreground mt-1">اختر ما تقرأه</p>
                            </button>
                            <button
                                onClick={() => { playClick(); setMode('color'); }}
                                className={`p-4 rounded-xl text-center font-bold transition-all ${mode === 'color'
                                    ? 'bg-primary text-white scale-105'
                                    : 'bg-card border-2 border-border'
                                    }`}
                            >
                                <span className="text-2xl block mb-2">🌈</span>
                                <span>طابق اللون</span>
                                <p className="text-xs text-muted-foreground mt-1">اختر لون الكتابة</p>
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={startGame}
                        className="btn-primary px-12 py-4 text-xl"
                    >
                        🚀 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // Result
    if (gameState === 'result') {
        const earnedCoins = Math.floor(score / 10);
        if (earnedCoins > 0) {
            addCoins(earnedCoins);
        }

        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-7xl mb-4">🎨</div>
                    <h2 className="text-3xl font-bold mb-2">انتهت اللعبة!</h2>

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

                    {earnedCoins > 0 && (
                        <div className="bg-yellow-500/20 text-yellow-600 p-4 rounded-xl mb-6">
                            <p className="font-bold text-lg">🪙 +{earnedCoins} عملة!</p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 المحاولة مرة أخرى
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
                    <div className="flex gap-1">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <span key={i} className={`text-2xl ${i < lives ? '' : 'opacity-20'}`}>
                                ❤️
                            </span>
                        ))}
                    </div>
                    <div className="text-center">
                        {streak >= 3 && (
                            <p className="text-orange-500 font-bold">🔥 {streak}</p>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {challenge && (
                    <>
                        {/* Question */}
                        <div className="text-center mb-6">
                            <p className="text-lg text-muted-foreground mb-2">
                                {mode === 'text' ? 'ما هو النص المكتوب؟' : 'ما هو لون الكتابة؟'}
                            </p>
                        </div>

                        {/* Challenge */}
                        <div className="card-cartoon p-8 mb-8 text-center w-full">
                            <p
                                className="text-5xl font-black"
                                style={{ color: challenge.displayColor }}
                            >
                                {challenge.text}
                            </p>
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-2 gap-4 w-full">
                            {options.map((option, i) => {
                                const colorInfo = COLORS.find(c => c.name === option);
                                return (
                                    <button
                                        key={i}
                                        onClick={() => handleAnswer(option)}
                                        disabled={answered}
                                        className={`
                                            p-4 rounded-2xl font-bold text-xl shadow-lg transition-all
                                            ${answered && option === challenge.correctColor
                                                ? 'bg-success text-white scale-105'
                                                : answered
                                                    ? 'opacity-50'
                                                    : 'bg-card border-2 border-border hover:scale-105 active:scale-95'
                                            }
                                        `}
                                        style={!answered ? { borderColor: colorInfo?.color } : {}}
                                    >
                                        <span
                                            className="block w-8 h-8 rounded-full mx-auto mb-2"
                                            style={{ backgroundColor: colorInfo?.color }}
                                        />
                                        {option}
                                    </button>
                                );
                            })}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default ColorMatchGame;
