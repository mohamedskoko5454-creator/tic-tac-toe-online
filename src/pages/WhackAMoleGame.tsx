/**
 * Whack-A-Mole Game
 * 
 * Tap the moles (or emojis) as they appear!
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'won' | 'lost';

const MOLE_EMOJIS = ['🐹', '🐭', '🐻', '🐼', '🐨', '🐯'];
const BOMB_EMOJIS = ['💣', '🧨', '💥'];

const WhackAMoleGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [activeMole, setActiveMole] = useState<number | null>(null);
    const [moleType, setMoleType] = useState<'mole' | 'bomb'>('mole');
    const [moleEmoji, setMoleEmoji] = useState('🐹');
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem('whackamole-pigs-highscore');
        return saved ? parseInt(saved) : 0;
    });

    // Game loop
    useEffect(() => {
        if (mode !== 'playing') return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    endGame();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [mode]);

    // Mole Spawning Logic
    useEffect(() => {
        if (mode !== 'playing') {
            setActiveMole(null);
            return;
        }

        let timeout: NodeJS.Timeout;

        const loop = () => {
            const delay = Math.random() * 1000 + 500; // 0.5s to 1.5s
            timeout = setTimeout(() => {
                const position = Math.floor(Math.random() * 9);
                const isBomb = Math.random() > 0.8; // 20% chance of bomb

                setActiveMole(position);
                setMoleType(isBomb ? 'bomb' : 'mole');
                setMoleEmoji(
                    isBomb
                        ? BOMB_EMOJIS[Math.floor(Math.random() * BOMB_EMOJIS.length)]
                        : MOLE_EMOJIS[Math.floor(Math.random() * MOLE_EMOJIS.length)]
                );

                // Hide after short time
                setTimeout(() => {
                    setActiveMole(null);
                    loop(); // Schedule next
                }, Math.random() * 800 + 400); // Visible for 0.4s to 1.2s
            }, delay);
        };

        loop();

        return () => clearTimeout(timeout);
    }, [mode]);

    const startGame = () => {
        playClick();
        setScore(0);
        setTimeLeft(30);
        setMode('playing');
    };

    const endGame = () => {
        playVictory();
        setMode('won'); // Simplified: always "finished" state
        if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('whackamole-pigs-highscore', score.toString());
        }
        addCoins(Math.floor(score / 5)); // 1 coin per 5 points
    };

    const whack = (index: number) => {
        if (index !== activeMole) return;

        if (moleType === 'mole') {
            playPop();
            setScore(s => s + 10);
        } else {
            playLose();
            setScore(s => Math.max(0, s - 20)); // Penalty
            // Visual shake/feedback could occur here
        }
        setActiveMole(null); // Hide immediately
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="صيد الحيوانات"
                gameEmoji="🔨"
                gameColor="from-green-500 to-emerald-600"
                onComplete={() => setMode('menu')}
                tips={[
                    'اضغط بسرعة! ⚡',
                    'احذر من القنابل! 💣',
                    'كل حيوان = 10 نقاط! 🎯'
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
                        <h1 className="text-xl font-bold text-gradient">🔨 صيد الحيوانات</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="text-center space-y-6 max-w-sm w-full">
                        <div className="w-32 h-32 mx-auto bg-green-100 rounded-full flex items-center justify-center text-6xl shadow-cartoon animate-bounce-subtle">
                            🐹
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-3xl font-black">جاهز للصيد؟</h2>
                            <p className="text-muted-foreground">اضغط على الحيوانات وتجنب القنابل!</p>
                        </div>

                        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-4 rounded-xl shadow-lg">
                            <p className="font-bold text-sm opacity-90">أفضل نتيجة</p>
                            <p className="text-3xl font-black">{highScore}</p>
                        </div>

                        <button
                            onClick={startGame}
                            className="btn-primary w-full py-4 text-xl shadow-cartoon-lg hover:scale-105 transition-transform"
                        >
                            🚀 ابدأ اللعب
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // ========== PLAYING / WON ==========
    return (
        <div className="min-h-screen bg-background flex flex-col safe-area-inset cursor-crosshair">
            {/* HUD */}
            <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-3 shadow-md">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <div className="bg-red-100 dark:bg-red-900/30 text-red-600 px-4 py-2 rounded-xl font-bold font-mono text-xl w-24 text-center border-2 border-red-200">
                        ⏱️ {timeLeft}
                    </div>

                    {mode === 'playing' ? (
                        <button onClick={() => setMode('menu')} className="btn-icon w-10 h-10 text-sm">⏸️</button>
                    ) : (
                        <button onClick={() => setMode('menu')} className="btn-icon w-10 h-10 text-sm">↩️</button>
                    )}

                    <div className="bg-blue-100 dark:bg-blue-900/30 text-blue-600 px-4 py-2 rounded-xl font-bold font-mono text-xl w-24 text-center border-2 border-blue-200">
                        ⭐ {score}
                    </div>
                </div>
            </header>

            {/* GAME BOARD */}
            {mode === 'playing' ? (
                <main className="flex-1 flex items-center justify-center p-4">
                    <div className="grid grid-cols-3 gap-4 max-w-sm w-full">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                            <div
                                key={i}
                                className="aspect-square bg-[#795548] rounded-full relative border-b-8 border-[#5D4037] shadow-inner overflow-hidden ring-4 ring-[#8D6E63]/50"
                            >
                                {/* Hole shadow */}
                                <div className="absolute inset-0 bg-black/30 rounded-full scale-75 transform translate-y-2 blur-sm"></div>

                                {/* Mole / Bomb */}
                                <div
                                    className={`absolute inset-0 flex items-center justify-center text-5xl transition-all duration-100 cursor-pointer ${activeMole === i
                                            ? 'translate-y-0 opacity-100 scale-100'
                                            : 'translate-y-full opacity-0 scale-50'
                                        }`}
                                    onClick={() => whack(i)}
                                >
                                    {moleType === 'mole' ? moleEmoji : '💣'}
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            ) : (
                // GAME OVER SCREEN
                <main className="flex-1 flex items-center justify-center p-4 animate-fade-in">
                    <div className="card-cartoon p-8 text-center max-w-sm w-full space-y-6">
                        <div className="text-6xl mb-2">🏆</div>

                        <div className="space-y-1">
                            <h2 className="text-3xl font-black text-primary">انتهى الوقت!</h2>
                            <p className="text-muted-foreground">صيد رائع!</p>
                        </div>

                        <div className="bg-muted p-4 rounded-xl border-2 border-border">
                            <p className="text-sm text-muted-foreground mb-1">النتيجة النهائية</p>
                            <p className="text-4xl font-black text-primary">{score}</p>
                        </div>

                        {score > 0 && Math.floor(score / 5) > 0 && (
                            <div className="py-2 text-green-600 font-bold bg-green-100 rounded-lg animate-pulse">
                                +{Math.floor(score / 5)} عملة 🪙
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <button onClick={startGame} className="btn-primary py-3 text-lg">
                                🔄 مرة أخرى
                            </button>
                            <Link to="/" className="btn-secondary py-3 text-lg flex items-center justify-center">
                                🏠 خروج
                            </Link>
                        </div>
                    </div>
                </main>
            )}
        </div>
    );
};

export default WhackAMoleGame;
