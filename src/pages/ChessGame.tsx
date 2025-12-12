/**
 * Chess Game - Complete Version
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

type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
type PieceColor = 'white' | 'black';
type GameMode = 'loading' | 'menu' | 'ai' | 'local';
type GameResult = 'playing' | 'white-won' | 'black-won';

interface Piece {
    type: PieceType;
    color: PieceColor;
}

type Cell = Piece | null;
type Board = Cell[][];

const PIECE_SYMBOLS: Record<PieceType, Record<PieceColor, string>> = {
    king: { white: '♔', black: '♚' },
    queen: { white: '♕', black: '♛' },
    rook: { white: '♖', black: '♜' },
    bishop: { white: '♗', black: '♝' },
    knight: { white: '♘', black: '♞' },
    pawn: { white: '♙', black: '♟' },
};

const ChessGame: React.FC = () => {
    const [gameMode, setGameMode] = useState<GameMode>('loading');
    const [gameResult, setGameResult] = useState<GameResult>('playing');
    const [board, setBoard] = useState<Board>([]);
    const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
    const [validMoves, setValidMoves] = useState<[number, number][]>([]);
    const [currentPlayer, setCurrentPlayer] = useState<'white' | 'black'>('white');
    const [capturedWhite, setCapturedWhite] = useState<Piece[]>([]);
    const [capturedBlack, setCapturedBlack] = useState<Piece[]>([]);
    const [lastMove, setLastMove] = useState<{ from: [number, number]; to: [number, number] } | null>(null);
    const [message, setMessage] = useState('');

    const createInitialBoard = useCallback((): Board => {
        const newBoard: Board = Array(8).fill(null).map(() => Array(8).fill(null));

        newBoard[0] = [
            { type: 'rook', color: 'black' }, { type: 'knight', color: 'black' },
            { type: 'bishop', color: 'black' }, { type: 'queen', color: 'black' },
            { type: 'king', color: 'black' }, { type: 'bishop', color: 'black' },
            { type: 'knight', color: 'black' }, { type: 'rook', color: 'black' },
        ];
        newBoard[1] = Array(8).fill(null).map(() => ({ type: 'pawn' as PieceType, color: 'black' as PieceColor }));

        newBoard[7] = [
            { type: 'rook', color: 'white' }, { type: 'knight', color: 'white' },
            { type: 'bishop', color: 'white' }, { type: 'queen', color: 'white' },
            { type: 'king', color: 'white' }, { type: 'bishop', color: 'white' },
            { type: 'knight', color: 'white' }, { type: 'rook', color: 'white' },
        ];
        newBoard[6] = Array(8).fill(null).map(() => ({ type: 'pawn' as PieceType, color: 'white' as PieceColor }));

        return newBoard;
    }, []);

    const initGame = useCallback((mode: 'ai' | 'local') => {
        playClick();
        setBoard(createInitialBoard());
        setSelectedCell(null);
        setValidMoves([]);
        setCurrentPlayer('white');
        setCapturedWhite([]);
        setCapturedBlack([]);
        setGameResult('playing');
        setLastMove(null);
        setMessage(mode === 'local' ? 'دور الأبيض ♔' : 'دورك! (الأبيض)');
        setGameMode(mode);
    }, [createInitialBoard]);

    const getValidMoves = useCallback((board: Board, row: number, col: number): [number, number][] => {
        const piece = board[row][col];
        if (!piece) return [];

        const moves: [number, number][] = [];
        const { type, color } = piece;
        const direction = color === 'white' ? -1 : 1;

        const inBounds = (r: number, c: number) => r >= 0 && r < 8 && c >= 0 && c < 8;
        const isEmpty = (r: number, c: number) => inBounds(r, c) && board[r][c] === null;
        const isEnemy = (r: number, c: number) => inBounds(r, c) && board[r][c] !== null && board[r][c]!.color !== color;
        const canMove = (r: number, c: number) => isEmpty(r, c) || isEnemy(r, c);

        switch (type) {
            case 'pawn':
                if (isEmpty(row + direction, col)) {
                    moves.push([row + direction, col]);
                    const startRow = color === 'white' ? 6 : 1;
                    if (row === startRow && isEmpty(row + direction * 2, col)) {
                        moves.push([row + direction * 2, col]);
                    }
                }
                if (isEnemy(row + direction, col - 1)) moves.push([row + direction, col - 1]);
                if (isEnemy(row + direction, col + 1)) moves.push([row + direction, col + 1]);
                break;

            case 'rook':
                for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
                    for (let i = 1; i < 8; i++) {
                        const nr = row + dr * i, nc = col + dc * i;
                        if (!inBounds(nr, nc)) break;
                        if (isEmpty(nr, nc)) moves.push([nr, nc]);
                        else { if (isEnemy(nr, nc)) moves.push([nr, nc]); break; }
                    }
                }
                break;

            case 'bishop':
                for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
                    for (let i = 1; i < 8; i++) {
                        const nr = row + dr * i, nc = col + dc * i;
                        if (!inBounds(nr, nc)) break;
                        if (isEmpty(nr, nc)) moves.push([nr, nc]);
                        else { if (isEnemy(nr, nc)) moves.push([nr, nc]); break; }
                    }
                }
                break;

            case 'queen':
                for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
                    for (let i = 1; i < 8; i++) {
                        const nr = row + dr * i, nc = col + dc * i;
                        if (!inBounds(nr, nc)) break;
                        if (isEmpty(nr, nc)) moves.push([nr, nc]);
                        else { if (isEnemy(nr, nc)) moves.push([nr, nc]); break; }
                    }
                }
                break;

            case 'king':
                for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
                    const nr = row + dr, nc = col + dc;
                    if (canMove(nr, nc)) moves.push([nr, nc]);
                }
                break;

            case 'knight':
                for (const [dr, dc] of [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]]) {
                    const nr = row + dr, nc = col + dc;
                    if (canMove(nr, nc)) moves.push([nr, nc]);
                }
                break;
        }

        return moves;
    }, []);

    const handleCellClick = (row: number, col: number) => {
        if (gameResult !== 'playing') return;
        if (gameMode === 'ai' && currentPlayer !== 'white') return;

        const piece = board[row][col];

        // Select piece
        if (piece && piece.color === currentPlayer) {
            playClick();
            setSelectedCell([row, col]);
            setValidMoves(getValidMoves(board, row, col));
            return;
        }

        // Make move
        if (selectedCell) {
            const isValid = validMoves.some(([r, c]) => r === row && c === col);
            if (isValid) makeMove(selectedCell[0], selectedCell[1], row, col);
        }
    };

    const makeMove = (fromRow: number, fromCol: number, toRow: number, toCol: number) => {
        playPop();
        const newBoard = board.map(row => row.map(cell => cell ? { ...cell } : null));
        const piece = newBoard[fromRow][fromCol];
        const captured = newBoard[toRow][toCol];

        newBoard[toRow][toCol] = piece;
        newBoard[fromRow][fromCol] = null;

        // Pawn promotion
        if (piece?.type === 'pawn') {
            if ((piece.color === 'white' && toRow === 0) || (piece.color === 'black' && toRow === 7)) {
                newBoard[toRow][toCol] = { type: 'queen', color: piece.color };
            }
        }

        setBoard(newBoard);
        setLastMove({ from: [fromRow, fromCol], to: [toRow, toCol] });
        setSelectedCell(null);
        setValidMoves([]);

        // Handle capture
        if (captured) {
            if (currentPlayer === 'white') {
                setCapturedBlack([...capturedBlack, captured]);
            } else {
                setCapturedWhite([...capturedWhite, captured]);
            }

            if (captured.type === 'king') {
                if (currentPlayer === 'white') {
                    playVictory();
                    addCoins(30);
                    setGameResult('white-won');
                } else {
                    if (gameMode === 'ai') playLose(); else playVictory();
                    if (gameMode === 'local') addCoins(30);
                    setGameResult('black-won');
                }
                return;
            }
        }

        // Switch turn
        const nextPlayer = currentPlayer === 'white' ? 'black' : 'white';
        setCurrentPlayer(nextPlayer);

        if (gameMode === 'local') {
            setMessage(nextPlayer === 'white' ? 'دور الأبيض ♔' : 'دور الأسود ♚');
        } else {
            setMessage(nextPlayer === 'white' ? 'دورك!' : 'دور الكمبيوتر...');
        }
    };

    // AI Turn
    useEffect(() => {
        if (gameMode !== 'ai' || currentPlayer !== 'black' || gameResult !== 'playing') return;

        const timer = setTimeout(() => {
            const allMoves: { from: [number, number]; to: [number, number]; score: number }[] = [];

            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = board[row][col];
                    if (piece && piece.color === 'black') {
                        const moves = getValidMoves(board, row, col);
                        for (const [toRow, toCol] of moves) {
                            let score = 0;
                            const target = board[toRow][toCol];
                            if (target) {
                                const values: Record<PieceType, number> = {
                                    pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 100
                                };
                                score = values[target.type];
                            }
                            if (toRow >= 2 && toRow <= 5 && toCol >= 2 && toCol <= 5) score += 0.5;
                            allMoves.push({ from: [row, col], to: [toRow, toCol], score });
                        }
                    }
                }
            }

            if (allMoves.length === 0) {
                playVictory();
                addCoins(30);
                setGameResult('white-won');
                return;
            }

            allMoves.sort((a, b) => b.score - a.score);
            const topMoves = allMoves.slice(0, Math.min(3, allMoves.length));
            const move = topMoves[Math.floor(Math.random() * topMoves.length)];

            playPop();
            const newBoard = board.map(row => row.map(cell => cell ? { ...cell } : null));
            const piece = newBoard[move.from[0]][move.from[1]];
            const captured = newBoard[move.to[0]][move.to[1]];

            newBoard[move.to[0]][move.to[1]] = piece;
            newBoard[move.from[0]][move.from[1]] = null;

            if (piece?.type === 'pawn' && move.to[0] === 7) {
                newBoard[move.to[0]][move.to[1]] = { type: 'queen', color: 'black' };
            }

            setBoard(newBoard);
            setLastMove({ from: move.from as any, to: move.to as any });

            if (captured) {
                setCapturedWhite([...capturedWhite, captured]);
                if (captured.type === 'king') {
                    playLose();
                    setGameResult('black-won');
                    return;
                }
            }

            setCurrentPlayer('white');
            setMessage('دورك!');
        }, 1000);

        return () => clearTimeout(timer);
    }, [currentPlayer, gameMode, gameResult, board, getValidMoves, capturedWhite, capturedBlack]);

    // Loading Screen
    if (gameMode === 'loading') {
        return (
            <GameLoading
                gameName="الشطرنج"
                gameEmoji="♔"
                gameColor="from-stone-800 to-stone-950"
                onComplete={() => setGameMode('menu')}
                tips={[
                    'حرك الحصان على شكل حرف L! 🐴',
                    'حماية الملك أولوية! 👑',
                    'تحكم في مركز الرقعة! 🎯',
                ]}
            />
        );
    }

    // Menu
    if (gameMode === 'menu') {
        return (
            <div className="min-h-screen bg-stone-900 flex flex-col relative overflow-hidden">
                {/* Background Texture */}
                <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] mix-blend-overlay"></div>

                <header className="relative z-10 bg-stone-800/90 backdrop-blur-md p-4 border-b border-stone-600 shadow-xl">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="w-10 h-10 rounded-full bg-stone-700 flex items-center justify-center text-xl text-stone-200 hover:bg-stone-600 transition-colors" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-stone-100 flex items-center gap-2">
                            <span className="text-amber-500 text-2xl">♔</span> الشطرنج
                        </h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-8 relative z-10">
                    <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-stone-700 to-stone-900 flex items-center justify-center text-8xl shadow-2xl border-4 border-amber-900/30 animate-float">
                        ♔
                    </div>

                    <div className="text-center">
                        <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">الشطرنج</h2>
                        <p className="text-stone-400 text-center text-sm max-w-xs mx-auto leading-relaxed">
                            لعبة الملوك والاستراتيجية.
                            <br />
                            اهزم خصمك وأظهر مهاراتك!
                        </p>
                    </div>

                    <div className="w-full max-w-xs space-y-4">
                        <button
                            onClick={() => initGame('ai')}
                            className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-800 text-white font-bold text-lg rounded-2xl shadow-lg shadow-amber-900/50 hover:scale-105 transition-all border border-amber-500/20 flex items-center justify-center gap-3"
                        >
                            <span>🤖</span> ضد الكمبيوتر
                        </button>
                        <button
                            onClick={() => initGame('local')}
                            className="w-full py-4 bg-stone-800 text-stone-200 font-bold text-lg rounded-2xl shadow-lg border border-stone-600 hover:bg-stone-700 hover:scale-105 transition-all flex items-center justify-center gap-3"
                        >
                            <span>👥</span> لاعبين (نفس الجهاز)
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Game Over
    if (gameResult !== 'playing') {
        const isWinner = gameResult === 'white-won';
        return (
            <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4">
                <div className="bg-stone-800 p-8 rounded-2xl shadow-2xl border-2 border-stone-600 text-center animate-pop-in max-w-sm w-full">
                    <div className="text-7xl mb-6">{isWinner ? '🏆' : '😢'}</div>
                    <h2 className="text-3xl font-bold mb-3 text-white">
                        {gameResult === 'white-won' && (gameMode === 'ai' ? 'كش ملك! فزت! 🎉' : 'الأبيض فاز! ♔')}
                        {gameResult === 'black-won' && (gameMode === 'ai' ? 'كش ملك! خسرت!' : 'الأسود فاز! ♚')}
                    </h2>
                    {isWinner && <p className="text-yellow-400 mb-6 text-lg font-bold flex items-center justify-center gap-2"><span>+30 عملة</span> 🪙</p>}
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={() => initGame(gameMode as 'ai' | 'local')}
                            className="flex-1 py-3 bg-gradient-to-r from-amber-600 to-amber-800 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform"
                        >
                            🔄 مرة أخرى
                        </button>
                        <button
                            onClick={() => setGameMode('menu')}
                            className="flex-1 py-3 bg-stone-700 text-stone-200 font-bold rounded-xl hover:bg-stone-600 transition-colors"
                        >
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Playing
    const isValidMove = (row: number, col: number) => validMoves.some(([r, c]) => r === row && c === col);
    const isMyTurn = gameMode === 'ai' ? currentPlayer === 'white' : true;
    const isCheck = false; // Add check detection logic if needed

    return (
        <div className="min-h-screen bg-stone-900 flex flex-col relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] mix-blend-overlay"></div>

            {/* Header */}
            <header className="relative z-10 bg-stone-800/90 backdrop-blur-md p-3 border-b border-stone-600 shadow-xl">
                <div className="flex items-center justify-between max-w-lg mx-auto">
                    <button
                        onClick={() => setGameMode('menu')}
                        className="w-8 h-8 rounded-full bg-stone-700 hover:bg-stone-600 flex items-center justify-center text-stone-200 transition-colors"
                    >
                        ←
                    </button>

                    <div className="flex flex-col items-center">
                        <span className="text-stone-400 text-xs font-medium">الوقت</span>
                        <span className="text-white font-bold font-mono text-lg">--:--</span>
                    </div>

                    <div className={`px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2 ${currentPlayer === 'white' ? 'bg-stone-100 text-stone-900' : 'bg-stone-900 text-stone-100 border border-stone-700'}`}>
                        {currentPlayer === 'white' ? '♔' : '♚'}
                        <span>{currentPlayer === 'white' ? 'الأبيض' : 'الأسود'}</span>
                    </div>
                </div>
            </header>

            {/* Game Area */}
            <div className="flex-1 flex flex-col items-center justify-center p-2 gap-4">

                {/* Opponent Info (Top) */}
                <div className="w-full max-w-md flex items-center justify-between bg-stone-800/50 backdrop-blur rounded-xl p-3 border border-stone-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-stone-600 to-stone-800 flex items-center justify-center text-2xl shadow-inner border border-stone-600">
                            {gameMode === 'ai' ? '🤖' : '👤'}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-stone-200 font-bold text-sm">{gameMode === 'ai' ? 'الكمبيوتر' : 'اللاعب 2'}</span>
                            <span className="text-stone-400 text-xs">Rating: 1200</span>
                        </div>
                    </div>

                    {/* Captured pieces by opponent */}
                    <div className="flex -space-x-1 flex-row-reverse bg-stone-900/50 rounded-lg p-1 h-8 items-center min-w-[60px] justify-start px-2">
                        {capturedWhite.map((p, i) => (
                            <span key={i} className="text-lg text-stone-300 drop-shadow-sm -ml-2 first:ml-0 transition-all hover:-translate-y-1 relative z-0 hover:z-10 cursor-help" title={p.type}>
                                {PIECE_SYMBOLS[p.type].white}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Chess Board */}
                <div className="relative">
                    {/* Board Border */}
                    <div className="p-3 bg-[#5c4033] rounded-sm shadow-2xl border-4 border-[#3e2b22] relative">
                        {/* Coordinates */}
                        <div className="absolute left-1 top-3 bottom-3 flex flex-col justify-around text-[#d4c5b0] text-[10px] font-bold opacity-70 pointer-events-none">
                            {[8, 7, 6, 5, 4, 3, 2, 1].map(n => <span key={n}>{n}</span>)}
                        </div>
                        <div className="absolute bottom-0.5 left-3 right-3 flex justify-around text-[#d4c5b0] text-[10px] font-bold opacity-70 pointer-events-none">
                            {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(c => <span key={c}>{c}</span>)}
                        </div>

                        <div className="grid grid-cols-8 border-2 border-[#3e2b22]">
                            {board.map((row, ri) =>
                                row.map((cell, ci) => {
                                    const isDark = (ri + ci) % 2 === 1;
                                    const isSelected = selectedCell?.[0] === ri && selectedCell?.[1] === ci;
                                    const isValid = isValidMove(ri, ci);
                                    const isLastMoveFrom = lastMove?.from[0] === ri && lastMove?.from[1] === ci;
                                    const isLastMoveTo = lastMove?.to[0] === ri && lastMove?.to[1] === ci;
                                    const isLastMove = isLastMoveFrom || isLastMoveTo;

                                    return (
                                        <button
                                            key={`${ri}-${ci}`}
                                            onClick={() => handleCellClick(ri, ci)}
                                            disabled={!isMyTurn}
                                            className={`
                                                w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 flex items-center justify-center text-3xl sm:text-4xl
                                                relative transition-all duration-200
                                                ${isDark ? 'bg-[#8a624a] text-[#ffdca9]' : 'bg-[#e8d0aa] text-[#4a3026]'}
                                                ${isSelected ? '!bg-yellow-400/80 ring-inset ring-2 ring-yellow-600' : ''}
                                                ${isLastMove ? '!bg-yellow-200/50' : ''}
                                                ${isValid ? 'after:content-[""] after:absolute after:w-3 after:h-3 after:bg-green-500/50 after:rounded-full after:animate-pulse' : ''}
                                                ${isValid && cell ? '!ring-4 !ring-red-500/50 !after:hidden' : ''} // Attack highlight
                                                ${!isMyTurn ? 'cursor-default' : 'cursor-pointer hover:brightness-110 active:scale-95'}
                                            `}
                                        >
                                            <span className={`
                                                drop-shadow-md transform transition-transform duration-300
                                                ${cell?.color === 'white' ? 'text-white drop-shadow-[0_2px_1px_rgba(0,0,0,0.5)] stroke-black' : 'text-black drop-shadow-[0_1px_0px_rgba(255,255,255,0.3)]'}
                                                ${isSelected ? 'scale-110 -translate-y-1' : ''}
                                            `}>
                                                {cell && PIECE_SYMBOLS[cell.type][cell.color]}
                                            </span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Player Info (Bottom) */}
                <div className="w-full max-w-md flex items-center justify-between bg-stone-800/50 backdrop-blur rounded-xl p-3 border border-stone-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg border border-indigo-400">
                            👤
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-bold text-sm">{gameMode === 'local' ? 'اللاعب 1' : 'أنت'}</span>
                            <span className="text-indigo-300 text-xs">Rating: 1250</span>
                        </div>
                    </div>

                    {/* Captured pieces by player */}
                    <div className="flex -space-x-1 flex-row-reverse bg-stone-900/50 rounded-lg p-1 h-8 items-center min-w-[60px] justify-start px-2">
                        {capturedBlack.map((p, i) => (
                            <span key={i} className="text-lg text-stone-300 drop-shadow-sm -ml-2 first:ml-0 transition-all hover:-translate-y-1 relative z-0 hover:z-10 cursor-help" title={p.type}>
                                {PIECE_SYMBOLS[p.type].black}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Status Bar */}
                <div className="mt-2 px-4 py-2 bg-stone-800 rounded-full text-stone-300 text-sm font-medium border border-stone-700 shadow-lg animate-pulse">
                    {message}
                </div>

            </div>
        </div>
    );
};

export default ChessGame;
