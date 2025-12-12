/**
 * UNO Card Game - Complete Version
 * 
 * Features:
 * - Play vs AI
 * - Local 2 Players (same device)
 * - Responsive design
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type CardColor = 'red' | 'blue' | 'green' | 'yellow' | 'wild';
type CardValue = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'skip' | 'reverse' | '+2' | 'wild' | '+4';

interface Card {
    id: number;
    color: CardColor;
    value: CardValue;
}

type GameMode = 'loading' | 'menu' | 'ai' | 'local' | 'choosing-color';
type GameResult = 'playing' | 'player1-won' | 'player2-won' | 'ai-won' | 'you-won';

const COLORS: CardColor[] = ['red', 'blue', 'green', 'yellow'];

const generateDeck = (): Card[] => {
    const deck: Card[] = [];
    let id = 0;

    for (const color of COLORS) {
        deck.push({ id: id++, color, value: '0' });
        for (const value of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'skip', 'reverse', '+2'] as CardValue[]) {
            deck.push({ id: id++, color, value });
            deck.push({ id: id++, color, value });
        }
    }
    for (let i = 0; i < 4; i++) {
        deck.push({ id: id++, color: 'wild', value: 'wild' });
        deck.push({ id: id++, color: 'wild', value: '+4' });
    }
    return deck;
};

const shuffle = <T,>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

const colorClasses: Record<CardColor, string> = {
    red: 'bg-gradient-to-br from-red-400 to-red-600 border-red-300',
    blue: 'bg-gradient-to-br from-blue-400 to-blue-600 border-blue-300',
    green: 'bg-gradient-to-br from-green-400 to-green-600 border-green-300',
    yellow: 'bg-gradient-to-br from-yellow-300 to-yellow-500 border-yellow-200 text-gray-800',
    wild: 'bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 border-purple-300',
};

const CardComponent: React.FC<{ card: Card; onClick?: () => void; disabled?: boolean; small?: boolean }> =
    ({ card, onClick, disabled, small = false }) => {
        const getDisplay = () => {
            switch (card.value) {
                case 'skip': return '🚫';
                case 'reverse': return '🔄';
                case '+2': return '+2';
                case '+4': return '+4';
                case 'wild': return '🌈';
                default: return card.value;
            }
        };

        const sizeClass = small ? 'w-9 h-12 text-sm' : 'w-11 h-14 text-base';

        return (
            <button
                onClick={onClick}
                disabled={disabled}
                className={`
                ${sizeClass} ${colorClasses[card.color]} border-2 rounded-lg
                flex items-center justify-center font-bold text-white shadow-md flex-shrink-0
                transition-all duration-200
                ${!disabled && onClick ? 'hover:scale-105 hover:-translate-y-1 cursor-pointer' : ''}
                ${disabled ? 'opacity-40 cursor-not-allowed' : ''}
            `}
            >
                {getDisplay()}
            </button>
        );
    };

const UnoGame: React.FC = () => {
    const [gameMode, setGameMode] = useState<GameMode>('loading');
    const [gameResult, setGameResult] = useState<GameResult>('playing');
    const [isLocalMode, setIsLocalMode] = useState(false);

    const [deck, setDeck] = useState<Card[]>([]);
    const [player1Hand, setPlayer1Hand] = useState<Card[]>([]);
    const [player2Hand, setPlayer2Hand] = useState<Card[]>([]);
    const [discardPile, setDiscardPile] = useState<Card[]>([]);
    const [currentColor, setCurrentColor] = useState<CardColor>('red');
    const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
    const [pendingDraw, setPendingDraw] = useState(0);
    const [message, setMessage] = useState('');
    const [pendingWildCard, setPendingWildCard] = useState<{ card: Card; player: 1 | 2 } | null>(null);

    const initGame = useCallback((mode: 'ai' | 'local') => {
        playClick();
        const newDeck = shuffle(generateDeck());
        const p1Cards = newDeck.slice(0, 7);
        const p2Cards = newDeck.slice(7, 14);
        let remaining = newDeck.slice(14);

        let firstCard = remaining.find(c => c.color !== 'wild');
        if (!firstCard) firstCard = remaining[0];
        remaining = remaining.filter(c => c.id !== firstCard!.id);

        setPlayer1Hand(p1Cards);
        setPlayer2Hand(p2Cards);
        setDeck(remaining);
        setDiscardPile([firstCard!]);
        setCurrentColor(firstCard!.color === 'wild' ? 'red' : firstCard!.color);
        setCurrentPlayer(1);
        setPendingDraw(0);
        setPendingWildCard(null);
        setGameResult('playing');
        setIsLocalMode(mode === 'local');
        setMessage(mode === 'local' ? 'دور اللاعب 1' : 'دورك! العب ورقة');
        setGameMode(mode);
    }, []);

    const canPlayCard = useCallback((card: Card, topCard: Card | undefined, color: CardColor): boolean => {
        if (!topCard) return true;
        if (card.color === 'wild') return true;
        if (card.color === color) return true;
        if (card.value === topCard.value) return true;
        return false;
    }, []);

    const playCard = (card: Card, isPlayer1: boolean) => {
        const hand = isPlayer1 ? player1Hand : player2Hand;
        const setHand = isPlayer1 ? setPlayer1Hand : setPlayer2Hand;
        const topCard = discardPile[discardPile.length - 1];

        if (!canPlayCard(card, topCard, currentColor)) return;

        playPop();

        const newHand = hand.filter(c => c.id !== card.id);
        setHand(newHand);
        setDiscardPile([...discardPile, card]);

        // Check win
        if (newHand.length === 0) {
            playVictory();
            if (isPlayer1) addCoins(25);
            setGameResult(isLocalMode
                ? (isPlayer1 ? 'player1-won' : 'player2-won')
                : (isPlayer1 ? 'you-won' : 'ai-won'));
            return;
        }

        // Handle wild cards
        if (card.color === 'wild') {
            if (card.value === '+4') {
                setPendingDraw(prev => prev + 4);
            }
            setPendingWildCard({ card, player: isPlayer1 ? 1 : 2 });
            setGameMode('choosing-color');
            return;
        }

        // Set new color
        setCurrentColor(card.color);

        // Handle special cards
        if (card.value === '+2') {
            setPendingDraw(prev => prev + 2);
        }

        // Skip - same player goes again
        if (card.value === 'skip' || card.value === 'reverse') {
            setMessage(isPlayer1
                ? (isLocalMode ? 'اللاعب 2 فقد دوره! دور اللاعب 1' : 'الكمبيوتر فقد دوره!')
                : (isLocalMode ? 'اللاعب 1 فقد دوره! دور اللاعب 2' : 'دورك مرة أخرى!'));
            return;
        }

        // Switch turn
        setCurrentPlayer(isPlayer1 ? 2 : 1);
        if (isLocalMode) {
            setMessage(isPlayer1 ? 'دور اللاعب 2' : 'دور اللاعب 1');
        } else {
            setMessage(isPlayer1 ? 'دور الكمبيوتر...' : 'دورك!');
        }
    };

    const chooseColor = (color: CardColor) => {
        playClick();
        setCurrentColor(color);

        if (pendingWildCard) {
            const isPlayer1 = pendingWildCard.player === 1;

            // Check win after wild
            const hand = isPlayer1 ? player1Hand : player2Hand;
            if (hand.length === 0) {
                playVictory();
                if (isPlayer1) addCoins(25);
                setGameResult(isLocalMode
                    ? (isPlayer1 ? 'player1-won' : 'player2-won')
                    : (isPlayer1 ? 'you-won' : 'ai-won'));
                setPendingWildCard(null);
                setGameMode(isLocalMode ? 'local' : 'ai');
                return;
            }

            // Switch turn
            setCurrentPlayer(isPlayer1 ? 2 : 1);
            if (isLocalMode) {
                setMessage(isPlayer1 ? 'دور اللاعب 2' : 'دور اللاعب 1');
            } else {
                setMessage(isPlayer1 ? 'دور الكمبيوتر...' : 'دورك!');
            }
        }

        setPendingWildCard(null);
        setGameMode(isLocalMode ? 'local' : 'ai');
    };

    const drawCard = (isPlayer1: boolean) => {
        if (deck.length === 0) return;

        playClick();
        const count = pendingDraw > 0 ? pendingDraw : 1;
        const drawnCards = deck.slice(0, count);

        if (isPlayer1) {
            setPlayer1Hand([...player1Hand, ...drawnCards]);
        } else {
            setPlayer2Hand([...player2Hand, ...drawnCards]);
        }
        setDeck(deck.slice(count));
        setPendingDraw(0);

        // Switch turn after drawing
        setCurrentPlayer(isPlayer1 ? 2 : 1);
        if (isLocalMode) {
            setMessage(isPlayer1 ? 'سحب اللاعب 1 - دور اللاعب 2' : 'سحب اللاعب 2 - دور اللاعب 1');
        } else {
            setMessage(isPlayer1 ? 'سحبت ورقة - دور الكمبيوتر' : 'دورك!');
        }
    };

    // AI Turn
    useEffect(() => {
        if (gameMode !== 'ai' || currentPlayer !== 2 || gameResult !== 'playing') return;

        const timer = setTimeout(() => {
            const topCard = discardPile[discardPile.length - 1];

            // Must draw if pending
            if (pendingDraw > 0) {
                const hasCounter = player2Hand.some(c => c.value === '+2' || c.value === '+4');
                if (!hasCounter) {
                    const count = Math.min(pendingDraw, deck.length);
                    setPlayer2Hand([...player2Hand, ...deck.slice(0, count)]);
                    setDeck(deck.slice(count));
                    setPendingDraw(0);
                    setMessage(`الكمبيوتر سحب ${count} ورقات - دورك!`);
                    setCurrentPlayer(1);
                    return;
                }
            }

            // Find playable card
            const playable = player2Hand.filter(c => canPlayCard(c, topCard, currentColor));

            if (playable.length > 0) {
                const card = playable.find(c => c.color !== 'wild') || playable[0];
                playCard(card, false);
            } else if (deck.length > 0) {
                drawCard(false);
            } else {
                setCurrentPlayer(1);
                setMessage('الكمبيوتر مرر - دورك!');
            }
        }, 1200);

        return () => clearTimeout(timer);
    }, [currentPlayer, gameMode, gameResult, player2Hand, discardPile, currentColor, deck, pendingDraw, canPlayCard]);

    // ===== RENDER =====


    // Loading Screen
    if (gameMode === 'loading') {
        return (
            <GameLoading
                gameName="UNO"
                gameEmoji="🃏"
                gameColor="from-red-500 via-green-500 to-blue-500"
                onComplete={() => setGameMode('menu')}
                tips={[
                    'تخلص من جميع أوراقك للفوز! 🏆',
                    'استخدم بطاقات +4 بحكمة! 🃏',
                    'لا تنس قول "أونو" عندما يتبقى كرت واحد! 🗣️',
                ]}
            />
        );
    }

    // Menu
    if (gameMode === 'menu') {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🃏 أونو</h1>
                        <div className="w-10" />
                    </div>
                </header>
                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
                    <div className="text-6xl mb-2">🃏✨</div>
                    <h2 className="text-2xl font-bold">أونو</h2>
                    <p className="text-muted-foreground text-center text-sm mb-4">
                        تخلص من كل أوراقك قبل خصمك!
                    </p>

                    <div className="w-full max-w-xs space-y-3">
                        <button onClick={() => initGame('ai')} className="btn-primary w-full py-4 text-lg">
                            🤖 ضد الكمبيوتر
                        </button>
                        <button onClick={() => initGame('local')} className="btn-secondary w-full py-4 text-lg">
                            👥 لاعبين (نفس الجهاز)
                        </button>
                    </div>
                </main>
            </div>
        );
    }
    if (gameMode === 'choosing-color') {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center">
                    <h2 className="text-2xl font-bold mb-6">🌈 اختر اللون</h2>
                    <div className="grid grid-cols-2 gap-4">
                        {COLORS.map(color => (
                            <button
                                key={color}
                                onClick={() => chooseColor(color)}
                                className={`p-6 rounded-2xl text-white font-bold text-lg ${colorClasses[color]} hover:scale-105 transition-transform shadow-lg`}
                            >
                                {color === 'red' ? '🔴 أحمر' :
                                    color === 'blue' ? '🔵 أزرق' :
                                        color === 'green' ? '🟢 أخضر' : '🟡 أصفر'}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Game Over
    if (gameResult !== 'playing') {
        const isWinner = gameResult === 'you-won' || gameResult === 'player1-won';
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center animate-pop-in">
                    <div className="text-6xl mb-4">{isWinner ? '🏆' : '😢'}</div>
                    <h2 className="text-2xl font-bold mb-2">
                        {gameResult === 'you-won' && 'أونو! فزت! 🎉'}
                        {gameResult === 'ai-won' && 'خسرت!'}
                        {gameResult === 'player1-won' && 'اللاعب 1 فاز! 🎉'}
                        {gameResult === 'player2-won' && 'اللاعب 2 فاز! 🎉'}
                    </h2>
                    {isWinner && <p className="text-green-500 mb-4">+25 عملة 🪙</p>}
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => initGame(isLocalMode ? 'local' : 'ai')} className="btn-primary px-6 py-3">
                            🔄 مرة أخرى
                        </button>
                        <button onClick={() => setGameMode('menu')} className="btn-secondary px-6 py-3">
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Playing
    const currentHand = currentPlayer === 1 ? player1Hand : player2Hand;
    const opponentHand = currentPlayer === 1 ? player2Hand : player1Hand;
    const topCard = discardPile[discardPile.length - 1];
    const isMyTurn = gameMode === 'ai' ? currentPlayer === 1 : true;
    const hasPlayable = currentHand.some(c => canPlayCard(c, topCard, currentColor));

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b-2 border-border p-2">
                <div className="flex items-center justify-between max-w-lg mx-auto text-sm">
                    <button onClick={() => setGameMode('menu')} className="btn-icon text-xs p-1">←</button>
                    <span className={`font-bold text-xs ${isMyTurn ? 'text-green-500' : 'text-orange-500'}`}>
                        {message}
                    </span>
                    <span className="text-xs bg-gray-500/20 px-2 py-0.5 rounded">🎴 {deck.length}</span>
                </div>
            </header>

            {/* Opponent Hand */}
            <div className="bg-gray-800/30 p-2 border-b border-gray-500/30 shrink-0">
                <div className="flex justify-center items-center gap-2">
                    <span className="text-xs text-gray-400">
                        {isLocalMode ? (currentPlayer === 1 ? '👤 ل2' : '👤 ل1') : '🤖'}:
                    </span>
                    <div className="flex gap-0.5 flex-wrap justify-center max-w-[200px]">
                        {opponentHand.map((_, i) => (
                            <div key={i} className="w-4 h-6 bg-gray-600 rounded-sm border border-gray-500" />
                        ))}
                    </div>
                    <span className="text-gray-400 font-bold text-xs">({opponentHand.length})</span>
                </div>
            </div>

            {/* Play Area */}
            <div className="flex-1 flex items-center justify-center gap-6 p-4">
                {/* Deck */}
                <button
                    onClick={() => isMyTurn && drawCard(currentPlayer === 1)}
                    disabled={!isMyTurn}
                    className={`
                        w-12 h-16 bg-gradient-to-br from-gray-600 to-gray-800 
                        rounded-lg border-2 border-gray-500 shadow-lg
                        flex items-center justify-center text-white font-bold
                        ${!isMyTurn ? 'opacity-50' : 'hover:scale-105 cursor-pointer'}
                        transition-transform flex-shrink-0
                    `}
                >
                    {pendingDraw > 0 ? (
                        <span className="text-lg text-red-400">+{pendingDraw}</span>
                    ) : (
                        <span className="text-xl">📥</span>
                    )}
                </button>

                {/* Discard Pile */}
                {topCard && (
                    <div className="relative">
                        <CardComponent card={topCard} />
                        <div className={`
                            absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white shadow-lg
                            ${currentColor === 'red' ? 'bg-red-500' :
                                currentColor === 'blue' ? 'bg-blue-500' :
                                    currentColor === 'green' ? 'bg-green-500' : 'bg-yellow-400'}
                        `} />
                    </div>
                )}
            </div>

            {/* Instructions */}
            <div className="text-center text-xs text-muted-foreground px-2">
                {pendingDraw > 0 ? `⚠️ يجب سحب ${pendingDraw} ورقات أو لعب +2/+4` :
                    !hasPlayable && isMyTurn ? '⚠️ لا توجد ورقة مناسبة - اسحب من الكومة' :
                        `اللون: ${currentColor === 'red' ? '🔴' : currentColor === 'blue' ? '🔵' : currentColor === 'green' ? '🟢' : '🟡'}`}
            </div>

            {/* Player Hand */}
            <div className="sticky bottom-0 bg-card border-t-2 border-border p-2 pb-16">
                <div className="text-center text-xs text-muted-foreground mb-1">
                    {isLocalMode ? `يد اللاعب ${currentPlayer}` : 'يدك'}
                </div>
                <div className="flex flex-wrap justify-center gap-1 max-h-28 overflow-y-auto px-1">
                    {currentHand.map(card => {
                        const canPlay = isMyTurn && canPlayCard(card, topCard, currentColor);
                        return (
                            <CardComponent
                                key={card.id}
                                card={card}
                                onClick={() => canPlay && playCard(card, currentPlayer === 1)}
                                disabled={!canPlay}
                                small
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default UnoGame;
