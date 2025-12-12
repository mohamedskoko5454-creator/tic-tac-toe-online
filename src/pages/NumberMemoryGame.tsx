/**
 * Number Memory Game (ذاكرة الأرقام)
 * 
 * Remember and type the number sequence!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'showing' | 'input' | 'correct' | 'wrong' | 'result';

const NumberMemoryGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [level, setLevel] = useState(1);
    const [sequence, setSequence] = useState('');
    const [userInput, setUserInput] = useState('');
    const [showTime, setShowTime] = useState(2000);
    const [bestLevel, setBestLevel] = useState(() => {
        const saved = localStorage.getItem('numbermemory-best');
        return saved ? parseInt(saved) : 0;
    });

    // Generate sequence
    const generateSequence = useCallback((length: number) => {
        let seq = '';
        for (let i = 0; i < length; i++) {
            seq += Math.floor(Math.random() * 10).toString();
        }
        return seq;
    }, []);

    // Start game
    const startGame = () => {
        playClick();
        setLevel(1);
        startRound(1);
    };

    // Start round
    const startRound = (lvl: number) => {
        const seq = generateSequence(lvl + 2); // Start with 3 digits
        setSequence(seq);
        setUserInput('');
        setShowTime(1500 + (lvl * 300)); // More time for longer sequences
        setMode('showing');
    };

    // Timer to hide sequence
    useEffect(() => {
        if (mode !== 'showing') return;

        const timer = setTimeout(() => {
            setMode('input');
        }, showTime);

        return () => clearTimeout(timer);
    }, [mode, showTime]);

    // Check answer
    const checkAnswer = () => {
        if (userInput === sequence) {
            playPop();
            setMode('correct');
        } else {
            playLose();
            if (level > bestLevel) {
                setBestLevel(level);
                localStorage.setItem('numbermemory-best', level.toString());
            }
            const coins = Math.floor(level / 2);
            if (coins > 0) addCoins(coins);
            setMode('wrong');
        }
    };

    // Next level
    const nextLevel = () => {
        playClick();
        const newLevel = level + 1;
        setLevel(newLevel);
        startRound(newLevel);
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="ذاكرة الأرقام"
                gameEmoji="🧠"
                gameColor="from-purple-500 to-pink-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'قسم الأرقام لمجموعات صغيرة! 🔢',
                    'تخيل الأرقام كصورة! 🖼️',
                    'تدرب يومياً لتحسين ذاكرتك! 💪',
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
                        <h1 className="text-xl font-bold text-gradient">🔢 ذاكرة الأرقام</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl">🧠</div>
                    <h2 className="text-2xl font-bold">ذاكرة الأرقام</h2>
                    <p className="text-muted-foreground text-center max-w-xs">
                        احفظ الأرقام واكتبها!<br />
                        الأرقام تزداد كل مستوى!
                    </p>

                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-bold">
                        🏆 أفضل مستوى: {bestLevel}
                    </div>

                    <button onClick={startGame} className="btn-primary w-full max-w-xs py-4 text-lg">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // ========== SHOWING ==========
    if (mode === 'showing') {
        return (
            <div className="min-h-screen bg-gradient-to-b from-primary/20 to-background flex flex-col items-center justify-center p-4">
                <div className="text-center">
                    <p className="text-muted-foreground mb-2">المستوى {level}</p>
                    <p className="text-lg mb-6">احفظ هذه الأرقام!</p>

                    <div className="bg-card rounded-2xl p-8 shadow-2xl mb-6">
                        <p className="text-5xl md:text-6xl font-mono font-bold tracking-widest text-primary">
                            {sequence}
                        </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                        <span>احفظ...</span>
                    </div>
                </div>
            </div>
        );
    }

    // ========== INPUT ==========
    if (mode === 'input') {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full">
                    <p className="text-muted-foreground mb-2">المستوى {level}</p>
                    <h2 className="text-xl font-bold mb-6">ما هي الأرقام؟</h2>

                    <input
                        type="tel"
                        value={userInput}
                        onChange={e => setUserInput(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-4xl font-mono font-bold text-center py-4 px-6 rounded-xl border-2 border-border bg-background focus:border-primary outline-none tracking-widest mb-6"
                        placeholder="..."
                        autoFocus
                        maxLength={sequence.length + 2}
                    />

                    {/* Number pad for mobile */}
                    <div className="grid grid-cols-3 gap-3 mb-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'del'].map((num, i) => (
                            <button
                                key={i}
                                onClick={() => {
                                    if (num === 'del') {
                                        setUserInput(prev => prev.slice(0, -1));
                                    } else if (num !== null) {
                                        setUserInput(prev => prev + num);
                                    }
                                    playClick();
                                }}
                                disabled={num === null}
                                className={`py-4 rounded-xl font-bold text-2xl ${num === null ? 'invisible' :
                                    num === 'del' ? 'bg-red-100 dark:bg-red-900/30 text-red-500' :
                                        'bg-muted hover:bg-muted/80'
                                    }`}
                            >
                                {num === 'del' ? '⌫' : num}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={checkAnswer}
                        disabled={!userInput}
                        className="btn-primary w-full py-4 text-lg"
                    >
                        ✓ تأكيد
                    </button>
                </div>
            </div>
        );
    }

    // ========== CORRECT ==========
    if (mode === 'correct') {
        return (
            <div className="min-h-screen bg-green-100 dark:bg-green-900/30 flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">✅</div>
                    <h2 className="text-2xl font-bold text-green-600 mb-4">صحيح!</h2>

                    <p className="text-4xl font-mono font-bold mb-6">{sequence}</p>

                    <p className="text-muted-foreground mb-6">
                        استعد للمستوى التالي مع {sequence.length + 1} أرقام!
                    </p>

                    <button onClick={nextLevel} className="btn-primary w-full py-4 text-lg">
                        ➡️ التالي
                    </button>
                </div>
            </div>
        );
    }

    // ========== WRONG / RESULT ==========
    if (mode === 'wrong' || mode === 'result') {
        const isNewRecord = level === bestLevel && level > 1;
        const coins = Math.floor(level / 2);

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">😢</div>
                    <h2 className="text-2xl font-bold mb-2">خطأ!</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="bg-muted p-4 rounded-xl mb-4">
                        <p className="text-sm text-muted-foreground">الصحيح:</p>
                        <p className="text-2xl font-mono font-bold text-green-500">{sequence}</p>
                    </div>
                    <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-xl mb-6">
                        <p className="text-sm text-muted-foreground">إجابتك:</p>
                        <p className="text-2xl font-mono font-bold text-red-500">{userInput || '-'}</p>
                    </div>

                    <p className="text-xl font-bold mb-2">المستوى: {level}</p>
                    <p className="text-muted-foreground mb-4">{sequence.length} أرقام</p>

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

export default NumberMemoryGame;
