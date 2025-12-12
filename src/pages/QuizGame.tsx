/**
 * Quiz Game Page
 * 
 * Trivia game with multiple modes inspired by KickBrain & Sporcle Party
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playVictory, playLose, playPop, playGameStart, playCoin } from '../services/soundService';
import {
    getRandomQuestions,
    QuizQuestion
} from '../data/quizQuestions';
import { addCoins, getTotalCoins } from '../services/dailyChallengesService';

type GameMode = 'menu' | 'category' | 'playing' | 'result';
type QuizMode = 'classic' | 'speed' | 'betting';

interface GameState {
    questions: QuizQuestion[];
    currentIndex: number;
    score: number;
    correctCount: number;
    timeLeft: number;
    streak: number;
    bet: number;
}

const INITIAL_STATE: GameState = {
    questions: [],
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    timeLeft: 15,
    streak: 0,
    bet: 5,
};

const QUIZ_CATEGORIES = [
    { id: 'علوم', name: 'علوم', emoji: '🔬' },
    { id: 'جغرافيا', name: 'جغرافيا', emoji: '🌍' },
    { id: 'تاريخ', name: 'تاريخ', emoji: '📜' },
    { id: 'رياضة', name: 'رياضة', emoji: '⚽' },
    { id: 'ثقافة', name: 'ثقافة', emoji: '📚' },
    { id: 'تقنية', name: 'تقنية', emoji: '💻' }
];

const QuizGame: React.FC = () => {
    const [gameMode, setGameMode] = useState<GameMode>('menu');
    const [quizMode, setQuizMode] = useState<QuizMode>('classic');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [game, setGame] = useState<GameState>(INITIAL_STATE);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [coins, setCoins] = useState(0);

    useEffect(() => {
        setCoins(getTotalCoins());
    }, []);

    // Timer for speed mode
    useEffect(() => {
        if (gameMode !== 'playing' || quizMode !== 'speed' || showResult) return;
        if (game.timeLeft <= 0) {
            handleAnswer(-1); // Time's up
            return;
        }

        const timer = setTimeout(() => {
            setGame(g => ({ ...g, timeLeft: g.timeLeft - 1 }));
        }, 1000);

        return () => clearTimeout(timer);
    }, [gameMode, quizMode, game.timeLeft, showResult]);

    /**
     * Start new game
     */
    const startGame = () => {
        playGameStart();
        const category = selectedCategory === 'all' ? undefined : selectedCategory;
        const questions = getRandomQuestions(10, category);

        setGame({
            ...INITIAL_STATE,
            questions,
            timeLeft: quizMode === 'speed' ? 10 : 15,
        });
        setGameMode('playing');
        setSelectedAnswer(null);
        setShowResult(false);
    };

    /**
     * Handle answer selection
     */
    const handleAnswer = (answerIndex: number) => {
        if (showResult) return;

        setSelectedAnswer(answerIndex);
        setShowResult(true);

        const currentQ = game.questions[game.currentIndex];
        const isCorrect = answerIndex === currentQ.correct;

        // Calculate points
        let pointsEarned = 0;
        let newStreak = game.streak;
        let newCorrectCount = game.correctCount;

        if (isCorrect) {
            playPop();
            newCorrectCount += 1;
            newStreak += 1;

            // Base points + streak bonus + betting bonus
            const basePoints = 10;
            const streakBonus = Math.min(newStreak - 1, 5) * 2; // Max +10 from streak
            const betMultiplier = quizMode === 'betting' ? game.bet / 5 : 1;

            pointsEarned = Math.round((basePoints + streakBonus) * betMultiplier);

            if (quizMode === 'speed') {
                // Bonus for remaining time
                pointsEarned += game.timeLeft;
            }
        } else {
            playLose();
            newStreak = 0;

            // In betting mode, lose bet points
            if (quizMode === 'betting') {
                pointsEarned = -game.bet;
            }
        }

        // Update game state immediately
        setGame(g => ({
            ...g,
            score: Math.max(0, g.score + pointsEarned),
            correctCount: newCorrectCount,
            streak: newStreak,
        }));

        // Next question after delay
        setTimeout(() => {
            const nextIndex = game.currentIndex + 1;

            if (nextIndex >= game.questions.length) {
                // Game finished - use updated values
                const finalScore = Math.max(0, game.score + pointsEarned);
                const earnedCoins = Math.floor(finalScore / 10);

                if (earnedCoins > 0) {
                    addCoins(earnedCoins);
                    setCoins(getTotalCoins());
                    playCoin();
                }

                if (newCorrectCount >= 7) {
                    playVictory();
                }

                setGameMode('result');
            } else {
                setGame(g => ({
                    ...g,
                    currentIndex: nextIndex,
                    timeLeft: quizMode === 'speed' ? 10 : 15,
                    bet: 5,
                }));
                setSelectedAnswer(null);
                setShowResult(false);
            }
        }, 1500);
    };

    /**
     * Set bet amount
     */
    const setBet = (amount: number) => {
        playClick();
        setGame(g => ({ ...g, bet: amount }));
    };

    const currentQuestion = game.questions[game.currentIndex];
    const progress = game.questions.length > 0
        ? ((game.currentIndex) / game.questions.length) * 100
        : 0;

    // Menu screen
    if (gameMode === 'menu') {
        return (
            <div className="min-h-screen bg-background pb-20">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-2xl font-bold text-gradient">🧠 اختبر معلوماتك</h1>
                        <div className="flex items-center gap-1 bg-yellow-500/20 text-yellow-600 px-3 py-1.5 rounded-full font-bold">
                            <span>🪙</span>
                            <span>{coins}</span>
                        </div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-6xl mb-4 animate-bounce-subtle">🧠</div>
                        <h2 className="text-2xl font-bold mb-2">اختر وضع اللعب</h2>
                    </div>

                    <div className="space-y-4">
                        {/* Classic Mode */}
                        <button
                            onClick={() => { playClick(); setQuizMode('classic'); setGameMode('category'); }}
                            className="card-cartoon p-5 w-full flex items-center gap-4 hover:scale-105 transition-transform"
                        >
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-3xl shadow-cartoon">
                                📚
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-xl">الوضع الكلاسيكي</h3>
                                <p className="text-muted-foreground">أجب على 10 أسئلة واجمع النقاط</p>
                            </div>
                        </button>

                        {/* Speed Mode */}
                        <button
                            onClick={() => { playClick(); setQuizMode('speed'); setGameMode('category'); }}
                            className="card-cartoon p-5 w-full flex items-center gap-4 hover:scale-105 transition-transform"
                        >
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-3xl shadow-cartoon">
                                ⚡
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-xl">وضع السرعة</h3>
                                <p className="text-muted-foreground">10 ثواني فقط لكل سؤال!</p>
                            </div>
                        </button>

                        {/* Betting Mode */}
                        <button
                            onClick={() => { playClick(); setQuizMode('betting'); setGameMode('category'); }}
                            className="card-cartoon p-5 w-full flex items-center gap-4 hover:scale-105 transition-transform"
                        >
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl shadow-cartoon">
                                🎲
                            </div>
                            <div className="text-right flex-1">
                                <h3 className="font-bold text-xl">وضع المراهنة</h3>
                                <p className="text-muted-foreground">راهن على ثقتك بالإجابة!</p>
                            </div>
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // Category selection
    if (gameMode === 'category') {
        return (
            <div className="min-h-screen bg-background pb-20">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <button onClick={() => { playClick(); setGameMode('menu'); }} className="btn-icon">←</button>
                        <h1 className="text-2xl font-bold">اختر الفئة</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4">
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        {/* All categories */}
                        <button
                            onClick={() => { playClick(); setSelectedCategory('all'); }}
                            className={`card-cartoon p-4 text-center transition-all ${selectedCategory === 'all' ? 'ring-2 ring-primary scale-105' : ''
                                }`}
                        >
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl shadow-cartoon mx-auto mb-2">
                                🎲
                            </div>
                            <p className="font-bold">الكل</p>
                        </button>

                        {/* Individual categories */}
                        {QUIZ_CATEGORIES.map((info) => (
                            <button
                                key={info.id}
                                onClick={() => { playClick(); setSelectedCategory(info.id); }}
                                className={`card-cartoon p-4 text-center transition-all ${selectedCategory === info.id ? 'ring-2 ring-primary scale-105' : ''
                                    }`}
                            >
                                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-3xl shadow-cartoon mx-auto mb-2`}>
                                    {info.emoji}
                                </div>
                                <p className="font-bold">{info.name}</p>
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={startGame}
                        className="btn-primary w-full py-4 text-xl flex items-center justify-center gap-2"
                    >
                        <span>🚀</span> ابدأ اللعبة!
                    </button>
                </main>
            </div>
        );
    }

    // Playing screen
    if (gameMode === 'playing' && currentQuestion) {
        const categoryInfo = QUIZ_CATEGORIES.find(c => c.id === currentQuestion.category) || { name: 'عام', emoji: '🎲' };

        return (
            <div className="min-h-screen bg-background pb-20 flex flex-col">
                {/* Header - Fixed */}
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xl">{categoryInfo.emoji}</span>
                                <span className="font-bold">{game.currentIndex + 1}/{game.questions.length}</span>
                            </div>

                            {quizMode === 'speed' && (
                                <div className={`font-bold text-xl ${game.timeLeft <= 3 ? 'text-destructive animate-pulse' : ''}`}>
                                    ⏱️ {game.timeLeft}
                                </div>
                            )}

                            <div className="font-bold text-xl text-primary">
                                🏆 {game.score}
                            </div>
                        </div>

                        {/* Progress bar */}
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                        {/* Streak */}
                        {game.streak >= 2 && (
                            <div className="text-center mt-2">
                                <span className="font-bold text-orange-500">
                                    🔥 سلسلة {game.streak}!
                                </span>
                            </div>
                        )}
                    </div>
                </header>

                {/* Question */}
                <main className="flex-1 flex flex-col max-w-md mx-auto w-full p-4">
                    {/* Betting UI */}
                    {quizMode === 'betting' && !showResult && (
                        <div className="card-cartoon p-4 mb-4 animate-slide-up">
                            <p className="font-bold text-center mb-3">راهن بكم نقطة؟</p>
                            <div className="flex justify-center gap-3">
                                {[1, 5, 10, 20].map(amount => (
                                    <button
                                        key={amount}
                                        onClick={() => setBet(amount)}
                                        className={`px-5 py-3 rounded-xl font-bold text-lg transition-all ${game.bet === amount
                                            ? 'bg-primary text-white scale-110'
                                            : 'bg-muted'
                                            }`}
                                    >
                                        {amount}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Question card */}
                    <div className="card-cartoon p-6 mb-6 animate-slide-up">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="px-3 py-1 rounded-lg font-bold bg-gradient-to-r from-primary to-accent text-white">
                                {categoryInfo.name}
                            </span>
                            <span className="px-3 py-1 rounded-lg font-bold bg-blue-100 text-blue-700">
                                10 نقاط
                            </span>
                        </div>

                        <h2 className="text-xl font-bold leading-relaxed">
                            {currentQuestion.question}
                        </h2>
                    </div>

                    {/* Answers */}
                    <div className="grid grid-cols-1 gap-3 flex-1">
                        {currentQuestion.options.map((answer, index) => {
                            let buttonClass = 'card-cartoon p-4 text-center font-bold text-lg transition-all';

                            if (showResult) {
                                if (index === currentQuestion.correct) {
                                    buttonClass += ' bg-success/20 border-2 border-success';
                                } else if (index === selectedAnswer && selectedAnswer !== currentQuestion.correct) {
                                    buttonClass += ' bg-destructive/20 border-2 border-destructive';
                                } else {
                                    buttonClass += ' opacity-50';
                                }
                            } else {
                                buttonClass += ' hover:scale-[1.02] hover:bg-primary/10';
                            }

                            return (
                                <button
                                    key={index}
                                    onClick={() => handleAnswer(index)}
                                    disabled={showResult}
                                    className={buttonClass}
                                >
                                    <span className="text-muted-foreground ml-2">{['أ', 'ب', 'ج', 'د'][index]}.</span>
                                    {answer}
                                    {showResult && index === currentQuestion.correct && (
                                        <span className="mr-2 text-success">✓</span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </main>
            </div>
        );
    }

    // Result screen
    if (gameMode === 'result') {
        const percentage = Math.round((game.correctCount / game.questions.length) * 100);
        const earnedCoins = Math.floor(game.score / 10);

        let resultEmoji = '😢';
        let resultText = 'حاول مرة أخرى!';

        if (percentage >= 90) {
            resultEmoji = '🏆';
            resultText = 'عبقري!';
        } else if (percentage >= 70) {
            resultEmoji = '🎉';
            resultText = 'ممتاز!';
        } else if (percentage >= 50) {
            resultEmoji = '👍';
            resultText = 'جيد!';
        }

        return (
            <div className="min-h-screen bg-background pb-20 flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-7xl mb-4">{resultEmoji}</div>
                    <h2 className="text-3xl font-bold mb-2">{resultText}</h2>

                    <div className="grid grid-cols-3 gap-4 my-6">
                        <div className="text-center">
                            <p className="text-3xl font-black text-primary">{game.score}</p>
                            <p className="text-muted-foreground">النقاط</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-success">{game.correctCount}/{game.questions.length}</p>
                            <p className="text-muted-foreground">صحيح</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black">{percentage}%</p>
                            <p className="text-muted-foreground">النسبة</p>
                        </div>
                    </div>

                    {earnedCoins > 0 && (
                        <div className="bg-yellow-500/20 text-yellow-600 p-4 rounded-xl mb-6">
                            <p className="font-bold text-lg">🪙 +{earnedCoins} عملة!</p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            onClick={() => { playClick(); setGameMode('category'); }}
                            className="btn-primary w-full py-4 text-lg"
                        >
                            🔄 العب مرة أخرى
                        </button>
                        <Link to="/" onClick={() => playClick()}>
                            <button className="btn-secondary w-full py-3">
                                🏠 العودة للرئيسية
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default QuizGame;

