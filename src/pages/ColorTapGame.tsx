/**
 * Color Tap Game (لعبة الألوان)
 * 
 * Tap the correct color as fast as you can!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';

type GameMode = 'menu' | 'playing' | 'result';

interface ColorOption {
    name: string;
    nameAr: string;
    bg: string;
    text: string;
}

const COLORS: ColorOption[] = [
    { name: 'red', nameAr: 'أحمر', bg: 'bg-red-500', text: 'text-red-500' },
    { name: 'blue', nameAr: 'أزرق', bg: 'bg-blue-500', text: 'text-blue-500' },
    { name: 'green', nameAr: 'أخضر', bg: 'bg-green-500', text: 'text-green-500' },
    { name: 'yellow', nameAr: 'أصفر', bg: 'bg-yellow-500', text: 'text-yellow-500' },
    { name: 'purple', nameAr: 'بنفسجي', bg: 'bg-purple-500', text: 'text-purple-500' },
    { name: 'orange', nameAr: 'برتقالي', bg: 'bg-orange-500', text: 'text-orange-500' },
];

const ColorTapGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('menu');
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [level, setLevel] = useState(1);
    const [targetColor, setTargetColor] = useState<ColorOption>(COLORS[0]);
    const [displayColor, setDisplayColor] = useState<ColorOption>(COLORS[0]);
    const [options, setOptions] = useState<ColorOption[]>([]);
    const [timeLeft, setTimeLeft] = useState(30);
    const [streak, setStreak] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('colortap-best');
        return saved ? parseInt(saved) : 0;
    });
    const [showFeedback, setShowFeedback] = useState<'correct' | 'wrong' | null>(null);

    // Generate new round
    const generateRound = useCallback(() => {
        // Pick target color (the word)
        const target = COLORS[Math.floor(Math.random() * COLORS.length)];
        // Pick display color (the text color, might be different)
        let display = target;
        if (level > 1 && Math.random() > 0.5) {
            // Make it tricky - show wrong color
            do {
                display = COLORS[Math.floor(Math.random() * COLORS.length)];
            } while (display.name === target.name);
        }

        setTargetColor(target);
        setDisplayColor(display);

        // Generate options (4 colors including correct one)
        const optionSet = new Set<string>([target.name]);
        while (optionSet.size < Math.min(4, COLORS.length)) {
            optionSet.add(COLORS[Math.floor(Math.random() * COLORS.length)].name);
        }
        const shuffledOptions = Array.from(optionSet)
            .map(name => COLORS.find(c => c.name === name)!)
            .sort(() => Math.random() - 0.5);
        setOptions(shuffledOptions);
    }, [level]);

    // Start game
    const startGame = () => {
        playClick();
        setScore(0);
        setLives(3);
        setLevel(1);
        setTimeLeft(30);
        setStreak(0);
        generateRound();
        setMode('playing');
    };

    // Timer
    useEffect(() => {
        if (mode !== 'playing') return;
        if (timeLeft <= 0) {
            endGame();
            return;
        }
        const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
        return () => clearTimeout(timer);
    }, [mode, timeLeft]);

    // End game
    const endGame = () => {
        playVictory();
        if (score > bestScore) {
            setBestScore(score);
            localStorage.setItem('colortap-best', score.toString());
        }
        const coins = Math.floor(score / 5);
        if (coins > 0) addCoins(coins);
        setMode('result');
    };

    // Handle tap
    const handleTap = (color: ColorOption) => {
        // The correct answer is the TARGET color (the word), not the display color
        if (color.name === targetColor.name) {
            playPop();
            setScore(s => s + (10 + streak * 2));
            setStreak(s => s + 1);
            setShowFeedback('correct');

            // Level up every 10 correct
            if ((score + 10) % 50 === 0) {
                setLevel(l => Math.min(l + 1, 5));
            }

            setTimeout(() => {
                setShowFeedback(null);
                generateRound();
            }, 200);
        } else {
            playLose();
            setStreak(0);
            setLives(l => l - 1);
            setShowFeedback('wrong');

            setTimeout(() => {
                setShowFeedback(null);
                if (lives <= 1) {
                    endGame();
                } else {
                    generateRound();
                }
            }, 500);
        }
    };

    // ========== MENU ==========
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🎨 لعبة الألوان</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="flex gap-2">
                        {COLORS.slice(0, 4).map(c => (
                            <div key={c.name} className={`w-12 h-12 rounded-full ${c.bg} animate-bounce-subtle`} style={{ animationDelay: `${Math.random()}s` }} />
                        ))}
                    </div>

                    <h2 className="text-2xl font-bold">لعبة الألوان</h2>
                    <p className="text-muted-foreground text-center max-w-xs">
                        اقرأ الكلمة واضغط على اللون الصحيح!<br />
                        <span className="text-sm">انتبه: لون الكلمة قد يكون مختلف!</span>
                    </p>

                    <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-full font-bold">
                        🏆 أفضل نتيجة: {bestScore}
                    </div>

                    <button onClick={startGame} className="btn-primary w-full max-w-xs py-4 text-lg">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // ========== PLAYING ==========
    if (mode === 'playing') {
        return (
            <div className={`min-h-screen flex flex-col transition-colors duration-200 ${showFeedback === 'correct' ? 'bg-green-100 dark:bg-green-900/30' :
                    showFeedback === 'wrong' ? 'bg-red-100 dark:bg-red-900/30' : 'bg-background'
                }`}>
                {/* Header */}
                <div className="p-4 flex justify-between items-center">
                    <div className="flex gap-1">
                        {Array(3).fill(0).map((_, i) => (
                            <span key={i} className={`text-2xl ${i < lives ? '' : 'opacity-30'}`}>❤️</span>
                        ))}
                    </div>
                    <div className="text-2xl font-bold text-primary">{score}</div>
                    <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : ''}`}>
                        ⏱️ {timeLeft}
                    </div>
                </div>

                {/* Level & Streak */}
                <div className="px-4 flex justify-between text-sm">
                    <span className="bg-primary/20 px-3 py-1 rounded-full">المستوى {level}</span>
                    {streak > 2 && (
                        <span className="bg-orange-500 text-white px-3 py-1 rounded-full animate-pulse">
                            🔥 {streak} متتالية
                        </span>
                    )}
                </div>

                {/* Target word */}
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">اضغط على اللون:</p>
                        <h1 className={`text-5xl font-black ${displayColor.text}`}>
                            {targetColor.nameAr}
                        </h1>
                    </div>
                </div>

                {/* Color options */}
                <div className="p-4 pb-20">
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                        {options.map(color => (
                            <button
                                key={color.name}
                                onClick={() => handleTap(color)}
                                className={`${color.bg} h-24 rounded-2xl shadow-lg active:scale-95 transition-transform flex items-center justify-center`}
                            >
                                <span className="text-white text-2xl font-bold drop-shadow-lg">
                                    {color.nameAr}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const isNewRecord = score === bestScore && score > 0;
        const coins = Math.floor(score / 5);

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">🎨</div>
                    <h2 className="text-2xl font-bold mb-2">انتهت اللعبة!</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-6xl font-black text-primary my-4">
                        {score}
                    </div>
                    <p className="text-muted-foreground mb-4">نقطة</p>

                    <div className="flex justify-center gap-6 mb-4 text-sm">
                        <div className="bg-muted px-4 py-2 rounded-lg">
                            <p className="text-muted-foreground">المستوى</p>
                            <p className="font-bold text-lg">{level}</p>
                        </div>
                        <div className="bg-muted px-4 py-2 rounded-lg">
                            <p className="text-muted-foreground">أفضل تتابع</p>
                            <p className="font-bold text-lg">{streak}</p>
                        </div>
                    </div>

                    {coins > 0 && (
                        <p className="text-green-500 font-bold mb-4">
                            +{coins} عملة 🪙
                        </p>
                    )}

                    <div className="flex gap-4">
                        <button onClick={startGame} className="btn-primary flex-1 py-3">
                            🔄 أخرى
                        </button>
                        <button onClick={() => setMode('menu')} className="btn-secondary flex-1 py-3">
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default ColorTapGame;
