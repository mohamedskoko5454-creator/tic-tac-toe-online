/**
 * Higher Lower Game (أعلى أو أقل)
 * 
 * Guess if the next number is higher or lower!
 */

import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'reveal' | 'result';

const HigherLowerGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [currentNumber, setCurrentNumber] = useState(50);
    const [nextNumber, setNextNumber] = useState(0);
    const [score, setScore] = useState(0);
    const [guess, setGuess] = useState<'higher' | 'lower' | null>(null);
    const [isCorrect, setIsCorrect] = useState(false);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('higherlower-best');
        return saved ? parseInt(saved) : 0;
    });

    // Generate random number
    const generateNumber = useCallback(() => {
        return Math.floor(Math.random() * 100) + 1;
    }, []);

    // Start game
    const startGame = () => {
        playClick();
        setCurrentNumber(generateNumber());
        setNextNumber(generateNumber());
        setScore(0);
        setGuess(null);
        setMode('playing');
    };

    // Make guess
    const makeGuess = (choice: 'higher' | 'lower') => {
        playClick();
        setGuess(choice);

        const correct =
            (choice === 'higher' && nextNumber >= currentNumber) ||
            (choice === 'lower' && nextNumber <= currentNumber);

        setIsCorrect(correct);
        setMode('reveal');

        setTimeout(() => {
            if (correct) {
                playPop();
                setScore(s => s + 1);
                setCurrentNumber(nextNumber);
                setNextNumber(generateNumber());
                setGuess(null);
                setMode('playing');
            } else {
                playLose();
                if (score > bestScore) {
                    setBestScore(score);
                    localStorage.setItem('higherlower-best', score.toString());
                }
                const coins = Math.floor(score / 3);
                if (coins > 0) addCoins(coins);
                setMode('result');
            }
        }, 1500);
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="أعلى أو أقل"
                gameEmoji="🔢"
                gameColor="from-green-500 to-blue-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'لا تبالغ في التفكير! 🤔',
                    'الحظ يلعب دوراً! 🍀',
                    'الاستمرار هو المفتاح! 🔑',
                ]}
            />
        );
    }

    // ========== MENU ==========
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🔢 أعلى أو أقل</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="flex gap-4">
                        <span className="text-6xl">⬆️</span>
                        <span className="text-6xl">⬇️</span>
                    </div>
                    <h2 className="text-2xl font-bold">أعلى أو أقل</h2>
                    <p className="text-muted-foreground text-center max-w-xs">
                        خمن إذا كان الرقم التالي أعلى أو أقل!<br />
                        استمر في التخمين الصحيح!
                    </p>

                    <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-3 rounded-full font-bold">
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
            <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background flex flex-col">
                {/* Score */}
                <div className="p-4 flex justify-between items-center">
                    <button onClick={() => setMode('menu')} className="btn-icon">←</button>
                    <div className="bg-primary text-white px-6 py-2 rounded-full font-bold text-xl">
                        🔥 {score}
                    </div>
                    <div className="w-10" />
                </div>

                {/* Current number */}
                <div className="flex-1 flex flex-col items-center justify-center gap-8">
                    <div className="text-center">
                        <p className="text-muted-foreground mb-2">الرقم الحالي</p>
                        <div className="w-40 h-40 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl">
                            <span className="text-7xl font-black text-white">{currentNumber}</span>
                        </div>
                    </div>

                    <p className="text-xl font-bold">الرقم التالي أعلى أو أقل؟</p>

                    {/* Hidden next number */}
                    <div className="w-32 h-32 rounded-2xl bg-muted flex items-center justify-center shadow-lg">
                        <span className="text-5xl">❓</span>
                    </div>
                </div>

                {/* Buttons */}
                <div className="p-4 pb-20 flex gap-4 max-w-md mx-auto w-full">
                    <button
                        onClick={() => makeGuess('higher')}
                        className="flex-1 py-6 rounded-2xl bg-gradient-to-br from-green-400 to-green-600 text-white font-bold text-xl shadow-lg active:scale-95 transition-transform"
                    >
                        ⬆️ أعلى
                    </button>
                    <button
                        onClick={() => makeGuess('lower')}
                        className="flex-1 py-6 rounded-2xl bg-gradient-to-br from-red-400 to-red-600 text-white font-bold text-xl shadow-lg active:scale-95 transition-transform"
                    >
                        ⬇️ أقل
                    </button>
                </div>
            </div>
        );
    }

    // ========== REVEAL ==========
    if (mode === 'reveal') {
        return (
            <div className={`min-h-screen flex flex-col items-center justify-center p-4 ${isCorrect ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                }`}>
                <div className="text-center animate-pop-in">
                    <div className="text-8xl mb-4">{isCorrect ? '✅' : '❌'}</div>
                    <h2 className="text-3xl font-bold mb-4">
                        {isCorrect ? 'صحيح!' : 'خطأ!'}
                    </h2>

                    <div className="flex items-center justify-center gap-8 mb-6">
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">كان</p>
                            <span className="text-4xl font-bold">{currentNumber}</span>
                        </div>
                        <span className="text-3xl">{guess === 'higher' ? '⬆️' : '⬇️'}</span>
                        <div className="text-center">
                            <p className="text-sm text-muted-foreground">الجديد</p>
                            <span className={`text-4xl font-bold ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                                {nextNumber}
                            </span>
                        </div>
                    </div>

                    {isCorrect && <p className="text-green-600 font-bold">+1 نقطة!</p>}
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const isNewRecord = score === bestScore && score > 0;
        const coins = Math.floor(score / 3);

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">😢</div>
                    <h2 className="text-2xl font-bold mb-2">انتهت اللعبة!</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-6xl font-black text-primary my-4">
                        {score}
                    </div>
                    <p className="text-muted-foreground mb-4">تخمينات صحيحة متتالية</p>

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

export default HigherLowerGame;
