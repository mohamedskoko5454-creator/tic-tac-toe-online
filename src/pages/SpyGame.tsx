/**
 * Spy Game - Local Mode Only (Stable Version)
 * 
 * One player is the spy who doesn't know the secret word
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';

interface Player {
    id: string;
    name: string;
    avatar: string;
    isSpy: boolean;
    hasSeenWord: boolean;
    isEliminated: boolean;
}

type GamePhase = 'setup' | 'reveal' | 'discussion' | 'voting' | 'result';

// Categories and words
import { SPY_LOCATIONS } from '../data/wordGamesData';

// Generate CATEGORIES from SPY_LOCATIONS
const CATEGORIES = [
    { name: 'أماكن', emoji: '🏠', words: SPY_LOCATIONS.places },
    { name: 'طعام', emoji: '🍕', words: SPY_LOCATIONS.food },
    { name: 'مهن', emoji: '👨‍⚕️', words: SPY_LOCATIONS.jobs },
    { name: 'حيوانات', emoji: '🦁', words: SPY_LOCATIONS.animals },
    { name: 'رياضة', emoji: '⚽', words: SPY_LOCATIONS.sports },
];

const AVATARS = ['🕵️', '👤', '😎', '🤓', '🎭', '👻', '🤖', '🦸', '🧙', '🥷', '👨‍💼', '👩‍💼'];

const SpyGame: React.FC = () => {
    // Setup
    const [players, setPlayers] = useState<Player[]>([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number>(0);
    const [spyCount, setSpyCount] = useState(1);

    // Game
    const [phase, setPhase] = useState<GamePhase>('setup');
    const [secretWord, setSecretWord] = useState('');
    const [currentRevealIndex, setCurrentRevealIndex] = useState(0);
    const [votes, setVotes] = useState<Record<string, string>>({});
    const [currentVoter, setCurrentVoter] = useState(0);
    const [winner, setWinner] = useState<'spies' | 'players' | null>(null);

    /**
     * Add player
     */
    const addPlayer = () => {
        if (!newPlayerName.trim() || players.length >= 12) return;

        playClick();
        const avatar = AVATARS[players.length % AVATARS.length];
        setPlayers([...players, {
            id: Date.now().toString(),
            name: newPlayerName.trim(),
            avatar,
            isSpy: false,
            hasSeenWord: false,
            isEliminated: false,
        }]);
        setNewPlayerName('');
    };

    /**
     * Remove player
     */
    const removePlayer = (id: string) => {
        playClick();
        setPlayers(players.filter(p => p.id !== id));
    };

    /**
     * Start game
     */
    const startGame = () => {
        if (players.length < 3) return;

        playClick();

        // Choose random word
        const category = CATEGORIES[selectedCategory];
        const word = category.words[Math.floor(Math.random() * category.words.length)];
        setSecretWord(word);

        // Assign spies
        const shuffled = [...players].sort(() => Math.random() - 0.5);
        const spyIndices = new Set<number>();
        while (spyIndices.size < Math.min(spyCount, players.length - 1)) {
            spyIndices.add(Math.floor(Math.random() * players.length));
        }

        const gamePlayers = shuffled.map((p, i) => ({
            ...p,
            isSpy: spyIndices.has(i),
            hasSeenWord: false,
            isEliminated: false,
        }));

        setPlayers(gamePlayers);
        setPhase('reveal');
        setCurrentRevealIndex(0);
    };

    /**
     * Player sees their card
     */
    const revealCard = () => {
        playPop();
        const updated = [...players];
        updated[currentRevealIndex].hasSeenWord = true;
        setPlayers(updated);
    };

    /**
     * Next player reveal
     */
    const nextReveal = () => {
        playClick();
        if (currentRevealIndex < players.length - 1) {
            setCurrentRevealIndex(currentRevealIndex + 1);
        } else {
            setPhase('discussion');
        }
    };

    /**
     * Start voting
     */
    const startVoting = () => {
        playClick();
        setPhase('voting');
        setVotes({});
        setCurrentVoter(0);
    };

    /**
     * Cast vote
     */
    const castVote = (votedId: string) => {
        playClick();
        const voterId = players.filter(p => !p.isEliminated)[currentVoter].id;
        const newVotes = { ...votes, [voterId]: votedId };
        setVotes(newVotes);

        const activePlayers = players.filter(p => !p.isEliminated);
        if (currentVoter < activePlayers.length - 1) {
            setCurrentVoter(currentVoter + 1);
        } else {
            // Count votes
            const voteCounts: Record<string, number> = {};
            Object.values(newVotes).forEach(v => {
                voteCounts[v] = (voteCounts[v] || 0) + 1;
            });

            // Find most voted
            let maxVotes = 0;
            let eliminated = '';
            Object.entries(voteCounts).forEach(([id, count]) => {
                if (count > maxVotes) {
                    maxVotes = count;
                    eliminated = id;
                }
            });

            // Eliminate player
            const updated = players.map(p =>
                p.id === eliminated ? { ...p, isEliminated: true } : p
            );
            setPlayers(updated);

            // Check win condition
            const eliminatedPlayer = updated.find(p => p.id === eliminated);
            const remainingSpies = updated.filter(p => p.isSpy && !p.isEliminated);
            const remainingPlayers = updated.filter(p => !p.isSpy && !p.isEliminated);

            if (eliminatedPlayer?.isSpy && remainingSpies.length === 0) {
                setWinner('players');
                playVictory();
                setPhase('result');
            } else if (remainingPlayers.length <= remainingSpies.length) {
                setWinner('spies');
                playLose();
                setPhase('result');
            } else {
                setPhase('discussion');
            }
        }
    };

    /**
     * Reset game
     */
    const resetGame = () => {
        playClick();
        setPhase('setup');
        setPlayers(players.map(p => ({ ...p, isSpy: false, hasSeenWord: false, isEliminated: false })));
        setVotes({});
        setWinner(null);
    };

    // Setup phase
    if (phase === 'setup') {
        return (
            <div className="min-h-screen bg-background safe-area-inset pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🕵️ الجاسوس</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="text-center mb-6 animate-slide-up">
                        <div className="text-6xl mb-4 animate-bounce-subtle">🕵️</div>
                        <p className="text-muted-foreground text-sm">
                            واحد منكم جاسوس لا يعرف الكلمة السرية!
                        </p>
                    </div>

                    {/* Add player */}
                    <div className="card-cartoon p-4 mb-4">
                        <p className="font-bold mb-3">👥 اللاعبون ({players.length}/12)</p>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newPlayerName}
                                onChange={(e) => setNewPlayerName(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
                                placeholder="اسم اللاعب..."
                                className="game-input flex-1"
                                maxLength={15}
                            />
                            <button onClick={addPlayer} disabled={!newPlayerName.trim()} className="btn-primary px-4">➕</button>
                        </div>
                    </div>

                    {/* Players */}
                    <div className="space-y-2 mb-4">
                        {players.map((player) => (
                            <div key={player.id} className="card-cartoon p-3 flex items-center justify-between animate-slide-up">
                                <div className="flex items-center gap-2">
                                    <span className="text-xl">{player.avatar}</span>
                                    <span className="font-bold">{player.name}</span>
                                </div>
                                <button onClick={() => removePlayer(player.id)} className="text-destructive hover:bg-destructive/20 rounded-full w-8 h-8">✕</button>
                            </div>
                        ))}
                        {players.length === 0 && (
                            <div className="text-center text-muted-foreground py-8">
                                أضف 3 لاعبين على الأقل للبدء
                            </div>
                        )}
                    </div>

                    {/* Category */}
                    <div className="card-cartoon p-4 mb-4">
                        <p className="font-bold mb-3">📁 اختر الفئة:</p>
                        <div className="grid grid-cols-3 gap-2">
                            {CATEGORIES.map((cat, i) => (
                                <button
                                    key={i}
                                    onClick={() => { playClick(); setSelectedCategory(i); }}
                                    className={`p-3 rounded-xl border-2 transition-all ${selectedCategory === i ? 'border-primary bg-primary/20' : 'border-border'
                                        }`}
                                >
                                    <span className="text-2xl block">{cat.emoji}</span>
                                    <span className="text-xs">{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Spy count */}
                    <div className="card-cartoon p-4 mb-6">
                        <p className="font-bold mb-3">🕵️ عدد الجواسيس:</p>
                        <div className="flex justify-center gap-3">
                            {[1, 2, 3].map(n => (
                                <button
                                    key={n}
                                    onClick={() => { playClick(); setSpyCount(n); }}
                                    disabled={n >= players.length}
                                    className={`w-14 h-14 rounded-xl border-2 font-bold text-xl transition-all ${spyCount === n ? 'border-primary bg-primary/20 text-primary' : 'border-border'
                                        } ${n >= players.length ? 'opacity-50' : ''}`}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={startGame}
                        disabled={players.length < 3}
                        className="btn-primary w-full py-4 text-lg disabled:opacity-50"
                    >
                        🚀 ابدأ اللعبة ({players.length} لاعب)
                    </button>

                    {players.length > 0 && players.length < 3 && (
                        <p className="text-center text-muted-foreground text-sm mt-2">
                            أضف {3 - players.length} لاعب/لاعبين آخر
                        </p>
                    )}
                </main>
            </div>
        );
    }

    // Reveal phase
    if (phase === 'reveal') {
        const currentPlayer = players[currentRevealIndex];
        const hasRevealed = currentPlayer.hasSeenWord;

        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto text-center">
                        <h1 className="font-bold text-lg">🃏 توزيع الأدوار</h1>
                        <p className="text-sm text-muted-foreground">{currentRevealIndex + 1} / {players.length}</p>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="text-center">
                        <p className="text-lg mb-4">
                            🙈 أعطِ الجهاز لـ <span className="font-bold text-primary text-xl">{currentPlayer.name}</span>
                        </p>

                        {!hasRevealed ? (
                            <button
                                onClick={revealCard}
                                className="card-cartoon p-10 animate-bounce-subtle hover:scale-105 transition-transform"
                            >
                                <span className="text-7xl block mb-4">🃏</span>
                                <p className="font-bold text-lg">اضغط لرؤية بطاقتك</p>
                            </button>
                        ) : (
                            <div className="card-cartoon p-10 animate-pop-in">
                                {currentPlayer.isSpy ? (
                                    <>
                                        <span className="text-7xl block mb-4">🕵️</span>
                                        <p className="text-3xl font-bold text-destructive mb-2">أنت الجاسوس!</p>
                                        <p className="text-muted-foreground">حاول اكتشاف الكلمة السرية</p>
                                        <p className="text-sm text-muted-foreground mt-2">لا تدع أحداً يشك فيك!</p>
                                    </>
                                ) : (
                                    <>
                                        <span className="text-7xl block mb-4">{CATEGORIES[selectedCategory].emoji}</span>
                                        <p className="text-muted-foreground mb-2">الكلمة السرية:</p>
                                        <p className="text-4xl font-bold text-primary">{secretWord}</p>
                                        <p className="text-sm text-muted-foreground mt-2">لا تخبر أحداً!</p>
                                    </>
                                )}
                            </div>
                        )}

                        {hasRevealed && (
                            <button onClick={nextReveal} className="btn-primary mt-6 px-10 py-4 text-lg">
                                {currentRevealIndex < players.length - 1 ? '← اللاعب التالي' : '🗣️ ابدأ النقاش!'}
                            </button>
                        )}
                    </div>
                </main>
            </div>
        );
    }

    // Discussion phase
    if (phase === 'discussion') {
        const activePlayers = players.filter(p => !p.isEliminated);
        const spiesRemaining = activePlayers.filter(p => p.isSpy).length;

        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <div className="text-center">
                            <p className="text-xs text-muted-foreground">جواسيس</p>
                            <p className="font-bold text-lg">🕵️ {spiesRemaining}</p>
                        </div>
                        <h1 className="font-bold text-lg">🗣️ النقاش</h1>
                        <div className="text-center">
                            <p className="text-xs text-muted-foreground">لاعبين</p>
                            <p className="font-bold text-lg">👥 {activePlayers.length}</p>
                        </div>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="text-center mb-8">
                        <span className="text-7xl block mb-4">💬</span>
                        <h2 className="text-2xl font-bold mb-2">وقت النقاش!</h2>
                        <p className="text-muted-foreground">
                            اسألوا بعضكم أسئلة عن الكلمة السرية<br />
                            وحاولوا اكتشاف الجاسوس!
                        </p>
                    </div>

                    <div className="card-cartoon p-4 mb-6 w-full max-w-sm">
                        <p className="text-center text-sm text-muted-foreground mb-3">أمثلة على الأسئلة:</p>
                        <ul className="text-sm space-y-1 text-muted-foreground">
                            <li>• "صف الشيء بكلمة واحدة"</li>
                            <li>• "هل يمكن أكله/شربه؟"</li>
                            <li>• "ما لونه المعتاد؟"</li>
                        </ul>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 mb-8">
                        {activePlayers.map(player => (
                            <div key={player.id} className="card-cartoon p-3 text-center">
                                <span className="text-3xl block">{player.avatar}</span>
                                <p className="text-sm font-bold mt-1">{player.name}</p>
                            </div>
                        ))}
                    </div>

                    <button onClick={startVoting} className="btn-primary px-10 py-4 text-lg">
                        🗳️ بدء التصويت
                    </button>
                </main>
            </div>
        );
    }

    // Voting phase
    if (phase === 'voting') {
        const activePlayers = players.filter(p => !p.isEliminated);
        const voter = activePlayers[currentVoter];

        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto text-center">
                        <h1 className="font-bold text-lg">🗳️ التصويت</h1>
                        <p className="text-sm text-muted-foreground">{currentVoter + 1} / {activePlayers.length}</p>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="text-center mb-6">
                        <span className="text-5xl block mb-2">{voter.avatar}</span>
                        <p className="text-xl font-bold text-primary mb-2">{voter.name}</p>
                        <p className="text-lg">من تعتقد أنه الجاسوس؟</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
                        {activePlayers.filter(p => p.id !== voter.id).map(player => (
                            <button
                                key={player.id}
                                onClick={() => castVote(player.id)}
                                className="card-cartoon p-4 hover:scale-105 transition-transform active:scale-95"
                            >
                                <span className="text-4xl block mb-2">{player.avatar}</span>
                                <p className="font-bold">{player.name}</p>
                            </button>
                        ))}
                    </div>
                </main>
            </div>
        );
    }

    // Result phase
    return (
        <div className="min-h-screen bg-background safe-area-inset flex flex-col items-center justify-center p-4 pb-24">
            <div className="text-center animate-pop-in">
                <span className="text-9xl block mb-6">
                    {winner === 'players' ? '🎉' : '🕵️'}
                </span>
                <h1 className={`text-4xl font-bold mb-4 ${winner === 'players' ? 'text-success' : 'text-destructive'}`}>
                    {winner === 'players' ? 'فاز المواطنون!' : 'فاز الجواسيس!'}
                </h1>

                <div className="card-cartoon p-6 mb-6">
                    <p className="text-muted-foreground mb-2">الكلمة السرية كانت:</p>
                    <p className="text-3xl font-bold text-primary">{secretWord}</p>
                </div>

                <div className="mb-6">
                    <p className="text-muted-foreground mb-3">الجواسيس كانوا:</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        {players.filter(p => p.isSpy).map(spy => (
                            <span key={spy.id} className="bg-destructive/20 text-destructive px-4 py-2 rounded-full font-bold text-lg flex items-center gap-2">
                                <span>{spy.avatar}</span>
                                <span>{spy.name}</span>
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex gap-4">
                    <button onClick={resetGame} className="btn-primary px-8 py-4 text-lg">
                        🔄 العب مجدداً
                    </button>
                    <Link to="/" onClick={() => playClick()} className="btn-secondary px-8 py-4 text-lg">
                        🏠 الرئيسية
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default SpyGame;
