/**
 * Quick Quiz Game (الأسئلة السريعة)
 * 
 * Answer trivia questions as fast as you can!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import { QUIZ_QUESTIONS, QuizQuestion } from '../data/extendedGameData';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'result';

const QUESTIONS = QUIZ_QUESTIONS;

const QuickQuizGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
    const [timeLeft, setTimeLeft] = useState(10);
    const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [totalQuestions, setTotalQuestions] = useState(10);
    const [correctAnswers, setCorrectAnswers] = useState(0);
    const [usedQuestions, setUsedQuestions] = useState<number[]>([]);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('quickquiz-best');
        return saved ? parseInt(saved) : 0;
    });

    // Get random question
    const getRandomQuestion = useCallback((used: number[]): QuizQuestion => {
        let index;
        do {
            index = Math.floor(Math.random() * QUESTIONS.length);
        } while (used.includes(index) && used.length < QUESTIONS.length);
        setUsedQuestions([...used, index]);
        return QUESTIONS[index];
    }, []);

    // Start game
    const startGame = () => {
        playClick();
        setScore(0);
        setQuestionIndex(0);
        setCorrectAnswers(0);
        setUsedQuestions([]);
        const q = getRandomQuestion([]);
        setCurrentQuestion(q);
        setTimeLeft(10);
        setSelectedAnswer(null);
        setShowResult(false);
        setMode('playing');
    };

    // Timer
    useEffect(() => {
        if (mode !== 'playing' || showResult) return;
        if (timeLeft <= 0) {
            handleAnswer(-1); // Time out
            return;
        }
        const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
        return () => clearTimeout(timer);
    }, [mode, timeLeft, showResult]);

    // Handle answer
    const handleAnswer = (index: number) => {
        if (showResult) return;

        setSelectedAnswer(index);
        setShowResult(true);

        const isCorrect = index === currentQuestion?.correct;
        if (isCorrect) {
            playPop();
            // More points for faster answers
            const timeBonus = Math.floor(timeLeft * 2);
            setScore(s => s + 10 + timeBonus);
            setCorrectAnswers(c => c + 1);
        } else {
            playLose();
        }

        // Next question or end
        setTimeout(() => {
            if (questionIndex + 1 >= totalQuestions) {
                endGame();
            } else {
                setQuestionIndex(questionIndex + 1);
                setCurrentQuestion(getRandomQuestion(usedQuestions));
                setTimeLeft(10);
                setSelectedAnswer(null);
                setShowResult(false);
            }
        }, 1500);
    };

    // End game
    const endGame = () => {
        playVictory();
        if (score > bestScore) {
            setBestScore(score);
            localStorage.setItem('quickquiz-best', score.toString());
        }
        const coins = Math.floor(score / 10);
        if (coins > 0) addCoins(coins);
        setMode('result');
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="الأسئلة السريعة"
                gameEmoji="🧠"
                gameColor="from-primary to-accent"
                onComplete={() => setMode('menu')}
                tips={[
                    'السرعة تجلب المزيد من النقاط! ⚡',
                    'فكر جيداً قبل الإجابة! 🤔',
                    'لديك 10 ثواني لكل سؤال! ⏰',
                ]}
            />
        );
    }

    // ========== MENU ==========
    if (mode === 'menu') {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                    <div className="flex items-center justify-between max-w-md mx-auto">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🧠 الأسئلة السريعة</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl animate-bounce-subtle">🧠</div>
                    <h2 className="text-2xl font-bold">الأسئلة السريعة</h2>
                    <p className="text-muted-foreground text-center">
                        أجب أسرع ما يمكن واكسب نقاط أكثر!
                    </p>

                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-full font-bold">
                        🏆 أفضل نتيجة: {bestScore}
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-muted-foreground">عدد الأسئلة:</span>
                        {[5, 10, 15].map(n => (
                            <button
                                key={n}
                                onClick={() => { playClick(); setTotalQuestions(n); }}
                                className={`w-12 h-12 rounded-full font-bold ${totalQuestions === n ? 'bg-primary text-white' : 'bg-muted'
                                    }`}
                            >
                                {n}
                            </button>
                        ))}
                    </div>

                    <button onClick={startGame} className="btn-primary w-full max-w-xs py-4 text-lg">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // ========== PLAYING ==========
    if (mode === 'playing' && currentQuestion) {
        return (
            <div className="min-h-screen bg-background flex flex-col">
                {/* Progress */}
                <div className="h-2 bg-muted">
                    <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
                    />
                </div>

                {/* Header */}
                <div className="p-4 flex justify-between items-center">
                    <span className="text-sm bg-muted px-3 py-1 rounded-full">
                        {questionIndex + 1}/{totalQuestions}
                    </span>
                    <span className="font-bold text-xl text-primary">{score}</span>
                    <span className={`text-2xl font-bold ${timeLeft <= 3 ? 'text-red-500 animate-pulse' : ''}`}>
                        ⏱️ {timeLeft}
                    </span>
                </div>

                {/* Category */}
                <div className="text-center">
                    <span className="bg-primary/20 text-primary px-4 py-1 rounded-full text-sm">
                        {currentQuestion.category}
                    </span>
                </div>

                {/* Question */}
                <div className="flex-1 flex items-center justify-center p-4">
                    <h2 className="text-2xl font-bold text-center leading-relaxed">
                        {currentQuestion.question}
                    </h2>
                </div>

                {/* Options */}
                <div className="p-4 pb-20 space-y-3 max-w-md mx-auto w-full">
                    {currentQuestion.options.map((option, i) => {
                        let bgColor = 'bg-card border-2 border-border';
                        if (showResult) {
                            if (i === currentQuestion.correct) {
                                bgColor = 'bg-green-500 text-white border-green-500';
                            } else if (i === selectedAnswer && selectedAnswer !== currentQuestion.correct) {
                                bgColor = 'bg-red-500 text-white border-red-500';
                            }
                        }

                        return (
                            <button
                                key={i}
                                onClick={() => handleAnswer(i)}
                                disabled={showResult}
                                className={`w-full p-4 rounded-xl font-bold text-lg transition-all ${bgColor} ${!showResult ? 'hover:border-primary active:scale-98' : ''}`}
                            >
                                {option}
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const percentage = Math.round((correctAnswers / totalQuestions) * 100);
        const isNewRecord = score === bestScore && score > 0;
        const coins = Math.floor(score / 10);

        let emoji = '😢';
        let message = 'حاول مرة أخرى!';
        if (percentage >= 90) { emoji = '🏆'; message = 'عبقري!'; }
        else if (percentage >= 70) { emoji = '🎉'; message = 'ممتاز!'; }
        else if (percentage >= 50) { emoji = '👍'; message = 'جيد!'; }

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">{emoji}</div>
                    <h2 className="text-2xl font-bold mb-2">{message}</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-6xl font-black text-primary my-4">
                        {score}
                    </div>

                    <div className="flex justify-center gap-6 mb-4">
                        <div className="bg-muted px-4 py-2 rounded-lg">
                            <p className="text-muted-foreground text-sm">الإجابات الصحيحة</p>
                            <p className="font-bold text-lg text-green-500">{correctAnswers}/{totalQuestions}</p>
                        </div>
                        <div className="bg-muted px-4 py-2 rounded-lg">
                            <p className="text-muted-foreground text-sm">النسبة</p>
                            <p className="font-bold text-lg">{percentage}%</p>
                        </div>
                    </div>

                    {coins > 0 && (
                        <p className="text-green-500 font-bold mb-4">
                            +{coins} عملة 🪙
                        </p>
                    )}

                    <div className="flex gap-4">
                        <button onClick={startGame} className="btn-primary flex-1 py-3">
                            🔄 أخرى
                        </button>
                        <button onClick={() => setMode('menu')} className="btn-secondary flex-1 py-3">
                            📋 القائمة
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default QuickQuizGame;
