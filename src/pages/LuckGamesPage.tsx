/**
 * Luck Games Hub
 * 
 * Collection of simple RNG games:
 * - Coin Flip
 * - Dice Roll
 * - Card Draw
 * - Random Number
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playCoin, playPop, playDice, playMagic8 } from '../services/soundService';

type GameType = 'coin' | 'dice' | 'card' | 'number' | 'love' | 'magic8';

const LuckGamesPage: React.FC = () => {
    const [activeGame, setActiveGame] = useState<GameType>('coin');
    const [isAnimating, setIsAnimating] = useState(false);

    // Results
    const [coinResult, setCoinResult] = useState<'heads' | 'tails' | null>(null);
    const [diceResult, setDiceResult] = useState<number | null>(null);
    const [cardResult, setCardResult] = useState<{ suit: string; value: string; color: string } | null>(null);
    const [numberResult, setNumberResult] = useState<number | null>(null);

    // Number settings
    const [minNum, setMinNum] = useState(1);
    const [maxNum, setMaxNum] = useState(100);

    // Love Calculator
    const [name1, setName1] = useState('');
    const [name2, setName2] = useState('');
    const [loveResult, setLoveResult] = useState<number | null>(null);

    // Magic 8 Ball
    const [question, setQuestion] = useState('');
    const [magicAnswer, setMagicAnswer] = useState<string | null>(null);

    const MAGIC_ANSWERS = [
        "نعم بالتأكيد", "يبدو كذلك", "بدون شك", "نعم", "يمكنك الاعتماد على ذلك",
        "كما أرى، نعم", "على الأرجح", "إشارات جيدة", "نعم", "اسأل لاحقاً",
        "الأفضل ألا أخبرك الآن", "لا يمكن التنبؤ الآن", "ركز واسأل مجدداً",
        "لا تعتمد على ذلك", "ردي هو لا", "مصدري يقول لا", "مشكوك فيه جداً", "لا"
    ];

    const askMagic8Ball = () => {
        if (isAnimating) return;
        if (!question.trim()) return;

        playClick();
        setIsAnimating(true);
        setMagicAnswer(null);

        // Shake animation logic handled by UI classes
        setTimeout(() => {
            playPop();
            const answer = MAGIC_ANSWERS[Math.floor(Math.random() * MAGIC_ANSWERS.length)];
            setMagicAnswer(answer);
            setIsAnimating(false);
            playMagic8();
        }, 1500);
    };

    const calculateLove = () => {
        // ... (existing implementation)
        if (isAnimating) return;
        playClick();
        setIsAnimating(true);
        setLoveResult(null);

        // Simple hash function for consistent results
        const combined = (name1 + name2).toLowerCase().trim();
        let hash = 0;
        for (let i = 0; i < combined.length; i++) {
            hash = combined.charCodeAt(i) + ((hash << 5) - hash);
        }
        const percentage = Math.abs(hash % 101);

        // Fake animation
        setTimeout(() => {
            playPop();
            setLoveResult(percentage);
            setIsAnimating(false);
        }, 1500);
    };

    const handleFlipCoin = () => {
        if (isAnimating) return;
        playClick();
        setIsAnimating(true);
        setCoinResult(null);

        setTimeout(() => {
            playCoin();
            const res = Math.random() > 0.5 ? 'heads' : 'tails';
            setCoinResult(res);
            setIsAnimating(false);
        }, 1000);
    };

    const handleRollDice = () => {
        if (isAnimating) return;
        playClick();
        setIsAnimating(true);
        setDiceResult(null);

        // Animation frames
        let counter = 0;
        const interval = setInterval(() => {
            setDiceResult(Math.floor(Math.random() * 6) + 1);
            playDice();
            counter++;
            if (counter > 10) {
                clearInterval(interval);
                setIsAnimating(false);
            }
        }, 100);
    };

    const handleDrawCard = () => {
        if (isAnimating) return;
        playClick();
        setIsAnimating(true);
        setCardResult(null);

        setTimeout(() => {
            playPop();
            const suits = ['♠️', '♣️', '♥️', '♦️'];
            const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
            const suit = suits[Math.floor(Math.random() * suits.length)];
            const value = values[Math.floor(Math.random() * values.length)];
            const color = (suit === '♥️' || suit === '♦️') ? 'text-red-500' : 'text-black dark:text-white';

            setCardResult({ suit, value, color });
            setIsAnimating(false);
        }, 600);
    };

    const handleDrawNumber = () => {
        if (isAnimating) return;
        playClick();
        setIsAnimating(true);
        setNumberResult(null);

        // Animation
        let counter = 0;
        const interval = setInterval(() => {
            const range = maxNum - minNum + 1;
            setNumberResult(Math.floor(Math.random() * range) + minNum);
            counter++;
            if (counter > 15) {
                clearInterval(interval);
                setIsAnimating(false);
                playPop();
            }
        }, 50);
    };

    return (
        <div className="min-h-screen bg-background pb-24 safe-area-inset">
            <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b shadow-sm px-4 py-3">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
                        🍀 ألعاب الحظ
                    </h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4">
                {/* Game Selector */}
                <div className="grid grid-cols-6 gap-2 mb-6 bg-muted/30 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveGame('coin')}
                        className={`py-2 rounded-lg text-2xl transition-all ${activeGame === 'coin' ? 'bg-background shadow-md scale-105' : 'opacity-50 hover:opacity-100'}`}
                    >
                        🪙
                    </button>
                    <button
                        onClick={() => setActiveGame('dice')}
                        className={`py-2 rounded-lg text-2xl transition-all ${activeGame === 'dice' ? 'bg-background shadow-md scale-105' : 'opacity-50 hover:opacity-100'}`}
                    >
                        🎲
                    </button>
                    <button
                        onClick={() => setActiveGame('card')}
                        className={`py-2 rounded-lg text-2xl transition-all ${activeGame === 'card' ? 'bg-background shadow-md scale-105' : 'opacity-50 hover:opacity-100'}`}
                    >
                        🃏
                    </button>
                    <button
                        onClick={() => setActiveGame('number')}
                        className={`py-2 rounded-lg text-2xl transition-all ${activeGame === 'number' ? 'bg-background shadow-md scale-105' : 'opacity-50 hover:opacity-100'}`}
                    >
                        🔢
                    </button>
                    <button
                        onClick={() => setActiveGame('love')}
                        className={`py-2 rounded-lg text-2xl transition-all ${activeGame === 'love' ? 'bg-background shadow-md scale-105' : 'opacity-50 hover:opacity-100'}`}
                    >
                        💖
                    </button>
                    <button
                        onClick={() => setActiveGame('magic8')}
                        className={`py-2 rounded-lg text-2xl transition-all ${activeGame === 'magic8' ? 'bg-background shadow-md scale-105' : 'opacity-50 hover:opacity-100'}`}
                    >
                        🎱
                    </button>
                </div>

                {/* Game Area */}
                <div className="min-h-[400px] flex flex-col items-center justify-center">

                    {/* Coin Flip */}
                    {activeGame === 'coin' && (
                        <div className="text-center animate-fade-in w-full">
                            <h2 className="text-2xl font-bold mb-8">رمي العملة</h2>

                            <div className="relative h-48 w-48 mx-auto mb-10 perspective-1000">
                                <div className={`relative w-full h-full transition-transform duration-1000 transform-style-3d ${isAnimating ? 'animate-spin-y' : ''}`}>
                                    {(!coinResult && !isAnimating) ? (
                                        <div className="w-full h-full rounded-full bg-yellow-400 border-4 border-yellow-600 flex items-center justify-center shadow-xl">
                                            <span className="text-6xl">🪙</span>
                                        </div>
                                    ) : (
                                        <div className={`w-full h-full rounded-full border-4 flex items-center justify-center shadow-xl ${coinResult === 'heads'
                                            ? 'bg-yellow-400 border-yellow-600'
                                            : 'bg-gray-300 border-gray-500'
                                            }`}>
                                            <span className="text-4xl font-bold text-black/70">
                                                {coinResult === 'heads' ? 'ملك' : 'كتابة'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleFlipCoin}
                                disabled={isAnimating}
                                className="btn-primary px-10 py-4 text-xl rounded-2xl shadow-lg w-full max-w-xs"
                            >
                                {isAnimating ? 'جاري الرمي...' : 'ارمي العملة!'}
                            </button>
                        </div>
                    )}

                    {/* Dice Roll */}
                    {activeGame === 'dice' && (
                        <div className="text-center animate-fade-in w-full">
                            <h2 className="text-2xl font-bold mb-8">رمي النرد</h2>

                            <div className="h-48 w-48 mx-auto mb-10 flex items-center justify-center">
                                <div className={`w-32 h-32 bg-white rounded-3xl border-4 border-slate-200 shadow-xl flex items-center justify-center transition-all ${isAnimating ? 'animate-bounce rotate-12' : ''}`}>
                                    {diceResult ? (
                                        <div className="grid grid-cols-3 gap-1 p-4 w-full h-full">
                                            {/* Logic to draw dots based on number */}
                                            {[...Array(9)].map((_, i) => {
                                                const showDot = (
                                                    (diceResult === 1 && i === 4) ||
                                                    (diceResult === 2 && (i === 0 || i === 8)) ||
                                                    (diceResult === 3 && (i === 0 || i === 4 || i === 8)) ||
                                                    (diceResult === 4 && (i === 0 || i === 2 || i === 6 || i === 8)) ||
                                                    (diceResult === 5 && (i === 0 || i === 2 || i === 4 || i === 6 || i === 8)) ||
                                                    (diceResult === 6 && (i !== 4 && i % 2 === 0 || i === 3 || i === 5)) // Actually 6 is columns
                                                );
                                                // Simplified dice logic
                                                const isDot = (
                                                    (diceResult === 1 && i === 4) ||
                                                    (diceResult === 2 && [0, 8].includes(i)) ||
                                                    (diceResult === 3 && [0, 4, 8].includes(i)) ||
                                                    (diceResult === 4 && [0, 2, 6, 8].includes(i)) ||
                                                    (diceResult === 5 && [0, 2, 4, 6, 8].includes(i)) ||
                                                    (diceResult === 6 && [0, 2, 3, 5, 6, 8].includes(i))
                                                );

                                                return (
                                                    <div key={i} className="flex items-center justify-center">
                                                        {isDot && <div className="w-5 h-5 bg-black rounded-full" />}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <span className="text-6xl text-slate-300">?</span>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleRollDice}
                                disabled={isAnimating}
                                className="btn-primary px-10 py-4 text-xl rounded-2xl shadow-lg w-full max-w-xs"
                            >
                                {isAnimating ? 'جاري الرمي...' : 'ارمي النرد!'}
                            </button>
                        </div>
                    )}

                    {/* Card Draw */}
                    {activeGame === 'card' && (
                        <div className="text-center animate-fade-in w-full">
                            <h2 className="text-2xl font-bold mb-8">سحب ورقة</h2>

                            <div className="h-64 w-48 mx-auto mb-10 perspective-1000">
                                <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isAnimating ? 'rotate-y-180' : ''}`}>
                                    {cardResult ? (
                                        <div className="w-full h-full bg-white rounded-xl border-2 border-slate-200 shadow-xl flex flex-col items-center justify-between p-4 animate-pop-in">
                                            <div className={`text-2xl self-start ${cardResult.color}`}>{cardResult.value}{cardResult.suit}</div>
                                            <div className={`text-6xl ${cardResult.color}`}>{cardResult.suit}</div>
                                            <div className={`text-2xl self-end rotate-180 ${cardResult.color}`}>{cardResult.value}{cardResult.suit}</div>
                                        </div>
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl border-4 border-white shadow-xl flex items-center justify-center bg-pattern-grid">
                                            <span className="text-6xl">🃏</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleDrawCard}
                                disabled={isAnimating}
                                className="btn-primary px-10 py-4 text-xl rounded-2xl shadow-lg w-full max-w-xs"
                            >
                                {isAnimating ? 'جاري السحب...' : 'اسحب ورقة!'}
                            </button>
                        </div>
                    )}

                    {/* Number Draw */}
                    {activeGame === 'number' && (
                        <div className="text-center animate-fade-in w-full max-w-xs">
                            <h2 className="text-2xl font-bold mb-8">سحب رقم</h2>

                            <div className="bg-card border-2 border-border p-4 rounded-2xl shadow-sm mb-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex-1">
                                        <label className="text-xs text-muted-foreground block mb-1">من</label>
                                        <input
                                            type="number"
                                            value={minNum}
                                            onChange={(e) => setMinNum(parseInt(e.target.value) || 0)}
                                            className="game-input text-center w-full"
                                        />
                                    </div>
                                    <span className="mt-4 font-bold">-</span>
                                    <div className="flex-1">
                                        <label className="text-xs text-muted-foreground block mb-1">إلى</label>
                                        <input
                                            type="number"
                                            value={maxNum}
                                            onChange={(e) => setMaxNum(parseInt(e.target.value) || 0)}
                                            className="game-input text-center w-full"
                                        />
                                    </div>
                                </div>

                                <div className="bg-muted/30 rounded-xl h-32 flex items-center justify-center mb-2 overflow-hidden">
                                    <span className={`text-6xl font-mono font-black tracking-tighter transition-all ${isAnimating ? 'blur-sm scale-110' : ''}`}>
                                        {numberResult !== null ? numberResult : '?'}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={handleDrawNumber}
                                disabled={isAnimating}
                                className="btn-primary px-10 py-4 text-xl rounded-2xl shadow-lg w-full"
                            >
                                {isAnimating ? '...' : 'اختر رقماً!'}
                            </button>
                        </div>
                    )}

                    {/* Love Calculator */}
                    {activeGame === 'love' && (
                        <div className="text-center animate-fade-in w-full max-w-xs">
                            <h2 className="text-2xl font-bold mb-8">مقياس الحب 💖</h2>

                            <div className="bg-card border-2 border-border p-4 rounded-2xl shadow-sm mb-8">
                                <div className="space-y-4 mb-6">
                                    <div>
                                        <label className="text-xs text-muted-foreground block mb-1 text-right">الاسم الأول</label>
                                        <input
                                            type="text"
                                            value={name1}
                                            onChange={(e) => setName1(e.target.value)}
                                            placeholder="اسمك"
                                            className="game-input text-center w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs text-muted-foreground block mb-1 text-right">الاسم الثاني</label>
                                        <input
                                            type="text"
                                            value={name2}
                                            onChange={(e) => setName2(e.target.value)}
                                            placeholder="اسم الشريك"
                                            className="game-input text-center w-full"
                                        />
                                    </div>
                                </div>

                                <div className="bg-muted/30 rounded-xl h-40 flex flex-col items-center justify-center mb-2 overflow-hidden relative">
                                    {loveResult !== null ? (
                                        <>
                                            <span className="text-6xl font-black text-pink-500 animate-pop-in drop-shadow-sm">
                                                {loveResult}%
                                            </span>
                                            <p className="text-sm text-muted-foreground mt-2 px-2 animate-fade-in">
                                                {loveResult > 80 ? 'حب أبدي! 😍' :
                                                    loveResult > 50 ? 'علاقة جيدة 👍' :
                                                        'حظاً أوفر 😂'}
                                            </p>
                                        </>
                                    ) : (
                                        isAnimating ? (
                                            <span className="text-4xl animate-pulse">❤️🧡💛💚💙💜</span>
                                        ) : (
                                            <span className="text-6xl opacity-20">💘</span>
                                        )
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={calculateLove}
                                disabled={isAnimating || !name1 || !name2}
                                className="btn-primary px-10 py-4 text-xl rounded-2xl shadow-lg w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700"
                            >
                                {isAnimating ? 'جاري الحساب...' : 'احسب النسبة!'}
                            </button>
                        </div>
                    )}

                    {/* Magic 8 Ball */}
                    {activeGame === 'magic8' && (
                        <div className="text-center animate-fade-in w-full max-w-xs">
                            <h2 className="text-2xl font-bold mb-8">الكرة السحرية 🎱</h2>

                            <div className="mb-8">
                                <input
                                    type="text"
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    placeholder="اسأل سؤالاً بنعم أو لا..."
                                    className="game-input text-center w-full mb-4"
                                />
                            </div>

                            <div className="relative w-64 h-64 mx-auto mb-8 perspective-1000">
                                <div className={`relative w-full h-full rounded-full bg-radial-gradient from-gray-700 to-black shadow-2xl flex items-center justify-center transition-transform duration-500 ${isAnimating ? 'animate-shake' : ''}`}>
                                    {/* Reflection */}
                                    <div className="absolute top-4 right-10 w-16 h-8 bg-white/10 rounded-full rotate-[-45deg] blur-md"></div>

                                    {/* Center Window */}
                                    <div className="w-32 h-32 rounded-full bg-indigo-900 border-4 border-gray-800 flex items-center justify-center overflow-hidden relative shadow-inner">
                                        {magicAnswer ? (
                                            <div className="text-center text-blue-200 text-sm font-bold animate-fade-in p-2 leading-tight">
                                                {magicAnswer}
                                            </div>
                                        ) : (
                                            <div className="w-16 h-16 bg-indigo-800 rotate-45 transform translate-y-1"></div>
                                        )}
                                        {/* Liquid effect */}
                                        <div className="absolute inset-0 bg-blue-500/10 rounded-full pointer-events-none"></div>
                                    </div>

                                    {/* Number 8 (Back side simulated by just hiding it when answer shows? Or just always on back - here we simplify) */}
                                    {!magicAnswer && !isAnimating && (
                                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-8xl font-black text-white/5 opacity-0">8</div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={askMagic8Ball}
                                disabled={isAnimating || !question.trim()}
                                className="btn-primary px-10 py-4 text-xl rounded-2xl shadow-lg w-full bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800"
                            >
                                {isAnimating ? 'جاري التنبؤ...' : 'اسأل الكرة!'}
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default LuckGamesPage;
