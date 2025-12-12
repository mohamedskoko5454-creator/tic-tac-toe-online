/**
 * Space Shooter Game (حرب الفضاء)
 * 
 * Classic arcade style space shooter.
 * Control the spaceship and destroy incoming alien invaders!
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playVictory, playCoin, playGo } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'gameover';

interface Star {
    x: number;
    y: number;
    size: number;
    speed: number;
}

interface Player {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
}

interface Projectile {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
    active: boolean;
}

interface Enemy {
    x: number;
    y: number;
    width: number;
    height: number;
    speed: number;
    type: number;
    active: boolean;
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
}

const SpaceShooterGame: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [mode, setMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem('space-shooter-highscore');
        return saved ? parseInt(saved) : 0;
    });

    // Game Loop Refs
    const requestRef = useRef<number>(0);
    const scoreRef = useRef(0);
    const lastTimeRef = useRef(0);
    const spawnTimerRef = useRef(0);

    // Game Objects Refs
    const starsRef = useRef<Star[]>([]);
    const playerRef = useRef<Player>({ x: 0, y: 0, width: 40, height: 40, speed: 5 });
    const bulletsRef = useRef<Projectile[]>([]);
    const enemiesRef = useRef<Enemy[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const keysPressed = useRef<{ [key: string]: boolean }>({});

    // Init Stars
    const initStars = (width: number, height: number) => {
        const stars: Star[] = [];
        for (let i = 0; i < 50; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 3 + 0.5
            });
        }
        starsRef.current = stars;
    };

    // Start Game
    const startGame = () => {
        playClick();
        playGo();
        setScore(0);
        scoreRef.current = 0;
        bulletsRef.current = [];
        enemiesRef.current = [];
        particlesRef.current = [];

        // Reset player pos
        if (canvasRef.current) {
            playerRef.current.x = canvasRef.current.width / 2 - 20;
            playerRef.current.y = canvasRef.current.height - 80;
        }

        setMode('playing');
    };

    // Shoot
    const shoot = useCallback(() => {
        if (mode !== 'playing') return;

        bulletsRef.current.push({
            x: playerRef.current.x + playerRef.current.width / 2 - 2,
            y: playerRef.current.y,
            width: 4,
            height: 10,
            speed: 10,
            active: true
        });

        // Simple pew sound
        playPop();
    }, [mode]);

    // Handle Input
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            keysPressed.current[e.code] = true;
            if (e.code === 'Space') shoot();
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            keysPressed.current[e.code] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [shoot]);

    // Collision Helper
    const checkCollision = (rect1: any, rect2: any) => {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    };

    // Create Explosion
    const explode = (x: number, y: number, color: string) => {
        for (let i = 0; i < 10; i++) {
            particlesRef.current.push({
                x,
                y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1.0,
                color
            });
        }
    };

    // Game Loop
    useEffect(() => {
        if (mode !== 'playing' && mode !== 'menu' && mode !== 'loading') return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Resize
        const resize = () => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.clientWidth;
                canvas.height = parent.clientHeight;
                if (mode === 'loading') initStars(canvas.width, canvas.height);
            }
        };
        resize();
        window.addEventListener('resize', resize);

        // Init stars if empty
        if (starsRef.current.length === 0) initStars(canvas.width, canvas.height);

        let lastTime = performance.now();

        const loop = (time: number) => {
            const dt = (time - lastTime) / 16.67; // Normalize to ~60fps
            lastTime = time;

            // Clear
            ctx.fillStyle = '#0f172a'; // Slate-900 background
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Update & Draw Stars
            ctx.fillStyle = '#ffffff';
            starsRef.current.forEach(star => {
                star.y += star.speed * (mode === 'playing' ? 2 : 0.5) * dt;
                if (star.y > canvas.height) {
                    star.y = 0;
                    star.x = Math.random() * canvas.width;
                }
                ctx.globalAlpha = Math.random() * 0.5 + 0.5;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = 1.0;

            if (mode === 'playing') {
                // Player Movement
                if (keysPressed.current['ArrowLeft'] && playerRef.current.x > 0) {
                    playerRef.current.x -= playerRef.current.speed * dt;
                }
                if (keysPressed.current['ArrowRight'] && playerRef.current.x < canvas.width - playerRef.current.width) {
                    playerRef.current.x += playerRef.current.speed * dt;
                }

                // Mouse/Touch Follow (Horizontal only)
                // Note: We handle this via actual touch events attached to canvas for smoother control, handled below this effect

                // Draw Player
                ctx.fillStyle = '#3b82f6'; // Blue-500
                ctx.beginPath();
                // Ship shape
                ctx.moveTo(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y);
                ctx.lineTo(playerRef.current.x + playerRef.current.width, playerRef.current.y + playerRef.current.height);
                ctx.lineTo(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height - 10);
                ctx.lineTo(playerRef.current.x, playerRef.current.y + playerRef.current.height);
                ctx.closePath();
                ctx.fill();

                // Engine flame
                ctx.fillStyle = '#f59e0b'; // Amber-500
                ctx.beginPath();
                ctx.moveTo(playerRef.current.x + playerRef.current.width / 2 - 5, playerRef.current.y + playerRef.current.height - 5);
                ctx.lineTo(playerRef.current.x + playerRef.current.width / 2 + 5, playerRef.current.y + playerRef.current.height - 5);
                ctx.lineTo(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height + Math.random() * 15 + 5);
                ctx.fill();

                // Bullets
                ctx.fillStyle = '#ef4444'; // Red-500
                bulletsRef.current.forEach(b => {
                    if (!b.active) return;
                    b.y -= b.speed * dt;
                    if (b.y < -10) b.active = false;
                    ctx.fillRect(b.x, b.y, b.width, b.height);
                });

                // Spawn Enemies
                spawnTimerRef.current += dt;
                const spawnRate = Math.max(20, 60 - Math.floor(scoreRef.current / 100)); // Harder as score goes up
                if (spawnTimerRef.current > spawnRate) {
                    spawnTimerRef.current = 0;
                    const size = 30 + Math.random() * 20;
                    enemiesRef.current.push({
                        x: Math.random() * (canvas.width - size),
                        y: -50,
                        width: size,
                        height: size,
                        speed: Math.random() * 2 + 1 + (scoreRef.current / 500),
                        type: Math.floor(Math.random() * 3),
                        active: true
                    });
                }

                // Enemies
                enemiesRef.current.forEach(enemy => {
                    if (!enemy.active) return;
                    enemy.y += enemy.speed * dt;

                    // Draw Enemy (Alien shape)
                    ctx.fillStyle = enemy.type === 0 ? '#10b981' : enemy.type === 1 ? '#a855f7' : '#ec4899'; // Green, Purple, Pink
                    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);

                    // Eyes
                    ctx.fillStyle = '#000';
                    ctx.fillRect(enemy.x + enemy.width * 0.2, enemy.y + enemy.height * 0.4, 4, 4);
                    ctx.fillRect(enemy.x + enemy.width * 0.6, enemy.y + enemy.height * 0.4, 4, 4);

                    // Check Player Collision
                    if (checkCollision(playerRef.current, enemy)) {
                        handleGameOver();
                    }

                    // Remove if off screen
                    if (enemy.y > canvas.height) {
                        enemy.active = false;
                        // Penalty? Maybe no penalty for dodging, just surviving
                    }
                });

                // Bullet Hits
                bulletsRef.current.forEach(bullet => {
                    if (!bullet.active) return;
                    enemiesRef.current.forEach(enemy => {
                        if (!enemy.active) return;
                        if (checkCollision(bullet, enemy)) {
                            bullet.active = false;
                            enemy.active = false;
                            explode(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.type === 0 ? '#10b981' : enemy.type === 1 ? '#a855f7' : '#ec4899');

                            scoreRef.current += 10;
                            setScore(scoreRef.current);
                            if (scoreRef.current % 100 === 0) playCoin();
                        }
                    });
                });

                // Particles
                particlesRef.current.forEach((p, index) => {
                    p.x += p.vx * dt;
                    p.y += p.vy * dt;
                    p.life -= 0.05 * dt;
                    if (p.life <= 0) {
                        particlesRef.current.splice(index, 1);
                        return;
                    }
                    ctx.globalAlpha = p.life;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1.0;

                // Clean up arrays
                bulletsRef.current = bulletsRef.current.filter(b => b.active);
                enemiesRef.current = enemiesRef.current.filter(e => e.active);
            }

            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(requestRef.current);
            window.removeEventListener('resize', resize);
        };
    }, [mode]);

    const handleGameOver = () => {
        playLose();
        setMode('gameover');

        if (scoreRef.current > highScore) {
            setHighScore(scoreRef.current);
            localStorage.setItem('space-shooter-highscore', scoreRef.current.toString());
        }

        const coins = Math.floor(scoreRef.current / 20);
        if (coins > 0) addCoins(coins);
    };

    const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
        if (mode !== 'playing') return;

        let clientX;
        let clientY; // Not used for X movement but good to have

        if ('touches' in e) {
            clientX = e.touches[0].clientX;
        } else {
            // For mouse support if needed
            if ((e as React.MouseEvent).buttons !== 1) return; // Only if clicked
            clientX = (e as React.MouseEvent).clientX;
        }

        if (canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            const x = clientX - rect.left - playerRef.current.width / 2;
            playerRef.current.x = Math.max(0, Math.min(canvasRef.current.width - playerRef.current.width, x));
        }
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="حرب الفضاء"
                gameEmoji="🚀"
                gameColor="from-blue-600 to-slate-900"
                onComplete={() => setMode('menu')}
                tips={[
                    'اضغط لإطلاق النار! 🔥',
                    'حرك إصبعك لتوجيه المركبة 👆',
                    'دمر الكائنات الفضائية! 👽'
                ]}
            />
        );
    }

    // ========== MENU ==========
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Background stars animation via the existing canvas (but simpler CSS stars here for menu would be better or reuse canvas) 
                   For now, we just rely on CSS background */}

                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-50"></div>

                <div className="z-10 text-center space-y-8 animate-slide-up">
                    <div className="space-y-4">
                        <div className="text-8xl mb-2 animate-bounce-subtle">🚀</div>
                        <h1 className="text-5xl font-black text-white drop-shadow-xl bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
                            حرب الفضاء
                        </h1>
                    </div>

                    <div className="card-cartoon bg-slate-800/90 border-slate-700 p-6 max-w-xs mx-auto">
                        <p className="text-lg font-bold text-slate-400 mb-1">أعلى نتيجة</p>
                        <p className="text-4xl font-black text-blue-400">{highScore}</p>
                    </div>

                    <button
                        onClick={startGame}
                        className="btn-primary py-4 px-12 text-2xl shadow-blue-500/50 hover:shadow-blue-500/80 hover:scale-110 transition-transform"
                    >
                        🚀 انطلاق!
                    </button>

                    <Link to="/" className="block mt-4">
                        <button onClick={() => playClick()} className="text-slate-400 hover:text-white transition-colors">
                            العودة للقائمة
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    // ========== GAME OVER ==========
    if (mode === 'gameover') {
        return (
            <div className="min-h-screen bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm z-50 fixed inset-0">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in border-4 border-red-500">
                    <div className="text-6xl mb-4">💥</div>
                    <h2 className="text-3xl font-black mb-2 text-white">انفجار!</h2>

                    <div className="grid grid-cols-2 gap-4 my-6">
                        <div className="bg-slate-800 p-4 rounded-xl">
                            <p className="text-sm text-slate-400">النتيجة</p>
                            <p className="text-3xl font-black text-white">{score}</p>
                        </div>
                        <div className="bg-slate-800 p-4 rounded-xl">
                            <p className="text-sm text-yellow-500 font-bold">الأفضل</p>
                            <p className="text-3xl font-black text-yellow-400">{highScore}</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-xl">
                            🔄 حاول مرة أخرى
                        </button>
                        <Link to="/" onClick={() => playClick()}>
                            <button className="bg-slate-700 hover:bg-slate-600 text-white w-full py-3 rounded-xl font-bold transition-all">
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
            className="fixed inset-0 bg-slate-900 touch-none select-none overflow-hidden"
            onTouchMove={handleTouchMove}
            onMouseMove={handleTouchMove}
            onClick={shoot} // Tap to shoot also
        >
            <canvas
                ref={canvasRef}
                className="block w-full h-full"
            />

            {/* HUD */}
            <div className="absolute top-safe-area left-0 right-0 p-4 pointer-events-none flex justify-between items-start">
                <Link to="/" onClick={() => playClick()} className="pointer-events-auto">
                    <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl backdrop-blur-sm border border-white/50">
                        🏠
                    </button>
                </Link>

                <div className="text-4xl font-black text-white drop-shadow-lg">
                    {score}
                </div>

                <div className="w-10"></div> {/* Spacer */}
            </div>

            <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none opacity-50 text-white text-sm">
                حرك للتوجيه • اضغط للإطلاق
            </div>
        </div>
    );
};

export default SpaceShooterGame;
