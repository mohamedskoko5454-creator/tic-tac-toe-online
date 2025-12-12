/**
 * 2048 Game - New Game
 * 
 * Slide tiles to combine them and reach 2048!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'won' | 'lost';

const SIZE = 4;

const Game2048: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [grid, setGrid] = useState<number[][]>([]);
    const [score, setScore] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('2048-best');
        return saved ? parseInt(saved) : 0;
    });

    const createEmptyGrid = (): number[][] =>
        Array(SIZE).fill(0).map(() => Array(SIZE).fill(0));

    const addRandomTile = (g: number[][]): number[][] => {
        const empty: [number, number][] = [];
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (g[r][c] === 0) empty.push([r, c]);
            }
        }
        if (empty.length === 0) return g;

        const [r, c] = empty[Math.floor(Math.random() * empty.length)];
        const newGrid = g.map(row => [...row]);
        newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
        return newGrid;
    };

    const startGame = useCallback(() => {
        playClick();
        let newGrid = createEmptyGrid();
        newGrid = addRandomTile(newGrid);
        newGrid = addRandomTile(newGrid);
        setGrid(newGrid);
        setScore(0);
        setMode('playing');
    }, []);

    const slideRow = (row: number[]): { newRow: number[]; points: number } => {
        let points = 0;
        // Filter non-zero
        let tiles = row.filter(x => x !== 0);

        // Merge
        for (let i = 0; i < tiles.length - 1; i++) {
            if (tiles[i] === tiles[i + 1]) {
                tiles[i] *= 2;
                points += tiles[i];
                tiles[i + 1] = 0;
            }
        }

        // Filter again and pad
        tiles = tiles.filter(x => x !== 0);
        while (tiles.length < SIZE) tiles.push(0);

        return { newRow: tiles, points };
    };

    const move = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
        if (mode !== 'playing') return;

        let newGrid = grid.map(row => [...row]);
        let totalPoints = 0;
        let moved = false;

        if (direction === 'left') {
            for (let r = 0; r < SIZE; r++) {
                const { newRow, points } = slideRow(newGrid[r]);
                if (JSON.stringify(newGrid[r]) !== JSON.stringify(newRow)) moved = true;
                newGrid[r] = newRow;
                totalPoints += points;
            }
        } else if (direction === 'right') {
            for (let r = 0; r < SIZE; r++) {
                const { newRow, points } = slideRow([...newGrid[r]].reverse());
                const finalRow = newRow.reverse();
                if (JSON.stringify(newGrid[r]) !== JSON.stringify(finalRow)) moved = true;
                newGrid[r] = finalRow;
                totalPoints += points;
            }
        } else if (direction === 'up') {
            for (let c = 0; c < SIZE; c++) {
                const col = newGrid.map(row => row[c]);
                const { newRow, points } = slideRow(col);
                if (JSON.stringify(col) !== JSON.stringify(newRow)) moved = true;
                for (let r = 0; r < SIZE; r++) {
                    newGrid[r][c] = newRow[r];
                }
                totalPoints += points;
            }
        } else if (direction === 'down') {
            for (let c = 0; c < SIZE; c++) {
                const col = newGrid.map(row => row[c]).reverse();
                const { newRow, points } = slideRow(col);
                const finalCol = newRow.reverse();
                if (JSON.stringify(newGrid.map(row => row[c])) !== JSON.stringify(finalCol)) moved = true;
                for (let r = 0; r < SIZE; r++) {
                    newGrid[r][c] = finalCol[r];
                }
                totalPoints += points;
            }
        }

        if (!moved) return;

        playPop();
        newGrid = addRandomTile(newGrid);
        setGrid(newGrid);

        const newScore = score + totalPoints;
        setScore(newScore);

        if (newScore > bestScore) {
            setBestScore(newScore);
            localStorage.setItem('2048-best', newScore.toString());
        }

        // Check for 2048
        for (const row of newGrid) {
            if (row.includes(2048)) {
                playVictory();
                addCoins(50);
                setMode('won');
                return;
            }
        }

        // Check for game over
        if (isGameOver(newGrid)) {
            setMode('lost');
        }
    }, [mode, grid, score, bestScore]);

    const isGameOver = (g: number[][]): boolean => {
        // Check for empty cells
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (g[r][c] === 0) return false;
            }
        }
        // Check for possible merges
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (c < SIZE - 1 && g[r][c] === g[r][c + 1]) return false;
                if (r < SIZE - 1 && g[r][c] === g[r + 1][c]) return false;
            }
        }
        return true;
    };

    // Keyboard controls
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (mode !== 'playing') return;
            switch (e.key) {
                case 'ArrowUp': e.preventDefault(); move('up'); break;
                case 'ArrowDown': e.preventDefault(); move('down'); break;
                case 'ArrowLeft': e.preventDefault(); move('left'); break;
                case 'ArrowRight': e.preventDefault(); move('right'); break;
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [mode, move]);

    // Touch controls
    const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!touchStart) return;
        const dx = e.changedTouches[0].clientX - touchStart.x;
        const dy = e.changedTouches[0].clientY - touchStart.y;

        if (Math.abs(dx) > Math.abs(dy)) {
            if (Math.abs(dx) > 30) {
                move(dx > 0 ? 'right' : 'left');
            }
        } else {
            if (Math.abs(dy) > 30) {
                move(dy > 0 ? 'down' : 'up');
            }
        }
        setTouchStart(null);
    };

    const getTileColor = (value: number): string => {
        const colors: Record<number, string> = {
            0: 'bg-white/10',
            2: 'bg-[#eee4da] text-[#776e65]',
            4: 'bg-[#ede0c8] text-[#776e65]',
            8: 'bg-[#f2b179] text-white',
            16: 'bg-[#f59563] text-white',
            32: 'bg-[#f67c5f] text-white',
            64: 'bg-[#f65e3b] text-white',
            128: 'bg-[#edcf72] text-white shadow-[0_0_10px_#edcf72]',
            256: 'bg-[#edcc61] text-white shadow-[0_0_10px_#edcc61]',
            512: 'bg-[#edc850] text-white shadow-[0_0_15px_#edc850]',
            1024: 'bg-[#edc53f] text-white shadow-[0_0_20px_#edc53f]',
            2048: 'bg-[#edc22e] text-white shadow-[0_0_25px_#edc22e] animate-pulse',
        };
        return colors[value] || 'bg-[#3c3a32] text-white';
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="2048"
                gameEmoji="🔢"
                gameColor="from-yellow-400 to-orange-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'ابدأ من الزاوية! 📐',
                    'حاول بناء تسلسل تنازلي! 📉',
                    'اجمع الأرقام الكبيرة معاً! 🔢',
                ]}
            />
        );
    }

    // Menu
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-[#faf8ef] flex flex-col relative text-[#776e65]">
                <header className="p-4 flex justify-between items-center max-w-md mx-auto w-full">
                    <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#8f7a66] text-white font-bold text-xl hover:bg-[#7f6a56] transition-colors" onClick={() => playClick()}>←</Link>
                    <h1 className="text-3xl font-bold">2048</h1>
                    <div className="w-10" />
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-8">
                    <div className="w-40 h-40 bg-[#edc22e] rounded-xl flex items-center justify-center text-6xl font-bold text-white shadow-xl animate-bounce">
                        2048
                    </div>

                    <div className="text-center space-y-2">
                        <p className="text-xl font-medium">انضم للأرقام لتصل إلى 2048!</p>
                        <p className="text-sm opacity-75">هل يمكنك الفوز؟</p>
                    </div>

                    <div className="bg-[#bbada0] p-4 rounded-xl text-white w-full max-w-xs flex justify-between items-center shadow-inner">
                        <span className="text-sm font-bold uppercase opacity-75">أفضل نتيجة</span>
                        <span className="text-2xl font-bold">{bestScore}</span>
                    </div>

                    <button
                        onClick={startGame}
                        className="w-full max-w-xs py-4 bg-[#8f7a66] hover:bg-[#7f6a56] text-white font-bold text-xl rounded-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
                    >
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // Won / Lost
    if (mode === 'won' || mode === 'lost') {
        const isWin = mode === 'won';
        const coins = Math.floor(score / 50);
        if (isWin || coins > 0) addCoins(coins);

        return (
            <div className="min-h-screen bg-[#faf8ef]/90 flex items-center justify-center p-4 z-50 fixed inset-0">
                <div className="bg-[#bbada0] p-8 rounded-lg shadow-2xl text-center max-w-sm w-full animate-pop-in">
                    <div className="text-6xl mb-4">{isWin ? '🏆' : '😢'}</div>
                    <h2 className="text-4xl font-bold text-white mb-2">{isWin ? 'فوز!' : 'خسارة!'}</h2>
                    <p className="text-xl text-[#eee4da] mb-6 font-bold">{score} نقطة</p>
                    {coins > 0 && <p className="text-yellow-400 mb-6 font-bold flex items-center justify-center gap-2">+{coins} عملة 🪙</p>}

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={startGame}
                            className="flex-1 py-3 bg-[#8f7a66] hover:bg-[#7f6a56] text-white font-bold rounded shadow transition-colors"
                        >
                            🔄 مرة أخرى
                        </button>
                        <button
                            onClick={() => setMode('menu')}
                            className="flex-1 py-3 bg-white text-[#776e65] font-bold rounded shadow hover:bg-gray-100 transition-colors"
                        >
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Playing
    const cellSize = Math.min(80, (window.innerWidth - 64) / SIZE);
    const gap = 8;
    return (
        <div className="min-h-screen bg-[#faf8ef] flex flex-col font-sans" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <header className="p-4 flex justify-between items-center max-w-md mx-auto w-full">
                <div className="flex flex-col">
                    <h1 className="text-4xl font-bold text-[#776e65]">2048</h1>
                    <p className="text-[#776e65] text-sm">انضم للأرقام!</p>
                </div>

                <div className="flex gap-2">
                    <div className="bg-[#bbada0] px-4 py-2 rounded-md text-white text-center min-w-[80px]">
                        <div className="text-xs font-bold uppercase opacity-75">النتيجة</div>
                        <div className="font-bold text-lg">{score}</div>
                    </div>
                    <div className="bg-[#bbada0] px-4 py-2 rounded-md text-white text-center min-w-[80px]">
                        <div className="text-xs font-bold uppercase opacity-75">الأفضل</div>
                        <div className="font-bold text-lg">{bestScore}</div>
                    </div>
                </div>
            </header>

            <div className="flex justify-between items-center px-4 max-w-md mx-auto w-full mb-4">
                <button onClick={() => setMode('menu')} className="text-[#776e65] font-bold underline hover:no-underline">خروج</button>
                <button onClick={startGame} className="bg-[#8f7a66] text-white px-4 py-2 rounded font-bold hover:bg-[#7f6a56]">لعبة جديدة</button>
            </div>

            <main className="flex-1 flex items-start justify-center p-4">
                <div
                    className="bg-[#bbada0] rounded-lg relative touch-none"
                    style={{
                        padding: gap,
                        width: SIZE * cellSize + (SIZE + 1) * gap,
                        height: SIZE * cellSize + (SIZE + 1) * gap,
                    }}
                >
                    {/* Background Grid */}
                    <div
                        className="grid w-full h-full"
                        style={{
                            gridTemplateColumns: `repeat(${SIZE}, 1fr)`,
                            gridTemplateRows: `repeat(${SIZE}, 1fr)`,
                            gap: gap
                        }}
                    >
                        {Array(SIZE * SIZE).fill(null).map((_, i) => (
                            <div key={i} className="bg-[#cdc1b4] rounded-md w-full h-full" />
                        ))}
                    </div>

                    {/* Tiles */}
                    <div className="absolute inset-0" style={{ padding: gap }}>
                        {grid.map((row, r) =>
                            row.map((val, c) => val > 0 && (
                                <div
                                    key={`${r}-${c}-${val}`} // Key tweak for animation might be needed
                                    className={`absolute flex items-center justify-center font-bold rounded-md transition-all duration-100 animate-pop-in ${getTileColor(val)}`}
                                    style={{
                                        width: cellSize,
                                        height: cellSize,
                                        top: r * cellSize + (r) * gap + gap,
                                        left: c * cellSize + (c) * gap + gap,
                                        fontSize: val > 512 ? cellSize * 0.35 : cellSize * 0.5,
                                        zIndex: 10
                                    }}
                                >
                                    {val}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>

            <div className="p-8 text-center text-[#776e65] opacity-75 text-sm">
                استخدم الأسهم أو اسحب للتحرك
            </div>
        </div>
    );
};

export default Game2048;
