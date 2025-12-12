/**
 * Guess Their Answer (خمن جوابهم)
 * 
 * Players answer questions and try to guess what others answered
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';

interface Player {
    id: string;
    name: string;
    avatar: string;
    answer: string;
    score: number;
}

type GamePhase = 'setup' | 'answering' | 'guessing' | 'reveal' | 'roundEnd' | 'final';

const QUESTIONS = [
    'ما هو أكثر طعام تحبه؟',
    'ما هو فيلمك المفضل؟',
    'ما هو لونك المفضل؟',
    'ما هي هوايتك المفضلة؟',
    'ما هو حيوانك المفضل؟',
    'ما هو مكانك المفضل للسفر؟',
    'ما هي رياضتك المفضلة؟',
    'ما هو فصل السنة المفضل لديك؟',
    'ما هو أول شيء تفعله الصبح؟',
    'ما هو أكثر تطبيق تستخدمه؟',
    'ما هو مشروبك المفضل؟',
    'ما هو سر سعادتك؟',
    'ما هو حلمك الكبير؟',
    'ما هو الشيء الذي لا تستغني عنه؟',
    'ما هي نصيحتك للناس؟',
];

const AVATARS = ['😀', '😎', '🤩', '😊', '🤓', '😏', '🥳', '🤗', '😇', '🤠'];

const GuessAnswerGame: React.FC = () => {
    const [players, setPlayers] = useState<Player[]>([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [phase, setPhase] = useState<GamePhase>('setup');
    const [currentQuestion, setCurrentQuestion] = useState('');
    const [answerInput, setAnswerInput] = useState('');
    const [currentAnswerer, setCurrentAnswerer] = useState(0);
    const [currentGuesser, setCurrentGuesser] = useState(0);
    const [currentTarget, setCurrentTarget] = useState(1);
    const [guessInput, setGuessInput] = useState('');
    const [lastGuess, setLastGuess] = useState('');
    const [lastWasCorrect, setLastWasCorrect] = useState(false);
    const [roundNumber, setRoundNumber] = useState(1);
    const [totalRounds, setTotalRounds] = useState(3);
    const [usedQuestions, setUsedQuestions] = useState<number[]>([]);

    // Add player
    const addPlayer = () => {
        if (!newPlayerName.trim() || players.length >= 8) return;
        playClick();
        setPlayers([...players, {
            id: Date.now().toString(),
            name: newPlayerName.trim(),
            avatar: AVATARS[players.length % AVATARS.length],
            answer: '',
            score: 0,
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
        if (players.length < 2) return;
        playClick();
        setRoundNumber(1);
        setUsedQuestions([]);
        setPlayers(players.map(p => ({ ...p, score: 0, answer: '' })));
        startNewRound([]);
    };

    // Start new round
    const startNewRound = (used: number[]) => {
        let qIndex;
        do {
            qIndex = Math.floor(Math.random() * QUESTIONS.length);
        } while (used.includes(qIndex) && used.length < QUESTIONS.length);

        setUsedQuestions([...used, qIndex]);
        setCurrentQuestion(QUESTIONS[qIndex]);
        setPlayers(prev => prev.map(p => ({ ...p, answer: '' })));
        setCurrentAnswerer(0);
        setAnswerInput('');
        setPhase('answering');
    };

    // Submit answer
    const submitAnswer = () => {
        if (!answerInput.trim()) return;
        playPop();

        const updated = [...players];
        updated[currentAnswerer].answer = answerInput.trim();
        setPlayers(updated);
        setAnswerInput('');

        if (currentAnswerer < players.length - 1) {
            setCurrentAnswerer(currentAnswerer + 1);
        } else {
            // Start guessing phase
            setCurrentGuesser(0);
            setCurrentTarget(players.length > 1 ? 1 : 0);
            setPhase('guessing');
        }
    };

    // Submit guess
    const submitGuess = () => {
        if (!guessInput.trim()) return;

        const target = players[currentTarget];
        const guess = guessInput.trim().toLowerCase();
        const answer = target.answer.toLowerCase();

        // Check if similar
        const isCorrect = answer.includes(guess) || guess.includes(answer) ||
            (guess.length > 2 && answer.includes(guess.substring(0, 3)));

        setLastGuess(guessInput);
        setLastWasCorrect(isCorrect);

        if (isCorrect) {
            playVictory();
            const updated = [...players];
            updated[currentGuesser].score += 10;
            setPlayers(updated);
        } else {
            playLose();
        }

        setGuessInput('');
        setPhase('reveal');
    };

    // Next after reveal
    const nextAfterReveal = () => {
        playClick();

        // Find next target for current guesser
        let nextTarget = currentTarget + 1;
        if (nextTarget >= players.length) nextTarget = 0;
        if (nextTarget === currentGuesser) nextTarget++;
        if (nextTarget >= players.length) nextTarget = 0;

        // Check if this guesser is done
        const guessesMade = currentTarget >= currentGuesser
            ? currentTarget - currentGuesser
            : (players.length - currentGuesser) + currentTarget;

        if (guessesMade >= players.length - 1 || nextTarget === currentGuesser) {
            // Move to next guesser
            const nextGuesser = currentGuesser + 1;
            if (nextGuesser >= players.length) {
                // Round finished
                setPhase('roundEnd');
                return;
            }
            setCurrentGuesser(nextGuesser);
            let newTarget = 0;
            if (newTarget === nextGuesser) newTarget++;
            setCurrentTarget(newTarget);
        } else {
            setCurrentTarget(nextTarget);
        }
        setPhase('guessing');
    };

    // Next round
    const nextRound = () => {
        playClick();
        if (roundNumber < totalRounds) {
            setRoundNumber(roundNumber + 1);
            startNewRound(usedQuestions);
        } else {
            setPhase('final');
            addCoins(10);
        }
    };

    // Reset
    const resetGame = () => {
        playClick();
        setPhase('setup');
        setPlayers(players.map(p => ({ ...p, answer: '', score: 0 })));
    };

    // ========== SETUP ==========
    if (phase === 'setup') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">❓ خمن جوابهم</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="card-cartoon p-4 mb-6 text-center">
                        <h2 className="font-bold text-lg mb-2">🎯 كيف تلعب؟</h2>
                        <p className="text-sm text-muted-foreground">
                            كل لاعب يجاوب على سؤال سري<br />
                            ثم اللاعبين يحاولون تخمين إجابات بعض<br />
                            اكسب نقاط لكل تخمين صحيح!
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
                        />
                        <button onClick={addPlayer} disabled={!newPlayerName.trim()} className="btn-primary px-6">
                            ➕
                        </button>
                    </div>

                    <div className="space-y-2 mb-6">
                        {players.map(player => (
                            <div key={player.id} className="flex items-center gap-3 p-3 bg-card rounded-xl border-2 border-border">
                                <span className="text-2xl">{player.avatar}</span>
                                <span className="flex-1 font-bold">{player.name}</span>
                                <button onClick={() => removePlayer(player.id)} className="text-red-500 p-2">✕</button>
                            </div>
                        ))}
                        {players.length === 0 && (
                            <p className="text-center text-muted-foreground py-8">
                                أضف 2 لاعبين على الأقل
                            </p>
                        )}
                    </div>

                    <div className="flex items-center justify-center gap-4 mb-6">
                        <span className="text-sm">عدد الجولات:</span>
                        {[2, 3, 5].map(n => (
                            <button
                                key={n}
                                onClick={() => { playClick(); setTotalRounds(n); }}
                                className={`w-10 h-10 rounded-full font-bold ${totalRounds === n ? 'bg-primary text-white' : 'bg-muted'}`}
                            >
                                {n}
                            </button>
                        ))}
                    </div>

                    <button onClick={startGame} disabled={players.length < 2} className="btn-primary w-full py-4 text-lg">
                        🎮 ابدأ ({players.length} لاعب)
                    </button>
                </main>
            </div>
        );
    }

    // ========== ANSWERING ==========
    if (phase === 'answering') {
        const player = players[currentAnswerer];

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full">
                    <p className="text-sm text-muted-foreground mb-2">الجولة {roundNumber}/{totalRounds}</p>
                    <div className="text-5xl mb-4">{player.avatar}</div>
                    <h2 className="text-xl font-bold mb-6">{player.name}</h2>

                    <div className="bg-primary/20 p-4 rounded-xl mb-6">
                        <p className="font-bold text-lg">{currentQuestion}</p>
                    </div>

                    <input
                        type="text"
                        value={answerInput}
                        onChange={e => setAnswerInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && submitAnswer()}
                        placeholder="جوابك..."
                        className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:border-primary outline-none mb-4 text-center text-lg"
                        autoFocus
                    />

                    <button onClick={submitAnswer} disabled={!answerInput.trim()} className="btn-primary w-full py-3">
                        ✓ تأكيد
                    </button>

                    <p className="text-sm text-muted-foreground mt-4">
                        {currentAnswerer + 1} / {players.length}
                    </p>
                </div>
            </div>
        );
    }

    // ========== GUESSING ==========
    if (phase === 'guessing') {
        const guesser = players[currentGuesser];
        const target = players[currentTarget];

        if (currentGuesser === currentTarget) {
            nextAfterReveal();
            return null;
        }

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full">
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <div className="text-center">
                            <span className="text-4xl">{guesser.avatar}</span>
                            <p className="text-sm font-bold">{guesser.name}</p>
                            <p className="text-xs text-primary">يخمن</p>
                        </div>
                        <span className="text-2xl">➡️</span>
                        <div className="text-center">
                            <span className="text-4xl">{target.avatar}</span>
                            <p className="text-sm font-bold">{target.name}</p>
                        </div>
                    </div>

                    <div className="bg-primary/20 p-4 rounded-xl mb-6">
                        <p className="text-sm text-muted-foreground mb-1">السؤال:</p>
                        <p className="font-bold">{currentQuestion}</p>
                    </div>

                    <p className="text-muted-foreground mb-4">
                        ماذا أجاب {target.name}؟
                    </p>

                    <input
                        type="text"
                        value={guessInput}
                        onChange={e => setGuessInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && submitGuess()}
                        placeholder="تخمينك..."
                        className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:border-primary outline-none mb-4 text-center text-lg"
                        autoFocus
                    />

                    <button onClick={submitGuess} disabled={!guessInput.trim()} className="btn-primary w-full py-3">
                        ✓ تخمين
                    </button>
                </div>
            </div>
        );
    }

    // ========== REVEAL ==========
    if (phase === 'reveal') {
        const target = players[currentTarget];
        const guesser = players[currentGuesser];

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-7xl mb-4">{lastWasCorrect ? '✅' : '❌'}</div>
                    <h2 className="text-2xl font-bold mb-4">
                        {lastWasCorrect ? 'صحيح! 🎉' : 'خطأ!'}
                    </h2>

                    <div className="bg-muted p-4 rounded-xl mb-4">
                        <p className="text-sm text-muted-foreground">تخمينك:</p>
                        <p className="font-bold">{lastGuess}</p>
                    </div>

                    <div className="bg-primary/20 p-4 rounded-xl mb-6">
                        <p className="text-sm text-muted-foreground">جواب {target.name}:</p>
                        <p className="text-xl font-bold text-primary">{target.answer}</p>
                    </div>

                    {lastWasCorrect && (
                        <p className="text-green-500 font-bold mb-4">+10 نقاط لـ {guesser.name}!</p>
                    )}

                    <button onClick={nextAfterReveal} className="btn-primary w-full py-3">
                        ➡️ التالي
                    </button>
                </div>
            </div>
        );
    }

    // ========== ROUND END ==========
    if (phase === 'roundEnd') {
        const sorted = [...players].sort((a, b) => b.score - a.score);

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full">
                    <div className="text-5xl mb-4">📊</div>
                    <h2 className="text-2xl font-bold mb-6">نتائج الجولة {roundNumber}</h2>

                    <div className="space-y-3 mb-6">
                        {sorted.map((player, i) => (
                            <div key={player.id} className={`flex items-center gap-3 p-3 rounded-xl ${i === 0 ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-muted'}`}>
                                <span className="text-2xl">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : player.avatar}</span>
                                <span className="flex-1 font-bold">{player.name}</span>
                                <span className="font-bold text-primary">{player.score}</span>
                            </div>
                        ))}
                    </div>

                    <button onClick={nextRound} className="btn-primary w-full py-4">
                        {roundNumber < totalRounds ? '➡️ الجولة التالية' : '🏆 النتائج النهائية'}
                    </button>
                </div>
            </div>
        );
    }

    // ========== FINAL ==========
    if (phase === 'final') {
        const sorted = [...players].sort((a, b) => b.score - a.score);
        const winner = sorted[0];

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">🏆</div>
                    <h2 className="text-2xl font-bold mb-2">الفائز!</h2>

                    <div className="bg-yellow-100 dark:bg-yellow-900/30 p-6 rounded-xl mb-6">
                        <span className="text-6xl block mb-2">{winner.avatar}</span>
                        <p className="text-2xl font-bold">{winner.name}</p>
                        <p className="text-primary font-bold text-xl">{winner.score} نقطة</p>
                    </div>

                    <div className="space-y-2 mb-6">
                        {sorted.slice(1).map((player, i) => (
                            <div key={player.id} className="flex items-center gap-3 p-2 bg-muted rounded-lg">
                                <span>{i === 0 ? '🥈' : '🥉'}</span>
                                <span className="flex-1">{player.name}</span>
                                <span>{player.score}</span>
                            </div>
                        ))}
                    </div>

                    <p className="text-green-500 mb-4">+10 عملة 🪙</p>

                    <div className="flex gap-4">
                        <button onClick={() => { setRoundNumber(1); startNewRound([]); }} className="btn-primary flex-1 py-3">
                            🔄 لعب جديد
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

export default GuessAnswerGame;
