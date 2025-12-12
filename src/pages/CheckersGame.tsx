/**
 * Checkers Game (الداما) - Complete Version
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

type PieceType = 'empty' | 'red' | 'black' | 'red-king' | 'black-king';
type GameMode = 'loading' | 'menu' | 'ai' | 'local';
type GameResult = 'playing' | 'player1-won' | 'player2-won';

const SIZE = 8;

interface Move {
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
    capturedRow?: number;
    capturedCol?: number;
}

const CheckersGame: React.FC = () => {
    const [gameMode, setGameMode] = useState<GameMode>('loading');
    const [gameResult, setGameResult] = useState<GameResult>('playing');
    const [board, setBoard] = useState<PieceType[][]>([]);
    const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
    const [validMoves, setValidMoves] = useState<Move[]>([]);
    const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
    const [player1Pieces, setPlayer1Pieces] = useState(12);
    const [player2Pieces, setPlayer2Pieces] = useState(12);
    const [message, setMessage] = useState('');
    const [mustContinueFrom, setMustContinueFrom] = useState<[number, number] | null>(null);

    const createInitialBoard = useCallback((): PieceType[][] => {
        const newBoard: PieceType[][] = [];
        for (let row = 0; row < SIZE; row++) {
            newBoard[row] = [];
            for (let col = 0; col < SIZE; col++) {
                if ((row + col) % 2 === 1) {
                    if (row < 3) {
                        newBoard[row][col] = 'black';
                    } else if (row > 4) {
                        newBoard[row][col] = 'red';
                    } else {
                        newBoard[row][col] = 'empty';
                    }
                } else {
                    newBoard[row][col] = 'empty';
                }
            }
        }
        return newBoard;
    }, []);

    const initGame = useCallback((mode: 'ai' | 'local') => {
        playClick();
        setBoard(createInitialBoard());
        setSelectedCell(null);
        setValidMoves([]);
        setCurrentPlayer(1);
        setPlayer1Pieces(12);
        setPlayer2Pieces(12);
        setMustContinueFrom(null);
        setGameResult('playing');
        setMessage(mode === 'local' ? 'دور اللاعب 1 (🔴)' : 'دورك! اختر قطعة');
        setGameMode(mode);
    }, [createInitialBoard]);

    const isPlayer1Piece = (piece: PieceType): boolean => piece === 'red' || piece === 'red-king';
    const isPlayer2Piece = (piece: PieceType): boolean => piece === 'black' || piece === 'black-king';
    const isKing = (piece: PieceType): boolean => piece === 'red-king' || piece === 'black-king';

    const getMovesForPiece = useCallback((board: PieceType[][], row: number, col: number, isP1: boolean): Move[] => {
        const piece = board[row][col];
        if (piece === 'empty') return [];

        const moves: Move[] = [];
        const pieceIsKing = isKing(piece);

        const directions: [number, number][] = pieceIsKing
            ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
            : isP1
                ? [[-1, -1], [-1, 1]]
                : [[1, -1], [1, 1]];

        // Check captures
        for (const [dr, dc] of directions) {
            const jumpRow = row + dr * 2;
            const jumpCol = col + dc * 2;
            const midRow = row + dr;
            const midCol = col + dc;

            if (jumpRow >= 0 && jumpRow < SIZE && jumpCol >= 0 && jumpCol < SIZE) {
                const midPiece = board[midRow][midCol];
                const targetPiece = board[jumpRow][jumpCol];

                const canCapture = isP1 ? isPlayer2Piece(midPiece) : isPlayer1Piece(midPiece);

                if (canCapture && targetPiece === 'empty') {
                    moves.push({
                        fromRow: row, fromCol: col,
                        toRow: jumpRow, toCol: jumpCol,
                        capturedRow: midRow, capturedCol: midCol
                    });
                }
            }
        }

        if (moves.length > 0) return moves;

        // Regular moves
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (newRow >= 0 && newRow < SIZE && newCol >= 0 && newCol < SIZE) {
                if (board[newRow][newCol] === 'empty') {
                    moves.push({ fromRow: row, fromCol: col, toRow: newRow, toCol: newCol });
                }
            }
        }

        return moves;
    }, []);

    const getAllMoves = useCallback((board: PieceType[][], isP1: boolean): Move[] => {
        const allMoves: Move[] = [];
        const captures: Move[] = [];

        for (let row = 0; row < SIZE; row++) {
            for (let col = 0; col < SIZE; col++) {
                const piece = board[row][col];
                const isTarget = isP1 ? isPlayer1Piece(piece) : isPlayer2Piece(piece);

                if (isTarget) {
                    const moves = getMovesForPiece(board, row, col, isP1);
                    for (const move of moves) {
                        if (move.capturedRow !== undefined) {
                            captures.push(move);
                        } else {
                            allMoves.push(move);
                        }
                    }
                }
            }
        }

        return captures.length > 0 ? captures : allMoves;
    }, [getMovesForPiece]);

    const handleCellClick = (row: number, col: number) => {
        if (gameResult !== 'playing') return;
        if (gameMode === 'ai' && currentPlayer !== 1) return;

        const piece = board[row][col];
        const isP1 = currentPlayer === 1;
        const isMyPiece = isP1 ? isPlayer1Piece(piece) : isPlayer2Piece(piece);

        // If must continue
        if (mustContinueFrom) {
            if (row === mustContinueFrom[0] && col === mustContinueFrom[1]) {
                const moves = getMovesForPiece(board, row, col, isP1);
                setValidMoves(moves.filter(m => m.capturedRow !== undefined));
            } else {
                const move = validMoves.find(m => m.toRow === row && m.toCol === col);
                if (move) makeMove(move);
            }
            return;
        }

        // Select piece
        if (isMyPiece) {
            playClick();
            setSelectedCell([row, col]);

            const allMoves = getAllMoves(board, isP1);
            const hasCaptures = allMoves.some(m => m.capturedRow !== undefined);

            let pieceMoves = getMovesForPiece(board, row, col, isP1);
            if (hasCaptures) {
                pieceMoves = pieceMoves.filter(m => m.capturedRow !== undefined);
            }

            setValidMoves(pieceMoves);
            return;
        }

        // Make move
        if (selectedCell) {
            const move = validMoves.find(m => m.toRow === row && m.toCol === col);
            if (move) makeMove(move);
        }
    };

    const makeMove = (move: Move) => {
        playPop();
        const newBoard = board.map(row => [...row]);
        const piece = newBoard[move.fromRow][move.fromCol];
        const isP1 = currentPlayer === 1;

        newBoard[move.fromRow][move.fromCol] = 'empty';

        // King promotion
        let newPiece = piece;
        if (piece === 'red' && move.toRow === 0) newPiece = 'red-king';
        if (piece === 'black' && move.toRow === SIZE - 1) newPiece = 'black-king';
        newBoard[move.toRow][move.toCol] = newPiece;

        // Capture
        let capturedCount = 0;
        if (move.capturedRow !== undefined && move.capturedCol !== undefined) {
            newBoard[move.capturedRow][move.capturedCol] = 'empty';
            capturedCount = 1;

            if (isP1) {
                const newP2Pieces = player2Pieces - 1;
                setPlayer2Pieces(newP2Pieces);
                if (newP2Pieces === 0) {
                    playVictory();
                    addCoins(25);
                    setGameResult('player1-won');
                    setBoard(newBoard);
                    return;
                }
            } else {
                const newP1Pieces = player1Pieces - 1;
                setPlayer1Pieces(newP1Pieces);
                if (newP1Pieces === 0) {
                    if (gameMode === 'ai') playLose(); else playVictory();
                    if (gameMode === 'local') addCoins(25);
                    setGameResult('player2-won');
                    setBoard(newBoard);
                    return;
                }
            }
        }

        setBoard(newBoard);
        setSelectedCell(null);

        // Check for additional captures
        if (capturedCount > 0) {
            const additionalMoves = getMovesForPiece(newBoard, move.toRow, move.toCol, isP1);
            const additionalCaptures = additionalMoves.filter(m => m.capturedRow !== undefined);

            if (additionalCaptures.length > 0) {
                setMustContinueFrom([move.toRow, move.toCol]);
                setValidMoves(additionalCaptures);
                setMessage(isP1 ? 'أكمل الأكل!' : (gameMode === 'ai' ? 'الكمبيوتر يتابع...' : 'أكمل الأكل!'));
                return;
            }
        }

        // Switch turn
        setMustContinueFrom(null);
        setValidMoves([]);
        setCurrentPlayer(isP1 ? 2 : 1);

        if (gameMode === 'local') {
            setMessage(isP1 ? 'دور اللاعب 2 (⚫)' : 'دور اللاعب 1 (🔴)');
        } else {
            setMessage(isP1 ? 'دور الكمبيوتر...' : 'دورك!');
        }
    };

    // AI Turn
    useEffect(() => {
        if (gameMode !== 'ai' || currentPlayer !== 2 || gameResult !== 'playing') return;

        const timer = setTimeout(() => {
            const aiMoves = getAllMoves(board, false);

            if (aiMoves.length === 0) {
                playVictory();
                addCoins(25);
                setGameResult('player1-won');
                return;
            }

            const captures = aiMoves.filter(m => m.capturedRow !== undefined);
            const move = captures.length > 0 ? captures[0] : aiMoves[Math.floor(Math.random() * aiMoves.length)];

            playPop();
            const newBoard = board.map(row => [...row]);
            const piece = newBoard[move.fromRow][move.fromCol];

            newBoard[move.fromRow][move.fromCol] = 'empty';
            let newPiece = piece;
            if (piece === 'black' && move.toRow === SIZE - 1) newPiece = 'black-king';
            newBoard[move.toRow][move.toCol] = newPiece;

            if (move.capturedRow !== undefined && move.capturedCol !== undefined) {
                newBoard[move.capturedRow][move.capturedCol] = 'empty';
                const newP1Pieces = player1Pieces - 1;
                setPlayer1Pieces(newP1Pieces);

                if (newP1Pieces === 0) {
                    playLose();
                    setGameResult('player2-won');
                    setBoard(newBoard);
                    return;
                }
            }

            setBoard(newBoard);
            setCurrentPlayer(1);
            setMessage('دورك!');
        }, 1000);

        return () => clearTimeout(timer);
    }, [currentPlayer, gameMode, gameResult, board, player1Pieces, getAllMoves]);

    // Loading Screen
    if (gameMode === 'loading') {
        return (
            <GameLoading
                gameName="الداما"
                gameEmoji="⚫"
                gameColor="from-gray-900 to-red-900"
                onComplete={() => setGameMode('menu')}
                tips={[
                    'اقفز فوق قطع الخصم لأكلها! 🐸',
                    'وصل الجانب الآخر لتصبح "ملك"! 👑',
                    'الملك يتحرك في الخلف والأمام! ↔️',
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
                        <h1 className="text-xl font-bold text-gradient">⬛ الداما</h1>
                        <div className="w-10" />
                    </div>
                </header>
                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
                    <div className="text-6xl mb-2">♟️</div>
                    <h2 className="text-2xl font-bold">الداما</h2>
                    <p className="text-muted-foreground text-center text-sm mb-4">
                        اقفز فوق قطع خصمك!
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

    // Game Over
    if (gameResult !== 'playing') {
        const isWinner = gameResult === 'player1-won';
        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center animate-pop-in">
                    <div className="text-6xl mb-4">{isWinner ? '🏆' : '😢'}</div>
                    <h2 className="text-2xl font-bold mb-2">
                        {gameResult === 'player1-won' && (gameMode === 'ai' ? 'فزت! 🎉' : 'اللاعب 1 فاز! 🎉')}
                        {gameResult === 'player2-won' && (gameMode === 'ai' ? 'خسرت!' : 'اللاعب 2 فاز! 🎉')}
                    </h2>
                    {isWinner && <p className="text-green-500 mb-4">+25 عملة 🪙</p>}
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => initGame(gameMode as 'ai' | 'local')} className="btn-primary px-6 py-3">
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
    const isValidTarget = (row: number, col: number) =>
        validMoves.some(m => m.toRow === row && m.toCol === col);
    const isMyTurn = gameMode === 'ai' ? currentPlayer === 1 : true;

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b-2 border-border p-2">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <button onClick={() => setGameMode('menu')} className="btn-icon text-xs p-1">←</button>
                    <span className={`font-bold text-sm ${isMyTurn ? 'text-green-500' : 'text-orange-500'}`}>
                        {message}
                    </span>
                    <span className="text-xs">
                        🔴{player1Pieces} vs ⚫{player2Pieces}
                    </span>
                </div>
            </header>

            {/* Game Board */}
            <div className="flex-1 flex items-center justify-center p-2">
                <div className="bg-amber-900 p-1 rounded-lg shadow-2xl">
                    <div className="grid grid-cols-8 gap-0.5">
                        {board.map((row, ri) =>
                            row.map((cell, ci) => {
                                const isDark = (ri + ci) % 2 === 1;
                                const isSelected = selectedCell?.[0] === ri && selectedCell?.[1] === ci;
                                const isValid = isValidTarget(ri, ci);
                                const isMustCont = mustContinueFrom?.[0] === ri && mustContinueFrom?.[1] === ci;

                                return (
                                    <div
                                        key={`${ri}-${ci}`}
                                        onClick={() => handleCellClick(ri, ci)}
                                        className={`
                                            w-9 h-9 flex items-center justify-center cursor-pointer
                                            transition-all
                                            ${isDark ? 'bg-amber-800' : 'bg-amber-200'}
                                            ${isSelected || isMustCont ? 'ring-2 ring-yellow-400 ring-inset bg-yellow-500/30' : ''}
                                            ${isValid ? 'ring-2 ring-green-400 ring-inset bg-green-500/40' : ''}
                                        `}
                                    >
                                        {cell !== 'empty' && (
                                            <div className={`
                                                w-7 h-7 rounded-full flex items-center justify-center
                                                shadow-lg transition-transform
                                                ${isPlayer1Piece(cell)
                                                    ? 'bg-gradient-to-br from-red-400 to-red-600 border-2 border-red-300'
                                                    : 'bg-gradient-to-br from-gray-600 to-gray-900 border-2 border-gray-400'}
                                                ${isSelected ? 'scale-110' : ''}
                                            `}>
                                                {isKing(cell) && <span className="text-yellow-300 text-xs">👑</span>}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="sticky bottom-0 bg-card border-t-2 border-border p-3 pb-16">
                <div className="flex justify-center gap-6 text-sm">
                    <span className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-400 to-red-600 border-2 border-red-300" />
                        {gameMode === 'ai' ? 'أنت' : 'اللاعب 1'} ({player1Pieces})
                    </span>
                    <span className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-gray-600 to-gray-900 border-2 border-gray-400" />
                        {gameMode === 'ai' ? 'الكمبيوتر' : 'اللاعب 2'} ({player2Pieces})
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CheckersGame;
