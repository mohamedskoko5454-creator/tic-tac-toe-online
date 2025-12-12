/**
 * Hangman Game
 * 
 * Guess the word before you run out of lives!
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import { HANGMAN_WORDS } from '../data/wordGamesData';
import GameLoading from '../components/GameLoading';

// Flatten the words for random selection, keeping categories
const ALL_WORDS = Object.entries(HANGMAN_WORDS).flatMap(([category, items]) =>
    items.map(item => ({ ...item, category }))
);

const ARABIC_LETTERS = 'أابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
const MAX_WRONG = 6;

const HangmanGame: React.FC = () => {
    const [gameState, setGameState] = useState<'loading' | 'menu' | 'playing' | 'won' | 'lost'>('loading');
    const [currentWord, setCurrentWord] = useState<{ word: string; hint: string; category: string } | null>(null);
    const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
    const [wrongCount, setWrongCount] = useState(0);
    const [streak, setStreak] = useState(0);
    const [highStreak, setHighStreak] = useState(0);

    useEffect(() => {
        const saved = localStorage.getItem('hangman_highstreak');
        if (saved) setHighStreak(parseInt(saved));
    }, []);

    const startGame = () => {
        playClick();
        const randomItem = ALL_WORDS[Math.floor(Math.random() * ALL_WORDS.length)];
        setCurrentWord(randomItem);
        setGuessedLetters(new Set());
        setWrongCount(0);
        setGameState('playing');
    };

    const guessLetter = (letter: string) => {
        if (guessedLetters.has(letter) || gameState !== 'playing') return;

        playClick();
        const newGuessed = new Set(guessedLetters);
        newGuessed.add(letter);
        setGuessedLetters(newGuessed);

        if (!currentWord?.word.includes(letter)) {
            const newWrongCount = wrongCount + 1;
            setWrongCount(newWrongCount);

            if (newWrongCount >= MAX_WRONG) {
                playLose();
                setStreak(0);
                setGameState('lost');
            }
        } else {
            playPop();
            // Check if won
            const allLettersGuessed = currentWord?.word.split('').every(l => newGuessed.has(l));
            if (allLettersGuessed) {
                playVictory();
                const newStreak = streak + 1;
                setStreak(newStreak);
                if (newStreak > highStreak) {
                    setHighStreak(newStreak);
                    localStorage.setItem('hangman_highstreak', String(newStreak));
                }
                addCoins(10 + streak * 2);
                setGameState('won');
            }
        }
    };

    const displayWord = currentWord?.word.split('').map((letter, i) => (
        <span
            key={i}
            className={`mx-1 text-3xl font-black border-b-4 border-primary pb-1 inline-block min-w-[2rem] text-center ${guessedLetters.has(letter) ? 'text-primary' : 'text-transparent'
                }`}
        >
            {guessedLetters.has(letter) ? letter : '_'}
        </span>
    ));

    const hangmanParts = [
        '😵', // Head
        '👕', // Body
        '🤚', // Left arm
        '✋', // Right arm
        '👖', // Legs
        '👟', // Feet
    ];

    // ========== LOADING ==========
    if (gameState === 'loading') {
        return (
            <GameLoading
                gameName="الرجل المشنوق"
                gameEmoji="😵"
                gameColor="from-yellow-500 to-orange-500"
                onComplete={() => setGameState('menu')}
                tips={[
                    'ابدأ بالحروف الشائعة! ا م ن',
                    'التلميح يساعدك كثيراً! 💡',
                    'لديك 6 محاولات فقط! ⚠️',
                ]}
            />
        );
    }

    // Menu
    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-2xl font-bold text-gradient">😵 الرجل المشنوق</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 flex flex-col items-center mt-8">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-7xl mb-4">📝</div>
                        <h2 className="text-2xl font-bold mb-2">الرجل المشنوق</h2>
                        <p className="text-muted-foreground">خمّن الكلمة حرفاً حرفاً!</p>
                    </div>

                    <div className="card-cartoon p-6 mb-6 text-center">
                        <p className="text-lg font-bold text-primary">🔥 أفضل سلسلة</p>
                        <p className="text-4xl font-black">{highStreak}</p>
                    </div>

                    <button onClick={startGame} className="btn-primary px-12 py-4 text-xl">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // Won or Lost
    if (gameState === 'won' || gameState === 'lost') {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-6xl mb-4">{gameState === 'won' ? '🎉' : '😵'}</div>
                    <h2 className="text-2xl font-bold mb-2">
                        {gameState === 'won' ? 'أحسنت!' : 'لقد خسرت!'}
                    </h2>

                    <p className="text-xl font-bold text-primary mb-4">
                        الكلمة: {currentWord?.word}
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                        {currentWord?.hint}
                    </p>

                    {gameState === 'won' && streak > 1 && (
                        <div className="bg-orange-500/20 text-orange-600 p-3 rounded-xl mb-4">
                            <p className="font-bold">🔥 سلسلة انتصارات: {streak}</p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 كلمة جديدة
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

    // Playing
    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <button onClick={() => { playClick(); setGameState('menu'); }} className="btn-icon">←</button>
                    <div className="flex items-center gap-2">
                        {Array.from({ length: MAX_WRONG }).map((_, i) => (
                            <span key={i} className={`text-xl ${i < wrongCount ? 'opacity-100' : 'opacity-20'}`}>
                                ❤️
                            </span>
                        ))}
                    </div>
                    <div className="text-sm font-bold text-orange-500">
                        {streak > 0 && `🔥 ${streak}`}
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {/* Hangman display */}
                <div className="card-cartoon p-6 mb-6 text-center">
                    <div className="flex justify-center gap-1 text-4xl mb-4">
                        {hangmanParts.map((part, i) => (
                            <span key={i} className={i < wrongCount ? '' : 'opacity-20'}>
                                {part}
                            </span>
                        ))}
                    </div>
                    <div className="flex justify-center flex-wrap">
                        {displayWord}
                    </div>
                </div>

                {/* Hint Display */}
                <div className="mb-4 bg-primary/10 px-4 py-2 rounded-full">
                    <span className="font-bold text-primary">تلميح:</span> {currentWord?.hint} ({currentWord?.category})
                </div>

                {/* Keyboard */}
                <div className="grid grid-cols-7 gap-1.5 w-full">
                    {ARABIC_LETTERS.map((letter) => {
                        const isGuessed = guessedLetters.has(letter);
                        const isCorrect = currentWord?.word.includes(letter);

                        return (
                            <button
                                key={letter}
                                onClick={() => guessLetter(letter)}
                                disabled={isGuessed}
                                className={`
                                    p-2 rounded-lg font-bold text-lg transition-all
                                    ${isGuessed
                                        ? isCorrect
                                            ? 'bg-success text-white'
                                            : 'bg-destructive/50 text-white opacity-50'
                                        : 'bg-card border-2 border-border hover:bg-primary hover:text-white active:scale-90'
                                    }
                                `}
                            >
                                {letter}
                            </button>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default HangmanGame;
