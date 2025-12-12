/**
 * Truth or Dare Game - Spin the Bottle
 * 
 * Play with friends locally (same device)
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playWhoosh, playPop, playGameStart } from '../services/soundService';
import {
    getRandomQuestion,
    getCategoryInfo,
    SPIN_DURATION,
    Question
} from '../services/truthDareService';
import { useTheme } from '../context/ThemeContext';

type GameMode = 'setup' | 'playing' | 'question';

interface Player {
    id: string;
    name: string;
    emoji: string;
    color: string;
}

const PLAYER_COLORS = [
    'from-red-400 to-pink-500',
    'from-blue-400 to-indigo-500',
    'from-green-400 to-emerald-500',
    'from-yellow-400 to-orange-500',
    'from-purple-400 to-violet-500',
    'from-cyan-400 to-teal-500',
    'from-rose-400 to-red-500',
    'from-lime-400 to-green-500',
    'from-amber-400 to-yellow-500',
    'from-fuchsia-400 to-purple-500',
    'from-sky-400 to-blue-500',
    'from-orange-400 to-red-500',
];

const PLAYER_EMOJIS = ['😀', '😎', '🤩', '😜', '🥳', '😇', '🤪', '😈', '🦊', '🐱', '🦁', '🐸'];

const TruthDareGame: React.FC = () => {
    const { currentTheme } = useTheme();

    // Game state
    const [gameMode, setGameMode] = useState<GameMode>('setup');
    const [players, setPlayers] = useState<Player[]>([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [category, setCategory] = useState<'mild' | 'medium' | 'spicy' | 'all'>('all');

    // Spin state
    const [isSpinning, setIsSpinning] = useState(false);
    const [spinRotation, setSpinRotation] = useState(0);
    const [askerIndex, setAskerIndex] = useState<number | null>(null);
    const [answererIndex, setAnswererIndex] = useState<number | null>(null);

    // Question state
    const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
    const [usedQuestionIds, setUsedQuestionIds] = useState<string[]>([]);
    const [showQuestion, setShowQuestion] = useState(false);

    /**
     * Add a player
     */
    const addPlayer = () => {
        if (!newPlayerName.trim() || players.length >= 12) return;

        playClick();
        const newPlayer: Player = {
            id: Date.now().toString(),
            name: newPlayerName.trim(),
            emoji: PLAYER_EMOJIS[players.length % PLAYER_EMOJIS.length],
            color: PLAYER_COLORS[players.length % PLAYER_COLORS.length],
        };

        setPlayers([...players, newPlayer]);
        setNewPlayerName('');
    };

    /**
     * Remove a player
     */
    const removePlayer = (id: string) => {
        playClick();
        setPlayers(players.filter(p => p.id !== id));
    };

    /**
     * Start game
     */
    const startGame = () => {
        if (players.length < 2) return;

        playGameStart();
        setGameMode('playing');
        setAskerIndex(null);
        setAnswererIndex(null);
    };

    /**
     * Spin the bottle
     */
    const spin = () => {
        if (isSpinning || players.length < 2) return;

        playWhoosh();
        setIsSpinning(true);
        setShowQuestion(false);
        setCurrentQuestion(null);

        // Calculate random rotation
        const extraRotation = 1800 + Math.random() * 720;
        const newRotation = spinRotation + extraRotation;
        setSpinRotation(newRotation);

        // Calculate results
        const finalAngle = newRotation % 360;
        const segmentSize = 360 / players.length;
        const asker = Math.floor(finalAngle / segmentSize) % players.length;
        const answerer = (asker + Math.floor(players.length / 2)) % players.length;

        setTimeout(() => {
            setAskerIndex(asker);
            setAnswererIndex(answerer);
            setIsSpinning(false);
            playPop();
            setGameMode('question');
        }, SPIN_DURATION);
    };

    /**
     * Choose truth or dare
     */
    const chooseType = (type: 'truth' | 'dare') => {
        playClick();
        const question = getRandomQuestion(type, category, usedQuestionIds);
        setCurrentQuestion(question);
        setUsedQuestionIds([...usedQuestionIds, question.id]);
        setShowQuestion(true);
    };

    /**
     * Next round
     */
    const nextRound = () => {
        playClick();
        setGameMode('playing');
        setCurrentQuestion(null);
        setShowQuestion(false);
    };

    /**
     * Back to setup
     */
    const backToSetup = () => {
        playClick();
        setGameMode('setup');
        setAskerIndex(null);
        setAnswererIndex(null);
        setCurrentQuestion(null);
        setShowQuestion(false);
        setSpinRotation(0);
    };

    // Setup screen
    if (gameMode === 'setup') {
        return (
            <div className="min-h-screen bg-background safe-area-inset pb-20">
                <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient flex items-center gap-2">
                            <span>🍾</span> صراحة أو جرأة
                        </h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 pb-8">
                    <div className="text-center mb-6 animate-slide-up">
                        <div className="text-6xl mb-4 animate-bounce-subtle">👥</div>
                        <h2 className="text-2xl font-bold mb-2">أضف اللاعبين</h2>
                        <p className="text-muted-foreground text-sm">2-12 لاعب على نفس الجهاز</p>
                    </div>

                    {/* Add Player */}
                    <div className="card-cartoon p-4 mb-4">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newPlayerName}
                                onChange={(e) => setNewPlayerName(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
                                placeholder="اسم اللاعب..."
                                className="game-input mobile-input flex-1"
                                maxLength={15}
                                disabled={players.length >= 12}
                            />
                            <button
                                onClick={addPlayer}
                                disabled={!newPlayerName.trim() || players.length >= 12}
                                className="btn-primary px-4"
                            >
                                ➕
                            </button>
                        </div>
                    </div>

                    {/* Players List */}
                    <div className="space-y-2 mb-6">
                        {players.map((player, index) => (
                            <div
                                key={player.id}
                                className={`card-cartoon p-3 flex items-center gap-3 animate-slide-up bg-gradient-to-r ${player.color}`}
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <span className="text-2xl">{player.emoji}</span>
                                <span className="flex-1 font-bold text-white">{player.name}</span>
                                <button
                                    onClick={() => removePlayer(player.id)}
                                    className="text-white/70 hover:text-white text-xl"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}

                        {players.length === 0 && (
                            <div className="text-center text-muted-foreground py-8">
                                <span className="text-4xl block mb-2">👥</span>
                                أضف لاعبين للبدء
                            </div>
                        )}
                    </div>

                    {/* Category Selection */}
                    <div className="card-cartoon p-4 mb-6">
                        <p className="font-bold mb-3 text-center">مستوى الأسئلة:</p>
                        <div className="grid grid-cols-4 gap-2">
                            {(['all', 'mild', 'medium', 'spicy'] as const).map((cat) => {
                                const info = cat === 'all'
                                    ? { name: 'الكل', emoji: '🎲', color: 'text-primary' }
                                    : getCategoryInfo(cat);
                                return (
                                    <button
                                        key={cat}
                                        onClick={() => { playClick(); setCategory(cat); }}
                                        className={`p-2 rounded-xl border-2 transition-all ${category === cat
                                            ? 'border-primary bg-primary/20'
                                            : 'border-border hover:border-primary/50'
                                            }`}
                                    >
                                        <span className="text-2xl block">{info.emoji}</span>
                                        <span className={`text-xs font-bold ${info.color}`}>{info.name}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Start Button */}
                    <button
                        onClick={startGame}
                        disabled={players.length < 2}
                        className="btn-primary w-full flex items-center justify-center gap-2 mobile-btn text-lg"
                    >
                        <span>🚀</span> ابدأ اللعبة ({players.length} لاعب)
                    </button>
                </main>
            </div>
        );
    }

    // Playing screen (bottle spin)
    return (
        <div className="min-h-screen bg-background safe-area-inset flex flex-col pb-20">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <button onClick={backToSetup} className="btn-icon">←</button>
                    <h1 className="font-bold flex items-center gap-2">
                        <span>🍾</span> صراحة أو جرأة
                    </h1>
                    <div className="text-sm text-muted-foreground">
                        {players.length} لاعب
                    </div>
                </div>
            </header>

            {/* Main game area */}
            <main className="flex-1 flex flex-col items-center justify-center p-4">
                <div className="w-full max-w-md">
                    {/* Players circle */}
                    <div className="relative w-72 h-72 mx-auto mb-6">
                        {/* Circle background */}
                        <div className="absolute inset-0 rounded-full border-4 border-dashed border-border"></div>

                        {/* Players around the circle */}
                        {players.map((player, index) => {
                            const angle = (index / players.length) * 360 - 90;
                            const radian = angle * (Math.PI / 180);
                            const radius = 120;
                            const x = Math.cos(radian) * radius;
                            const y = Math.sin(radian) * radius;

                            const isAsker = askerIndex === index;
                            const isAnswerer = answererIndex === index;

                            return (
                                <div
                                    key={player.id}
                                    className={`absolute w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-cartoon transition-all duration-300 ${isAsker ? 'ring-4 ring-blue-500 scale-125 z-10' :
                                        isAnswerer ? 'ring-4 ring-red-500 scale-125 z-10' : ''
                                        } bg-gradient-to-br ${player.color}`}
                                    style={{
                                        left: `calc(50% + ${x}px - 28px)`,
                                        top: `calc(50% + ${y}px - 28px)`,
                                    }}
                                    title={player.name}
                                >
                                    {player.emoji}
                                    {isAsker && (
                                        <span className="absolute -top-2 -right-2 text-sm bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                                            ❓
                                        </span>
                                    )}
                                    {isAnswerer && (
                                        <span className="absolute -top-2 -right-2 text-sm bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                                            💬
                                        </span>
                                    )}
                                </div>
                            );
                        })}

                        {/* Bottle in center */}
                        <div
                            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-7xl transition-transform ${isSpinning ? '' : 'hover:scale-110 cursor-pointer'
                                }`}
                            style={{
                                transform: `translate(-50%, -50%) rotate(${spinRotation}deg)`,
                                transition: isSpinning ? `transform ${SPIN_DURATION}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)` : 'none',
                            }}
                            onClick={() => gameMode === 'playing' && !isSpinning && spin()}
                        >
                            🍾
                        </div>
                    </div>

                    {/* Instructions or Results */}
                    {gameMode === 'playing' && askerIndex === null && (
                        <div className="text-center animate-fade-in">
                            <p className="text-lg text-muted-foreground mb-4">
                                اضغط على الزجاجة لتدويرها! 🍾
                            </p>
                            <button
                                onClick={spin}
                                disabled={isSpinning}
                                className="btn-primary px-8 py-4 text-lg flex items-center justify-center gap-2 mx-auto"
                            >
                                {isSpinning ? (
                                    <>
                                        <span className="animate-spin">🌀</span>
                                        جاري التدوير...
                                    </>
                                ) : (
                                    <>
                                        <span>🍾</span>
                                        دوّر الزجاجة!
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {/* Question mode */}
                    {gameMode === 'question' && askerIndex !== null && answererIndex !== null && (
                        <div className="card-cartoon p-6 animate-slide-up">
                            {/* Players involved */}
                            <div className="flex items-center justify-center gap-4 mb-6">
                                <div className="text-center">
                                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${players[askerIndex].color} flex items-center justify-center text-3xl shadow-cartoon mx-auto mb-2`}>
                                        {players[askerIndex].emoji}
                                    </div>
                                    <p className="font-bold text-sm">{players[askerIndex].name}</p>
                                    <p className="text-xs text-blue-500">يسأل</p>
                                </div>

                                <span className="text-3xl">➡️</span>

                                <div className="text-center">
                                    <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${players[answererIndex].color} flex items-center justify-center text-3xl shadow-cartoon mx-auto mb-2`}>
                                        {players[answererIndex].emoji}
                                    </div>
                                    <p className="font-bold text-sm">{players[answererIndex].name}</p>
                                    <p className="text-xs text-red-500">يجيب</p>
                                </div>
                            </div>

                            {/* Truth or Dare choice */}
                            {!showQuestion ? (
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <button
                                        onClick={() => chooseType('truth')}
                                        className="card-cartoon p-4 text-center hover:scale-105 transition-transform bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border-2 border-blue-500/30"
                                    >
                                        <span className="text-4xl block mb-2">🤔</span>
                                        <p className="font-bold">صراحة</p>
                                        <p className="text-xs text-muted-foreground">سؤال صريح</p>
                                    </button>
                                    <button
                                        onClick={() => chooseType('dare')}
                                        className="card-cartoon p-4 text-center hover:scale-105 transition-transform bg-gradient-to-br from-red-500/20 to-orange-500/20 border-2 border-red-500/30"
                                    >
                                        <span className="text-4xl block mb-2">🔥</span>
                                        <p className="font-bold">جرأة</p>
                                        <p className="text-xs text-muted-foreground">تحدي جريء</p>
                                    </button>
                                </div>
                            ) : currentQuestion && (
                                <div className="animate-slide-up">
                                    {/* Question display */}
                                    <div className={`p-4 rounded-xl mb-4 ${currentQuestion.type === 'truth'
                                        ? 'bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border-2 border-blue-500/30'
                                        : 'bg-gradient-to-br from-red-500/20 to-orange-500/20 border-2 border-red-500/30'
                                        }`}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-2xl">
                                                {currentQuestion.type === 'truth' ? '🤔' : '🔥'}
                                            </span>
                                            <span className={`font-bold ${currentQuestion.type === 'truth' ? 'text-blue-500' : 'text-red-500'
                                                }`}>
                                                {currentQuestion.type === 'truth' ? 'صراحة' : 'جرأة'}
                                            </span>
                                            <span className="text-sm text-muted-foreground mr-auto">
                                                {getCategoryInfo(currentQuestion.category).emoji}
                                            </span>
                                        </div>
                                        <p className="text-lg font-bold leading-relaxed">
                                            {currentQuestion.text}
                                        </p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3">
                                        <button
                                            onClick={nextRound}
                                            className="btn-primary flex-1"
                                        >
                                            ✅ تم!
                                        </button>
                                        <button
                                            onClick={() => chooseType(currentQuestion.type === 'truth' ? 'dare' : 'truth')}
                                            className="btn-secondary px-4"
                                            title="تغيير السؤال"
                                        >
                                            🔄
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default TruthDareGame;

