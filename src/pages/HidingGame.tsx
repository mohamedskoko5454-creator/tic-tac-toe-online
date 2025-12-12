/**
 * Hiding Game (لعبة الاستغماية / الاختباء)
 * 
 * Find the hidden character among many distractions within the time limit.
 * "Where's Waldo" style mini-game.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose, playCoin } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'found' | 'timeout' | 'result';

interface Item {
    id: number;
    emoji: string;
    x: number;
    y: number;
    rotation: number;
    scale: number;
    isTarget: boolean;
}

const TARGETS = [
    { emoji: '🐼', name: 'الباندا', distrators: ['🐻', '🐨', '🐯', '🦁', '🐵', '🐶', '🐺', '🐗'] },
    { emoji: '🍄', name: 'الفطر الأحمر', distrators: ['🌲', '🌳', '🌴', '🌵', '🌻', '🌹', '🌷', '🪵'] },
    { emoji: '💎', name: 'الألماس', distrators: ['💍', '👑', '🔮', '🧿', '💠', '🔷', '🔹', '🧊'] },
    { emoji: '👻', name: 'الشبح', distrators: ['💀', '👽', '👾', '🤖', '🎃', '🤡', '👹', '👺'] },
    { emoji: '🎈', name: 'البالون الأحمر', distrators: ['🧶', '📍', '🪀', '💊', '🏮', '🎒', '📕', '🥊'] },
];

const HidingGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [level, setLevel] = useState(1);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [items, setItems] = useState<Item[]>([]);
    const [target, setTarget] = useState(TARGETS[0]);
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem('hiding-game-highscore');
        return saved ? parseInt(saved) : 0;
    });

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const generateLevel = (lvl: number) => {
        // Pick random target type
        const targetType = TARGETS[Math.floor(Math.random() * TARGETS.length)];
        setTarget(targetType);

        // Calculate quantity based on level (start 30, max 200)
        const count = Math.min(30 + (lvl * 10), 200);

        const newItems: Item[] = [];
        const containerW = window.innerWidth - 60; // Padding
        const containerH = window.innerHeight - 200; // Header/Footer space

        // Create Distractors
        for (let i = 0; i < count; i++) {
            newItems.push({
                id: i,
                emoji: targetType.distrators[Math.floor(Math.random() * targetType.distrators.length)],
                x: Math.random() * containerW,
                y: Math.random() * containerH,
                rotation: Math.random() * 360,
                scale: 0.8 + Math.random() * 0.5,
                isTarget: false
            });
        }

        // Add Target (Ensure it's last so it renders on top? or random z-index?)
        // Let's mix it in.
        const targetItem: Item = {
            id: 9999,
            emoji: targetType.emoji,
            x: Math.random() * containerW,
            y: Math.random() * containerH,
            rotation: Math.random() * 45 - 22.5, // Slight tilt only
            scale: 1.0,
            isTarget: true
        };

        // Insert at random position to affect render order?
        const spliceIdx = Math.floor(Math.random() * newItems.length);
        newItems.splice(spliceIdx, 0, targetItem);

        setItems(newItems);
        setTimeLeft(Math.max(15 - Math.floor(lvl / 2), 5)); // Less time per level? Or constant?
        // Let's do: 15s base, + more items makes it harder naturally.
        setTimeLeft(20);
    };

    const startGame = () => {
        playClick();
        setLevel(1);
        setScore(0);
        generateLevel(1);
        setMode('playing');
    };

    const nextLevel = () => {
        playVictory();
        setTimeout(() => {
            const next = level + 1;
            setLevel(next);
            setScore(s => s + 10); // 10 pts per level
            generateLevel(next);
            setMode('playing');
        }, 1500);
    };

    const handleItemClick = (item: Item) => {
        if (mode !== 'playing') return;

        if (item.isTarget) {
            playPop();
            playCoin();
            setMode('found');
            nextLevel();
        } else {
            // Penalty?
            playClick(); // Just click sound
            // Maybe reduce time
            setTimeLeft(t => Math.max(t - 2, 0));
        }
    };

    useEffect(() => {
        if (mode === 'playing') {
            timerRef.current = setInterval(() => {
                setTimeLeft(t => {
                    if (t <= 1) {
                        // Timeout
                        setMode('timeout');
                        playLose();
                        // Check Highscore
                        if (score > highScore) {
                            setHighScore(score);
                            localStorage.setItem('hiding-game-highscore', score.toString());
                        }
                        // Coins
                        const coins = Math.floor(score / 5);
                        if (coins > 0) addCoins(coins);

                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [mode, score, highScore]);


    // ========== RENDERING ==========

    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="أين هو؟"
                gameEmoji="🔎"
                gameColor="from-purple-500 to-indigo-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'ابحث عن الشكل المطلوب بسرعة! ⏱️',
                    'اضغط عليه فور إيجاده! 👆',
                    'الخطأ ينقص من وقتك! ⚠️'
                ]}
            />
        );
    }

    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-indigo-50 flex flex-col items-center justify-center p-4">
                <div className="text-center w-full max-w-sm space-y-8 animate-slide-up">
                    <div className="text-9xl mb-4 animate-pulse">🧐</div>
                    <h1 className="text-4xl font-black text-indigo-900">أين هو؟</h1>
                    <p className="text-indigo-600">لعبة قوة الملاحظة والسرعة</p>

                    <div className="bg-white p-6 rounded-3xl shadow-xl border-b-4 border-indigo-100">
                        <span className="block text-xs font-bold text-gray-400 uppercase">أعلى نتيجة</span>
                        <span className="text-5xl font-black text-indigo-500">{highScore}</span>
                    </div>

                    <button onClick={startGame} className="btn-primary w-full py-4 text-xl shadow-indigo-200">
                        🔍 ابدأ البحث
                    </button>
                    <Link to="/" className="block">
                        <button onClick={() => playClick()} className="text-indigo-400 font-bold hover:text-indigo-600">
                            خروج
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    if (mode === 'timeout') {
        return (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
                <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-7xl mb-4">⌛</div>
                    <h2 className="text-3xl font-black text-gray-800 mb-2">انتهى الوقت!</h2>

                    <div className="bg-indigo-50 p-4 rounded-xl my-6">
                        <p className="text-xs font-bold text-indigo-400 uppercase">مستواك</p>
                        <p className="text-4xl font-black text-indigo-600">{level}</p>
                    </div>

                    <p className="text-gray-500 mb-6">لقد وصلت للمستوى {level} وحققت {score} نقطة!</p>

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 حاول مرة أخرى
                        </button>
                        <Link to="/">
                            <button onClick={() => playClick()} className="btn-secondary w-full py-3">
                                🏠 القائمة
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 overflow-hidden relative touch-none select-none">
            {/* HUD */}
            <div className="absolute top-0 left-0 right-0 bg-white/90 backdrop-blur-md border-b border-indigo-100 p-4 z-50 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-3xl shadow-inner">
                        {target.emoji}
                    </div>
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase">ابحث عن</p>
                        <p className="font-bold text-indigo-900 leading-none">{target.name}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-center">
                        <p className="text-xs text-gray-400 font-bold">الوقت</p>
                        <p className={`text-2xl font-black font-mono ${timeLeft < 5 ? 'text-red-500 animate-pulse' : 'text-gray-800'}`}>
                            {timeLeft}
                        </p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs text-gray-400 font-bold">المستوى</p>
                        <p className="text-2xl font-black text-indigo-600">{level}</p>
                    </div>
                </div>
            </div>

            {/* Game Area */}
            <div className="absolute inset-0 top-[80px] overflow-hidden cursor-crosshair">
                {items.map(item => (
                    <div
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className={`absolute text-4xl transition-transform active:scale-95 flex items-center justify-center select-none
                            ${(mode === 'found' && item.isTarget) ? 'z-50 scale-150 animate-bounce' : ''}
                            ${(mode === 'found' && !item.isTarget) ? 'opacity-20 blur-sm grayscale' : ''}
                        `}
                        style={{
                            left: item.x,
                            top: item.y,
                            transform: `rotate(${item.rotation}deg) scale(${item.scale})`,
                            fontSize: item.isTarget ? '40px' : '38px', // Subtle size diff?
                        }}
                    >
                        {item.emoji}
                    </div>
                ))}
            </div>

            {/* Hint Overlay when found */}
            {mode === 'found' && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-40">
                    <div className="text-6xl font-black text-green-500 drop-shadow-lg animate-pop-in">
                        ممتاز! 🎉
                    </div>
                </div>
            )}
        </div>
    );
};

export default HidingGame;
