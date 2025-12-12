/**
 * Reaction Game
 * 
 * Test your reaction speed!
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playWrong, playGo } from '../services/soundService';

type GameState = 'idle' | 'waiting' | 'ready' | 'clicked' | 'tooEarly';

const ReactionGame: React.FC = () => {
    const [gameState, setGameState] = useState<GameState>('idle');
    const [reactionTime, setReactionTime] = useState<number | null>(null);
    const [bestTime, setBestTime] = useState<number | null>(null);
    const [times, setTimes] = useState<number[]>([]);
    const [round, setRound] = useState(0);
    const startTimeRef = useRef<number>(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Load best time
    useEffect(() => {
        const saved = localStorage.getItem('reaction-best');
        if (saved) setBestTime(parseInt(saved));
    }, []);

    /**
     * Start waiting phase
     */
    const startGame = useCallback(() => {
        playClick();
        setGameState('waiting');
        setReactionTime(null);

        // Random delay 1-5 seconds
        const delay = 1000 + Math.random() * 4000;

        timerRef.current = setTimeout(() => {
            setGameState('ready');
            startTimeRef.current = Date.now();
            playGo();
        }, delay);
    }, []);

    /**
     * Handle click
     */
    const handleClick = useCallback(() => {
        if (gameState === 'waiting') {
            // Clicked too early
            playWrong();
            setGameState('tooEarly');
            if (timerRef.current) clearTimeout(timerRef.current);
        } else if (gameState === 'ready') {
            // Calculate reaction time
            const time = Date.now() - startTimeRef.current;
            setReactionTime(time);
            setTimes(prev => [...prev, time]);
            setRound(r => r + 1);
            setGameState('clicked');

            if (time < 250) playVictory();
            else playPop();

            // Save best time
            if (!bestTime || time < bestTime) {
                setBestTime(time);
                localStorage.setItem('reaction-best', time.toString());
            }
        }
    }, [gameState, bestTime]);

    /**
     * Get average time
     */
    const getAverage = () => {
        if (times.length === 0) return 0;
        return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    };

    /**
     * Get rating
     */
    const getRating = (time: number) => {
        if (time < 200) return { text: 'خارق! ⚡', color: 'text-purple-500' };
        if (time < 250) return { text: 'ممتاز! 🌟', color: 'text-success' };
        if (time < 350) return { text: 'جيد جداً! 👍', color: 'text-blue-500' };
        if (time < 500) return { text: 'جيد 😊', color: 'text-yellow-500' };
        return { text: 'يمكنك أفضل! 💪', color: 'text-muted-foreground' };
    };

    /**
     * Reset game
     */
    const resetGame = () => {
        playClick();
        setGameState('idle');
        setReactionTime(null);
        setTimes([]);
        setRound(0);
    };

    // Cleanup
    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    return (
        <div className="min-h-screen bg-background safe-area-inset flex flex-col">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">⚡ سرعة رد الفعل</h1>
                    <button onClick={resetGame} className="btn-icon">🔄</button>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4">
                {gameState === 'idle' && (
                    <div className="text-center animate-slide-up">
                        <div className="text-8xl mb-6 animate-bounce-subtle">⚡</div>
                        <h2 className="text-2xl font-bold mb-4">اختبر سرعة ردك!</h2>
                        <p className="text-muted-foreground mb-6">
                            انتظر حتى يتحول اللون للأخضر ثم اضغط بأسرع ما يمكن
                        </p>

                        {bestTime && (
                            <div className="card-cartoon p-4 mb-6">
                                <p className="text-sm text-muted-foreground">🏆 أفضل وقت</p>
                                <p className="text-3xl font-bold text-primary">{bestTime} ms</p>
                            </div>
                        )}

                        <button onClick={startGame} className="btn-primary px-8 py-4 text-lg">
                            🚀 ابدأ
                        </button>
                    </div>
                )}

                {(gameState === 'waiting' || gameState === 'ready') && (
                    <button
                        onClick={handleClick}
                        className={`w-72 h-72 rounded-3xl flex flex-col items-center justify-center transition-all duration-200 shadow-cartoon-lg ${gameState === 'waiting'
                                ? 'bg-gradient-to-br from-red-500 to-orange-500'
                                : 'bg-gradient-to-br from-green-500 to-emerald-500 animate-pulse'
                            }`}
                    >
                        <span className="text-6xl mb-4">
                            {gameState === 'waiting' ? '⏳' : '👆'}
                        </span>
                        <p className="text-white text-xl font-bold">
                            {gameState === 'waiting' ? 'انتظر...' : 'اضغط الآن!'}
                        </p>
                    </button>
                )}

                {gameState === 'tooEarly' && (
                    <div className="text-center animate-slide-up">
                        <span className="text-8xl block mb-6">😬</span>
                        <h2 className="text-2xl font-bold text-destructive mb-4">
                            مبكر جداً!
                        </h2>
                        <p className="text-muted-foreground mb-6">
                            انتظر حتى يتحول اللون للأخضر
                        </p>
                        <button onClick={startGame} className="btn-primary px-8">
                            🔄 حاول مجدداً
                        </button>
                    </div>
                )}

                {gameState === 'clicked' && reactionTime && (
                    <div className="text-center animate-slide-up">
                        <span className="text-8xl block mb-4">
                            {reactionTime < 250 ? '🏆' : reactionTime < 350 ? '⭐' : '👍'}
                        </span>

                        <div className="card-cartoon p-6 mb-6">
                            <p className="text-sm text-muted-foreground mb-2">وقت ردك:</p>
                            <p className="text-5xl font-black text-primary mb-2">{reactionTime} ms</p>
                            <p className={`font-bold ${getRating(reactionTime).color}`}>
                                {getRating(reactionTime).text}
                            </p>
                        </div>

                        {times.length > 1 && (
                            <div className="flex justify-center gap-4 mb-6">
                                <div className="card-cartoon p-3 text-center">
                                    <p className="text-2xl font-bold">{getAverage()}</p>
                                    <p className="text-xs text-muted-foreground">المتوسط</p>
                                </div>
                                <div className="card-cartoon p-3 text-center">
                                    <p className="text-2xl font-bold text-success">{Math.min(...times)}</p>
                                    <p className="text-xs text-muted-foreground">الأفضل</p>
                                </div>
                                <div className="card-cartoon p-3 text-center">
                                    <p className="text-2xl font-bold">{round}</p>
                                    <p className="text-xs text-muted-foreground">الجولات</p>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 justify-center">
                            <button onClick={startGame} className="btn-primary px-6">
                                🔄 مرة أخرى
                            </button>
                            <button onClick={resetGame} className="btn-secondary px-6">
                                🏠 البداية
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ReactionGame;

