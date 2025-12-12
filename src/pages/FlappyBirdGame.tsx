/**
 * Flappy Bird Game
 * 
 * A classic side-scrolling game where you control a bird flying between pipes.
 * Features:
 * - Smooth Canvas-based rendering
 * - Physics-based movement
 * - Increasing difficulty
 * - High score tracking
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playCoin, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'gameover';

// Game Constants
const GRAVITY = 0.5;
const JUMP_STRENGTH = -8;
const PIPE_SPEED = 3;
const PIPE_SPAWN_RATE = 1500; // ms
const PIPE_GAP = 150;
const BIRD_SIZE = 30; // Radius or width/height
const PIPE_WIDTH = 60;

interface Bird {
    y: number;
    velocity: number;
    rotation: number;
}

interface Pipe {
    x: number;
    topHeight: number;
    passed: boolean;
}

const FlappyBirdGame: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [gameMode, setGameMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem('flappy-bird-highscore');
        return saved ? parseInt(saved) : 0;
    });

    // Game State Refs (for update loop)
    const birdRef = useRef<Bird>({ y: 300, velocity: 0, rotation: 0 });
    const pipesRef = useRef<Pipe[]>([]);
    const frameRef = useRef<number>(0);
    const lastTimeRef = useRef<number>(0);
    const spawnTimerRef = useRef<number>(0);
    const scoreRef = useRef(0);
    const isRunningRef = useRef(false);

    // Initial setup
    const resetGame = useCallback(() => {
        birdRef.current = { y: 300, velocity: 0, rotation: 0 };
        pipesRef.current = [];
        scoreRef.current = 0;
        spawnTimerRef.current = 0;
        setScore(0);
        isRunningRef.current = true;
    }, []);

    const startGame = () => {
        playClick();
        resetGame();
        setGameMode('playing');
    };

    const jump = useCallback(() => {
        if (gameMode !== 'playing') return;
        birdRef.current.velocity = JUMP_STRENGTH;
        playPop();
    }, [gameMode]);

    // Input handlers
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                jump();
                e.preventDefault(); // Prevent scrolling
            }
        };

        const handleTouch = (e: TouchEvent) => {
            if (gameMode === 'playing') {
                e.preventDefault(); // Prevent default touch actions like scroll
                jump();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        // We attach touch listener to window effectively, but maybe canvas is better
        // We'll attach click/mousedown handler on the main div in render

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [jump, gameMode]);

    // Game Loop
    useEffect(() => {
        if (gameMode !== 'playing') {
            cancelAnimationFrame(frameRef.current);
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Ensure canvas size
        const resizeCanvas = () => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
            }
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let lastTime = performance.now();

        const loop = (time: number) => {
            const deltaTime = time - lastTime;
            lastTime = time;

            // Update Physics
            const bird = birdRef.current;
            bird.velocity += GRAVITY;
            bird.y += bird.velocity;

            // Rotation based on velocity
            bird.rotation = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (bird.velocity * 0.1)));

            // Spawn Pipes
            spawnTimerRef.current += deltaTime;
            if (spawnTimerRef.current > PIPE_SPAWN_RATE) {
                spawnTimerRef.current = 0;
                const minHeight = 50;
                const maxHeight = canvas.height - PIPE_GAP - minHeight;
                const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;

                pipesRef.current.push({
                    x: canvas.width,
                    topHeight,
                    passed: false
                });
            }

            // Move Pipes & Check Collision
            pipesRef.current.forEach(pipe => {
                pipe.x -= PIPE_SPEED;
            });

            // Remove off-screen pipes
            if (pipesRef.current.length > 0 && pipesRef.current[0].x < -PIPE_WIDTH) {
                pipesRef.current.shift();
            }

            // Default collision check
            let collision = false;

            // Floor/Ceiling collision
            if (bird.y + BIRD_SIZE / 2 > canvas.height || bird.y - BIRD_SIZE / 2 < 0) {
                collision = true;
            }

            // Pipe collision
            const birdLeft = canvas.width / 2 - BIRD_SIZE / 2 + 5; // Add padding
            const birdRight = canvas.width / 2 + BIRD_SIZE / 2 - 5;
            const birdTop = bird.y - BIRD_SIZE / 2 + 5;
            const birdBottom = bird.y + BIRD_SIZE / 2 - 5;

            pipesRef.current.forEach(pipe => {
                const pipeLeft = pipe.x;
                const pipeRight = pipe.x + PIPE_WIDTH;

                // Check horizontal overlap first
                if (birdRight > pipeLeft && birdLeft < pipeRight) {
                    // Check vertical overlap (hit top pipe or hit bottom pipe)
                    // Top pipe: covers 0 to topHeight
                    // Bottom pipe: covers topHeight + GAP to height
                    if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
                        collision = true;
                    }
                }

                // Score update
                if (!pipe.passed && birdLeft > pipeRight) {
                    pipe.passed = true;
                    scoreRef.current += 1;
                    setScore(scoreRef.current);
                    playCoin();
                }
            });

            if (collision) {
                handleGameOver();
                return;
            }

            // Drawing
            // Clear
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw Pipes
            ctx.fillStyle = '#4ADE80'; // Green-400
            ctx.strokeStyle = '#22543D'; // Dark green border
            ctx.lineWidth = 3;

            pipesRef.current.forEach(pipe => {
                // Top Pipe
                ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
                ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);

                // Bottom Pipe cap
                ctx.fillStyle = '#22c55e'; // Slightly darker green for details
                ctx.fillRect(pipe.x - 2, pipe.topHeight - 20, PIPE_WIDTH + 4, 20); // Cap
                ctx.fillStyle = '#4ADE80';

                // Bottom Pipe
                const bottomPipeY = pipe.topHeight + PIPE_GAP;
                const bottomPipeHeight = canvas.height - bottomPipeY;
                ctx.fillRect(pipe.x, bottomPipeY, PIPE_WIDTH, bottomPipeHeight);
                ctx.strokeRect(pipe.x, bottomPipeY, PIPE_WIDTH, bottomPipeHeight);

                // Bottom Pipe cap
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(pipe.x - 2, bottomPipeY, PIPE_WIDTH + 4, 20);
                ctx.fillStyle = '#4ADE80';
            });

            // Draw Bird
            ctx.save();
            ctx.translate(canvas.width / 2, bird.y);
            ctx.rotate(bird.rotation);

            // Bird Body
            ctx.fillStyle = '#fbbf24'; // Yellow-400
            ctx.beginPath();
            ctx.arc(0, 0, BIRD_SIZE / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#000';
            ctx.stroke();

            // Eye
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(6, -6, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(8, -6, 3, 0, Math.PI * 2);
            ctx.fill();

            // Beak
            ctx.fillStyle = '#f97316'; // Orange-500
            ctx.beginPath();
            ctx.ellipse(8, 4, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Wing
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.ellipse(-6, 4, 8, 5, -0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.restore();

            frameRef.current = requestAnimationFrame(loop);
        };

        frameRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(frameRef.current);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [gameMode]);

    const handleGameOver = () => {
        isRunningRef.current = false;
        cancelAnimationFrame(frameRef.current);
        playLose();

        const finalScore = scoreRef.current;
        if (finalScore > highScore) {
            setHighScore(finalScore);
            localStorage.setItem('flappy-bird-highscore', finalScore.toString());
        }

        if (finalScore > 0) {
            const gainedCoins = Math.floor(finalScore / 2); // 1 coin per 2 pipes
            if (gainedCoins > 0) addCoins(gainedCoins);
        }

        setGameMode('gameover');
    };

    // ========== LOADING ==========
    if (gameMode === 'loading') {
        return (
            <GameLoading
                gameName="طائر القفز"
                gameEmoji="🐦"
                gameColor="from-sky-400 to-blue-500"
                onComplete={() => setGameMode('menu')}
                tips={[
                    'اضغط للقفز! 👆',
                    'تجنب الأنابيب! 🚧',
                    'كل أنبوب = نقطة! 🎯'
                ]}
            />
        );
    }

    // ========== MENU ==========
    if (gameMode === 'menu') {
        return (
            <div className="min-h-screen bg-sky-200 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Cloud Background Pattern */}
                <div className="absolute inset-0 opacity-40 pointer-events-none">
                    <div className="absolute top-20 left-10 text-9xl text-white opacity-80">☁️</div>
                    <div className="absolute top-40 right-20 text-8xl text-white opacity-60">☁️</div>
                    <div className="absolute bottom-20 left-40 text-9xl text-white opacity-70">☁️</div>
                </div>

                <div className="z-10 text-center space-y-8 animate-slide-up">
                    <div className="space-y-4">
                        <div className="text-8xl mb-2 animate-bounce">🐦</div>
                        <h1 className="text-5xl font-black text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.25)] stroke-black" style={{ WebkitTextStroke: '2px black' }}>
                            طائر القفز
                        </h1>
                    </div>

                    <div className="card-cartoon bg-white/90 p-6 max-w-xs mx-auto">
                        <p className="text-lg font-bold text-gray-600 mb-1">أعلى نتيجة</p>
                        <p className="text-4xl font-black text-primary">{highScore}</p>
                    </div>

                    <button
                        onClick={startGame}
                        className="btn-primary py-4 px-12 text-2xl shadow-xl hover:scale-110 transition-transform"
                    >
                        ▶️ ابدأ
                    </button>

                    <Link to="/" className="block mt-4">
                        <button onClick={() => playClick()} className="bg-white/50 hover:bg-white/80 text-gray-700 px-6 py-2 rounded-full font-bold transition-all">
                            العودة للقائمة
                        </button>
                    </Link>
                </div>

                {/* Ground */}
                <div className="absolute bottom-0 w-full h-24 bg-[#ded895] border-t-8 border-[#73bf2e]">
                    <div className="w-full h-4 border-t-4 border-[#9ce659] mt-1"></div>
                </div>
            </div>
        );
    }

    // ========== GAME OVER ==========
    if (gameMode === 'gameover') {
        return (
            <div className="min-h-screen bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in border-4 border-white">
                    <div className="text-6xl mb-4">💥</div>
                    <h2 className="text-3xl font-black mb-2 text-primary">تحطمت!</h2>

                    <div className="grid grid-cols-2 gap-4 my-6">
                        <div className="bg-muted p-4 rounded-xl">
                            <p className="text-sm text-muted-foreground">النتيجة</p>
                            <p className="text-3xl font-black">{score}</p>
                        </div>
                        <div className="bg-yellow-100 p-4 rounded-xl">
                            <p className="text-sm text-yellow-700 font-bold">الأفضل</p>
                            <p className="text-3xl font-black text-yellow-600">{highScore}</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-xl">
                            🔄 حاول مرة أخرى
                        </button>
                        <Link to="/" onClick={() => playClick()}>
                            <button className="btn-secondary w-full py-3">
                                🏠 خروج
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // ========== PLAYING ==========
    return (
        <div
            className="fixed inset-0 bg-sky-300 touch-none select-none overflow-hidden"
            onMouseDown={jump}
            onTouchStart={(e) => { e.preventDefault(); jump(); }}
        >
            <canvas
                ref={canvasRef}
                className="block w-full h-full"
            />

            {/* Score HUD */}
            <div className="absolute top-safe-area left-0 right-0 p-4 pointer-events-none flex justify-center">
                <div className="text-6xl font-black text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.2)] stroke-black" style={{ WebkitTextStroke: '2px black' }}>
                    {score}
                </div>
            </div>

            <Link to="/" onClick={() => playClick()} className="absolute top-4 left-4 pointer-events-auto">
                <button className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center text-xl shadow-lg border-2 border-white">
                    🏠
                </button>
            </Link>

            <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none opacity-50 text-white font-bold animate-pulse">
                اضغط للقفز
            </div>
        </div>
    );
};

export default FlappyBirdGame;
