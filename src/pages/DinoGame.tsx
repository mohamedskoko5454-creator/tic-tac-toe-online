/**
 * Dino Runner Game (الديناصور)
 * 
 * Enhanced version with better physics, sprites(emoji), and responsiveness.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playTone, playLose, playCoin, playGo } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'gameover';

interface Dino {
    y: number;
    vy: number;
    w: number;
    h: number;
    isDucking: boolean;
    legFrame: number;
}

interface Obstacle {
    x: number;
    y: number;
    w: number;
    h: number;
    type: 'cactus' | 'bird' | 'rock';
    emoji: string;
}

interface Cloud {
    x: number;
    y: number;
    speed: number;
}

// Physics Constants
const GRAVITY = 1500;
const JUMP_VELOCITY = -650;
const RUN_SPEED_START = 400;
const GROUND_OFFSET = 150;

const DinoGame: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [mode, setMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem('dino-game-highscore');
        return saved ? parseInt(saved) : 0;
    });

    // Game Loop Refs
    const stateRef = useRef({
        isRunning: false,
        speed: RUN_SPEED_START,
        score: 0,
        distance: 0,
        dino: { y: 0, vy: 0, w: 40, h: 40, isDucking: false, legFrame: 0 } as Dino,
        obstacles: [] as Obstacle[],
        clouds: [] as Cloud[],
        lastTime: 0,
        groundY: 0,
        spawnTimer: 0,
        gameTime: 0,
    });

    const requestRef = useRef<number>(0);

    const initGame = () => {
        const groundY = window.innerHeight - GROUND_OFFSET;
        stateRef.current = {
            isRunning: true,
            speed: RUN_SPEED_START,
            score: 0,
            distance: 0,
            dino: { y: groundY - 50, vy: 0, w: 45, h: 45, isDucking: false, legFrame: 0 },
            obstacles: [],
            clouds: [],
            lastTime: performance.now(),
            groundY: groundY,
            spawnTimer: 0,
            gameTime: 0
        };
        setScore(0);

        // Initial Clouds
        for (let i = 0; i < 5; i++) {
            stateRef.current.clouds.push({
                x: Math.random() * window.innerWidth,
                y: 50 + Math.random() * 150,
                speed: 30 + Math.random() * 20
            });
        }
    };

    const startGame = () => {
        playClick();
        playGo();
        initGame();
        setMode('playing');
    };

    const jump = () => {
        if (!stateRef.current.isRunning) return;
        const dino = stateRef.current.dino;
        const groundY = stateRef.current.groundY;

        // Jump only if on ground (with slight tolerance)
        if (dino.y >= groundY - dino.h - 5) {
            dino.vy = JUMP_VELOCITY;
            playTone(600, 0.1, 'square', 0.1);
        }
    };

    const duck = (isDown: boolean) => {
        if (!stateRef.current.isRunning) return;
        const dino = stateRef.current.dino;
        const groundY = stateRef.current.groundY;

        dino.isDucking = isDown;
        if (isDown) {
            dino.h = 30; // Shorter
            dino.w = 55; // Wider
            // Fast drop if in air
            if (dino.y < groundY - dino.h) {
                dino.vy += 1000;
            }
        } else {
            dino.h = 45;
            dino.w = 45;
            // Restore Y position if standing up would clip into ground
            // Not strictly needed if physics handles it next frame, but helps visual snap
        }
    };

    // Input Handling
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                jump();
            }
            if (e.code === 'ArrowDown') {
                e.preventDefault();
                duck(true);
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'ArrowDown') {
                duck(false);
            }
        };

        const handleTouchStart = (e: TouchEvent) => {
            // e.preventDefault();
            // Simple logic: Tap right side = Jump, Tap left side (or hold) = Duck?
            // Actually standard runner on mobile: Tap = Jump. Duck is swipe down usually.
            // Let's keep it simple: Tap = Jump.
            jump();
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        // We attach touch listener to window or canvas below

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Game Loop
    useEffect(() => {
        if (mode !== 'playing') return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Resize
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            if (stateRef.current.isRunning) {
                stateRef.current.groundY = window.innerHeight - GROUND_OFFSET;
            }
        };
        resize();
        window.addEventListener('resize', resize);

        const loop = (time: number) => {
            if (!stateRef.current.isRunning) return;
            const dt = Math.min((time - stateRef.current.lastTime) / 1000, 0.05); // Cap dt to avoid huge skips
            stateRef.current.lastTime = time;
            stateRef.current.gameTime += dt;

            const state = stateRef.current;
            const groundY = state.groundY;

            // Speed Increase
            // Cap speed at some point
            if (state.speed < 1000) {
                state.speed += 10 * dt;
            }

            // Score
            state.distance += state.speed * dt;
            const newScore = Math.floor(state.distance / 10);
            if (newScore > state.score && newScore % 100 === 0 && newScore > 0) {
                playCoin();
            }
            state.score = newScore;
            setScore(newScore);

            // Physics (Dino)
            state.dino.vy += GRAVITY * dt;
            state.dino.y += state.dino.vy * dt;

            if (state.dino.y > groundY - state.dino.h) {
                state.dino.y = groundY - state.dino.h;
                state.dino.vy = 0;
            }

            // Animation
            if (state.dino.y >= groundY - state.dino.h - 1) {
                state.dino.legFrame += 15 * dt;
                // Dust particles could act here
            } else {
                state.dino.legFrame = 0;
            }

            // Clouds
            state.clouds.forEach(c => {
                c.x -= c.speed * dt;
                if (c.x < -100) {
                    c.x = canvas.width + 100;
                    c.y = 50 + Math.random() * 150;
                }
            });

            // Obstacles Spawn
            state.spawnTimer -= dt;
            if (state.spawnTimer <= 0) {
                const rand = Math.random();
                let type: Obstacle['type'] = 'cactus';
                let w = 40, h = 50, y = groundY - 50;
                let emoji = '🌵';

                // Difficulty scaling
                const canSpawnBird = state.score > 300;
                const canSpawnRock = true;

                if (canSpawnBird && rand > 0.7) {
                    type = 'bird';
                    emoji = '🦅'; // Or bat 🦇
                    w = 40; h = 30;
                    // Heights: High (jump over?), Low (duck), Mid
                    const hType = Math.random();
                    if (hType < 0.4) y = groundY - 40; // Low - Jump or Duck? Bird at 40 is collision if standing
                    else if (hType < 0.8) y = groundY - 80; // Mid - Duck required
                    else y = groundY - 110; // High - Safe or Jump?
                } else if (rand > 0.4) {
                    type = 'cactus';
                    emoji = '🌵';
                    // Random size
                    const size = 1 + Math.random() * 0.5; // 1x to 1.5x
                    w = 40 * size;
                    h = 50 * size;
                    y = groundY - h;
                } else {
                    type = 'rock';
                    emoji = '🪨';
                    w = 40;
                    h = 30;
                    y = groundY - 30;
                }

                state.obstacles.push({ x: canvas.width, y, w, h, type, emoji });

                // Gap logic
                const minGapTime = 1.0; // seconds
                // Faster speed -> less time needed to cover gap distance, but we need minimum physics time to react
                // Actually reaction time is constant (e.g. 0.5s). Distance covered = speed * 0.5.
                // So gap distance increases with speed. 
                // Gap Time can stay roughly constant or slightly decrease for difficulty.
                state.spawnTimer = minGapTime + Math.random() * 1.5;
            }

            // Move Obstacles
            state.obstacles.forEach(ob => {
                ob.x -= state.speed * dt;
            });

            // Cleanup Obstartles
            if (state.obstacles.length > 0 && state.obstacles[0].x < -100) {
                state.obstacles.shift();
            }

            // Collision
            // Hitbox tuning (Emojis are not full square)
            const dinoHitbox = {
                x: 50 + 10,
                y: state.dino.y + 5,
                w: state.dino.w - 20, // Narrower
                h: state.dino.h - 10
            };

            const collision = state.obstacles.some(ob => {
                const obHitbox = {
                    x: ob.x + 10,
                    y: ob.y + 10,
                    w: ob.w - 20,
                    h: ob.h - 15
                };
                return (
                    dinoHitbox.x < obHitbox.x + obHitbox.w &&
                    dinoHitbox.x + dinoHitbox.w > obHitbox.x &&
                    dinoHitbox.y < obHitbox.y + obHitbox.h &&
                    dinoHitbox.y + dinoHitbox.h > obHitbox.y
                );
            });

            if (collision) {
                handleGameOver();
                return;
            }

            // DRAW ====================
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Sky / Sun
            const isNight = Math.floor(state.score / 500) % 2 === 1; // Cycle day/night
            if (isNight) {
                ctx.fillStyle = '#1f2937'; // Dark gray bg
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                // Moon
                ctx.fillStyle = '#f3f4f6';
                ctx.beginPath();
                ctx.arc(canvas.width - 100, 80, 40, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = '#fff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                // Sun
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.arc(canvas.width - 100, 80, 40, 0, Math.PI * 2);
                ctx.fill();
            }

            // Ground Line
            ctx.strokeStyle = isNight ? '#9ca3af' : '#4b5563';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, groundY);
            ctx.lineTo(canvas.width, groundY);
            ctx.stroke();

            // Clouds
            ctx.fillStyle = isNight ? '#374151' : '#e5e7eb';
            state.clouds.forEach(c => {
                ctx.beginPath();
                ctx.ellipse(c.x, c.y, 40, 20, 0, 0, Math.PI * 2);
                ctx.fill();
            });

            // Obstacles (Emojis)
            ctx.font = '40px sans-serif'; // Default size
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            state.obstacles.forEach(ob => {
                // Determine size based on w/h
                // Center emoji in the rect
                ctx.font = `${Math.max(ob.w, ob.h)}px sans-serif`;
                if (ob.type === 'bird') {
                    // Flap wings?
                    const wing = Math.floor(state.gameTime * 10) % 2;
                    ctx.fillText(wing ? '🦅' : '🕊️', ob.x + ob.w / 2, ob.y - 5);
                } else {
                    ctx.fillText(ob.emoji, ob.x + ob.w / 2, ob.y - 5);
                }

                // Hitbox Debug
                // ctx.strokeStyle = 'red';
                // ctx.strokeRect(ob.x + 10, ob.y + 10, ob.w - 20, ob.h - 15);
            });

            // Dino
            // ctx.fillStyle = 'red';
            // ctx.fillRect(dinoHitbox.x, dinoHitbox.y, dinoHitbox.w, dinoHitbox.h);

            ctx.font = `${state.dino.h}px sans-serif`;
            // Flip emoji if ducking? Nah just change emoji?
            // "🦖"
            const runFrame = Math.floor(state.dino.legFrame) % 2;
            const dinoEmoji = state.dino.y < groundY - state.dino.h - 1
                ? '🦖' // Jump
                : state.dino.isDucking
                    ? '🦎' // Duck/Crawl emoji
                    : (runFrame ? '🦖' : '🦕'); // Run anim (Swap emojis purely for effect, though Dinosaur and Sauropod differ...)

            // To make running look real with one emoji: Bounce Y slightly?
            // Or just use '🦖' and rotate slightly?
            // Let's stick to '🦖' but maybe bounce or just static is fine for MVP.

            ctx.save();
            ctx.translate(50 + state.dino.w / 2, state.dino.y + state.dino.h / 2);
            if (state.dino.isDucking) {
                ctx.scale(1.2, 0.6); // Flatten
            }
            if (state.dino.y >= groundY - state.dino.h - 1) {
                // Running bounce
                if (Math.floor(state.dino.legFrame) % 2 === 0) ctx.rotate(-0.1);
                else ctx.rotate(0.1);
            }
            ctx.fillText('🦖', 0, -state.dino.h / 2);
            ctx.restore();

            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(requestRef.current);
            window.removeEventListener('resize', resize);
        };

    }, [mode]);

    const handleGameOver = () => {
        stateRef.current.isRunning = false;
        playLose();
        setMode('gameover');

        if (stateRef.current.score > highScore) {
            setHighScore(stateRef.current.score);
            localStorage.setItem('dino-game-highscore', stateRef.current.score.toString());
        }

        const coins = Math.floor(stateRef.current.score / 50);
        if (coins > 0) addCoins(coins);
    };

    // ========== RENDER ==========

    // ... (Loading, Menu, Gameover reuse similar styles)
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="الديناصور السريع"
                gameEmoji="🦖"
                gameColor="from-green-600 to-emerald-800"
                onComplete={() => setMode('menu')}
                tips={['اضغط للقفز', 'انزل للأسفل لتفادي الطيور', 'السرعة تزداد!']}
            />
        );
    }

    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="text-center w-full max-w-sm">
                    <div className="text-9xl mb-6 animate-bounce-subtle">🦖</div>
                    <h1 className="text-4xl font-black text-gray-800 mb-2">الديناصور</h1>
                    <p className="text-gray-500 mb-8">اركض لأبعد مسافة ممكنة!</p>

                    <div className="card-cartoon p-6 mb-6 bg-white border-b-4 border-gray-200">
                        <span className="block text-xs uppercase font-bold text-gray-400">أفضل رقم</span>
                        <span className="text-4xl font-black text-emerald-600">{highScore}</span>
                    </div>

                    <button onClick={startGame} className="btn-primary w-full py-4 text-xl shadow-lg">
                        🏃 انطلاق
                    </button>
                    <Link to="/" className="block mt-4 text-gray-400 font-bold hover:text-gray-600">
                        العودة
                    </Link>
                </div>
            </div>
        );
    }

    if (mode === 'gameover') {
        return (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="card-cartoon bg-white w-full max-w-sm p-8 text-center animate-pop-in">
                    <div className="text-7xl mb-4">😵</div>
                    <h2 className="text-3xl font-black text-gray-800 mb-2">اصطدمت!</h2>

                    <div className="flex justify-center items-center gap-8 my-6">
                        <div>
                            <span className="block text-xs font-bold text-gray-400">النتيجة</span>
                            <span className="block text-4xl font-black text-gray-800">{score}</span>
                        </div>
                        <div className="h-10 w-px bg-gray-200"></div>
                        <div>
                            <span className="block text-xs font-bold text-gray-400">الأفضل</span>
                            <span className="block text-4xl font-black text-yellow-500">{highScore}</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 مرة أخرى
                        </button>
                        <Link to="/">
                            <button onClick={() => playClick()} className="btn-secondary w-full py-3">
                                🏠 خروج
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div
            className="fixed inset-0 bg-white touch-none select-none overflow-hidden cursor-pointer"
            onMouseDown={() => jump()}
            onTouchStart={() => jump()}
        >
            <canvas ref={canvasRef} className="block w-full h-full" />

            {/* Score */}
            <div className="absolute top-6 right-6 font-mono text-2xl font-bold text-gray-500 tracking-wider">
                {stateRef.current.score.toString().padStart(5, '0')}
            </div>

            <Link to="/" onClick={() => playClick()} className="absolute top-4 left-4 pointer-events-auto">
                <button className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl shadow-sm border border-gray-200">
                    🏠
                </button>
            </Link>
        </div>
    );
};

export default DinoGame;
