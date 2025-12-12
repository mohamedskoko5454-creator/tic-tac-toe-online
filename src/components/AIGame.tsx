/**
 * AI Game Component
 * 
 * Play against the computer with different difficulty levels
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getAIMove, getDifficultyInfo, AIDifficulty } from '../services/aiService';
import {
    playMoveX,
    playMoveO,
    playVictory,
    playDraw,
    playLose,
    playClick,
    playAIThinking,
    playAIMove,
    playGameStart,
    playAchievement
} from '../services/soundService';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { recordGameResult } from '../services/profileService';
import { checkAchievements, ACHIEVEMENTS } from '../services/achievementService';
import Board from './Board';
import ThemeSelector from './ThemeSelector';

type GameStatus = 'playing' | 'finished';
type Winner = 'X' | 'O' | 'draw' | null;

const AIGame: React.FC = () => {
    const { currentTheme } = useTheme();
    const { profile, playerName, setPlayerProfile } = useAuth();

    // Game state
    const [board, setBoard] = useState('.........');
    const [currentTurn, setCurrentTurn] = useState<'X' | 'O'>('X');
    const [status, setStatus] = useState<GameStatus>('playing');
    const [winner, setWinner] = useState<Winner>(null);
    const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');
    const [playerSymbol, setPlayerSymbol] = useState<'X' | 'O'>('X');
    const [isAIThinking, setIsAIThinking] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [showThemes, setShowThemes] = useState(false);
    const [showDifficultyPicker, setShowDifficultyPicker] = useState(true);
    const [newAchievements, setNewAchievements] = useState<string[]>([]);

    // Stats
    const [gameStats, setGameStats] = useState({ wins: 0, losses: 0, draws: 0 });

    const aiSymbol = playerSymbol === 'X' ? 'O' : 'X';
    const isPlayerTurn = currentTurn === playerSymbol && status === 'playing';
    const statsRecordedRef = useRef(false);

    /**
     * Check for winner
     */
    const checkWinner = useCallback((boardState: string): Winner => {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (boardState[a] !== '.' &&
                boardState[a] === boardState[b] &&
                boardState[b] === boardState[c]) {
                return boardState[a] as 'X' | 'O';
            }
        }

        if (!boardState.includes('.')) {
            return 'draw';
        }

        return null;
    }, []);

    /**
     * Get winning line
     */
    const getWinningLine = useCallback((boardState: string): number[] | null => {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (boardState[a] !== '.' &&
                boardState[a] === boardState[b] &&
                boardState[b] === boardState[c]) {
                return pattern;
            }
        }

        return null;
    }, []);

    /**
     * Make AI move
     */
    useEffect(() => {
        if (status !== 'playing') return;
        if (currentTurn !== aiSymbol) return;
        if (isAIThinking) return;

        const makeAIMove = async () => {
            setIsAIThinking(true);
            playAIThinking();

            // Add delay for better UX
            const delay = difficulty === 'easy' ? 500 : difficulty === 'medium' ? 800 : 1200;

            await new Promise(resolve => setTimeout(resolve, delay));

            const moveIndex = getAIMove(board, aiSymbol, difficulty);

            if (moveIndex >= 0 && moveIndex < 9 && board[moveIndex] === '.') {
                const newBoard = board.substring(0, moveIndex) + aiSymbol + board.substring(moveIndex + 1);
                setBoard(newBoard);

                if (aiSymbol === 'X') {
                    playMoveX();
                } else {
                    playMoveO();
                }
                playAIMove();

                const gameWinner = checkWinner(newBoard);
                if (gameWinner) {
                    setStatus('finished');
                    setWinner(gameWinner);
                } else {
                    setCurrentTurn(playerSymbol);
                }
            }

            setIsAIThinking(false);
        };

        makeAIMove();
    }, [currentTurn, aiSymbol, board, difficulty, status, isAIThinking, checkWinner, playerSymbol]);

    /**
     * Handle game end
     */
    useEffect(() => {
        if (status !== 'finished' || !winner) return;
        if (statsRecordedRef.current) return;

        statsRecordedRef.current = true;

        if (winner === 'draw') {
            playDraw();
            setGameStats(prev => ({ ...prev, draws: prev.draws + 1 }));
            if (playerName) recordGameResult(playerName, 'draw');
        } else if (winner === playerSymbol) {
            playVictory();
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 3000);
            setGameStats(prev => ({ ...prev, wins: prev.wins + 1 }));
            if (playerName) recordGameResult(playerName, 'win');

            // Check for new achievements
            if (profile) {
                const newStats = {
                    ...profile,
                    wins: profile.wins + 1,
                    games_played: profile.games_played + 1
                };
                const unlocked = checkAchievements(newStats);
                const previouslyUnlocked = checkAchievements(profile);
                const newOnes = unlocked.filter(a => !previouslyUnlocked.find(p => p.id === a.id));

                if (newOnes.length > 0) {
                    setNewAchievements(newOnes.map(a => a.id));
                    playAchievement();
                }
            }

            // Special achievement for beating impossible AI
            if (difficulty === 'impossible') {
                setNewAchievements(prev => [...prev, 'ai_slayer']);
            }
        } else {
            playLose();
            setGameStats(prev => ({ ...prev, losses: prev.losses + 1 }));
            if (playerName) recordGameResult(playerName, 'loss');
        }
    }, [status, winner, playerSymbol, playerName, profile, difficulty]);

    /**
     * Handle player move
     */
    const handleCellClick = useCallback((index: number) => {
        if (!isPlayerTurn) return;
        if (board[index] !== '.') return;
        if (isAIThinking) return;

        const newBoard = board.substring(0, index) + playerSymbol + board.substring(index + 1);
        setBoard(newBoard);

        if (playerSymbol === 'X') {
            playMoveX();
        } else {
            playMoveO();
        }

        const gameWinner = checkWinner(newBoard);
        if (gameWinner) {
            setStatus('finished');
            setWinner(gameWinner);
        } else {
            setCurrentTurn(aiSymbol);
        }
    }, [board, playerSymbol, isPlayerTurn, isAIThinking, checkWinner, aiSymbol]);

    /**
     * Start new game
     */
    const startNewGame = () => {
        playClick();
        setBoard('.........');
        setCurrentTurn('X');
        setStatus('playing');
        setWinner(null);
        setIsAIThinking(false);
        statsRecordedRef.current = false;
        setNewAchievements([]);
        playGameStart();
    };

    /**
     * Start game with difficulty
     */
    const startGameWithDifficulty = (diff: AIDifficulty, symbol: 'X' | 'O') => {
        playClick();
        setDifficulty(diff);
        setPlayerSymbol(symbol);
        setShowDifficultyPicker(false);
        startNewGame();
    };

    const difficultyInfo = getDifficultyInfo(difficulty);

    // Difficulty picker screen
    if (showDifficultyPicker) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background safe-area-inset">
                <div className="w-full max-w-md animate-slide-up">
                    <div className="text-center mb-6">
                        <div className="text-6xl mb-4 animate-bounce-subtle">🤖</div>
                        <h1 className="text-3xl font-bold text-gradient mb-2">العب ضد الكمبيوتر</h1>
                        <p className="text-muted-foreground">اختر مستوى الصعوبة</p>
                    </div>

                    <div className="card-cartoon mobile-card space-y-4">
                        {/* Difficulty buttons */}
                        {(['easy', 'medium', 'hard', 'impossible'] as AIDifficulty[]).map((diff) => {
                            const info = getDifficultyInfo(diff);
                            return (
                                <button
                                    key={diff}
                                    onClick={() => startGameWithDifficulty(diff, 'X')}
                                    className={`w-full p-4 rounded-xl border-2 border-border bg-card hover:border-primary transition-all flex items-center gap-4 ${diff === 'impossible' ? 'hover:bg-red-500/10' : ''
                                        }`}
                                >
                                    <span className="text-4xl">{info.emoji}</span>
                                    <div className="text-right flex-1">
                                        <p className={`font-bold text-lg ${info.color}`}>{info.name}</p>
                                        <p className="text-sm text-muted-foreground">{info.description}</p>
                                    </div>
                                </button>
                            );
                        })}

                        {/* Choose symbol */}
                        <div className="pt-4 border-t-2 border-border">
                            <p className="text-sm text-muted-foreground mb-3 text-center">أو اختر أن تلعب كـ O:</p>
                            <button
                                onClick={() => startGameWithDifficulty(difficulty, 'O')}
                                className="w-full btn-secondary flex items-center justify-center gap-2"
                            >
                                <span className="text-xl">○</span>
                                العب كـ O (الكمبيوتر يبدأ)
                            </button>
                        </div>
                    </div>

                    <Link
                        to="/"
                        className="block text-center mt-4 text-muted-foreground hover:text-foreground"
                        onClick={() => playClick()}
                    >
                        ← العودة للرئيسية
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background safe-area-inset">
            {/* Confetti */}
            {showConfetti && (
                <div className="fixed inset-0 pointer-events-none z-50">
                    {[...Array(30)].map((_, i) => (
                        <div
                            key={i}
                            className="confetti text-2xl"
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 2}s`,
                            }}
                        >
                            {['🎉', '🎊', '⭐', '✨', '🏆'][Math.floor(Math.random() * 5)]}
                        </div>
                    ))}
                </div>
            )}

            {/* New Achievement Toast */}
            {newAchievements.length > 0 && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
                    <div className="card-cartoon bg-accent/20 border-accent px-6 py-3 flex items-center gap-3">
                        <span className="text-3xl animate-bounce-subtle">🏅</span>
                        <div>
                            <p className="font-bold text-accent">إنجاز جديد!</p>
                            <p className="text-sm text-muted-foreground">
                                {ACHIEVEMENTS.find(a => a.id === newAchievements[0])?.name}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className="p-4 border-b-4 border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>
                        ←
                    </Link>

                    <div className="text-center flex-1">
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-2xl">{difficultyInfo.emoji}</span>
                            <span className={`font-bold ${difficultyInfo.color}`}>{difficultyInfo.name}</span>
                        </div>
                    </div>

                    <button
                        onClick={() => { playClick(); setShowThemes(true); }}
                        className="btn-icon"
                    >
                        {currentTheme.emoji}
                    </button>
                </div>
            </header>

            {/* Main game */}
            <main className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md animate-slide-up">
                    {/* Players */}
                    <div className="flex justify-between items-stretch mb-6 gap-4">
                        {/* Player */}
                        <div className={`player-card flex-1 ${playerSymbol === 'X' ? 'player-x' : 'player-o'} ${isPlayerTurn && status === 'playing' ? 'active' : ''
                            }`}>
                            <div className={`text-4xl mb-2 animate-pop-in ${playerSymbol === 'X' ? 'symbol-x' : 'symbol-o'}`}>
                                {playerSymbol === 'X' ? '✕' : '○'}
                            </div>
                            <p className="font-bold text-sm">أنت</p>
                        </div>

                        {/* VS */}
                        <div className="flex items-center justify-center">
                            <div className="bg-gradient-to-b from-primary to-accent text-white font-black text-xl px-4 py-2 rounded-2xl shadow-cartoon">
                                VS
                            </div>
                        </div>

                        {/* AI */}
                        <div className={`player-card flex-1 ${aiSymbol === 'X' ? 'player-x' : 'player-o'} ${currentTurn === aiSymbol && status === 'playing' ? 'active' : ''
                            }`}>
                            <div className={`text-4xl mb-2 animate-pop-in ${aiSymbol === 'X' ? 'symbol-x' : 'symbol-o'}`}>
                                {aiSymbol === 'X' ? '✕' : '○'}
                            </div>
                            <p className="font-bold text-sm">{difficultyInfo.emoji} AI</p>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="text-center mb-6">
                        <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl shadow-cartoon-lg ${status === 'finished' && winner === playerSymbol
                                ? 'bg-success/20 text-success'
                                : status === 'finished' && winner !== 'draw'
                                    ? 'bg-destructive/20 text-destructive'
                                    : 'bg-card'
                            }`}>
                            {status === 'finished' ? (
                                <>
                                    <span className="text-3xl animate-bounce-subtle">
                                        {winner === playerSymbol ? '🎉' : winner === 'draw' ? '🤝' : '😢'}
                                    </span>
                                    <p className="text-xl font-bold">
                                        {winner === playerSymbol ? 'فزت!' : winner === 'draw' ? 'تعادل!' : 'خسرت!'}
                                    </p>
                                </>
                            ) : (
                                <>
                                    <span className="text-3xl animate-bounce-subtle">
                                        {isAIThinking ? '🤔' : isPlayerTurn ? '🎯' : '⏳'}
                                    </span>
                                    <p className="text-xl font-bold">
                                        {isAIThinking ? 'AI يفكر...' : isPlayerTurn ? 'دورك!' : 'انتظر...'}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Board */}
                    <Board
                        board={board}
                        canPlay={isPlayerTurn && !isAIThinking}
                        onCellClick={handleCellClick}
                        winner={winner}
                    />

                    {/* Game over actions */}
                    {status === 'finished' && (
                        <div className="mt-6 flex flex-col sm:flex-row gap-3 animate-slide-up">
                            <button
                                onClick={startNewGame}
                                className="btn-primary flex-1 flex items-center justify-center gap-2"
                            >
                                <span>🔄</span> العب مرة أخرى
                            </button>

                            <button
                                onClick={() => { playClick(); setShowDifficultyPicker(true); }}
                                className="btn-accent flex-1 flex items-center justify-center gap-2"
                            >
                                <span>🎚️</span> تغيير الصعوبة
                            </button>
                        </div>
                    )}

                    {/* Session stats */}
                    <div className="mt-6 flex justify-center gap-6 text-center text-sm">
                        <div>
                            <p className="text-2xl font-black text-success">{gameStats.wins}</p>
                            <p className="text-muted-foreground">فوز</p>
                        </div>
                        <div>
                            <p className="text-2xl font-black text-destructive">{gameStats.losses}</p>
                            <p className="text-muted-foreground">خسارة</p>
                        </div>
                        <div>
                            <p className="text-2xl font-black text-accent">{gameStats.draws}</p>
                            <p className="text-muted-foreground">تعادل</p>
                        </div>
                    </div>
                </div>
            </main>

            {/* Theme Selector */}
            {showThemes && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="animate-slide-up w-full max-w-md">
                        <ThemeSelector onClose={() => setShowThemes(false)} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIGame;
