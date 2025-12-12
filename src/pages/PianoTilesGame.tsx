/**
 * Piano Tiles Game (عزف البيانو)
 * 
 * Improved version with better physics, detailed music logic, and smoother gameplay.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playTone, playLose, playVictory, playCoin, playGo } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'gameover';

interface Tile {
    id: number;
    col: number; // 0-3
    y: number;
    clicked: boolean;
    note: number;
    isStart?: boolean;
    color?: string;
}

// "Ode to Joy" Melody (simplified frequencies)
const MELODY = [
    659, 659, 698, 784, 784, 698, 659, 587, 523, 523, 587, 659, 659, 587, 587, // E E F G G F E D C C D E E D D
    659, 659, 698, 784, 784, 698, 659, 587, 523, 523, 587, 659, 587, 523, 523, // E E F G G F E D C C D E D C C
    587, 587, 659, 523, 587, 659, 698, 659, 523, 587, 659, 698, 659, 587, 523, 587, 392, // D D E C D E F E C D E F E D C D G
    659, 659, 698, 784, 784, 698, 659, 587, 523, 523, 587, 659, 587, 523, 523  // E E F G G F E D C C D E D C C
];

const TILE_HEIGHT = 160;
const COLS = 4;
const START_SPEED = 350;

const PianoTilesGame: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [mode, setMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(() => {
        const saved = localStorage.getItem('piano-tiles-highscore');
        return saved ? parseInt(saved) : 0;
    });

    // Game State Refs
    const stateRef = useRef({
        tiles: [] as Tile[],
        speed: START_SPEED,
        score: 0,
        isRunning: false,
        lastTime: 0,
        noteIndex: 0,
        tileIdCounter: 0,
        gameStartedMask: false, // Wait for first tap to start moving
    });

    // Animation Frame Ref
    const requestRef = useRef<number>(0);

    // ========== GAME LOGIC ==========

    const spawnTile = (y: number, isStart = false) => {
        const col = Math.floor(Math.random() * COLS);
        const note = MELODY[stateRef.current.noteIndex % MELODY.length];

        stateRef.current.tiles.push({
            id: stateRef.current.tileIdCounter++,
            col,
            y,
            clicked: false,
            note,
            isStart,
            color: isStart ? '#fbbf24' : '#111827' // Amber-400 or Gray-900
        });

        stateRef.current.noteIndex++;
    };

    const initGame = () => {
        stateRef.current = {
            tiles: [],
            speed: START_SPEED,
            score: 0,
            isRunning: true,
            lastTime: performance.now(),
            noteIndex: 0,
            tileIdCounter: 0,
            gameStartedMask: false,
        };
        setScore(0);

        // Calculate start Y (bottom of screen)
        // We want the Start Tile to be at a comfortable position, say 2/3 down
        const startY = window.innerHeight - TILE_HEIGHT - 100;

        // Spawn Start Tile
        spawnTile(startY, true);

        // Spawn initial buffer above start tile
        for (let i = 1; i < 6; i++) {
            spawnTile(startY - (i * TILE_HEIGHT));
        }
    };

    const startGame = () => {
        playClick();
        initGame();
        setMode('playing');
    };

    const handleTap = (clientX: number, clientY: number) => {
        if (mode !== 'playing' || !stateRef.current.isRunning) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        // Find the "target" tile. 
        // In Piano Tiles, you MUST tap the tiles in order. 
        // So the target is the `lowest` (highest Y value) unclicked tile.
        // Array is pushed top-down? No, we push higher tiles later.
        // Wait, we generate tiles moving UP in Y value (negative to positive technically if 0 is top)
        // In our coord system: 0 is top, Height is bottom.
        // Tiles move DOWN (y increases).
        // So the tile with the LARGEST y (closest to bottom) is the first one to click.

        // Let's sort just to be safe, though our push order + movement preserves order usually.
        // Filter out clicked ones.
        const unclickedTiles = stateRef.current.tiles.filter(t => !t.clicked);

        if (unclickedTiles.length === 0) return; // Should not happen if we spawn correctly

        // Sort by Y descending (largest Y first)
        unclickedTiles.sort((a, b) => b.y - a.y);
        const targetTile = unclickedTiles[0];

        const colWidth = canvas.width / COLS;
        const tapCol = Math.floor(clientX / colWidth);

        // Check Hit
        // 1. Correct Column?
        // 2. Vertical Hitbox? (Usually forgiving in these games, as long as it's "on screen" or close to the "line")
        // But let's check if the tap Y is somewhat reasonable relative to the tile? 
        // Classic mode: You can tap anywhere in the column as long as it's the bottom-most tile.
        // But if you tap a white tile (wrong column) at the SAME height, you lose.

        // Let's verify we didn't tap "too high" skipping the bottom tile.
        // If I tap Row 2 while Row 1 is still there -> Fail.

        const isHit = tapCol === targetTile.col;

        // Verify Y range? 
        // If the tile is way off screen (bottom), it's already Game Over by the loop.
        // If the tile is way off screen (top), we can't click it.
        // Let's assume if it's visible, it's clickable.

        // WAIT: What if I tap empty space next to the target tile? -> GAME OVER.
        // So any tap that is NOT the target tile is a GAME OVER.
        // Exception: If I tap slightly below the tile range but in the correct column?
        // Let's be strict: If correct column AND it is the bottom-most tile -> Success.
        // Else -> Fail.

        if (isHit) {
            // SUCCESS
            targetTile.clicked = true;
            targetTile.color = '#10b981'; // Green success color briefly / or gray

            // Audio
            playTone(targetTile.note, 0.15, 'triangle', 0.3);

            // Score
            stateRef.current.score++;
            setScore(stateRef.current.score);

            // Speed up
            stateRef.current.speed += 2;

            // Start movement on first tap
            if (!stateRef.current.gameStartedMask) {
                stateRef.current.gameStartedMask = true;
                playGo();
            }

            // Coin reward
            if (stateRef.current.score % 20 === 0) playCoin();

        } else {
            // FAILED (Tapped white space or wrong column)
            handleGameOver(tapCol, clientY);
        }
    };

    const handleGameOver = (failCol?: number, failY?: number) => {
        stateRef.current.isRunning = false;
        playLose();
        setMode('gameover');

        if (stateRef.current.score > highScore) {
            setHighScore(stateRef.current.score);
            localStorage.setItem('piano-tiles-highscore', stateRef.current.score.toString());
        }

        const coins = Math.floor(stateRef.current.score / 10);
        if (coins > 0) addCoins(coins);
    };

    // Main Loop
    useEffect(() => {
        if (mode !== 'playing') return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Resize handler
        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            // Re-render immediately to avoid flicker? 
            // The loop will handle it.
        };
        resize(); // Initial sizing
        // We don't attach listener to avoid complex state reset, just relying on CSS size usually fits, 
        // but for canvas logical size matching pixel size:
        window.addEventListener('resize', resize);

        const loop = (time: number) => {
            if (!stateRef.current.isRunning) return;

            const dt = (time - stateRef.current.lastTime) / 1000;
            stateRef.current.lastTime = time;

            // Logic
            if (stateRef.current.gameStartedMask) {
                // Move tiles down
                stateRef.current.tiles.forEach(t => {
                    t.y += stateRef.current.speed * dt;
                });

                // Spawn new tiles
                // Find the highest tile (lowest Y)
                // Note: Coordinates: 0 is top. So lowest Y is physically higher on screen.
                let topTileY = 9999;
                if (stateRef.current.tiles.length > 0) {
                    // small optimization: usually last added is top-most
                    topTileY = stateRef.current.tiles[stateRef.current.tiles.length - 1].y;
                }

                // If top tile has moved down enough, spawn new one above it
                if (topTileY > -TILE_HEIGHT) {
                    spawnTile(topTileY - TILE_HEIGHT);
                }

                // Check missed tiles (Game Over)
                const missed = stateRef.current.tiles.some(t => {
                    return !t.clicked && t.y > canvas.height;
                });

                if (missed) {
                    handleGameOver();
                    return;
                }
            }

            // Clean up old tiles
            if (stateRef.current.tiles.length > 20) {
                const t = stateRef.current.tiles[0];
                if (t.clicked && t.y > canvas.height + 200) {
                    stateRef.current.tiles.shift();
                }
            }

            // Draw
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Grid Lines
            const colWidth = canvas.width / COLS;
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 1; i < COLS; i++) {
                ctx.moveTo(i * colWidth, 0);
                ctx.lineTo(i * colWidth, canvas.height);
            }
            ctx.stroke();

            // Draw Tiles
            stateRef.current.tiles.forEach(t => {
                // If clicked, we can show effect or just gray
                let fill = t.color || '#000';
                if (t.clicked) {
                    // Fade out or gray
                    fill = 'rgba(200, 200, 200, 0.5)';
                }

                ctx.fillStyle = fill;
                // Add slight padding for aesthetics
                const padding = 2;
                ctx.fillRect(t.col * colWidth + padding, t.y + padding, colWidth - padding * 2, TILE_HEIGHT - padding * 2);

                // Bevel effect / border
                // ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                // ctx.strokeRect(t.col * colWidth + padding, t.y + padding, colWidth - padding*2, TILE_HEIGHT - padding*2);

                if (t.isStart && !t.clicked) {
                    ctx.fillStyle = '#fff';
                    ctx.font = 'bold 30px system-ui';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('ابدأ', t.col * colWidth + colWidth / 2, t.y + TILE_HEIGHT / 2);

                    // Pulse effect
                    ctx.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(time / 200) * 0.2})`;
                    ctx.fillText('ابدأ', t.col * colWidth + colWidth / 2, t.y + TILE_HEIGHT / 2);
                }
            });

            // "Finish Line" / Danger Zone hint?
            const dangerY = canvas.height - TILE_HEIGHT / 2;
            // ctx.fillStyle = 'rgba(255, 0, 0, 0.05)';
            // ctx.fillRect(0, dangerY, canvas.width, canvas.height - dangerY);

            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(requestRef.current);
            window.removeEventListener('resize', resize);
        };
    }, [mode]);


    // Input Handlers
    const handleMouse = (e: React.MouseEvent) => {
        handleTap(e.clientX, e.clientY);
    };

    const handleTouch = (e: React.TouchEvent) => {
        // Prevent default zoom/scroll
        // e.preventDefault(); // Might block scroll on other elements if not careful, handled by CSS mostly
        const touch = e.touches[0];
        handleTap(touch.clientX, touch.clientY);
    };

    // ========== RENDER ==========

    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="عزف البيانو"
                gameEmoji="🎹"
                gameColor="from-slate-800 to-black"
                onComplete={() => setMode('menu')}
                tips={[
                    'لا تضغط على الأبيض! ⬜',
                    'اضغط الأسود للموسيقى! ⬛',
                    'اسرع كلما تقدمت! ⚡'
                ]}
            />
        );
    }

    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
                <div className="text-center space-y-8 animate-slide-up w-full max-w-sm">
                    <div className="space-y-4">
                        <div className="text-9xl mb-4 animate-bounce-subtle">🎹</div>
                        <h1 className="text-4xl font-black text-slate-800">
                            بيانو تايلز
                        </h1>
                        <p className="text-slate-500 font-medium">أفضل لعبة موسيقية</p>
                    </div>

                    <div className="bg-white border-2 border-slate-200 p-6 rounded-3xl shadow-xl transform rotate-1 hover:rotate-0 transition-transform">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">أفضل نتيجة</p>
                        <p className="text-5xl font-black text-slate-800">{highScore}</p>
                    </div>

                    <button
                        onClick={startGame}
                        className="btn-primary w-full py-5 text-2xl shadow-slate-900/20 bg-slate-900 hover:bg-black text-white rounded-2xl"
                    >
                        ▶️ ابدأ العزف
                    </button>

                    <Link to="/" className="block">
                        <button onClick={() => playClick()} className="w-full py-3 text-slate-400 hover:text-slate-600 font-bold">
                            العودة للقائمة
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    if (mode === 'gameover') {
        return (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-3xl p-8 text-center max-w-sm w-full animate-pop-in shadow-2xl border-4 border-red-500">
                    <div className="text-7xl mb-4 text-red-500">🎻</div>
                    <h2 className="text-3xl font-black mb-2 text-slate-800">نشاز!</h2>
                    <p className="text-slate-500 mb-6">لقد ضغطت على المكان الخاطئ</p>

                    <div className="grid grid-cols-2 gap-4 my-6">
                        <div className="bg-slate-100 p-4 rounded-2xl">
                            <p className="text-xs text-slate-500 uppercase font-bold">نقاطك</p>
                            <p className="text-4xl font-black text-slate-800">{score}</p>
                        </div>
                        <div className="bg-yellow-50 p-4 rounded-2xl">
                            <p className="text-xs text-yellow-600 uppercase font-bold">الأفضل</p>
                            <p className="text-4xl font-black text-yellow-500">{highScore}</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={startGame} className="w-full py-4 rounded-xl font-bold text-xl bg-slate-900 text-white hover:bg-black transition-colors shadow-lg">
                            🔄 حاول مرة أخرى
                        </button>
                        <Link to="/" onClick={() => playClick()}>
                            <button className="w-full py-3 rounded-xl font-bold bg-slate-100 text-slate-600 hover:bg-slate-200">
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
            onMouseDown={handleMouse}
            onTouchStart={handleTouch}
        >
            <canvas
                ref={canvasRef}
                className="block w-full h-full"
            />

            {/* Score HUD */}
            <div className="absolute top-8 left-0 right-0 pointer-events-none flex flex-col items-center">
                <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-blue-500 to-cyan-400 drop-shadow-md" style={{ WebkitTextStroke: '1px rgba(0,0,0,0.1)' }}>
                    {score}
                </div>
                {!stateRef.current.gameStartedMask && (
                    <div className="mt-4 bg-black/50 text-white px-4 py-2 rounded-full backdrop-blur font-bold text-sm animate-pulse">
                        اضغط على "ابدأ" للبدء
                    </div>
                )}
            </div>

            <Link to="/" onClick={() => playClick()} className="absolute top-4 left-4 z-10 pointer-events-auto">
                <button className="w-10 h-10 bg-black/10 hover:bg-black/20 rounded-full flex items-center justify-center text-xl transition-colors">
                    🏠
                </button>
            </Link>
        </div>
    );
};

export default PianoTilesGame;
