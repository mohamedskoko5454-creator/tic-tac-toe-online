/**
 * Match Pairs Game (لعبة التطابق)
 * 
 * Find matching emoji pairs! Enhanced with theme colors and animations.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playWrong } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

interface Card {
    id: number;
    emoji: string;
    isFlipped: boolean;
    isMatched: boolean;
}

const EMOJI_SETS = [
    ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🥝', '🍑', '🍌', '🥭', '🫐', '🍍'],
    ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮'],
    ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🎱', '🏓', '🏸', '🥊', '⛳', '🎯'],
    ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🛵', '🚲', '✈️'],
    ['🌸', '🌹', '🌻', '🌺', '🌷', '🌼', '💐', '🌾', '🍀', '🌵', '🌲', '🌴'],
    ['⭐', '🌙', '☀️', '⛅', '🌈', '❄️', '💧', '🔥', '⚡', '💫', '✨', '🌟'],
];

type Difficulty = 'easy' | 'medium' | 'hard';
type GameMode = 'loading' | 'menu' | 'playing' | 'result';

const DIFFICULTY_CONFIG = {
    easy: { pairs: 6, grid: 'grid-cols-3', time: 90 },
    medium: { pairs: 8, grid: 'grid-cols-4', time: 120 },
    hard: { pairs: 12, grid: 'grid-cols-4', time: 180 },
};

const MatchPairsGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [difficulty, setDifficulty] = useState<Difficulty>('medium');
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [matchedPairs, setMatchedPairs] = useState(0);
    const [moves, setMoves] = useState(0);
    const [timeLeft, setTimeLeft] = useState(120);
    const [combo, setCombo] = useState(0);
    const [bestMoves, setBestMoves] = useState(() => {
        const saved = localStorage.getItem('matchpairs-best');
        return saved ? parseInt(saved) : 999;
    });

    // Start game
    const startGame = (diff: Difficulty) => {
        playClick();
        setDifficulty(diff);
        const config = DIFFICULTY_CONFIG[diff];

        // Get random emojis
        const emojiSet = EMOJI_SETS[Math.floor(Math.random() * EMOJI_SETS.length)];
        const selectedEmojis = emojiSet.slice(0, config.pairs);

        // Create pairs and shuffle
        const cardPairs = [...selectedEmojis, ...selectedEmojis].map((emoji, index) => ({
            id: index,
            emoji,
            isFlipped: false,
            isMatched: false,
        }));

        // Shuffle
        for (let i = cardPairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
        }

        setCards(cardPairs);
        setFlippedCards([]);
        setMatchedPairs(0);
        setMoves(0);
        setCombo(0);
        setTimeLeft(config.time);
        setMode('playing');
    };

    // Timer
    useEffect(() => {
        if (mode !== 'playing') return;
        if (timeLeft <= 0) {
            endGame(false);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(t => t - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [mode, timeLeft]);

    // Flip card
    const flipCard = (cardId: number) => {
        if (flippedCards.length >= 2) return;
        if (cards[cardId].isFlipped || cards[cardId].isMatched) return;

        playPop();
        const newCards = cards.map(c =>
            c.id === cardId ? { ...c, isFlipped: true } : c
        );
        setCards(newCards);
        setFlippedCards([...flippedCards, cardId]);
    };

    // Check for match
    useEffect(() => {
        if (flippedCards.length !== 2) return;

        setMoves(m => m + 1);
        const [first, second] = flippedCards;

        if (cards[first].emoji === cards[second].emoji) {
            // Match!
            playVictory();
            setCombo(c => c + 1);
            setTimeout(() => {
                setCards(cards.map(c =>
                    c.id === first || c.id === second
                        ? { ...c, isMatched: true }
                        : c
                ));
                setMatchedPairs(m => m + 1);
                setFlippedCards([]);
            }, 300);
        } else {
            // No match
            playWrong();
            setCombo(0);
            setTimeout(() => {
                setCards(cards.map(c =>
                    c.id === first || c.id === second
                        ? { ...c, isFlipped: false }
                        : c
                ));
                setFlippedCards([]);
            }, 800);
        }
    }, [flippedCards]);

    // Check for win
    useEffect(() => {
        const config = DIFFICULTY_CONFIG[difficulty];
        if (matchedPairs === config.pairs && mode === 'playing') {
            endGame(true);
        }
    }, [matchedPairs, difficulty, mode]);

    // End game
    const endGame = (won: boolean) => {
        if (won) {
            playVictory();
            if (moves < bestMoves) {
                setBestMoves(moves);
                localStorage.setItem('matchpairs-best', moves.toString());
            }
            const coins = Math.max(10, 100 - moves);
            addCoins(coins);
        }
        setMode('result');
    };

    // Format time
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const config = DIFFICULTY_CONFIG[difficulty];

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="لعبة التطابق"
                gameEmoji="🎴"
                gameColor="from-primary to-accent"
                onComplete={() => setMode('menu')}
                tips={[
                    'ابدأ بتذكر مواقع البطاقات المتشابهة! 🧠',
                    'الزوايا دائماً سهلة التذكر! 📍',
                    'ركز على منطقة واحدة في كل مرة! 🎯',
                    'السرعة مع الدقة هي المفتاح! ⚡',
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
                        <h1 className="text-xl font-bold text-gradient">🎴 لعبة التطابق</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl animate-bounce-subtle">🎴</div>
                    <h2 className="text-2xl font-bold">ابحث عن الأزواج!</h2>
                    <p className="text-muted-foreground text-center max-w-xs">
                        اقلب البطاقات وابحث عن الأزواج المتطابقة قبل انتهاء الوقت
                    </p>

                    <div className="card-cartoon px-6 py-3">
                        🏆 أفضل نتيجة: {bestMoves === 999 ? '-' : `${bestMoves} حركة`}
                    </div>

                    <div className="w-full max-w-xs space-y-3">
                        <button
                            onClick={() => startGame('easy')}
                            className="w-full py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-bold text-lg transition-all hover:scale-105"
                        >
                            🟢 سهل (6 أزواج)
                        </button>
                        <button
                            onClick={() => startGame('medium')}
                            className="w-full py-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-2xl font-bold text-lg transition-all hover:scale-105"
                        >
                            🟡 متوسط (8 أزواج)
                        </button>
                        <button
                            onClick={() => startGame('hard')}
                            className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-bold text-lg transition-all hover:scale-105"
                        >
                            🔴 صعب (12 زوج)
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // ========== PLAYING ==========
    if (mode === 'playing') {
        return (
            <div className="min-h-screen bg-background pb-24">
                {/* Stats bar */}
                <div className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b-4 border-border p-3">
                    <div className="max-w-md mx-auto flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">⏱️</span>
                            <span className={`font-bold text-lg ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : ''}`}>
                                {formatTime(timeLeft)}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">👆</span>
                            <span className="font-bold text-lg">{moves}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">✅</span>
                            <span className="font-bold text-lg">{matchedPairs}/{config.pairs}</span>
                        </div>
                        {combo > 1 && (
                            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">
                                🔥 x{combo}
                            </div>
                        )}
                    </div>
                </div>

                {/* Cards grid */}
                <main className="max-w-md mx-auto p-4">
                    <div className={`grid ${config.grid} gap-3`}>
                        {cards.map(card => (
                            <button
                                key={card.id}
                                onClick={() => flipCard(card.id)}
                                disabled={card.isFlipped || card.isMatched || flippedCards.length >= 2}
                                className={`aspect-square rounded-2xl text-4xl flex items-center justify-center transition-all duration-300 transform ${card.isMatched
                                        ? 'bg-green-500/30 border-2 border-green-500 scale-90'
                                        : card.isFlipped
                                            ? 'bg-card border-2 border-primary shadow-lg rotate-0'
                                            : 'bg-gradient-to-br from-primary to-accent text-white hover:scale-105 shadow-lg shadow-primary/20 cursor-pointer'
                                    }`}
                                style={{
                                    perspective: '1000px',
                                }}
                            >
                                {card.isFlipped || card.isMatched ? (
                                    <span className="animate-pop-in">{card.emoji}</span>
                                ) : (
                                    <span className="text-3xl">❓</span>
                                )}
                            </button>
                        ))}
                    </div>
                </main>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const won = matchedPairs === config.pairs;
        const coins = won ? Math.max(10, 100 - moves) : 0;
        const isNewRecord = won && moves === bestMoves;

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">{won ? '🎉' : '⏰'}</div>
                    <h2 className="text-2xl font-bold mb-2">
                        {won ? 'أحسنت!' : 'انتهى الوقت!'}
                    </h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🏆 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-5xl font-black text-primary my-4">
                        {moves} حركة
                    </div>

                    <p className="text-muted-foreground mb-4">
                        وجدت {matchedPairs} من {config.pairs} أزواج
                    </p>

                    {coins > 0 && (
                        <p className="text-green-500 font-bold mb-4 text-lg">
                            +{coins} عملة 🪙
                        </p>
                    )}

                    <div className="flex gap-4">
                        <button onClick={() => startGame(difficulty)} className="btn-primary flex-1 py-4 text-lg">
                            🔄 مرة أخرى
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

export default MatchPairsGame;
