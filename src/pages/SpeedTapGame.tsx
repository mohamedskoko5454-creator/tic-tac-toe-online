/**
 * Speed Tap Game (لعبة السرعة)
 * 
 * Tap as many times as you can!
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'countdown' | 'playing' | 'result';

const SpeedTapGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [duration, setDuration] = useState(10);
    const [timeLeft, setTimeLeft] = useState(10);
    const [countdown, setCountdown] = useState(3);
    const [taps, setTaps] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('speedtap-best');
        return saved ? parseInt(saved) : 0;
    });
    const intervalRef = useRef<number | null>(null);

    // Start countdown
    const startGame = () => {
        playClick();
        setTaps(0);
        setTimeLeft(duration);
        setCountdown(3);
        setMode('countdown');
    };

    // Countdown effect
    useEffect(() => {
        if (mode !== 'countdown') return;

        if (countdown <= 0) {
            setMode('playing');
            return;
        }

        const timer = setTimeout(() => {
            playPop();
            setCountdown(c => c - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [mode, countdown]);

    // Game timer
    useEffect(() => {
        if (mode !== 'playing') return;

        intervalRef.current = window.setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    if (intervalRef.current) clearInterval(intervalRef.current);
                    return 0;
                }
                return t - 1;
            });
        }, 1000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [mode]);

    // Check game over
    useEffect(() => {
        if (mode === 'playing' && timeLeft === 0) {
            playVictory();
            if (taps > bestScore) {
                setBestScore(taps);
                localStorage.setItem('speedtap-best', taps.toString());
            }
            const bonus = Math.floor(taps / 10);
            if (bonus > 0) addCoins(bonus);
            setMode('result');
        }
    }, [timeLeft, mode, taps, bestScore]);

    // Handle tap
    const handleTap = useCallback(() => {
        if (mode !== 'playing') return;
        playPop();
        setTaps(t => t + 1);
    }, [mode]);

    // Get performance message
    const getPerformance = () => {
        const tps = taps / duration;
        if (tps >= 10) return { emoji: '🔥', text: 'إصبع البرق!', color: 'text-red-500' };
        if (tps >= 8) return { emoji: '⚡', text: 'سريع جداً!', color: 'text-yellow-500' };
        if (tps >= 6) return { emoji: '🚀', text: 'رائع!', color: 'text-blue-500' };
        if (tps >= 4) return { emoji: '👍', text: 'جيد!', color: 'text-green-500' };
        return { emoji: '🐢', text: 'حاول أكثر!', color: 'text-gray-500' };
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="لعبة السرعة"
                gameEmoji="👆"
                gameColor="from-primary to-accent"
                onComplete={() => setMode('menu')}
                tips={[
                    'استخدم أصبعين لسرعة أكبر! ✌️',
                    'ركز على الزر فقط! 🎯',
                    'تنفس ولا تتوتر! 🧘',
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
                        <h1 className="text-xl font-bold text-gradient">⚡ لعبة السرعة</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl animate-bounce-subtle">👆</div>
                    <h2 className="text-2xl font-bold">لعبة السرعة</h2>
                    <p className="text-muted-foreground text-center">
                        اضغط أكبر عدد ممكن في الوقت المحدد!
                    </p>

                    <div className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white px-6 py-3 rounded-full font-bold text-lg">
                        🏆 أفضل نتيجة: {bestScore}
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-muted-foreground">المدة:</span>
                        {[5, 10, 15, 30].map(d => (
                            <button
                                key={d}
                                onClick={() => { playClick(); setDuration(d); }}
                                className={`w-14 h-14 rounded-full font-bold text-lg transition-all ${duration === d
                                    ? 'bg-primary text-white scale-110 shadow-lg'
                                    : 'bg-muted hover:bg-muted/80'
                                    }`}
                            >
                                {d}s
                            </button>
                        ))}
                    </div>

                    <button onClick={startGame} className="btn-primary w-full max-w-xs py-4 text-lg mt-4">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // ========== COUNTDOWN ==========
    if (mode === 'countdown') {
        return (
            <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background flex items-center justify-center">
                <div className="text-center animate-pop-in">
                    <div className="text-9xl font-black text-primary animate-pulse">
                        {countdown || '🚀'}
                    </div>
                    <p className="text-2xl font-bold mt-4">استعد!</p>
                </div>
            </div>
        );
    }

    // ========== PLAYING ==========
    if (mode === 'playing') {
        const progress = ((duration - timeLeft) / duration) * 100;

        return (
            <div className="min-h-screen bg-gradient-to-b from-primary/30 to-background flex flex-col">
                {/* Progress bar */}
                <div className="h-2 bg-muted">
                    <div
                        className="h-full bg-primary transition-all duration-1000"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Timer and Score */}
                <div className="p-4 flex justify-between items-center">
                    <div className={`text-4xl font-bold ${timeLeft <= 3 ? 'text-red-500 animate-pulse' : ''}`}>
                        ⏱️ {timeLeft}
                    </div>
                    <div className="text-4xl font-bold text-primary">
                        {taps}
                    </div>
                </div>

                {/* Tap area */}
                <div className="flex-1 flex items-center justify-center p-4">
                    <button
                        onClick={handleTap}
                        className="w-56 h-56 rounded-full bg-gradient-to-br from-primary via-accent to-primary shadow-2xl shadow-primary/50 active:scale-90 transition-transform flex items-center justify-center"
                    >
                        <span className="text-white text-8xl">👆</span>
                    </button>
                </div>

                {/* TPS */}
                <div className="p-4 text-center pb-20">
                    <p className="text-2xl font-bold text-muted-foreground">
                        {(taps / Math.max(duration - timeLeft, 0.1)).toFixed(1)} ضغطة/ث
                    </p>
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const perf = getPerformance();
        const isNewRecord = taps === bestScore && taps > 0;
        const coinsEarned = Math.floor(taps / 10);

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">{perf.emoji}</div>
                    <h2 className={`text-3xl font-bold mb-2 ${perf.color}`}>{perf.text}</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-7xl font-black text-primary my-6">
                        {taps}
                    </div>

                    <p className="text-muted-foreground mb-2">
                        ضغطات في {duration} ثانية
                    </p>
                    <p className="text-xl font-bold text-muted-foreground mb-4">
                        ({(taps / duration).toFixed(1)} ضغطة/ثانية)
                    </p>

                    {coinsEarned > 0 && (
                        <p className="text-green-500 font-bold text-lg mb-4">
                            +{coinsEarned} عملة 🪙
                        </p>
                    )}

                    <div className="flex gap-4 mt-6">
                        <button onClick={startGame} className="btn-primary flex-1 py-4 text-lg">
                            🔄 أخرى
                        </button>
                        <button onClick={() => setMode('menu')} className="btn-secondary flex-1 py-4 text-lg">
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default SpeedTapGame;
