/**
 * True False Game (صح أم خطأ)
 * 
 * Quick true or false questions!
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'result';

interface Statement {
    text: string;
    isTrue: boolean;
    category: string;
}

const STATEMENTS: Statement[] = [
    // جغرافيا
    { text: 'القاهرة هي عاصمة مصر', isTrue: true, category: 'جغرافيا' },
    { text: 'الصين أكبر دولة في العالم من حيث المساحة', isTrue: false, category: 'جغرافيا' },
    { text: 'نهر النيل أطول نهر في العالم', isTrue: true, category: 'جغرافيا' },
    { text: 'المحيط الهادئ أكبر محيط في العالم', isTrue: true, category: 'جغرافيا' },
    { text: 'أستراليا قارة ودولة في نفس الوقت', isTrue: true, category: 'جغرافيا' },
    { text: 'جبل إيفرست يقع في أوروبا', isTrue: false, category: 'جغرافيا' },
    { text: 'الفاتيكان أصغر دولة في العالم', isTrue: true, category: 'جغرافيا' },

    // علوم
    { text: 'الشمس نجم وليست كوكب', isTrue: true, category: 'علوم' },
    { text: 'الماء يغلي عند 50 درجة مئوية', isTrue: false, category: 'علوم' },
    { text: 'الأكسجين هو الغاز الأكثر وفرة في الهواء', isTrue: false, category: 'علوم' },
    { text: 'الضوء أسرع من الصوت', isTrue: true, category: 'علوم' },
    { text: 'القلب يقع في الجانب الأيسر من الصدر', isTrue: false, category: 'علوم' },
    { text: 'الإنسان لديه 206 عظمة', isTrue: true, category: 'علوم' },
    { text: 'البرق والرعد يحدثان في نفس اللحظة', isTrue: true, category: 'علوم' },

    // فضاء
    { text: 'المريخ يسمى الكوكب الأحمر', isTrue: true, category: 'فضاء' },
    { text: 'يوجد 9 كواكب في المجموعة الشمسية', isTrue: false, category: 'فضاء' },
    { text: 'القمر يدور حول الأرض', isTrue: true, category: 'فضاء' },
    { text: 'زحل له حلقات', isTrue: true, category: 'فضاء' },
    { text: 'الشمس أكبر من الأرض بمليون مرة', isTrue: true, category: 'فضاء' },

    // حيوانات
    { text: 'الدلفين من الثدييات', isTrue: true, category: 'حيوانات' },
    { text: 'النعامة تستطيع الطيران', isTrue: false, category: 'حيوانات' },
    { text: 'الفيل أكبر حيوان بري', isTrue: true, category: 'حيوانات' },
    { text: 'الحوت الأزرق أكبر حيوان عاش على الأرض', isTrue: true, category: 'حيوانات' },
    { text: 'العنكبوت من الحشرات', isTrue: false, category: 'حيوانات' },
    { text: 'الثعبان ليس له أذنان', isTrue: true, category: 'حيوانات' },

    // تاريخ
    { text: 'الأهرامات بُنيت في عهد الفراعنة', isTrue: true, category: 'تاريخ' },
    { text: 'كريستوفر كولومبوس اكتشف أمريكا', isTrue: true, category: 'تاريخ' },
    { text: 'الحرب العالمية الأولى بدأت عام 1914', isTrue: true, category: 'تاريخ' },
    { text: 'نابليون كان طويل القامة', isTrue: false, category: 'تاريخ' },

    // رياضة
    { text: 'فريق كرة القدم يتكون من 11 لاعب', isTrue: true, category: 'رياضة' },
    { text: 'كأس العالم يُقام كل 5 سنوات', isTrue: false, category: 'رياضة' },
    { text: 'الأولمبياد يُقام كل 4 سنوات', isTrue: true, category: 'رياضة' },
    { text: 'كرة السلة اخترعت في كندا', isTrue: false, category: 'رياضة' },
];

const TrueFalseGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answered, setAnswered] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [shuffledStatements, setShuffledStatements] = useState<Statement[]>([]);
    const [streak, setStreak] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('truefalse-best');
        return saved ? parseInt(saved) : 0;
    });

    // Shuffle and start
    const startGame = () => {
        playClick();
        const shuffled = [...STATEMENTS].sort(() => Math.random() - 0.5);
        setShuffledStatements(shuffled);
        setScore(0);
        setLives(3);
        setCurrentIndex(0);
        setStreak(0);
        setAnswered(false);
        setMode('playing');
    };

    // Answer
    const answer = (userAnswer: boolean) => {
        if (answered) return;

        const isRight = userAnswer === shuffledStatements[currentIndex].isTrue;
        setIsCorrect(isRight);
        setAnswered(true);

        if (isRight) {
            playPop();
            setStreak(s => s + 1);
            // Bonus for streak
            const bonus = streak >= 5 ? 20 : streak >= 3 ? 10 : 0;
            setScore(s => s + 10 + bonus);
        } else {
            playLose();
            setStreak(0);
            setLives(l => l - 1);
        }

        // Next or end
        setTimeout(() => {
            if (!isRight && lives <= 1) {
                endGame();
            } else if (currentIndex >= shuffledStatements.length - 1) {
                endGame();
            } else {
                setCurrentIndex(i => i + 1);
                setAnswered(false);
            }
        }, 1000);
    };

    // End game
    const endGame = () => {
        playVictory();
        if (score > bestScore) {
            setBestScore(score);
            localStorage.setItem('truefalse-best', score.toString());
        }
        const coins = Math.floor(score / 15);
        if (coins > 0) addCoins(coins);
        setMode('result');
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="صح أم خطأ"
                gameEmoji="✓✗"
                gameColor="from-green-500 to-red-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'لديك 3 قلوب فقط! ❤️',
                    'السلسلة الصحيحة تعطي نقاط إضافية! 🔥',
                    'فكر جيداً قبل الإجابة! 🤔',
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
                        <h1 className="text-xl font-bold text-gradient">✓✗ صح أم خطأ</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="flex gap-4">
                        <span className="text-6xl text-green-500">✓</span>
                        <span className="text-6xl text-red-500">✗</span>
                    </div>
                    <h2 className="text-2xl font-bold">صح أم خطأ</h2>
                    <p className="text-muted-foreground text-center max-w-xs">
                        هل العبارة صحيحة أم خاطئة؟<br />
                        لديك 3 محاولات فقط!
                    </p>

                    <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-3 rounded-full font-bold">
                        🏆 أفضل نتيجة: {bestScore}
                    </div>

                    <button onClick={startGame} className="btn-primary w-full max-w-xs py-4 text-lg">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // ========== PLAYING ==========
    if (mode === 'playing' && shuffledStatements.length > 0) {
        const current = shuffledStatements[currentIndex];

        return (
            <div className={`min-h-screen flex flex-col transition-colors duration-300 ${answered
                ? isCorrect ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'
                : 'bg-background'
                }`}>
                {/* Header */}
                <div className="p-4 flex justify-between items-center">
                    <div className="flex gap-1">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <span key={i} className={`text-2xl ${i < lives ? '' : 'opacity-30'}`}>
                                ❤️
                            </span>
                        ))}
                    </div>
                    <div className="font-bold text-xl text-primary">{score}</div>
                    <div className="bg-muted px-3 py-1 rounded-full text-sm">
                        {currentIndex + 1}/{shuffledStatements.length}
                    </div>
                </div>

                {/* Streak indicator */}
                {streak >= 3 && (
                    <div className="text-center">
                        <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold animate-pulse">
                            🔥 سلسلة {streak}!
                        </span>
                    </div>
                )}

                {/* Category */}
                <div className="text-center p-4">
                    <span className="bg-primary/20 text-primary px-4 py-1 rounded-full text-sm">
                        {current.category}
                    </span>
                </div>

                {/* Statement */}
                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="card-cartoon p-8 text-center max-w-md">
                        <p className="text-2xl font-bold leading-relaxed">
                            {current.text}
                        </p>

                        {answered && (
                            <div className={`mt-4 text-4xl ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                                {isCorrect ? '✓ صحيح!' : '✗ خطأ!'}
                            </div>
                        )}
                    </div>
                </div>

                {/* Buttons */}
                <div className="p-4 pb-20 flex gap-4 max-w-md mx-auto w-full">
                    <button
                        onClick={() => answer(true)}
                        disabled={answered}
                        className={`flex-1 py-6 rounded-2xl font-bold text-xl shadow-lg transition-all ${answered && !shuffledStatements[currentIndex].isTrue
                            ? 'bg-gray-300 dark:bg-gray-700'
                            : 'bg-gradient-to-br from-green-400 to-green-600 text-white active:scale-95'
                            }`}
                    >
                        ✓ صح
                    </button>
                    <button
                        onClick={() => answer(false)}
                        disabled={answered}
                        className={`flex-1 py-6 rounded-2xl font-bold text-xl shadow-lg transition-all ${answered && shuffledStatements[currentIndex].isTrue
                            ? 'bg-gray-300 dark:bg-gray-700'
                            : 'bg-gradient-to-br from-red-400 to-red-600 text-white active:scale-95'
                            }`}
                    >
                        ✗ خطأ
                    </button>
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const isNewRecord = score === bestScore && score > 0;
        const coins = Math.floor(score / 15);
        const questionsAnswered = currentIndex + 1;

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">{lives > 0 ? '🎉' : '😢'}</div>
                    <h2 className="text-2xl font-bold mb-2">
                        {lives > 0 ? 'أحسنت!' : 'انتهت المحاولات!'}
                    </h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-6xl font-black text-primary my-4">
                        {score}
                    </div>

                    <p className="text-muted-foreground mb-4">
                        أجبت على {questionsAnswered} سؤال
                    </p>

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

export default TrueFalseGame;
