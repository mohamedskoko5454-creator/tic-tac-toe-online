/**
 * Word Scramble Game
 * 
 * Unscramble the letters to find the word!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playVictory } from '../services/soundService';
import { addCoins } from '../services/dailyChallengesService';
import GameLoading from '../components/GameLoading';

interface WordData {
    word: string;
    hint: string;
    category: string;
}

import { SCRAMBLE_WORDS } from '../data/wordGamesData';

// We just map the SCRAMBLE_WORDS to verify type compatibility, but they should match WordData interface
const WORDS: WordData[] = SCRAMBLE_WORDS;

const WordScrambleGame: React.FC = () => {
    const [gameState, setGameState] = useState<'loading' | 'menu' | 'playing' | 'result'>('loading');
    const [currentWord, setCurrentWord] = useState<WordData | null>(null);
    const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
    const [selectedLetters, setSelectedLetters] = useState<number[]>([]);
    const [score, setScore] = useState(0);
    const [level, setLevel] = useState(0);
    const [lives, setLives] = useState(3);
    const [showHint, setShowHint] = useState(false);
    const [highScore, setHighScore] = useState(0);

    useEffect(() => {
        const saved = localStorage.getItem('word_scramble_highscore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    const scrambleWord = useCallback((word: string): string[] => {
        const letters = word.split('');
        for (let i = letters.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [letters[i], letters[j]] = [letters[j], letters[i]];
        }
        // Make sure it's actually scrambled
        if (letters.join('') === word) {
            return scrambleWord(word);
        }
        return letters;
    }, []);

    const loadWord = useCallback(() => {
        const availableWords = WORDS.filter((_, i) => i >= level * 3 && i < (level + 1) * 3);
        const words = availableWords.length > 0 ? availableWords : WORDS;
        const randomWord = words[Math.floor(Math.random() * words.length)];
        setCurrentWord(randomWord);
        setScrambledLetters(scrambleWord(randomWord.word));
        setSelectedLetters([]);
        setShowHint(false);
    }, [level, scrambleWord]);

    const startGame = () => {
        playClick();
        setScore(0);
        setLevel(0);
        setLives(3);
        setGameState('playing');
        loadWord();
    };

    const selectLetter = (index: number) => {
        if (selectedLetters.includes(index)) {
            // Deselect
            playClick();
            setSelectedLetters(prev => prev.filter(i => i !== index));
        } else {
            // Select
            playPop();
            const newSelected = [...selectedLetters, index];
            setSelectedLetters(newSelected);

            // Check if word is complete
            if (currentWord && newSelected.length === currentWord.word.length) {
                const guessedWord = newSelected.map(i => scrambledLetters[i]).join('');

                if (guessedWord === currentWord.word) {
                    // Correct!
                    const points = showHint ? 5 : 10;
                    setScore(s => s + points);
                    setLevel(l => l + 1);

                    setTimeout(() => {
                        loadWord();
                    }, 500);
                } else {
                    // Wrong
                    playLose();
                    setLives(l => {
                        const newLives = l - 1;
                        if (newLives <= 0) {
                            const finalScore = score;
                            if (finalScore > highScore) {
                                setHighScore(finalScore);
                                localStorage.setItem('word_scramble_highscore', String(finalScore));
                            }
                            if (finalScore > 0) {
                                addCoins(Math.floor(finalScore / 10));
                            }
                            setTimeout(() => setGameState('result'), 500);
                        }
                        return newLives;
                    });
                    setSelectedLetters([]);
                }
            }
        }
    };

    const useHint = () => {
        if (showHint) return;
        playClick();
        setShowHint(true);
    };

    const currentGuess = selectedLetters.map(i => scrambledLetters[i]).join('');

    // ========== LOADING ==========
    if (gameState === 'loading') {
        return (
            <GameLoading
                gameName="ترتيب الحروف"
                gameEmoji="🔡"
                gameColor="from-cyan-500 to-blue-600"
                onComplete={() => setGameState('menu')}
                tips={[
                    'ابدأ من الحروف الواضحة! 💡',
                    'التلميح يساعدك! 🎯',
                    'لديك 3 قلوب فقط! ❤️',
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
                        <h1 className="text-2xl font-bold text-gradient">🔡 ترتيب الحروف</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 flex flex-col items-center mt-8">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-7xl mb-4">🔤</div>
                        <h2 className="text-2xl font-bold mb-2">ترتيب الحروف</h2>
                        <p className="text-muted-foreground">رتب الحروف لتشكيل الكلمة!</p>
                    </div>

                    <div className="card-cartoon p-6 mb-6 text-center">
                        <p className="text-lg font-bold text-primary">🏆 أعلى نتيجة</p>
                        <p className="text-4xl font-black">{highScore}</p>
                    </div>

                    <button onClick={startGame} className="btn-primary px-12 py-4 text-xl">
                        🎮 ابدأ اللعب
                    </button>
                </main>
            </div>
        );
    }

    // Result
    if (gameState === 'result') {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center max-w-sm w-full animate-pop-in">
                    <div className="text-6xl mb-4">🏆</div>
                    <h2 className="text-2xl font-bold mb-2">انتهت اللعبة!</h2>

                    <div className="grid grid-cols-2 gap-4 my-6">
                        <div className="text-center">
                            <p className="text-3xl font-black text-primary">{score}</p>
                            <p className="text-muted-foreground">النقاط</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-amber-500">{level}</p>
                            <p className="text-muted-foreground">المستوى</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button onClick={startGame} className="btn-primary w-full py-4 text-lg">
                            🔄 لعب مرة أخرى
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
                    <div className="text-center">
                        <p className="text-xl font-bold">{score}</p>
                        <p className="text-xs text-muted-foreground">النقاط</p>
                    </div>
                    <div className="flex gap-1">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <span key={i} className={`text-2xl ${i < lives ? '' : 'opacity-20'}`}>
                                ❤️
                            </span>
                        ))}
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-bold">المستوى {level + 1}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {currentWord && (
                    <>
                        {/* Category */}
                        <div className="bg-primary/20 text-primary px-4 py-1 rounded-full mb-4 font-bold text-sm">
                            {currentWord.category}
                        </div>

                        {/* Answer slots */}
                        <div className="card-cartoon p-6 mb-4 text-center w-full">
                            <div className="flex justify-center gap-2 mb-4">
                                {currentWord.word.split('').map((_, i) => (
                                    <div
                                        key={i}
                                        className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-black transition-all ${selectedLetters[i] !== undefined
                                            ? 'bg-primary text-white border-primary'
                                            : 'bg-muted border-border'
                                            }`}
                                    >
                                        {selectedLetters[i] !== undefined
                                            ? scrambledLetters[selectedLetters[i]]
                                            : ''
                                        }
                                    </div>
                                ))}
                            </div>

                            {/* Hint */}
                            {showHint && (
                                <p className="text-muted-foreground text-sm animate-fade-in">
                                    💡 {currentWord.hint}
                                </p>
                            )}
                        </div>

                        {/* Scrambled letters */}
                        <div className="flex flex-wrap justify-center gap-2 mb-6">
                            {scrambledLetters.map((letter, i) => (
                                <button
                                    key={i}
                                    onClick={() => selectLetter(i)}
                                    disabled={selectedLetters.includes(i)}
                                    className={`w-14 h-14 rounded-xl font-black text-2xl transition-all ${selectedLetters.includes(i)
                                        ? 'bg-muted text-muted-foreground opacity-50'
                                        : 'bg-card border-2 border-border hover:bg-primary hover:text-white active:scale-90'
                                        }`}
                                >
                                    {letter}
                                </button>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => setSelectedLetters([])}
                                className="btn-secondary px-6 py-3"
                            >
                                🔄 مسح
                            </button>
                            <button
                                onClick={useHint}
                                disabled={showHint}
                                className={`px-6 py-3 rounded-xl font-bold ${showHint
                                    ? 'bg-muted text-muted-foreground'
                                    : 'bg-yellow-500 text-yellow-900'
                                    }`}
                            >
                                💡 تلميح
                            </button>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default WordScrambleGame;
