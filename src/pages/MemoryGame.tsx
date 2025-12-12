/**
 * Memory Card Game - New Game
 * 
 * Flip cards to find matching pairs
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type Difficulty = 'easy' | 'medium' | 'hard';
type GameMode = 'loading' | 'menu' | 'playing' | 'won';

interface Card {
    id: number;
    emoji: string;
    isFlipped: boolean;
    isMatched: boolean;
}

const EMOJIS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🥝', '🍑', '🍌', '🥭', '🍍', '🥥', '🌽', '🥕', '🍆', '🥔', '🦋', '🐝'];

const MemoryGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [difficulty, setDifficulty] = useState<Difficulty>('medium');
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedCards, setFlippedCards] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [matches, setMatches] = useState(0);
    const [timer, setTimer] = useState(0);
    const [isLocked, setIsLocked] = useState(false);

    const getPairs = (diff: Difficulty): number => {
        switch (diff) {
            case 'easy': return 6;
            case 'medium': return 8;
            case 'hard': return 12;
        }
    };

    const shuffle = <T,>(arr: T[]): T[] => {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    };

    const startGame = useCallback(() => {
        playClick();
        const pairs = getPairs(difficulty);
        const selectedEmojis = shuffle(EMOJIS).slice(0, pairs);
        const gameCards = shuffle([...selectedEmojis, ...selectedEmojis]).map((emoji, i) => ({
            id: i,
            emoji,
            isFlipped: false,
            isMatched: false,
        }));

        setCards(gameCards);
        setFlippedCards([]);
        setMoves(0);
        setMatches(0);
        setTimer(0);
        setIsLocked(false);
        setMode('playing');
    }, [difficulty]);

    // Timer
    useEffect(() => {
        if (mode !== 'playing') return;
        const interval = setInterval(() => setTimer(t => t + 1), 1000);
        return () => clearInterval(interval);
    }, [mode]);

    // Handle card flip
    const flipCard = (id: number) => {
        if (isLocked) return;
        if (flippedCards.includes(id)) return;
        if (cards[id].isMatched) return;
        if (flippedCards.length >= 2) return;

        playClick();

        const newFlipped = [...flippedCards, id];
        setFlippedCards(newFlipped);

        setCards(cards.map(c => c.id === id ? { ...c, isFlipped: true } : c));

        if (newFlipped.length === 2) {
            setMoves(m => m + 1);
            setIsLocked(true);

            const [first, second] = newFlipped;

            if (cards[first].emoji === cards[second].emoji) {
                // Match!
                playPop();
                setTimeout(() => {
                    setCards(prev => prev.map(c =>
                        c.id === first || c.id === second ? { ...c, isMatched: true } : c
                    ));
                    setMatches(m => m + 1);
                    setFlippedCards([]);
                    setIsLocked(false);

                    // Check win
                    if (matches + 1 === getPairs(difficulty)) {
                        playVictory();
                        addCoins(difficulty === 'hard' ? 30 : difficulty === 'medium' ? 20 : 10);
                        setMode('won');
                    }
                }, 500);
            } else {
                // No match
                setTimeout(() => {
                    setCards(prev => prev.map(c =>
                        c.id === first || c.id === second ? { ...c, isFlipped: false } : c
                    ));
                    setFlippedCards([]);
                    setIsLocked(false);
                }, 1000);
            }
        }
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="لعبة الذاكرة"
                gameEmoji="🧠"
                gameColor="from-primary to-accent"
                onComplete={() => setMode('menu')}
                tips={[
                    'ابدأ بتذكر الزوايا! 📍',
                    'ركز على منطقة واحدة! 🎯',
                    'الهدوء يساعد على التذكر! 🧘',
                ]}
            />
        );
    }

    // Menu
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🧠 لعبة الذاكرة</h1>
                        <div className="w-10" />
                    </div>
                </header>
                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
                    <div className="text-6xl">🧠</div>
                    <h2 className="text-2xl font-bold">لعبة الذاكرة</h2>
                    <p className="text-muted-foreground text-center text-sm mb-4">
                        اقلب البطاقات وجد الأزواج المتطابقة!
                    </p>

                    <div className="w-full max-w-xs space-y-4">
                        <div className="text-center">
                            <p className="text-sm mb-2">مستوى الصعوبة:</p>
                            <div className="flex justify-center gap-2">
                                {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                                    <button
                                        key={d}
                                        onClick={() => { playClick(); setDifficulty(d); }}
                                        className={`px-4 py-2 rounded-lg transition-all ${difficulty === d
                                            ? 'bg-primary text-white scale-105'
                                            : 'bg-muted'
                                            }`}
                                    >
                                        {d === 'easy' ? '😊 سهل' : d === 'medium' ? '🤔 متوسط' : '😈 صعب'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🎮 ابدأ اللعب
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Won
    if (mode === 'won') {
        const coins = difficulty === 'hard' ? 30 : difficulty === 'medium' ? 20 : 10;
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center animate-pop-in">
                    <div className="text-6xl mb-4">🏆</div>
                    <h2 className="text-2xl font-bold mb-2">أحسنت!</h2>
                    <div className="grid grid-cols-2 gap-4 my-4 text-lg">
                        <div>⏱️ {formatTime(timer)}</div>
                        <div>🔄 {moves} حركة</div>
                    </div>
                    <p className="text-green-500 mb-4">+{coins} عملة 🪙</p>
                    <div className="flex gap-4 justify-center">
                        <button onClick={startGame} className="btn-primary px-6 py-3">
                            🔄 مرة أخرى
                        </button>
                        <button onClick={() => setMode('menu')} className="btn-secondary px-6 py-3">
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Playing
    const gridCols = difficulty === 'hard' ? 'grid-cols-6' : difficulty === 'medium' ? 'grid-cols-4' : 'grid-cols-4';
    const totalPairs = getPairs(difficulty);

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-2 border-border p-2">
                <div className="flex items-center justify-between max-w-lg mx-auto">
                    <button onClick={() => setMode('menu')} className="text-lg px-2">←</button>
                    <div className="flex gap-4 text-sm">
                        <span>⏱️ {formatTime(timer)}</span>
                        <span>🔄 {moves}</span>
                        <span>✅ {matches}/{totalPairs}</span>
                    </div>
                </div>
            </header>

            {/* Game Grid */}
            <div className="flex-1 flex items-center justify-center p-4">
                <div className={`grid ${gridCols} gap-2`}>
                    {cards.map(card => (
                        <button
                            key={card.id}
                            onClick={() => flipCard(card.id)}
                            disabled={card.isMatched || card.isFlipped || isLocked}
                            className={`
                                w-12 h-12 rounded-xl text-2xl flex items-center justify-center
                                transition-all duration-300 transform
                                ${card.isFlipped || card.isMatched
                                    ? 'bg-gradient-to-br from-blue-400 to-blue-600 rotate-0 scale-100'
                                    : 'bg-gradient-to-br from-purple-500 to-pink-500 hover:scale-105'}
                                ${card.isMatched ? 'opacity-70 scale-95' : ''}
                                shadow-lg
                            `}
                        >
                            {card.isFlipped || card.isMatched ? card.emoji : '❓'}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default MemoryGame;
