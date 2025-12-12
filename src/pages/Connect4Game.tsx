/**
 * Connect 4 Game - Complete Version
 * 
 * Features:
 * - Play vs AI
 * - Local 2 Players (same device)
 * - Responsive design
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins, recordGamePlay } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type Cell = 'empty' | 'red' | 'yellow';
type GameMode = 'loading' | 'menu' | 'ai' | 'local';
type GameResult = 'playing' | 'player1-won' | 'player2-won' | 'draw';

const ROWS = 6;
const COLS = 7;

const Connect4Game: React.FC = () => {
    const [gameMode, setGameMode] = useState<GameMode>('loading');
    const [gameResult, setGameResult] = useState<GameResult>('playing');
    const [board, setBoard] = useState<Cell[][]>([]);
    const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
    const [winningCells, setWinningCells] = useState<[number, number][]>([]);
    const [message, setMessage] = useState('');
    const [lastMove, setLastMove] = useState<[number, number] | null>(null);

    const createEmptyBoard = useCallback((): Cell[][] => {
        return Array(ROWS).fill(null).map(() => Array(COLS).fill('empty'));
    }, []);

    const initGame = useCallback((mode: 'ai' | 'local') => {
        playClick();
        setBoard(createEmptyBoard());
        setCurrentPlayer(1);
        setWinningCells([]);
        setLastMove(null);
        setGameResult('playing');
        setMessage(mode === 'local' ? 'دور اللاعب 1 (🔴)' : 'دورك! اختر عموداً');
        setGameMode(mode);
    }, [createEmptyBoard]);

    const checkWinner = useCallback((board: Cell[][], row: number, col: number, player: Cell): [number, number][] | null => {
        const directions = [
            [0, 1], [1, 0], [1, 1], [1, -1],
        ];

        for (const [dr, dc] of directions) {
            const cells: [number, number][] = [[row, col]];

            for (let i = 1; i < 4; i++) {
                const r = row + dr * i;
                const c = col + dc * i;
                if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
                    cells.push([r, c]);
                } else break;
            }

            for (let i = 1; i < 4; i++) {
                const r = row - dr * i;
                const c = col - dc * i;
                if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
                    cells.push([r, c]);
                } else break;
            }

            if (cells.length >= 4) return cells;
        }
        return null;
    }, []);

    const isBoardFull = useCallback((board: Cell[][]): boolean => {
        return board[0].every(cell => cell !== 'empty');
    }, []);

    const getLowestEmptyRow = useCallback((board: Cell[][], col: number): number => {
        for (let row = ROWS - 1; row >= 0; row--) {
            if (board[row][col] === 'empty') return row;
        }
        return -1;
    }, []);

    const dropPiece = (col: number) => {
        if (gameResult !== 'playing') return;
        if (gameMode === 'ai' && currentPlayer !== 1) return;

        const row = getLowestEmptyRow(board, col);
        if (row === -1) return;

        playPop();
        const newBoard = board.map(r => [...r]);
        const color = currentPlayer === 1 ? 'red' : 'yellow';
        newBoard[row][col] = color;
        setBoard(newBoard);
        setLastMove([row, col]);

        const winning = checkWinner(newBoard, row, col, color);
        if (winning) {
            setWinningCells(winning);
            playVictory();
            if (currentPlayer === 1) {
                addCoins(15);
                recordGamePlay(true); // Track win for challenges
            }
            setGameResult(currentPlayer === 1 ? 'player1-won' : 'player2-won');
            return;
        }

        if (isBoardFull(newBoard)) {
            setGameResult('draw');
            return;
        }

        // Switch turn
        setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
        if (gameMode === 'local') {
            setMessage(currentPlayer === 1 ? 'دور اللاعب 2 (🟡)' : 'دور اللاعب 1 (🔴)');
        } else {
            setMessage('دور الكمبيوتر...');
        }
    };

    // AI Turn
    useEffect(() => {
        if (gameMode !== 'ai' || currentPlayer !== 2 || gameResult !== 'playing') return;

        const timer = setTimeout(() => {
            let bestCol = -1;

            // 1. Try to win
            for (let col = 0; col < COLS; col++) {
                const row = getLowestEmptyRow(board, col);
                if (row !== -1) {
                    const testBoard = board.map(r => [...r]);
                    testBoard[row][col] = 'yellow';
                    if (checkWinner(testBoard, row, col, 'yellow')) {
                        bestCol = col;
                        break;
                    }
                }
            }

            // 2. Block player
            if (bestCol === -1) {
                for (let col = 0; col < COLS; col++) {
                    const row = getLowestEmptyRow(board, col);
                    if (row !== -1) {
                        const testBoard = board.map(r => [...r]);
                        testBoard[row][col] = 'red';
                        if (checkWinner(testBoard, row, col, 'red')) {
                            bestCol = col;
                            break;
                        }
                    }
                }
            }

            // 3. Prefer center
            if (bestCol === -1) {
                const centerOrder = [3, 2, 4, 1, 5, 0, 6];
                for (const col of centerOrder) {
                    if (getLowestEmptyRow(board, col) !== -1) {
                        bestCol = col;
                        break;
                    }
                }
            }

            if (bestCol === -1) return;

            const row = getLowestEmptyRow(board, bestCol);
            if (row === -1) return;

            playPop();
            const newBoard = board.map(r => [...r]);
            newBoard[row][bestCol] = 'yellow';
            setBoard(newBoard);
            setLastMove([row, bestCol]);

            const winning = checkWinner(newBoard, row, bestCol, 'yellow');
            if (winning) {
                setWinningCells(winning);
                playLose();
                setGameResult('player2-won');
                return;
            }

            if (isBoardFull(newBoard)) {
                setGameResult('draw');
                return;
            }

            setCurrentPlayer(1);
            setMessage('دورك!');
        }, 800);

        return () => clearTimeout(timer);
    }, [currentPlayer, gameMode, gameResult, board, checkWinner, getLowestEmptyRow, isBoardFull]);

    // Loading Screen
    if (gameMode === 'loading') {
        return (
            <GameLoading
                gameName="كونكت 4"
                gameEmoji="🔴"
                gameColor="from-red-600 to-yellow-500"
                onComplete={() => setGameMode('menu')}
                tips={[
                    'صِل 4 قطع أفقياً أو عمودياً! 📏',
                    'راقب خصمك جيداً! 👀',
                    'حاول السيطرة على الوسط! 🎯',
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
                        <h1 className="text-xl font-bold text-gradient">🔴 كونكت 4</h1>
                        <div className="w-10" />
                    </div>
                </header>
                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
                    <div className="text-6xl mb-2">🔴🟡</div>
                    <h2 className="text-2xl font-bold">كونكت 4</h2>
                    <p className="text-muted-foreground text-center text-sm mb-4">
                        صِل 4 قطع لتفوز!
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
                    <div className="text-6xl mb-4">
                        {gameResult === 'player1-won' ? '🏆' : gameResult === 'player2-won' ? '😢' : '🤝'}
                    </div>
                    <h2 className="text-2xl font-bold mb-2">
                        {gameResult === 'player1-won' && (gameMode === 'ai' ? 'فزت! 🎉' : 'اللاعب 1 فاز! 🎉')}
                        {gameResult === 'player2-won' && (gameMode === 'ai' ? 'خسرت!' : 'اللاعب 2 فاز! 🎉')}
                        {gameResult === 'draw' && 'تعادل!'}
                    </h2>
                    {isWinner && <p className="text-green-500 mb-4">+15 عملة 🪙</p>}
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
    const isWinningCell = (row: number, col: number) =>
        winningCells.some(([r, c]) => r === row && c === col);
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
                    <span className="text-lg">
                        {currentPlayer === 1 ? '🔴' : '🟡'}
                    </span>
                </div>
            </header>

            {/* Game Board */}
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="bg-blue-700 p-2 rounded-xl shadow-2xl">
                    {/* Drop buttons */}
                    <div className="flex gap-1 mb-1">
                        {Array(COLS).fill(null).map((_, col) => (
                            <button
                                key={col}
                                onClick={() => dropPiece(col)}
                                disabled={!isMyTurn || getLowestEmptyRow(board, col) === -1}
                                className={`
                                    w-9 h-6 flex items-center justify-center text-sm
                                    bg-blue-500/50 rounded font-bold text-white
                                    transition-all
                                    ${isMyTurn && getLowestEmptyRow(board, col) !== -1
                                        ? 'hover:bg-blue-400/70 cursor-pointer'
                                        : 'opacity-30'}
                                `}
                            >
                                ⬇
                            </button>
                        ))}
                    </div>

                    {/* Board grid */}
                    <div className="grid gap-1">
                        {board.map((row, ri) => (
                            <div key={ri} className="flex gap-1">
                                {row.map((cell, ci) => (
                                    <div
                                        key={ci}
                                        className={`
                                            w-9 h-9 rounded-full shadow-inner transition-all
                                            ${cell === 'empty' ? 'bg-blue-900/60' :
                                                cell === 'red' ? 'bg-gradient-to-br from-red-400 to-red-600' :
                                                    'bg-gradient-to-br from-yellow-300 to-yellow-500'}
                                            ${isWinningCell(ri, ci) ? 'ring-2 ring-white animate-pulse scale-105' : ''}
                                            ${lastMove && lastMove[0] === ri && lastMove[1] === ci ? 'ring-1 ring-white/50' : ''}
                                        `}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="sticky bottom-0 bg-card border-t-2 border-border p-3 pb-16">
                <div className="flex justify-center gap-6 text-sm">
                    <span className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-red-400 to-red-600" />
                        {gameMode === 'ai' ? 'أنت' : 'اللاعب 1'}
                    </span>
                    <span className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500" />
                        {gameMode === 'ai' ? 'الكمبيوتر' : 'اللاعب 2'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Connect4Game;
