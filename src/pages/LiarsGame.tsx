/**
 * Liars Game (لعبة الكذابين)
 * 
 * A social deduction game where players try to spot the liar
 * One player gets a different word and must pretend
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { LIARS_WORD_PAIRS } from '../data/extendedGameData';

interface Player {
    id: string;
    name: string;
    avatar: string;
    isLiar: boolean;
    hasSeenWord: boolean;
    votes: number;
}

type GamePhase = 'setup' | 'reveal' | 'hideWord' | 'discussion' | 'voting' | 'result';

// Using extended word pairs
const WORD_PAIRS = LIARS_WORD_PAIRS;

const AVATARS = ['😎', '🤓', '😏', '🤔', '😐', '🙄', '😬', '🤨', '😮', '🤗', '😇', '🥸'];

const LiarsGame: React.FC = () => {
    const [players, setPlayers] = useState<Player[]>([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [phase, setPhase] = useState<GamePhase>('setup');
    const [currentWordPair, setCurrentWordPair] = useState<typeof WORD_PAIRS[0] | null>(null);
    const [currentRevealIndex, setCurrentRevealIndex] = useState(0);
    const [timer, setTimer] = useState(60);
    const [currentVoter, setCurrentVoter] = useState(0);
    const [winner, setWinner] = useState<'liar' | 'players' | null>(null);
    const [showingWord, setShowingWord] = useState(false);

    // Add player
    const addPlayer = () => {
        if (!newPlayerName.trim() || players.length >= 12) return;
        playClick();

        setPlayers([...players, {
            id: Date.now().toString(),
            name: newPlayerName.trim(),
            avatar: AVATARS[players.length % AVATARS.length],
            isLiar: false,
            hasSeenWord: false,
            votes: 0,
        }]);
        setNewPlayerName('');
    };

    // Remove player
    const removePlayer = (id: string) => {
        playClick();
        setPlayers(players.filter(p => p.id !== id));
    };

    // Start game
    const startGame = () => {
        if (players.length < 3) return;
        playClick();

        const pair = WORD_PAIRS[Math.floor(Math.random() * WORD_PAIRS.length)];
        setCurrentWordPair(pair);

        const liarIndex = Math.floor(Math.random() * players.length);
        const gamePlayers = players.map((p, i) => ({
            ...p,
            isLiar: i === liarIndex,
            hasSeenWord: false,
            votes: 0,
        }));

        setPlayers(gamePlayers);
        setCurrentRevealIndex(0);
        setShowingWord(false);
        setPhase('reveal');
    };

    // Show word to player
    const showWord = () => {
        playPop();
        setShowingWord(true);
    };

    // Player confirmed seeing word
    const confirmSeen = () => {
        playClick();
        const updated = [...players];
        updated[currentRevealIndex].hasSeenWord = true;
        setPlayers(updated);
        setShowingWord(false);

        if (currentRevealIndex < players.length - 1) {
            setCurrentRevealIndex(currentRevealIndex + 1);
        } else {
            setTimer(90);
            setPhase('discussion');
        }
    };

    // Timer effect
    useEffect(() => {
        if (phase !== 'discussion') return;
        if (timer <= 0) {
            setCurrentVoter(0);
            setPhase('voting');
            return;
        }
        const t = setTimeout(() => setTimer(s => s - 1), 1000);
        return () => clearTimeout(t);
    }, [phase, timer]);

    // Skip to voting
    const skipToVoting = () => {
        playClick();
        setCurrentVoter(0);
        setPhase('voting');
    };

    // Vote
    const voteFor = (votedId: string) => {
        playPop();
        const updated = players.map(p =>
            p.id === votedId ? { ...p, votes: p.votes + 1 } : p
        );
        setPlayers(updated);

        if (currentVoter < players.length - 1) {
            setCurrentVoter(currentVoter + 1);
        } else {
            // Determine winner
            const maxVotes = Math.max(...updated.map(p => p.votes));
            const mostVoted = updated.filter(p => p.votes === maxVotes);

            if (mostVoted.length === 1 && mostVoted[0].isLiar) {
                playVictory();
                setWinner('players');
            } else {
                playLose();
                setWinner('liar');
            }
            setPhase('result');
        }
    };

    // Reset
    const resetGame = () => {
        playClick();
        setPlayers(players.map(p => ({ ...p, isLiar: false, hasSeenWord: false, votes: 0 })));
        setPhase('setup');
        setCurrentWordPair(null);
        setWinner(null);
    };

    // ========== SETUP ==========
    if (phase === 'setup') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🎭 لعبة الكذابين</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="card-cartoon p-4 mb-6 text-center">
                        <h2 className="font-bold text-lg mb-2">🕵️ كيف تلعب؟</h2>
                        <p className="text-sm text-muted-foreground">
                            كل اللاعبين يرون نفس الكلمة ماعدا الكذاب!<br />
                            الكذاب يرى كلمة مختلفة مشابهة ويتظاهر.<br />
                            ناقشوا واكتشفوا الكذاب!
                        </p>
                    </div>

                    <div className="flex gap-2 mb-4">
                        <input
                            type="text"
                            value={newPlayerName}
                            onChange={e => setNewPlayerName(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && addPlayer()}
                            placeholder="اسم اللاعب..."
                            className="flex-1 px-4 py-3 rounded-xl border-2 border-border bg-card focus:border-primary outline-none"
                            maxLength={15}
                        />
                        <button
                            onClick={addPlayer}
                            disabled={!newPlayerName.trim() || players.length >= 12}
                            className="btn-primary px-6 disabled:opacity-50"
                        >
                            ➕
                        </button>
                    </div>

                    <div className="space-y-2 mb-6">
                        {players.length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">
                                أضف 3 لاعبين على الأقل للبدء
                            </p>
                        ) : (
                            players.map((player, i) => (
                                <div
                                    key={player.id}
                                    className="flex items-center gap-3 p-3 bg-card rounded-xl border-2 border-border animate-slide-up"
                                    style={{ animationDelay: `${i * 0.05}s` }}
                                >
                                    <span className="text-2xl">{player.avatar}</span>
                                    <span className="flex-1 font-bold">{player.name}</span>
                                    <button
                                        onClick={() => removePlayer(player.id)}
                                        className="text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 p-2 rounded-lg"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <p className="text-center text-sm text-muted-foreground mb-4">
                        👥 {players.length}/12 لاعب
                    </p>

                    <button
                        onClick={startGame}
                        disabled={players.length < 3}
                        className="btn-primary w-full py-4 text-lg disabled:opacity-50"
                    >
                        🎮 ابدأ اللعبة
                    </button>
                </main>
            </div>
        );
    }

    // ========== REVEAL ==========
    if (phase === 'reveal') {
        const currentPlayer = players[currentRevealIndex];

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full">
                    <p className="text-sm text-muted-foreground mb-2">
                        اللاعب {currentRevealIndex + 1} من {players.length}
                    </p>
                    <div className="text-6xl mb-4">{currentPlayer.avatar}</div>
                    <h2 className="text-2xl font-bold mb-6">{currentPlayer.name}</h2>

                    {!showingWord ? (
                        <>
                            <p className="text-muted-foreground mb-6">
                                أعطِ الجهاز لـ {currentPlayer.name}
                            </p>
                            <button onClick={showWord} className="btn-primary w-full py-4 text-lg">
                                👁️ اضغط لرؤية الكلمة
                            </button>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <div className={`p-6 rounded-2xl ${currentPlayer.isLiar ? 'bg-red-100 dark:bg-red-900/30' : 'bg-primary/20'}`}>
                                <p className="text-sm text-muted-foreground mb-2">
                                    {currentWordPair?.category}
                                </p>
                                <p className="text-4xl font-bold">
                                    {currentPlayer.isLiar ? currentWordPair?.liar : currentWordPair?.common}
                                </p>
                                {currentPlayer.isLiar && (
                                    <p className="text-red-500 mt-3 font-bold animate-pulse">
                                        🤥 أنت الكذاب! تظاهر!
                                    </p>
                                )}
                            </div>
                            <button onClick={confirmSeen} className="btn-primary w-full py-3">
                                ✓ فهمت - التالي
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // ========== DISCUSSION ==========
    if (phase === 'discussion') {
        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;

        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full">
                    <div className="text-6xl mb-4">💬</div>
                    <h2 className="text-2xl font-bold mb-2">وقت النقاش!</h2>
                    <p className="text-muted-foreground mb-6">
                        اسألوا بعضكم وناقشوا لاكتشاف الكذاب
                    </p>

                    <div className={`text-6xl font-bold mb-6 ${timer <= 10 ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
                        {minutes}:{seconds.toString().padStart(2, '0')}
                    </div>

                    <div className="bg-muted p-4 rounded-xl mb-6">
                        <p className="text-sm text-muted-foreground mb-1">الفئة</p>
                        <p className="font-bold text-lg">{currentWordPair?.category}</p>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center mb-6">
                        {players.map(p => (
                            <span key={p.id} className="bg-card px-3 py-1 rounded-full text-sm border">
                                {p.avatar} {p.name}
                            </span>
                        ))}
                    </div>

                    <button onClick={skipToVoting} className="btn-primary w-full py-4">
                        🗳️ انتقل للتصويت
                    </button>
                </div>
            </div>
        );
    }

    // ========== VOTING ==========
    if (phase === 'voting') {
        const voter = players[currentVoter];
        const candidates = players.filter(p => p.id !== voter.id);

        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="bg-card border-b-4 border-border p-4 text-center">
                    <h1 className="text-xl font-bold">🗳️ التصويت</h1>
                    <p className="text-muted-foreground">
                        {voter.avatar} {voter.name} يصوت الآن
                    </p>
                    <p className="text-sm text-primary mt-1">
                        {currentVoter + 1} / {players.length}
                    </p>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <p className="text-center mb-6 text-lg">من هو الكذاب برأيك؟</p>

                    <div className="space-y-3">
                        {candidates.map(player => (
                            <button
                                key={player.id}
                                onClick={() => voteFor(player.id)}
                                className="w-full p-4 bg-card rounded-xl border-2 border-border hover:border-primary hover:bg-primary/10 transition-all flex items-center gap-4"
                            >
                                <span className="text-4xl">{player.avatar}</span>
                                <span className="font-bold text-xl">{player.name}</span>
                            </button>
                        ))}
                    </div>
                </main>
            </div>
        );
    }

    // ========== RESULT ==========
    if (phase === 'result') {
        const liar = players.find(p => p.isLiar)!;

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">
                        {winner === 'players' ? '🎉' : '🤥'}
                    </div>

                    <h2 className="text-2xl font-bold mb-4">
                        {winner === 'players' ? 'اللاعبون فازوا!' : 'الكذاب نجح!'}
                    </h2>

                    <div className="bg-red-100 dark:bg-red-900/30 p-6 rounded-xl mb-6">
                        <p className="text-sm text-muted-foreground mb-2">الكذاب كان:</p>
                        <span className="text-5xl block mb-2">{liar.avatar}</span>
                        <p className="text-xl font-bold">{liar.name}</p>
                    </div>

                    <div className="bg-muted p-4 rounded-xl mb-6">
                        <p className="text-sm text-muted-foreground mb-2">الكلمات:</p>
                        <p>
                            الحقيقية: <span className="text-primary font-bold">{currentWordPair?.common}</span>
                        </p>
                        <p>
                            المزيفة: <span className="text-red-500 font-bold">{currentWordPair?.liar}</span>
                        </p>
                    </div>

                    <div className="mb-6">
                        <p className="text-sm text-muted-foreground mb-2">الأصوات:</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {players.map(p => (
                                <div key={p.id} className={`px-3 py-1 rounded-lg text-sm ${p.isLiar ? 'bg-red-500 text-white' : 'bg-muted'}`}>
                                    {p.avatar} {p.votes}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button onClick={startGame} className="btn-primary flex-1 py-3">
                            🔄 جولة جديدة
                        </button>
                        <button onClick={resetGame} className="btn-secondary flex-1 py-3">
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default LiarsGame;
