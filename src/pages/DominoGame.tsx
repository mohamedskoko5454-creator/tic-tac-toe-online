/**
 * Domino Game - WePlay Underwater Theme Edition
 * 
 * Beautiful underwater theme with premium design
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins, recordGamePlay } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

interface DominoPiece {
    id: number;
    left: number;
    right: number;
}

type GameMode = 'loading' | 'menu' | 'ai' | 'local';
type GameResult = 'playing' | 'p1-win' | 'p2-win';


// Generate 28 domino pieces (0-6)
const generatePieces = (): DominoPiece[] => {
    const pieces: DominoPiece[] = [];
    let id = 0;
    for (let i = 0; i <= 6; i++) {
        for (let j = i; j <= 6; j++) {
            pieces.push({ id: id++, left: i, right: j });
        }
    }
    return pieces;
};

const shuffle = <T,>(arr: T[]): T[] => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

// Dot colors based on number
const getDotColor = (num: number): string => {
    const colors: Record<number, string> = {
        0: 'bg-transparent',
        1: 'bg-red-500',
        2: 'bg-blue-500',
        3: 'bg-green-500',
        4: 'bg-purple-500',
        5: 'bg-orange-500',
        6: 'bg-pink-500',
    };
    return colors[num] || 'bg-gray-800';
};

// Simple dot component with color
const Dot: React.FC<{ show: boolean; color: string }> = ({ show, color }) =>
    show ? <div className={`w-1.5 h-1.5 ${color} rounded-full shadow-sm`} /> : <div className="w-1.5 h-1.5" />;

// Dots pattern for a number 0-6 with colors
const DotsGrid: React.FC<{ num: number }> = ({ num }) => {
    const patterns: Record<number, boolean[]> = {
        0: [false, false, false, false, false, false, false, false, false],
        1: [false, false, false, false, true, false, false, false, false],
        2: [true, false, false, false, false, false, false, false, true],
        3: [true, false, false, false, true, false, false, false, true],
        4: [true, false, true, false, false, false, true, false, true],
        5: [true, false, true, false, true, false, true, false, true],
        6: [true, false, true, true, false, true, true, false, true],
    };

    const p = patterns[num] || patterns[0];
    const color = getDotColor(num);

    return (
        <div className="grid grid-cols-3 gap-0.5 w-5 h-5">
            {p.map((show, i) => <Dot key={i} show={show} color={color} />)}
        </div>
    );
};

// Domino Tile Component with premium look
const Tile: React.FC<{
    piece: DominoPiece;
    onClick?: () => void;
    disabled?: boolean;
    horizontal?: boolean;
    faceDown?: boolean;
}> = ({ piece, onClick, disabled, horizontal, faceDown }) => {
    if (faceDown) {
        return (
            <div className={`
                ${horizontal ? 'w-10 h-5' : 'w-6 h-10'}
                bg-gradient-to-br from-purple-700 to-purple-900
                rounded-lg border-2 border-purple-600 shadow-lg
            `} />
        );
    }

    const baseClass = `
        flex ${horizontal ? 'flex-row' : 'flex-col'} items-center justify-center
        bg-gradient-to-br from-white via-gray-50 to-gray-100
        border-2 rounded-lg shadow-xl transition-all
        ${horizontal ? 'w-14 h-7 gap-0.5' : 'w-9 h-16 gap-1'}
        ${disabled ? 'border-gray-400 opacity-60' : 'border-purple-400'}
        ${!disabled && onClick ? 'hover:scale-110 cursor-pointer active:scale-95 hover:border-pink-400 hover:shadow-pink-400/50 hover:-translate-y-1' : ''}
    `;

    return (
        <button onClick={onClick} disabled={disabled} className={baseClass}>
            <DotsGrid num={piece.left} />
            <div className={`bg-gradient-to-r from-purple-400 to-purple-600 ${horizontal ? 'w-0.5 h-4' : 'h-0.5 w-4'} rounded`} />
            <DotsGrid num={piece.right} />
        </button>
    );
};

// Bubble component for underwater effect
const Bubble: React.FC<{ delay: number; size: number; left: number }> = ({ delay, size, left }) => (
    <div
        className="absolute bg-white/20 rounded-full animate-float"
        style={{
            width: size,
            height: size,
            left: `${left}%`,
            animationDelay: `${delay}s`,
            animationDuration: '4s',
        }}
    />
);

const DominoGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [result, setResult] = useState<GameResult>('playing');

    const [p1Hand, setP1Hand] = useState<DominoPiece[]>([]);
    const [p2Hand, setP2Hand] = useState<DominoPiece[]>([]);
    const [pile, setPile] = useState<DominoPiece[]>([]);
    const [board, setBoard] = useState<{ p: DominoPiece; flip: boolean }[]>([]);
    const [ends, setEnds] = useState<{ left: number | null; right: number | null }>({ left: null, right: null });
    const [turn, setTurn] = useState<1 | 2>(1);
    const [msg, setMsg] = useState('');
    const [passCount, setPassCount] = useState(0);
    const [round, setRound] = useState(1);

    // Start game
    const startGame = useCallback((gameMode: 'ai' | 'local') => {
        playClick();
        const all = shuffle(generatePieces());
        setP1Hand(all.slice(0, 7));
        setP2Hand(all.slice(7, 14));
        setPile(all.slice(14));
        setBoard([]);
        setEnds({ left: null, right: null });
        setTurn(1);
        setPassCount(0);
        setResult('playing');
        setMsg(gameMode === 'local' ? 'دور اللاعب 1' : 'دورك!');
        setMode(gameMode);
    }, []);

    // Can this piece be played?
    const canPlay = useCallback((p: DominoPiece): boolean => {
        if (ends.left === null) return true;
        return [p.left, p.right].some(v => v === ends.left || v === ends.right);
    }, [ends]);

    // Has any playable piece?
    const hasPlayable = useCallback((hand: DominoPiece[]): boolean => {
        return hand.some(canPlay);
    }, [canPlay]);

    // Play a piece
    const play = (piece: DominoPiece, isP1: boolean) => {
        const hand = isP1 ? p1Hand : p2Hand;
        const setHand = isP1 ? setP1Hand : setP2Hand;

        if (!canPlay(piece)) return;
        playPop();
        setPassCount(0);

        const newBoard = [...board];
        let newEnds = { ...ends };

        if (board.length === 0) {
            newBoard.push({ p: piece, flip: false });
            newEnds = { left: piece.left, right: piece.right };
        } else {
            if (piece.left === ends.right) {
                newBoard.push({ p: piece, flip: false });
                newEnds.right = piece.right;
            } else if (piece.right === ends.right) {
                newBoard.push({ p: piece, flip: true });
                newEnds.right = piece.left;
            } else if (piece.right === ends.left) {
                newBoard.unshift({ p: piece, flip: false });
                newEnds.left = piece.left;
            } else if (piece.left === ends.left) {
                newBoard.unshift({ p: piece, flip: true });
                newEnds.left = piece.right;
            }
        }

        setBoard(newBoard);
        setEnds(newEnds);

        const newHand = hand.filter(x => x.id !== piece.id);
        setHand(newHand);

        if (newHand.length === 0) {
            playVictory();
            addCoins(20);
            if (isP1) recordGamePlay(true);
            setResult(isP1 ? 'p1-win' : 'p2-win');
            return;
        }

        setTurn(isP1 ? 2 : 1);
        if (mode === 'local') {
            setMsg(isP1 ? 'دور اللاعب 2' : 'دور اللاعب 1');
        } else {
            setMsg(isP1 ? 'دور الكمبيوتر...' : 'دورك!');
        }
    };

    // Draw from pile
    const draw = (isP1: boolean) => {
        if (pile.length === 0) return false;
        playClick();
        const drawn = pile[0];
        if (isP1) {
            setP1Hand([...p1Hand, drawn]);
        } else {
            setP2Hand([...p2Hand, drawn]);
        }
        setPile(pile.slice(1));
        setMsg(isP1 ? 'سحبت قطعة' : 'الكمبيوتر سحب');
        return true;
    };

    // Pass turn
    const pass = (isP1: boolean) => {
        playClick();
        const newPassCount = passCount + 1;
        setPassCount(newPassCount);

        if (newPassCount >= 2) {
            const p1Total = p1Hand.reduce((s, p) => s + p.left + p.right, 0);
            const p2Total = p2Hand.reduce((s, p) => s + p.left + p.right, 0);

            if (p1Total <= p2Total) {
                playVictory();
                addCoins(15);
                setResult('p1-win');
            } else {
                if (mode === 'ai') playLose();
                setResult('p2-win');
            }
            return;
        }

        setTurn(isP1 ? 2 : 1);
        if (mode === 'local') {
            setMsg(isP1 ? 'اللاعب 1 مرّر' : 'اللاعب 2 مرّر');
        } else {
            setMsg(isP1 ? 'مررت' : 'الكمبيوتر مرّر');
        }
    };

    // AI Turn
    useEffect(() => {
        if (mode !== 'ai' || turn !== 2 || result !== 'playing') return;

        const timer = setTimeout(() => {
            const playable = p2Hand.filter(canPlay);

            if (playable.length > 0) {
                const best = playable.sort((a, b) => (b.left + b.right) - (a.left + a.right))[0];
                play(best, false);
            } else if (pile.length > 0) {
                draw(false);
            } else {
                pass(false);
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [turn, mode, result, p2Hand, pile, canPlay]);

    // ===== RENDER =====

    // Loading Screen
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="الدومينو"
                gameEmoji="🁡"
                gameColor="from-purple-900 to-indigo-900"
                onComplete={() => setMode('menu')}
                tips={[
                    'تخلص من كل قطعك قبل خصمك! 🎯',
                    'ابدأ بالقطع الكبيرة أولاً! 💡',
                    'راقب ما يلعبه خصمك بعناية! 👀',
                ]}
            />
        );
    }

    // Menu with app theme
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-900 to-slate-900 flex flex-col relative overflow-hidden">
                {/* Floating particles */}
                {[...Array(8)].map((_, i) => (
                    <Bubble key={i} delay={i * 0.5} size={10 + Math.random() * 20} left={Math.random() * 100} />
                ))}

                {/* Top decoration */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 text-6xl opacity-30">🁡</div>

                <header className="relative z-10 bg-gradient-to-r from-purple-800/80 via-violet-700/80 to-purple-800/80 backdrop-blur border-b border-white/10 p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-white drop-shadow-lg">🁡 الدومينو</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6 relative z-10">
                    <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-5xl shadow-2xl shadow-purple-500/50 animate-bounce-subtle">
                        🁡
                    </div>
                    <h2 className="text-3xl font-bold text-white drop-shadow-lg">الدومينو</h2>
                    <p className="text-purple-200 text-center text-sm max-w-xs">
                        تخلص من كل قطعك قبل خصمك واجمع النقاط!
                    </p>
                    <div className="w-full max-w-xs space-y-3 mt-4">
                        <button
                            onClick={() => startGame('ai')}
                            className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg rounded-2xl shadow-lg shadow-purple-500/50 hover:scale-105 transition-transform"
                        >
                            🤖 ضد الكمبيوتر
                        </button>
                        <button
                            onClick={() => startGame('local')}
                            className="w-full py-4 bg-gradient-to-r from-violet-500 to-indigo-500 text-white font-bold text-lg rounded-2xl shadow-lg shadow-violet-500/50 hover:scale-105 transition-transform"
                        >
                            👥 لاعبين محلي
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Game Over
    if (result !== 'playing') {
        const win = (mode === 'ai' && result === 'p1-win') || (mode === 'local' && result === 'p1-win');
        return (
            <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center p-4 relative overflow-hidden">
                {/* Bubbles */}
                {[...Array(6)].map((_, i) => (
                    <Bubble key={i} delay={i * 0.5} size={15 + Math.random() * 15} left={Math.random() * 100} />
                ))}

                <div className="bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-xl p-8 rounded-3xl text-center animate-pop-in border border-white/30 shadow-2xl relative z-10">
                    <div className="text-7xl mb-4">{win ? '🏆' : '😢'}</div>
                    <h2 className="text-2xl font-bold mb-2 text-white">
                        {mode === 'ai'
                            ? (result === 'p1-win' ? 'فزت! 🎉' : 'خسرت!')
                            : (result === 'p1-win' ? 'اللاعب 1 فاز! 🎉' : 'اللاعب 2 فاز! 🎉')}
                    </h2>
                    {win && <p className="text-yellow-400 mb-4 text-lg font-bold">+20 عملة 🪙</p>}
                    <div className="flex gap-4 justify-center mt-6">
                        <button
                            onClick={() => startGame(mode as 'ai' | 'local')}
                            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform"
                        >
                            🔄 إعادة
                        </button>
                        <button
                            onClick={() => setMode('menu')}
                            className="px-6 py-3 bg-white/20 text-white font-bold rounded-xl hover:bg-white/30 transition-colors"
                        >
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Playing
    // In AI mode: always show player 1's hand (your hand)
    // In local mode: show current player's hand
    const myHand = mode === 'ai' ? p1Hand : (turn === 1 ? p1Hand : p2Hand);
    const opponentHand = mode === 'ai' ? p2Hand : (turn === 1 ? p2Hand : p1Hand);
    const opponentCount = opponentHand.length;
    const canAnyPlay = hasPlayable(mode === 'ai' ? p1Hand : (turn === 1 ? p1Hand : p2Hand));
    const canDraw = pile.length > 0;
    const isMyTurn = mode === 'ai' ? turn === 1 : true;

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-purple-950 to-indigo-950 flex flex-col relative overflow-hidden">
            {/* Underwater Bubbles */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                {[...Array(10)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute bg-white/10 rounded-full animate-float"
                        style={{
                            width: 5 + Math.random() * 15,
                            height: 5 + Math.random() * 15,
                            left: `${Math.random() * 100}%`,
                            top: `${50 + Math.random() * 50}%`,
                            animationDelay: `${i * 0.5}s`,
                            animationDuration: `${3 + Math.random() * 2}s`,
                        }}
                    />
                ))}
            </div>

            {/* Top island decoration */}
            <div className="absolute top-0 w-full flex justify-center text-4xl opacity-40">
                🏝️
            </div>

            {/* Header with game info */}
            <header className="relative z-10 bg-gradient-to-r from-purple-900/90 via-indigo-900/90 to-purple-900/90 backdrop-blur p-3 border-b border-white/10">
                <div className="flex items-center justify-between max-w-lg mx-auto">
                    <div className="flex items-center gap-2">
                        <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-lg">عدد الجولات</span>
                        <span className="text-white font-bold">{round}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-lg">الهدف</span>
                        <span className="text-orange-300 font-bold">-</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-lg">مكافأة</span>
                        <span className="text-yellow-300 font-bold">-</span>
                    </div>
                    <button onClick={() => setMode('menu')} className="w-8 h-8 rounded-lg bg-white/20 text-white flex items-center justify-center">
                        ☰
                    </button>
                </div>
            </header>

            {/* Opponent Area */}
            <div className="relative z-10 p-3">
                <div className="flex items-center justify-between max-w-lg mx-auto bg-white/10 backdrop-blur rounded-xl p-3">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-lg">
                            {mode === 'ai' ? '🤖' : '👤'}
                        </div>
                        <span className="text-white font-bold text-sm">{mode === 'ai' ? 'الكمبيوتر' : 'اللاعب 2'}</span>
                    </div>

                    {/* Opponent cards (face down) */}
                    <div className="flex gap-0.5">
                        {Array(Math.min(opponentCount, 7)).fill(0).map((_, i) => (
                            <div key={i} className="w-3 h-5 bg-gradient-to-br from-purple-700 to-purple-900 rounded-sm border border-purple-600" />
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-white text-sm">تبقى {opponentCount} كارت</span>
                        <div className="bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-lg">النقاط</div>
                        <span className="text-white font-bold">0</span>
                    </div>
                </div>
            </div>

            {/* Board - Main playing area */}
            <div className="flex-1 relative z-10 p-4 overflow-auto">
                <div className="min-h-full flex items-center justify-center">
                    {board.length === 0 ? (
                        <div className="text-white/60 bg-white/10 backdrop-blur px-6 py-4 rounded-2xl border-2 border-dashed border-white/30 text-center">
                            <span className="text-3xl block mb-2">🎯</span>
                            <span>ضع أول قطعة</span>
                        </div>
                    ) : (
                        <div className="flex flex-wrap justify-center gap-1 p-3 bg-white/5 rounded-2xl backdrop-blur">
                            {board.map(({ p, flip }) => {
                                const displayPiece = flip ? { ...p, left: p.right, right: p.left } : p;
                                return <Tile key={p.id} piece={displayPiece} horizontal />;
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Boneyard indicator */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20">
                <div className="bg-purple-700/80 backdrop-blur text-white text-xs font-bold px-3 py-2 rounded-xl flex flex-col items-center gap-1 shadow-lg border border-purple-500/50">
                    <span className="text-2xl">📦</span>
                    <span>{pile.length}</span>
                </div>
            </div>

            {/* Player Area */}
            <div className="relative z-10 p-3">
                <div className="flex items-center justify-between max-w-lg mx-auto bg-white/10 backdrop-blur rounded-xl p-3 mb-2">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-lg">
                            👤
                        </div>
                        <span className="text-white font-bold text-sm">{mode === 'local' ? `اللاعب ${turn}` : 'أنت'}</span>
                    </div>

                    <div className={`px-3 py-1 rounded-lg text-sm font-bold ${isMyTurn ? 'bg-green-500 text-white' : 'bg-gray-500/50 text-gray-300'}`}>
                        {msg}
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-lg">النقاط</div>
                        <span className="text-white font-bold">0</span>
                    </div>
                </div>
            </div>

            {/* Player Hand & Controls */}
            <div className="sticky bottom-0 z-20 bg-gradient-to-t from-slate-900/98 via-purple-900/95 to-indigo-900/90 backdrop-blur border-t border-white/10 p-3 pb-20">
                {/* Action buttons */}
                <div className="flex justify-center gap-3 mb-3 max-w-lg mx-auto">
                    <button
                        onClick={() => draw(turn === 1)}
                        disabled={!isMyTurn || !canDraw}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl disabled:opacity-50 disabled:saturate-50 shadow-lg border border-white/20"
                    >
                        <span>📦</span>
                        <span>سحب ({pile.length})</span>
                    </button>

                    {!canAnyPlay && !canDraw && (
                        <button
                            onClick={() => pass(turn === 1)}
                            disabled={!isMyTurn}
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white font-bold rounded-xl disabled:opacity-50 shadow-lg"
                        >
                            <span>⏭️</span>
                            <span>تمرير</span>
                        </button>
                    )}

                    {/* Chat button like WePlay */}
                    <button className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center text-lg shadow-lg border border-white/20">
                        💬
                    </button>
                </div>

                {/* Player's hand */}
                <div className="flex flex-wrap justify-center gap-2 max-h-32 overflow-y-auto px-4">
                    {myHand.map(piece => (
                        <Tile
                            key={piece.id}
                            piece={piece}
                            onClick={() => isMyTurn && canPlay(piece) && play(piece, mode === 'ai' || turn === 1)}
                            disabled={!isMyTurn || !canPlay(piece)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DominoGame;
