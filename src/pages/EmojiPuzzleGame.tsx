/**
 * Emoji Puzzle Game (لغز الإيموجي)
 * 
 * Guess the movie/phrase from emojis!
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playWrong } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

interface Puzzle {
    emojis: string;
    answer: string;
    hint: string;
    category: string;
}

const PUZZLES: Puzzle[] = [
    // أفلام
    { emojis: '🦁👑', answer: 'الأسد الملك', hint: 'فيلم ديزني كلاسيكي', category: 'أفلام' },
    { emojis: '🧊❄️👸', answer: 'فروزن', hint: 'ملكة الثلج', category: 'أفلام' },
    { emojis: '🕷️🦸‍♂️', answer: 'سبايدرمان', hint: 'بطل خارق', category: 'أفلام' },
    { emojis: '🦇🌃', answer: 'باتمان', hint: 'فارس الظلام', category: 'أفلام' },
    { emojis: '🚢💔❄️', answer: 'تايتانيك', hint: 'قصة حب على سفينة', category: 'أفلام' },
    { emojis: '🧙‍♂️💍', answer: 'سيد الخواتم', hint: 'رحلة لتدمير خاتم', category: 'أفلام' },
    { emojis: '🦖🏝️', answer: 'جوراسيك بارك', hint: 'حديقة ديناصورات', category: 'أفلام' },
    { emojis: '👻👻👻', answer: 'صائدو الأشباح', hint: 'Who you gonna call?', category: 'أفلام' },

    // أمثال
    { emojis: '🐦🖐️✌️🌳', answer: 'عصفور في اليد', hint: 'مثل عربي شهير', category: 'أمثال' },
    { emojis: '🐘🧠', answer: 'ذاكرة الفيل', hint: 'لا ينسى أبداً', category: 'أمثال' },
    { emojis: '🐢🏃', answer: 'ببطء ولكن بثبات', hint: 'السلحفاة والأرنب', category: 'أمثال' },

    // طعام
    { emojis: '🍕🇮🇹', answer: 'بيتزا إيطالية', hint: 'طعام من روما', category: 'طعام' },
    { emojis: '🍣🇯🇵', answer: 'سوشي', hint: 'طعام ياباني', category: 'طعام' },
    { emojis: '🌮🇲🇽', answer: 'تاكو', hint: 'طعام مكسيكي', category: 'طعام' },
    { emojis: '🥙🧆', answer: 'فلافل', hint: 'طعام شرقي شهير', category: 'طعام' },

    // أماكن
    { emojis: '🗼🇫🇷', answer: 'باريس', hint: 'مدينة الحب', category: 'أماكن' },
    { emojis: '🗽🇺🇸', answer: 'نيويورك', hint: 'المدينة التي لا تنام', category: 'أماكن' },
    { emojis: '🏛️🇬🇷', answer: 'أثينا', hint: 'مهد الحضارة', category: 'أماكن' },
    { emojis: '🏜️🐪🇪🇬', answer: 'مصر', hint: 'أرض الفراعنة', category: 'أماكن' },
    { emojis: '🕌🇸🇦', answer: 'مكة المكرمة', hint: 'أقدس مكان', category: 'أماكن' },
];

type GameMode = 'loading' | 'menu' | 'playing' | 'result';

const EmojiPuzzleGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [currentPuzzle, setCurrentPuzzle] = useState<Puzzle | null>(null);
    const [userAnswer, setUserAnswer] = useState('');
    const [score, setScore] = useState(0);
    const [puzzleIndex, setPuzzleIndex] = useState(0);
    const [showHint, setShowHint] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [usedPuzzles, setUsedPuzzles] = useState<number[]>([]);
    const [streak, setStreak] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('emojipuzzle-best');
        return saved ? parseInt(saved) : 0;
    });

    // Get random puzzle
    const getRandomPuzzle = (): Puzzle => {
        const available = PUZZLES.filter((_, i) => !usedPuzzles.includes(i));
        if (available.length === 0) {
            setUsedPuzzles([]);
            return PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
        }
        const randomIndex = Math.floor(Math.random() * available.length);
        const puzzleIdx = PUZZLES.indexOf(available[randomIndex]);
        setUsedPuzzles([...usedPuzzles, puzzleIdx]);
        return available[randomIndex];
    };

    // Start game
    const startGame = () => {
        playClick();
        setScore(0);
        setPuzzleIndex(0);
        setStreak(0);
        setUsedPuzzles([]);
        setCurrentPuzzle(getRandomPuzzle());
        setUserAnswer('');
        setShowHint(false);
        setIsCorrect(null);
        setMode('playing');
    };

    // Check answer
    const checkAnswer = () => {
        if (!currentPuzzle) return;

        const normalized = userAnswer.trim().toLowerCase().replace(/ال/g, '');
        const correct = currentPuzzle.answer.toLowerCase().replace(/ال/g, '');

        if (normalized === correct || normalized.includes(correct) || correct.includes(normalized)) {
            playVictory();
            setIsCorrect(true);
            const points = showHint ? 5 : 10;
            setScore(s => s + points + (streak * 2));
            setStreak(s => s + 1);
        } else {
            playWrong();
            setIsCorrect(false);
            setStreak(0);
        }
    };

    // Next puzzle
    const nextPuzzle = () => {
        playPop();
        if (puzzleIndex >= 9) {
            endGame();
            return;
        }
        setPuzzleIndex(i => i + 1);
        setCurrentPuzzle(getRandomPuzzle());
        setUserAnswer('');
        setShowHint(false);
        setIsCorrect(null);
    };

    // End game
    const endGame = () => {
        if (score > bestScore) {
            setBestScore(score);
            localStorage.setItem('emojipuzzle-best', score.toString());
        }
        const coins = Math.floor(score / 5);
        if (coins > 0) addCoins(coins);
        setMode('result');
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="لغز الإيموجي"
                gameEmoji="🧩"
                gameColor="from-purple-600 to-pink-600"
                onComplete={() => setMode('menu')}
                tips={[
                    'فكر خارج الصندوق! 🧠',
                    'التلميح يخصم نقاط! 💡',
                    'السلسلة الصحيحة تضاعف النقاط! 🔥',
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
                        <Link to="/" className="btn-icon bg-white/10 text-white" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-white">🧩 لغز الإيموجي</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl animate-bounce">🧩</div>
                    <h2 className="text-3xl font-bold text-white">لغز الإيموجي</h2>
                    <p className="text-white/80 text-center max-w-xs">
                        خمّن الفيلم أو العبارة من الإيموجي!
                    </p>

                    <div className="bg-white/20 px-6 py-3 rounded-full text-white font-bold">
                        🏆 أفضل نتيجة: {bestScore} نقطة
                    </div>

                    <button
                        onClick={startGame}
                        className="px-12 py-5 bg-white text-purple-600 rounded-2xl font-bold text-2xl shadow-xl hover:scale-105 transition-transform"
                    >
                        🚀 ابدأ!
                    </button>
                </main>
            </div>
        );
    }

    // ========== PLAYING ==========
    if (mode === 'playing' && currentPuzzle) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-purple-600 to-pink-600 pb-24">
                {/* Stats bar */}
                <div className="sticky top-0 z-40 bg-black/20 backdrop-blur border-b border-white/10 p-3">
                    <div className="max-w-md mx-auto flex justify-between items-center">
                        <div className="flex items-center gap-2 text-white">
                            <span className="text-xl">📊</span>
                            <span className="font-bold">{puzzleIndex + 1}/10</span>
                        </div>
                        <div className="flex items-center gap-2 text-white">
                            <span className="text-xl">⭐</span>
                            <span className="font-bold">{score}</span>
                        </div>
                        {streak > 1 && (
                            <div className="flex items-center gap-1 bg-orange-500 px-3 py-1 rounded-full text-white text-sm font-bold">
                                🔥 x{streak}
                            </div>
                        )}
                    </div>
                </div>

                <main className="max-w-md mx-auto p-4">
                    {/* Category */}
                    <div className="text-center mb-4">
                        <span className="bg-white/20 text-white px-4 py-1 rounded-full text-sm">
                            {currentPuzzle.category}
                        </span>
                    </div>

                    {/* Emoji Display */}
                    <div className="bg-white rounded-3xl p-8 text-center mb-6 shadow-2xl">
                        <div className="text-7xl mb-4 tracking-widest">
                            {currentPuzzle.emojis}
                        </div>
                        {showHint && (
                            <p className="text-purple-600 text-sm animate-fade-in">
                                💡 تلميح: {currentPuzzle.hint}
                            </p>
                        )}
                    </div>

                    {isCorrect === null ? (
                        <>
                            {/* Answer Input */}
                            <input
                                type="text"
                                value={userAnswer}
                                onChange={(e) => setUserAnswer(e.target.value)}
                                placeholder="اكتب إجابتك هنا..."
                                className="w-full px-4 py-4 rounded-xl text-center text-lg font-bold border-2 border-white/20 bg-white/10 text-white placeholder-white/50 outline-none focus:border-white/50 mb-4"
                                onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                            />

                            <div className="flex gap-3">
                                <button
                                    onClick={() => { playClick(); setShowHint(true); }}
                                    disabled={showHint}
                                    className="flex-1 py-3 bg-white/20 text-white rounded-xl font-bold disabled:opacity-50"
                                >
                                    💡 تلميح
                                </button>
                                <button
                                    onClick={checkAnswer}
                                    disabled={!userAnswer.trim()}
                                    className="flex-1 py-3 bg-white text-purple-600 rounded-xl font-bold disabled:opacity-50"
                                >
                                    ✓ تحقق
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className={`text-center p-6 rounded-2xl ${isCorrect ? 'bg-green-500' : 'bg-red-500'} text-white animate-pop-in`}>
                            <div className="text-5xl mb-2">{isCorrect ? '🎉' : '😔'}</div>
                            <p className="text-xl font-bold mb-2">
                                {isCorrect ? 'إجابة صحيحة!' : 'إجابة خاطئة!'}
                            </p>
                            {!isCorrect && (
                                <p className="opacity-80">الإجابة: {currentPuzzle.answer}</p>
                            )}
                            <button
                                onClick={nextPuzzle}
                                className="mt-4 px-8 py-3 bg-white/20 rounded-xl font-bold hover:bg-white/30 transition-all"
                            >
                                {puzzleIndex >= 9 ? 'النتيجة' : 'التالي'} →
                            </button>
                        </div>
                    )}
                </main>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const coins = Math.floor(score / 5);
        const isNewRecord = score === bestScore && score > 0;

        return (
            <div className="min-h-screen bg-gradient-to-b from-purple-600 to-pink-600 flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl p-8 text-center max-w-md w-full animate-pop-in shadow-2xl">
                    <div className="text-8xl mb-4">🧩</div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">انتهت اللعبة!</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🏆 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-6xl font-black text-purple-600 my-4">
                        {score}
                    </div>
                    <p className="text-gray-600 mb-4">نقطة</p>

                    {coins > 0 && (
                        <p className="text-green-600 font-bold mb-4">
                            +{coins} عملة 🪙
                        </p>
                    )}

                    <div className="flex gap-4">
                        <button onClick={startGame} className="flex-1 py-4 bg-purple-600 text-white rounded-xl font-bold text-lg">
                            🔄 مرة أخرى
                        </button>
                        <Link
                            to="/"
                            onClick={() => playClick()}
                            className="flex-1 py-4 bg-gray-200 text-gray-700 rounded-xl font-bold text-lg flex items-center justify-center"
                        >
                            🏠 الرئيسية
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default EmojiPuzzleGame;
