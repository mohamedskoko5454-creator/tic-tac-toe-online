/**
 * Rock Paper Scissors Game
 * 
 * Play against AI or friends
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playVictory, playLose, playDraw, playPop } from '../services/soundService';
import { useAuth } from '../context/AuthContext';

import GameLoading from '../components/GameLoading';

type Choice = 'rock' | 'paper' | 'scissors' | null;
type Result = 'win' | 'lose' | 'draw' | null;
type GameMode = 'loading' | 'menu' | 'ai' | 'local';

const CHOICES: { id: Choice; emoji: string; name: string; beats: Choice }[] = [
    { id: 'rock', emoji: '✊', name: 'حجر', beats: 'scissors' },
    { id: 'paper', emoji: '✋', name: 'ورقة', beats: 'rock' },
    { id: 'scissors', emoji: '✌️', name: 'مقص', beats: 'paper' },
];

const RPSGame: React.FC = () => {
    const { profile } = useAuth();

    const [mode, setMode] = useState<GameMode>('loading');
    const [playerChoice, setPlayerChoice] = useState<Choice>(null);
    const [opponentChoice, setOpponentChoice] = useState<Choice>(null);
    const [result, setResult] = useState<Result>(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const [scores, setScores] = useState({ player: 0, opponent: 0 });

    // Local mode
    const [player1Choice, setPlayer1Choice] = useState<Choice>(null);
    const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
    const [player1Name, setPlayer1Name] = useState('');
    const [player2Name, setPlayer2Name] = useState('');
    const [showSetup, setShowSetup] = useState(true);

    /**
     * Get winner
     */
    const getResult = (p1: Choice, p2: Choice): Result => {
        if (!p1 || !p2) return null;
        if (p1 === p2) return 'draw';
        const choice = CHOICES.find(c => c.id === p1);
        return choice?.beats === p2 ? 'win' : 'lose';
    };

    /**
     * AI makes choice
     */
    const getAIChoice = (): Choice => {
        const choices: Choice[] = ['rock', 'paper', 'scissors'];
        return choices[Math.floor(Math.random() * 3)];
    };

    /**
     * Handle player choice (AI mode)
     */
    const handleAIChoice = (choice: Choice) => {
        if (isRevealing) return;

        playClick();
        setPlayerChoice(choice);
        setIsRevealing(true);

        // Reveal after animation
        setTimeout(() => {
            const aiChoice = getAIChoice();
            setOpponentChoice(aiChoice);

            const gameResult = getResult(choice, aiChoice);
            setResult(gameResult);

            if (gameResult === 'win') {
                playVictory();
                setScores(s => ({ ...s, player: s.player + 1 }));
            } else if (gameResult === 'lose') {
                playLose();
                setScores(s => ({ ...s, opponent: s.opponent + 1 }));
            } else {
                playDraw();
            }

            setIsRevealing(false);
        }, 1000);
    };

    /**
     * Handle local choice
     */
    const handleLocalChoice = (choice: Choice) => {
        playClick();

        if (currentPlayer === 1) {
            setPlayer1Choice(choice);
            setCurrentPlayer(2);
        } else {
            setOpponentChoice(choice);
            setIsRevealing(true);

            setTimeout(() => {
                const gameResult = getResult(player1Choice, choice);
                setResult(gameResult);

                if (gameResult === 'win') {
                    playVictory();
                    setScores(s => ({ ...s, player: s.player + 1 }));
                } else if (gameResult === 'lose') {
                    playLose();
                    setScores(s => ({ ...s, opponent: s.opponent + 1 }));
                } else {
                    playDraw();
                }

                setPlayerChoice(player1Choice);
                setIsRevealing(false);
            }, 500);
        }
    };

    /**
     * Reset round
     */
    const resetRound = () => {
        playClick();
        setPlayerChoice(null);
        setOpponentChoice(null);
        setPlayer1Choice(null);
        setResult(null);
        setCurrentPlayer(1);
    };

    /**
     * Reset game
     */
    const resetGame = () => {
        resetRound();
        setScores({ player: 0, opponent: 0 });
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="حجر ورقة مقص"
                gameEmoji="✌️"
                gameColor="from-pink-500 to-rose-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'الحجر يكسر المقص! ✊ > ✌️',
                    'المقص يقطع الورقة! ✌️ > ✋',
                    'الورقة تغطي الحجر! ✋ > ✊',
                ]}
            />
        );
    }

    // Menu
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">✊✋✌️ حجر ورقة مقص</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-6xl mb-4 flex justify-center gap-2">
                            <span className="animate-bounce-subtle" style={{ animationDelay: '0s' }}>✊</span>
                            <span className="animate-bounce-subtle" style={{ animationDelay: '0.1s' }}>✋</span>
                            <span className="animate-bounce-subtle" style={{ animationDelay: '0.2s' }}>✌️</span>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">اختر طريقة اللعب</h2>
                    </div>

                    <div className="w-full max-w-sm space-y-4">
                        <button
                            onClick={() => { playClick(); setMode('ai'); }}
                            className="card-cartoon p-6 w-full flex items-center gap-4 hover:scale-105 transition-transform"
                        >
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl shadow-cartoon">
                                🤖
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-lg">ضد الكمبيوتر</h3>
                                <p className="text-sm text-muted-foreground">تحدى الذكاء الاصطناعي</p>
                            </div>
                        </button>

                        <button
                            onClick={() => { playClick(); setMode('local'); setShowSetup(true); }}
                            className="card-cartoon p-6 w-full flex items-center gap-4 hover:scale-105 transition-transform"
                        >
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-3xl shadow-cartoon">
                                👥
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-lg">لاعبين محليين</h3>
                                <p className="text-sm text-muted-foreground">العب مع صديق على نفس الجهاز</p>
                            </div>
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Local setup
    if (mode === 'local' && showSetup) {
        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <button onClick={() => { playClick(); setMode('menu'); }} className="btn-icon">←</button>
                        <h1 className="font-bold">أسماء اللاعبين</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4">
                    <div className="w-full max-w-sm card-cartoon p-6">
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm font-bold mb-2">👤 اللاعب 1</label>
                                <input
                                    type="text"
                                    value={player1Name}
                                    onChange={(e) => setPlayer1Name(e.target.value)}
                                    placeholder="الاسم..."
                                    className="game-input mobile-input"
                                    maxLength={15}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2">👤 اللاعب 2</label>
                                <input
                                    type="text"
                                    value={player2Name}
                                    onChange={(e) => setPlayer2Name(e.target.value)}
                                    placeholder="الاسم..."
                                    className="game-input mobile-input"
                                    maxLength={15}
                                />
                            </div>
                        </div>
                        <button
                            onClick={() => {
                                if (player1Name.trim() && player2Name.trim()) {
                                    playClick();
                                    setShowSetup(false);
                                }
                            }}
                            disabled={!player1Name.trim() || !player2Name.trim()}
                            className="btn-primary w-full"
                        >
                            🚀 ابدأ
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Game screen
    const isLocalWaitingP2 = mode === 'local' && currentPlayer === 2 && !opponentChoice;
    const showResult = result !== null && !isRevealing;

    return (
        <div className="min-h-screen bg-background safe-area-inset flex flex-col">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <button onClick={() => { playClick(); setMode('menu'); resetGame(); }} className="btn-icon">←</button>
                    <div className="text-center">
                        <div className="font-bold">
                            {scores.player} - {scores.opponent}
                        </div>
                    </div>
                    <button onClick={resetGame} className="btn-icon">🔄</button>
                </div>
            </header>

            <main className="flex-1 flex flex-col items-center justify-center p-4">
                {/* Players */}
                <div className="w-full max-w-md flex justify-between items-center mb-8">
                    <div className="text-center">
                        <div className={`w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-4xl shadow-cartoon ${playerChoice ? '' : 'animate-bounce-subtle'}`}>
                            {showResult && playerChoice ? CHOICES.find(c => c.id === playerChoice)?.emoji : '❓'}
                        </div>
                        <p className="font-bold mt-2">{mode === 'ai' ? (profile?.player_name || 'أنت') : player1Name}</p>
                    </div>

                    <div className="text-4xl font-black text-gradient">VS</div>

                    <div className="text-center">
                        <div className={`w-20 h-20 rounded-full bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center text-4xl shadow-cartoon ${isRevealing ? 'animate-spin' : ''}`}>
                            {showResult && opponentChoice ? CHOICES.find(c => c.id === opponentChoice)?.emoji : '❓'}
                        </div>
                        <p className="font-bold mt-2">{mode === 'ai' ? '🤖 AI' : player2Name}</p>
                    </div>
                </div>

                {/* Result */}
                {showResult && (
                    <div className={`text-center mb-6 animate-slide-up p-4 rounded-2xl ${result === 'win' ? 'bg-success/20 text-success' :
                        result === 'lose' ? 'bg-destructive/20 text-destructive' :
                            'bg-accent/20 text-accent'
                        }`}>
                        <span className="text-4xl block mb-2">
                            {result === 'win' ? '🎉' : result === 'lose' ? '😢' : '🤝'}
                        </span>
                        <p className="text-xl font-bold">
                            {result === 'win' ? `${mode === 'ai' ? 'فزت!' : `${player1Name} فاز!`}` :
                                result === 'lose' ? `${mode === 'ai' ? 'خسرت!' : `${player2Name} فاز!`}` :
                                    'تعادل!'}
                        </p>
                    </div>
                )}

                {/* Choices */}
                {!showResult && (
                    <div className="text-center mb-4">
                        <p className="text-lg font-bold mb-4">
                            {mode === 'local' && isLocalWaitingP2
                                ? `🙈 ${player2Name}، اختر!`
                                : mode === 'local'
                                    ? `${player1Name}، اختر!`
                                    : 'اختر!'}
                        </p>
                    </div>
                )}

                <div className="flex gap-4">
                    {CHOICES.map((choice) => (
                        <button
                            key={choice.id}
                            onClick={() => mode === 'ai' ? handleAIChoice(choice.id) : handleLocalChoice(choice.id)}
                            disabled={isRevealing || showResult}
                            className={`w-20 h-20 rounded-2xl bg-card border-4 border-border flex items-center justify-center text-4xl shadow-cartoon hover:scale-110 transition-all ${isRevealing || showResult ? 'opacity-50' : 'hover:border-primary'
                                }`}
                        >
                            {choice.emoji}
                        </button>
                    ))}
                </div>

                {/* Play again */}
                {showResult && (
                    <button
                        onClick={resetRound}
                        className="mt-6 btn-primary px-8 py-3 flex items-center gap-2"
                    >
                        <span>🔄</span> جولة جديدة
                    </button>
                )}
            </main>
        </div>
    );
};

export default RPSGame;

