/**
 * Word Chain Game (سلسلة الكلمات)
 * 
 * Type a word that starts with the last letter!
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playLose } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

type GameMode = 'loading' | 'menu' | 'playing' | 'result';

// Starting words
const STARTING_WORDS = [
    'سيارة', 'طائرة', 'بيت', 'كتاب', 'قلم', 'شجرة', 'زهرة', 'قمر', 'شمس', 'بحر',
    'مدرسة', 'حديقة', 'مطبخ', 'غرفة', 'باب', 'نافذة', 'طريق', 'جسر', 'نهر', 'جبل'
];

// Valid Arabic words dictionary (simplified)
const ARABIC_WORDS = new Set([
    'سيارة', 'ة', 'تفاحة', 'برتقالة', 'موزة', 'عنب', 'تين', 'رمان', 'بطيخ', 'شمام',
    'كتاب', 'قلم', 'دفتر', 'مسطرة', 'ممحاة', 'حقيبة', 'مدرسة', 'جامعة', 'معلم', 'طالب',
    'بيت', 'غرفة', 'مطبخ', 'حمام', 'صالة', 'سرير', 'كرسي', 'طاولة', 'باب', 'نافذة',
    'شجرة', 'زهرة', 'ورقة', 'غصن', 'جذع', 'حديقة', 'عشب', 'تراب', 'ماء', 'هواء',
    'قمر', 'شمس', 'نجم', 'سماء', 'ليل', 'نهار', 'صباح', 'مساء', 'فجر', 'غروب',
    'أسد', 'نمر', 'فيل', 'زرافة', 'قرد', 'أرنب', 'قطة', 'كلب', 'حصان', 'بقرة',
    'طائرة', 'قطار', 'باص', 'دراجة', 'سفينة', 'قارب', 'مركب', 'صاروخ', 'مترو', 'تاكسي',
    'طبيب', 'مهندس', 'معلم', 'محامي', 'طيار', 'ممرض', 'شرطي', 'جندي', 'فلاح', 'صياد',
    'أحمر', 'أزرق', 'أخضر', 'أصفر', 'أبيض', 'أسود', 'برتقالي', 'بنفسجي', 'وردي', 'رمادي',
    'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
]);

const WordChainGame: React.FC = () => {
    const [mode, setMode] = useState<GameMode>('loading');
    const [words, setWords] = useState<string[]>([]);
    const [currentWord, setCurrentWord] = useState('');
    const [inputWord, setInputWord] = useState('');
    const [error, setError] = useState('');
    const [timeLeft, setTimeLeft] = useState(15);
    const [score, setScore] = useState(0);
    const [bestScore, setBestScore] = useState(() => {
        const saved = localStorage.getItem('wordchain-best');
        return saved ? parseInt(saved) : 0;
    });

    // Get last letter
    const getLastLetter = (word: string) => {
        const lastChar = word[word.length - 1];
        // Handle ة -> ت, etc.
        if (lastChar === 'ة') return 'ت';
        if (lastChar === 'ى') return 'ي';
        return lastChar;
    };

    // Start game
    const startGame = () => {
        playClick();
        const startWord = STARTING_WORDS[Math.floor(Math.random() * STARTING_WORDS.length)];
        setCurrentWord(startWord);
        setWords([startWord]);
        setInputWord('');
        setError('');
        setTimeLeft(15);
        setScore(0);
        setMode('playing');
    };

    // Timer
    useEffect(() => {
        if (mode !== 'playing') return;
        if (timeLeft <= 0) {
            endGame();
            return;
        }
        const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
        return () => clearTimeout(timer);
    }, [mode, timeLeft]);

    // Submit word
    const submitWord = () => {
        const word = inputWord.trim();

        if (!word) {
            setError('اكتب كلمة!');
            return;
        }

        if (word.length < 2) {
            setError('الكلمة قصيرة جداً!');
            return;
        }

        const requiredLetter = getLastLetter(currentWord);
        if (word[0] !== requiredLetter) {
            setError(`يجب أن تبدأ بحرف "${requiredLetter}"!`);
            playLose();
            return;
        }

        if (words.includes(word)) {
            setError('هذه الكلمة مستخدمة!');
            return;
        }

        // Accept the word (simplified - in real game we'd check dictionary)
        playPop();
        setWords([...words, word]);
        setCurrentWord(word);
        setInputWord('');
        setError('');
        setScore(s => s + word.length * 10);
        setTimeLeft(15); // Reset timer
    };

    // End game
    const endGame = () => {
        playVictory();
        if (score > bestScore) {
            setBestScore(score);
            localStorage.setItem('wordchain-best', score.toString());
        }
        const coins = Math.floor(score / 20);
        if (coins > 0) addCoins(coins);
        setMode('result');
    };

    // ========== LOADING ==========
    if (mode === 'loading') {
        return (
            <GameLoading
                gameName="سلسلة الكلمات"
                gameEmoji="📝"
                gameColor="from-orange-500 to-red-500"
                onComplete={() => setMode('menu')}
                tips={[
                    'اكتب كلمات طويلة لنقاط أكثر! 📏',
                    'فكر بسرعة قبل انتهاء الوقت! ⏰',
                    'الحروف ت وة متشابهة! 💡',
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
                        <h1 className="text-xl font-bold text-gradient">🔗 سلسلة الكلمات</h1>
                        <div className="w-10" />
                    </div>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
                    <div className="text-8xl">📝</div>
                    <h2 className="text-2xl font-bold">سلسلة الكلمات</h2>
                    <p className="text-muted-foreground text-center max-w-xs">
                        اكتب كلمة تبدأ بآخر حرف!<br />
                        كون أطول سلسلة ممكنة!
                    </p>

                    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-full font-bold">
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
    if (mode === 'playing') {
        const requiredLetter = getLastLetter(currentWord);

        return (
            <div className="min-h-screen bg-background flex flex-col">
                {/* Header */}
                <div className="p-4 flex justify-between items-center">
                    <button onClick={() => setMode('menu')} className="btn-icon">←</button>
                    <div className="font-bold text-xl text-primary">{score}</div>
                    <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : ''}`}>
                        ⏱️ {timeLeft}
                    </div>
                </div>

                {/* Current word */}
                <div className="text-center p-4">
                    <p className="text-sm text-muted-foreground mb-2">الكلمة الحالية</p>
                    <div className="bg-primary/20 rounded-2xl p-6 inline-block">
                        <span className="text-4xl font-bold">{currentWord}</span>
                    </div>
                </div>

                {/* Required letter */}
                <div className="text-center py-4">
                    <p className="text-muted-foreground">اكتب كلمة تبدأ بـ</p>
                    <span className="text-5xl font-bold text-primary">{requiredLetter}</span>
                </div>

                {/* Input */}
                <div className="flex-1 p-4">
                    <input
                        type="text"
                        value={inputWord}
                        onChange={e => { setInputWord(e.target.value); setError(''); }}
                        onKeyPress={e => e.key === 'Enter' && submitWord()}
                        className="w-full text-2xl font-bold text-center py-4 px-6 rounded-xl border-2 border-border bg-card focus:border-primary outline-none mb-4"
                        placeholder={`${requiredLetter}...`}
                        autoFocus
                        dir="rtl"
                    />

                    {error && (
                        <p className="text-red-500 text-center mb-4 animate-shake">{error}</p>
                    )}

                    <button onClick={submitWord} className="btn-primary w-full py-4 text-lg">
                        ✓ إرسال
                    </button>
                </div>

                {/* Words chain */}
                <div className="p-4 pb-20">
                    <p className="text-sm text-muted-foreground mb-2 text-center">السلسلة ({words.length} كلمة)</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {words.slice(-5).map((word, i) => (
                            <span key={i} className="bg-muted px-3 py-1 rounded-full text-sm">
                                {word}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // ========== RESULT ==========
    if (mode === 'result') {
        const isNewRecord = score === bestScore && score > 0;
        const coins = Math.floor(score / 20);

        return (
            <div className="min-h-screen bg-background flex items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-md w-full animate-pop-in">
                    <div className="text-8xl mb-4">⏱️</div>
                    <h2 className="text-2xl font-bold mb-2">انتهى الوقت!</h2>

                    {isNewRecord && (
                        <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full mb-4 inline-block animate-pulse font-bold">
                            🎉 رقم قياسي جديد!
                        </div>
                    )}

                    <div className="text-6xl font-black text-primary my-4">
                        {score}
                    </div>

                    <p className="text-muted-foreground mb-4">
                        {words.length} كلمة في السلسلة
                    </p>

                    <div className="bg-muted rounded-xl p-4 mb-6">
                        <p className="text-sm text-muted-foreground mb-2">الكلمات:</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                            {words.map((word, i) => (
                                <span key={i} className="bg-card px-2 py-1 rounded text-sm">
                                    {word}
                                </span>
                            ))}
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

export default WordChainGame;
