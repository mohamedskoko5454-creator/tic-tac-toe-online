/**
 * Snake Game - New Game
 * 
 * Classic snake game - eat fruits and grow!
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type Direction = 'up' | 'down' | 'left' | 'right';
type GameMode = 'loading' | 'menu' | 'playing' | 'paused' | 'lost';

const GRID_SIZE = 15;
const INITIAL_SPEED = 200;

const SnakeGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [snake, setSnake] = useState<{ x: number; y: number }[]>([]);
    const [food, setFood] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [direction, setDirection] = useState<Direction>('right');
    const [score, setScore] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('snake-best');
        return saved ? parseInt(saved) : 0;
    });
    const [speed, setSpeed] = useState(INITIAL_SPEED);

    const directionRef = useRef(direction);

    useEffect(() => {
        directionRef.current = direction;
    }, [direction]);

    const getRandomPosition = useCallback((snakeBody: { x: number; y: number }[]): { x: number; y: number } => {
        let pos: { x: number; y: number };
        do {
            pos = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE)
            };
        } while (snakeBody.some(s => s.x === pos.x && s.y === pos.y));
        return pos;
    }, []);

    const startGame = useCallback(() => {
        playClick();
        const initialSnake = [
            { x: 7, y: 7 },
            { x: 6, y: 7 },
            { x: 5, y: 7 }
        ];
        setSnake(initialSnake);
        setFood(getRandomPosition(initialSnake));
        setDirection('right');
        directionRef.current = 'right';
        setScore(0);
        setSpeed(INITIAL_SPEED);
        setMode('playing');
    }, [getRandomPosition]);

    // Game loop
    useEffect(() => {
        if (mode !== 'playing') return;

        const gameLoop = setInterval(() => {
            setSnake(prevSnake => {
                const head = { ...prevSnake[0] };

                switch (directionRef.current) {
                    case 'up': head.y -= 1; break;
                    case 'down': head.y += 1; break;
                    case 'left': head.x -= 1; break;
                    case 'right': head.x += 1; break;
                }

                // Check wall collision
                if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
                    playLose();
                    setMode('lost');
                    return prevSnake;
                }

                // Check self collision
                if (prevSnake.some(s => s.x === head.x && s.y === head.y)) {
                    playLose();
                    setMode('lost');
                    return prevSnake;
                }

                const newSnake = [head, ...prevSnake];

                // Check food
                if (head.x === food.x && head.y === food.y) {
                    playPop();
                    const newScore = score + 10;
                    setScore(newScore);

                    if (newScore > bestScore) {
                        setBestScore(newScore);
                        localStorage.setItem('snake-best', newScore.toString());
                    }

                    setFood(getRandomPosition(newSnake));

                    // Speed up
                    if (newScore % 50 === 0 && speed > 80) {
                        setSpeed(s => s - 20);
                    }

                    // Win at 200 points
                    if (newScore >= 200) {
                        playVictory();
                        addCoins(30);
                        setMode('lost'); // Use lost to show score
                    }

                    return newSnake;
                } else {
                    newSnake.pop();
                    return newSnake;
                }
            });
        }, speed);

        return () => clearInterval(gameLoop);
    }, [mode, food, score, bestScore, speed, getRandomPosition]);

    // Controls
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (mode !== 'playing') return;

            const keyMap: Record<string, Direction> = {
                'ArrowUp': 'up', 'ArrowDown': 'down',
                'ArrowLeft': 'left', 'ArrowRight': 'right',
                'w': 'up', 's': 'down', 'a': 'left', 'd': 'right'
            };

            const newDir = keyMap[e.key];
            if (!newDir) return;

            e.preventDefault();

            // Prevent reverse
            const opposites: Record<Direction, Direction> = {
                up: 'down', down: 'up', left: 'right', right: 'left'
            };

            if (opposites[newDir] !== directionRef.current) {
                setDirection(newDir);
            }
        };

        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [mode]);

    const handleControl = (dir: Direction) => {
        const opposites: Record<Direction, Direction> = {
            up: 'down', down: 'up', left: 'right', right: 'left'
        };
        if (opposites[dir] !== directionRef.current) {
            setDirection(dir);
        }
    };

    // ========== LOADING ==========
    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="الثعبان"
                gameEmoji="🐍"
                gameColor="from-green-600 to-emerald-900"
                onComplete={() => setMode('menu')}
                tips={[
                    'لا تصطدم بنفسك! 🚫',
                    'كل التفاح لتكبر! 🍎',
                    'استخدم الأسهم للتحكم! ⬆️',
                ]}
            />
        );
    }

    // Menu
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-black flex flex-col relative overflow-hidden font-mono">
                {/* Neon Grid Background */}
                <div className="absolute inset-0 z-0 opacity-20"
                    style={{
                        backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}>
                </div>

                <header className="relative z-10 p-4 border-b border-green-900/50 bg-black/80 backdrop-blur">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-full border border-green-700 text-green-500 hover:bg-green-900/50 transition-colors" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600 shadow-green-500 drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]">NEON SNAKE</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-8 relative z-10">
                    <div className="relative">
                        <div className="text-9xl animate-pulse filter drop-shadow-[0_0_20px_rgba(74,222,128,0.6)]">🐍</div>
                    </div>

                    <div className="text-center space-y-2">
                        <h2 className="text-4xl font-bold text-white tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">SNAKE</h2>
                        <p className="text-green-400/80 text-sm tracking-widest">CLASSIC ARCADE</p>
                    </div>

                    <div className="bg-green-900/20 px-6 py-3 rounded-xl border border-green-500/30 backdrop-blur-sm">
                        <p className="text-green-300 font-mono">BEST SCORE: <span className="text-white text-xl font-bold">{bestScore}</span></p>
                    </div>

                    <button
                        onClick={startGame}
                        className="w-full max-w-xs py-4 px-6 bg-green-600 hover:bg-green-500 text-black font-bold text-lg tracking-widest rounded-none transform skew-x-[-10deg] transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(74,222,128,0.6)]"
                    >
                        START GAME
                    </button>

                    <p className="text-xs text-gray-500 mt-8">SWIPE OR USE ARROWS TO MOVE</p>
                </main>
            </div>
        );
    }

    // Lost
    if (mode === 'lost') {
        const coins = Math.floor(score / 10);
        if (coins > 0) addCoins(coins);

        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-4 font-mono relative">
                <div className="absolute inset-0 z-0 opacity-20"
                    style={{
                        backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}>
                </div>

                <div className="bg-zinc-900 p-8 text-center border-2 border-red-600 shadow-[0_0_30px_rgba(220,38,38,0.4)] max-w-sm w-full relative z-10 transform rotate-1">
                    <div className="text-6xl mb-6 filter drop-shadow-[0_0_10px_rgba(220,38,38,0.8)]">
                        {score >= 200 ? '🏆' : '💀'}
                    </div>
                    <h2 className="text-3xl font-bold mb-2 text-red-500 tracking-widest">GAME OVER</h2>
                    <p className="text-2xl mb-4 text-white">SCORE: {score}</p>
                    {score > 0 && <p className="text-yellow-400 mb-6 font-bold">+ {coins} COINS</p>}

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={startGame}
                            className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-bold tracking-wider hover:shadow-[0_0_15px_rgba(220,38,38,0.6)] transition-all"
                        >
                            RETRY
                        </button>
                        <button
                            onClick={() => setMode('menu')}
                            className="flex-1 py-3 bg-zinc-700 hover:bg-zinc-600 text-white font-bold tracking-wider transition-all"
                        >
                            MENU
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-black flex flex-col font-mono">
            {/* Playing Header */}
            <header className="px-4 py-3 flex justify-between items-center border-b border-gray-800 bg-zinc-900/50 backdrop-blur z-10">
                <button onClick={() => setMode('menu')} className="text-gray-400 hover:text-white">EXIT</button>
                <div className="flex gap-4">
                    <div className="text-green-400 font-bold drop-shadow-[0_0_5px_rgba(74,222,128,0.5)]">
                        SCORE: <span className="text-white">{score}</span>
                    </div>
                    <div className="text-gray-500">
                        BEST: {bestScore}
                    </div>
                </div>
            </header>

            {/* Game Area */}
            <div className="flex-1 flex items-center justify-center p-4 bg-black relative overflow-hidden">
                {/* Glow effect under board */}
                <div className="absolute inset-0 bg-green-500/5 blur-3xl rounded-full transform scale-75 pointer-events-none"></div>

                <div
                    className="relative bg-zinc-900/80 border-2 border-zinc-700 shadow-2xl"
                    style={{
                        width: Math.min(window.innerWidth - 32, 400),
                        height: Math.min(window.innerWidth - 32, 400),
                        display: 'grid',
                        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                        gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
                    }}
                >
                    {/* Grid Lines Overlay */}
                    <div className="absolute inset-0 pointer-events-none opacity-10"
                        style={{
                            backgroundImage: 'linear-gradient(#555 1px, transparent 1px), linear-gradient(90deg, #555 1px, transparent 1px)',
                            backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
                        }}>
                    </div>

                    {snake.map((segment, i) => {
                        const isHead = i === 0;
                        return (
                            <div
                                key={i}
                                className={`
                                    relative
                                    ${isHead ? 'z-10' : 'z-0'}
                                `}
                                style={{
                                    gridColumnStart: segment.x + 1,
                                    gridRowStart: segment.y + 1,
                                }}
                            >
                                <div className={`
                                    w-full h-full 
                                    ${isHead ? 'bg-green-400 shadow-[0_0_15px_rgba(74,222,128,0.8)]' : 'bg-green-600/80'}
                                    ${isHead ? 'rounded-sm' : 'rounded-sm scale-90'}
                                `}></div>
                            </div>
                        );
                    })}

                    {/* Food */}
                    <div
                        className="relative z-10 animate-pulse"
                        style={{
                            gridColumnStart: food.x + 1,
                            gridRowStart: food.y + 1,
                        }}
                    >
                        <div className="w-full h-full bg-red-500 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.8)] scale-75"></div>
                    </div>
                </div>
            </div>

            {/* Controls hint */}
            <div className="pb-8 text-center text-gray-500 text-xs uppercase tracking-widest opacity-50">
                Use Arrows to Move
            </div>

            {/* On-screen controls for mobile */}
            <div className="grid grid-cols-3 gap-2 w-48 mx-auto pb-6 md:hidden">
                <div />
                <button
                    onClick={() => handleControl('up')}
                    className="h-14 bg-zinc-800 rounded-lg active:bg-green-600 transition-colors flex items-center justify-center text-2xl"
                >⬆️</button>
                <div />

                <button
                    onClick={() => handleControl('left')}
                    className="h-14 bg-zinc-800 rounded-lg active:bg-green-600 transition-colors flex items-center justify-center text-2xl"
                >⬅️</button>
                <div
                    className="h-14 bg-zinc-900 rounded-lg flex items-center justify-center text-xs text-gray-600"
                >🎮</div>
                <button
                    onClick={() => handleControl('right')}
                    className="h-14 bg-zinc-800 rounded-lg active:bg-green-600 transition-colors flex items-center justify-center text-2xl"
                >➡️</button>

                <div />
                <button
                    onClick={() => handleControl('down')}
                    className="h-14 bg-zinc-800 rounded-lg active:bg-green-600 transition-colors flex items-center justify-center text-2xl"
                >⬇️</button>
                <div />
            </div>
        </div>
    );
};




export default SnakeGame;
