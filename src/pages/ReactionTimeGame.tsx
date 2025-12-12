/**
 * Reaction Time Game (سرعة الاستجابة)
 * 
 * Test your reaction time!
 */

import React, { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameState = 'loading' | 'menu' | 'waiting' | 'ready' | 'clicked' | 'too-early' | 'result';

const ReactionTimeGame: React.FC = () => {
    const [state, setState] = useState<GameState>('loading');
    const [startTime, setStartTime] = useState(0);
    const [reactionTime, setReactionTime] = useState(0);
    const [attempts, setAttempts] = useState<number[]>([]);
    const [bestTime, setBestTime] = useState(() => {
        const saved = localStorage.getItem('reactiontime-best');
        return saved ? parseInt(saved) : 999;
    });
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Start waiting
    const startWaiting = useCallback(() => {
        playClick();
        setState('waiting');

        // Random delay between 1-5 seconds
        const delay = 1000 + Math.random() * 4000;
        timerRef.current = setTimeout(() => {
            setState('ready');
            setStartTime(Date.now());
            playPop();
        }, delay);
    }, []);

    // Handle click
    const handleClick = () => {
        if (state === 'waiting') {
            // Clicked too early!
            if (timerRef.current) clearTimeout(timerRef.current);
            setState('too-early');
            playClick();
        } else if (state === 'ready') {
            // Clicked in time!
            const reaction = Date.now() - startTime;
            setReactionTime(reaction);
            setAttempts([...attempts, reaction]);
            playVictory();

            if (reaction < bestTime) {
                setBestTime(reaction);
                localStorage.setItem('reactiontime-best', reaction.toString());
            }

            setState('clicked');
        }
    };

    // Continue to next attempt or finish
    const continueGame = () => {
        playClick();
        if (attempts.length >= 4) {
            // 5 attempts done, show results
            const coins = Math.max(0, Math.floor((500 - getAverageTime()) / 50));
            if (coins > 0) addCoins(coins);
            setState('result');
        } else {
            startWaiting();
        }
    };

    // Get average time
    const getAverageTime = () => {
        if (attempts.length === 0) return 0;
        return Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length);
    };

    // Get rating
    const getRating = (time: number) => {
        if (time < 200) return { emoji: '⚡', text: 'خارق!', color: 'text-yellow-500' };
        if (time < 250) return { emoji: '🚀', text: 'سريع جداً!', color: 'text-green-500' };
        if (time < 300) return { emoji: '👍', text: 'جيد!', color: 'text-blue-500' };
        if (time < 400) return { emoji: '😐', text: 'متوسط', color: 'text-orange-500' };
        return { emoji: '🐢', text: 'بطيء', color: 'text-red-500' };
    };

    // ========== LOADING ==========
    if (state === 'loading') {
        return (
            <GameLoading
                gameName="سرعة الاستجابة"
                gameEmoji="⚡"
                gameColor="from-green-600 to-teal-600"
                onComplete={() => setState('menu')}
                tips={[
                    'ركز على الشاشة ولا تشتت! 👀',
                    'استخدم إصبع واحد فقط! ☝️',
                    'تنفس بعمق قبل البدء! 🧘',
                ]}
            />
        );
    }

    // ========== MENU ==========
    if (state === 'menu') {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon bg-white/10 text-white" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-white">⚡ سرعة الاستجابة</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl animate-pulse">⚡</div>
                    <h2 className="text-3xl font-bold text-white">سرعة الاستجابة</h2>
                    <p className="text-white/80 text-center max-w-xs">
                        اختبر سرعة ردة فعلك! انتظر حتى يتحول اللون للأخضر ثم انقر بأسرع ما يمكن.
                    </p>

                    <div className="bg-white/20 px-6 py-3 rounded-full text-white font-bold">
                        🏆 أفضل وقت: {bestTime === 999 ? '-' : `${bestTime}ms`}
                    </div>

                    <button
                        onClick={startWaiting}
                        className="px-12 py-5 bg-white text-green-600 rounded-2xl font-bold text-2xl shadow-xl hover:scale-105 transition-transform"
                    >
                        🚀 ابدأ!
                    </button>
                </main>
            </div>
        );
    }

    // ========== WAITING ==========
    if (state === 'waiting') {
        return (
            <div
                className="min-h-screen bg-red-500 flex items-center justify-center cursor-pointer select-none"
                onClick={handleClick}
            >
                <div className="text-center text-white">
                    <div className="text-6xl mb-4 animate-pulse">🎯</div>
                    <p className="text-2xl font-bold">انتظر اللون الأخضر...</p>
                    <p className="text-white/80 mt-2">لا تنقر الآن!</p>
                </div>
            </div>
        );
    }

    // ========== READY ==========
    if (state === 'ready') {
        return (
            <div
                className="min-h-screen bg-green-500 flex items-center justify-center cursor-pointer select-none animate-pulse"
                onClick={handleClick}
            >
                <div className="text-center text-white">
                    <div className="text-8xl mb-4">👆</div>
                    <p className="text-4xl font-black">انقر الآن!</p>
                </div>
            </div>
        );
    }

    // ========== TOO EARLY ==========
    if (state === 'too-early') {
        return (
            <div className="min-h-screen bg-orange-500 flex items-center justify-center">
                <div className="text-center text-white">
                    <div className="text-8xl mb-4">😅</div>
                    <p className="text-2xl font-bold mb-4">نقرت مبكراً جداً!</p>
                    <button
                        onClick={startWaiting}
                        className="px-8 py-4 bg-white text-orange-600 rounded-xl font-bold text-xl"
                    >
                        🔄 حاول مرة أخرى
                    </button>
                </div>
            </div>
        );
    }

    // ========== CLICKED ==========
    if (state === 'clicked') {
        const rating = getRating(reactionTime);
        const isNewRecord = reactionTime === bestTime;

        return (
            <div className="min-h-screen bg-gradient-to-b from-green-600 to-teal-600 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-pop-in shadow-2xl">
                    <div className="text-6xl mb-2">{rating.emoji}</div>
                    <p className={`text-xl font-bold ${rating.color} mb-4`}>{rating.text}</p>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🏆 رقم قياسي!
                        </div>
                    )}

                    <div className="text-6xl font-black text-green-600 mb-2">
                        {reactionTime}
                    </div>
                    <p className="text-gray-500 mb-4">ميلي ثانية</p>

                    <p className="text-sm text-gray-400 mb-4">
                        المحاولة {attempts.length}/5
                    </p>

                    <button
                        onClick={continueGame}
                        className="w-full py-4 bg-green-600 text-white rounded-xl font-bold text-lg"
                    >
                        {attempts.length >= 5 ? 'النتيجة النهائية' : 'المحاولة التالية'}
                    </button>
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (state === 'result') {
        const avgTime = getAverageTime();
        const rating = getRating(avgTime);
        const coins = Math.max(0, Math.floor((500 - avgTime) / 50));

        return (
            <div className="min-h-screen bg-gradient-to-b from-green-600 to-teal-600 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-pop-in shadow-2xl">
                    <div className="text-8xl mb-4">⚡</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">النتيجة النهائية</h2>

                    <div className="text-5xl font-black text-green-600 mb-2">
                        {avgTime}ms
                    </div>
                    <p className={`font-bold ${rating.color} mb-4`}>
                        {rating.emoji} {rating.text}
                    </p>

                    <div className="bg-gray-100 rounded-xl p-4 mb-4">
                        <p className="text-sm text-gray-500 mb-2">المحاولات:</p>
                        <div className="flex justify-center gap-2 flex-wrap">
                            {attempts.map((t, i) => (
                                <span key={i} className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-bold">
                                    {t}ms
                                </span>
                            ))}
                        </div>
                    </div>

                    {coins > 0 && (
                        <p className="text-green-600 font-bold mb-4">
                            +{coins} عملة 🪙
                        </p>
                    )}

                    <div className="flex gap-4">
                        <button
                            onClick={() => { setAttempts([]); startWaiting(); }}
                            className="flex-1 py-4 bg-green-600 text-white rounded-xl font-bold"
                        >
                            🔄 أخرى
                        </button>
                        <Link
                            to="/"
                            onClick={() => playClick()}
                            className="flex-1 py-4 bg-gray-200 text-gray-700 rounded-xl font-bold flex items-center justify-center"
                        >
                            🏠
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default ReactionTimeGame;
