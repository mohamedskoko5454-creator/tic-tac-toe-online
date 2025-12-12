/**
 * Never Have I Ever Game
 * 
 * Fun party game to discover secrets!
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop } from '../services/soundService';

import { NEVER_HAVE_I_EVER } from '../data/partyGamesData';

// Use the massive dataset instead of the local hardcoded one
const STATEMENTS: string[] = NEVER_HAVE_I_EVER;

interface Player {
    id: string;
    name: string;
    avatar: string;
    score: number;
}

const NeverHaveIEverGame: React.FC = () => {
    const [gameState, setGameState] = useState<'setup' | 'playing' | 'result'>('setup');
    const [players, setPlayers] = useState<Player[]>([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [shuffledStatements, setShuffledStatements] = useState<string[]>([]);
    const [currentResponses, setCurrentResponses] = useState<Record<string, boolean>>({});

    const AVATARS = ['😀', '😎', '🤓', '😊', '🥳', '😇', '🤩', '😋', '🤗', '😜', '🤠', '🥸'];

    const addPlayer = () => {
        if (!newPlayerName.trim() || players.length >= 12) return;

        playPop();
        const newPlayer: Player = {
            id: Date.now().toString(),
            name: newPlayerName.trim(),
            avatar: AVATARS[players.length % AVATARS.length],
            score: 0,
        };
        setPlayers([...players, newPlayer]);
        setNewPlayerName('');
    };

    const removePlayer = (id: string) => {
        playClick();
        setPlayers(players.filter(p => p.id !== id));
    };

    const startGame = () => {
        if (players.length < 2) return;

        playClick();
        const shuffled = [...STATEMENTS].sort(() => Math.random() - 0.5);
        setShuffledStatements(shuffled);
        setCurrentIndex(0);
        setCurrentResponses({});
        setGameState('playing');
    };

    const respondToStatement = (playerId: string, hasNever: boolean) => {
        playClick();
        setCurrentResponses(prev => ({ ...prev, [playerId]: hasNever }));
    };

    const nextStatement = () => {
        // Update scores - players who have done it (said "فعلتها") get a point
        const updatedPlayers = players.map(p => {
            if (currentResponses[p.id]) {
                return { ...p, score: p.score + 1 };
            }
            return p;
        });
        setPlayers(updatedPlayers);

        if (currentIndex >= Math.min(shuffledStatements.length - 1, 14)) {
            setGameState('result');
        } else {
            setCurrentIndex(i => i + 1);
            setCurrentResponses({});
        }
    };

    const resetGame = () => {
        playClick();
        setPlayers(players.map(p => ({ ...p, score: 0 })));
        setGameState('setup');
    };

    // Setup
    if (gameState === 'setup') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-2xl font-bold text-gradient">🙈 لم أفعل قط</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="text-center mb-6 animate-slide-up">
                        <div className="text-6xl mb-4">🙈</div>
                        <h2 className="text-xl font-bold mb-2">لم أفعل قط</h2>
                        <p className="text-muted-foreground text-sm">اكتشف أسرار أصدقائك!</p>
                    </div>

                    {/* Add player */}
                    <div className="card-cartoon p-4 mb-4">
                        <p className="font-bold mb-3">👥 أضف اللاعبين ({players.length}/12)</p>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newPlayerName}
                                onChange={(e) => setNewPlayerName(e.target.value)}
                                placeholder="اسم اللاعب..."
                                className="game-input flex-1"
                                maxLength={15}
                                onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
                            />
                            <button
                                onClick={addPlayer}
                                disabled={!newPlayerName.trim() || players.length >= 12}
                                className="btn-primary px-6"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* Players list */}
                    {players.length > 0 && (
                        <div className="card-cartoon p-4 mb-4">
                            <div className="flex flex-wrap gap-2">
                                {players.map(player => (
                                    <div
                                        key={player.id}
                                        className="flex items-center gap-2 bg-muted px-3 py-2 rounded-full"
                                    >
                                        <span>{player.avatar}</span>
                                        <span className="font-bold">{player.name}</span>
                                        <button
                                            onClick={() => removePlayer(player.id)}
                                            className="text-destructive hover:bg-destructive/20 rounded-full w-5 h-5 flex items-center justify-center"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        onClick={startGame}
                        disabled={players.length < 2}
                        className="btn-primary w-full py-4 text-lg disabled:opacity-50"
                    >
                        🚀 ابدأ اللعبة ({players.length < 2 ? 'أضف لاعبين' : `${players.length} لاعب`})
                    </button>
                </main>
            </div>
        );
    }

    // Result
    if (gameState === 'result') {
        const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto text-center">
                        <h1 className="text-2xl font-bold text-gradient">🏆 النتائج</h1>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="text-center mb-6">
                        <p className="text-lg text-muted-foreground">
                            صاحب أكثر النقاط = عاش أكثر التجارب! 🎉
                        </p>
                    </div>

                    <div className="space-y-3 mb-6">
                        {sortedPlayers.map((player, index) => (
                            <div
                                key={player.id}
                                className={`card-cartoon p-4 flex items-center gap-3 ${index === 0 ? 'ring-2 ring-yellow-500' : ''
                                    }`}
                            >
                                <span className="text-2xl">
                                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                                </span>
                                <span className="text-2xl">{player.avatar}</span>
                                <span className="font-bold flex-1">{player.name}</span>
                                <span className="text-xl font-black text-primary">{player.score}</span>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-3">
                        <button onClick={resetGame} className="btn-primary w-full py-4 text-lg">
                            🔄 لعب مرة أخرى
                        </button>
                        <Link to="/" onClick={() => playClick()}>
                            <button className="btn-secondary w-full py-3">
                                🏠 العودة للرئيسية
                            </button>
                        </Link>
                    </div>
                </main>
            </div>
        );
    }

    // Playing
    const currentStatement = shuffledStatements[currentIndex];
    const allResponded = players.every(p => currentResponses[p.id] !== undefined);

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <button onClick={resetGame} className="btn-icon">←</button>
                    <div className="text-center">
                        <p className="font-bold">{currentIndex + 1}/15</p>
                    </div>
                    <div className="w-10"></div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4">
                {/* Statement */}
                <div className="card-cartoon p-6 mb-6 text-center bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                    <p className="text-xl font-bold">{currentStatement}</p>
                </div>

                {/* Players response */}
                <p className="font-bold mb-3 text-center">من فعلها؟ 🤭</p>
                <div className="grid grid-cols-2 gap-3 mb-6">
                    {players.map(player => {
                        const responded = currentResponses[player.id] !== undefined;
                        const didIt = currentResponses[player.id];

                        return (
                            <div key={player.id} className="card-cartoon p-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xl">{player.avatar}</span>
                                    <span className="font-bold text-sm">{player.name}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => respondToStatement(player.id, true)}
                                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${responded && didIt
                                            ? 'bg-success text-white'
                                            : 'bg-muted hover:bg-success/20'
                                            }`}
                                    >
                                        فعلتها 😏
                                    </button>
                                    <button
                                        onClick={() => respondToStatement(player.id, false)}
                                        className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${responded && !didIt
                                            ? 'bg-primary text-white'
                                            : 'bg-muted hover:bg-primary/20'
                                            }`}
                                    >
                                        لا 😇
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <button
                    onClick={nextStatement}
                    disabled={!allResponded}
                    className="btn-primary w-full py-4 text-lg disabled:opacity-50"
                >
                    {currentIndex >= 14 ? '📊 النتائج' : '➡️ التالي'}
                </button>
            </main>
        </div>
    );
};

export default NeverHaveIEverGame;
