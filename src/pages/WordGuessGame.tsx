/**
 * Word Guess Game
 * 
 * Describe the word without saying it!
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playVictory, playLose, playTick, playGo, playPop } from '../services/soundService';

interface Team {
    name: string;
    score: number;
    color: string;
}

type GamePhase = 'setup' | 'ready' | 'playing' | 'roundEnd' | 'gameEnd';

// Word categories
import { HANGMAN_WORDS, SPY_LOCATIONS, SCRAMBLE_WORDS, EMOJI_GUESSES } from '../data/wordGamesData';

// Helper to unique array
const unique = (arr: string[]) => Array.from(new Set(arr));

// Build Categories dynamically
const WORD_CATEGORIES: { name: string; emoji: string; words: string[] }[] = [
    {
        name: 'أفلام وفن',
        emoji: '🎬',
        words: unique([
            ...EMOJI_GUESSES.filter(e => ['أفلام', 'مسلسلات', 'كرتون'].includes(e.category)).map(e => e.answer),
            'هاري بوتر', 'الجوكر', 'جيمس بوند', 'ميشن امبوسيبل', 'فاست اند فيوريس', 'جومانجي', 'عادل إمام', 'الزعيم', 'أحمد زكي'
        ]),
    },
    {
        name: 'مشاهير',
        emoji: '⭐',
        words: ['محمد صلاح', 'كريستيانو رونالدو', 'ميسي', 'عمرو دياب', 'تامر حسني', 'نانسي عجرم', 'أحمد حلمي', 'محمد رمضان', 'كاظم الساهر', 'فيروز', 'أم كلثوم', 'عبد الحليم', 'محمد عبده', 'راغب علامة', 'إليسا', 'شيرين', 'أصالة', 'ماجد المهندس', 'حسين الجسمي', 'أنغام'],
    },
    {
        name: 'أكلات',
        emoji: '🍽️',
        words: unique([
            ...SPY_LOCATIONS.food,
            ...HANGMAN_WORDS.food.map(w => w.word),
            ...SCRAMBLE_WORDS.filter(w => w.category === 'طعام').map(w => w.word)
        ]),
    },
    {
        name: 'جغرافيا',
        emoji: '🌍',
        words: unique([
            ...HANGMAN_WORDS.countries.map(w => w.word),
            // Add some cities/places from Spy locations if suitable, or hardcode generic ones
            'القاهرة', 'دبي', 'الرياض', 'لندن', 'باريس', 'نيويورك', 'طوكيو', 'مكة', 'المدينة', 'القدس'
        ]),
    },
    {
        name: 'رياضة',
        emoji: '⚽',
        words: unique([
            ...SPY_LOCATIONS.sports,
            ...HANGMAN_WORDS.sports.map(w => w.word)
        ]),
    },
    {
        name: 'حيوانات',
        emoji: '🦁',
        words: unique([
            ...SPY_LOCATIONS.animals,
            ...HANGMAN_WORDS.animals.map(w => w.word)
        ]),
    },
    {
        name: 'مهن',
        emoji: '👨‍⚕️',
        words: unique([
            ...SPY_LOCATIONS.jobs,
            ...SCRAMBLE_WORDS.filter(w => w.category === 'مهن').map(w => w.word)
        ]),
    }
];

const WordGuessGame: React.FC = () => {
    const [phase, setPhase] = useState<GamePhase>('setup');
    const [teams, setTeams] = useState<Team[]>([
        { name: 'الفريق الأزرق', score: 0, color: 'from-blue-500 to-indigo-500' },
        { name: 'الفريق الأحمر', score: 0, color: 'from-red-500 to-pink-500' },
    ]);
    const [currentTeam, setCurrentTeam] = useState(0);
    const [roundWords, setRoundWords] = useState<string[]>([]);
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(60);
    const [roundScore, setRoundScore] = useState(0);
    const [skipsLeft, setSkipsLeft] = useState(3);
    const [selectedCategories, setSelectedCategories] = useState<Set<number>>(new Set([0, 1, 2, 3, 4, 5, 6]));
    const [roundTime, setRoundTime] = useState(60);
    const [winScore, setWinScore] = useState(10);

    /**
     * Toggle category
     */
    const toggleCategory = (index: number) => {
        playClick();
        const newSet = new Set(selectedCategories);
        if (newSet.has(index)) {
            if (newSet.size > 1) newSet.delete(index);
        } else {
            newSet.add(index);
        }
        setSelectedCategories(newSet);
    };

    /**
     * Start round
     */
    const startRound = useCallback(() => {
        playGo();

        // Get words from selected categories
        const allWords: string[] = [];
        selectedCategories.forEach(catIndex => {
            allWords.push(...WORD_CATEGORIES[catIndex].words);
        });

        // Shuffle and pick words
        const shuffled = allWords.sort(() => Math.random() - 0.5);
        setRoundWords(shuffled.slice(0, 20));
        setCurrentWordIndex(0);
        setTimeLeft(roundTime);
        setRoundScore(0);
        setSkipsLeft(3);
        setPhase('playing');
    }, [selectedCategories, roundTime]);

    /**
     * Timer
     */
    useEffect(() => {
        if (phase !== 'playing') return;

        if (timeLeft <= 0) {
            endRound();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 4 && t > 1) playTick();
                if (t === 1) playLose();
                return t - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [phase, timeLeft]);

    /**
     * Correct answer
     */
    const correctAnswer = () => {
        playPop();
        setRoundScore(s => s + 1);
        nextWord();
    };

    /**
     * Skip word
     */
    const skipWord = () => {
        if (skipsLeft <= 0) return;
        playClick();
        setSkipsLeft(s => s - 1);
        nextWord();
    };

    /**
     * Next word
     */
    const nextWord = () => {
        if (currentWordIndex >= roundWords.length - 1) {
            endRound();
        } else {
            setCurrentWordIndex(i => i + 1);
        }
    };

    /**
     * End round
     */
    const endRound = () => {
        setPhase('roundEnd');

        // Update team score
        const newTeams = [...teams];
        newTeams[currentTeam].score += roundScore;
        setTeams(newTeams);

        // Check win
        if (newTeams[currentTeam].score >= winScore) {
            playVictory();
            setPhase('gameEnd');
        }
    };

    /**
     * Next team
     */
    const nextTeam = () => {
        playClick();
        setCurrentTeam(t => (t + 1) % teams.length);
        setPhase('ready');
    };

    /**
     * Reset game
     */
    const resetGame = () => {
        playClick();
        setPhase('setup');
        setTeams([
            { name: 'الفريق الأزرق', score: 0, color: 'from-blue-500 to-indigo-500' },
            { name: 'الفريق الأحمر', score: 0, color: 'from-red-500 to-pink-500' },
        ]);
        setCurrentTeam(0);
    };

    // Setup
    if (phase === 'setup') {
        return (
            <div className="min-h-screen bg-background safe-area-inset">
                <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-xl font-bold text-gradient">🔤 احزر الكلمة</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 pb-8">
                    <div className="text-center mb-6 animate-slide-up">
                        <div className="text-6xl mb-4 animate-bounce-subtle">🎯</div>
                        <p className="text-muted-foreground">
                            اوصف الكلمة بدون قولها!
                        </p>
                    </div>

                    {/* Categories */}
                    <div className="card-cartoon p-4 mb-4">
                        <p className="font-bold mb-3">📁 اختر الفئات:</p>
                        <div className="grid grid-cols-3 gap-2">
                            {WORD_CATEGORIES.map((cat, i) => (
                                <button
                                    key={i}
                                    onClick={() => toggleCategory(i)}
                                    className={`p-2 rounded-xl border-2 transition-all ${selectedCategories.has(i) ? 'border-primary bg-primary/20' : 'border-border opacity-50'
                                        }`}
                                >
                                    <span className="text-2xl block">{cat.emoji}</span>
                                    <span className="text-xs">{cat.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Settings */}
                    <div className="card-cartoon p-4 mb-4">
                        <div className="flex justify-between items-center mb-4">
                            <span className="font-bold">⏱️ وقت الجولة:</span>
                            <div className="flex gap-2">
                                {[30, 60, 90].map(t => (
                                    <button
                                        key={t}
                                        onClick={() => { playClick(); setRoundTime(t); }}
                                        className={`px-3 py-1 rounded-lg border-2 ${roundTime === t ? 'border-primary bg-primary/20' : 'border-border'
                                            }`}
                                    >
                                        {t}s
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="font-bold">🏆 نقاط الفوز:</span>
                            <div className="flex gap-2">
                                {[5, 10, 15].map(s => (
                                    <button
                                        key={s}
                                        onClick={() => { playClick(); setWinScore(s); }}
                                        className={`px-3 py-1 rounded-lg border-2 ${winScore === s ? 'border-primary bg-primary/20' : 'border-border'
                                            }`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Teams */}
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        {teams.map((team, i) => (
                            <div key={i} className={`card-cartoon p-4 text-center bg-gradient-to-br ${team.color}`}>
                                <span className="text-3xl block mb-2">{i === 0 ? '🔵' : '🔴'}</span>
                                <p className="font-bold text-white">{team.name}</p>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => { playClick(); setPhase('ready'); }}
                        className="btn-primary w-full mobile-btn"
                    >
                        🚀 ابدأ اللعبة
                    </button>
                </main>
            </div>
        );
    }

    // Ready screen
    if (phase === 'ready') {
        const team = teams[currentTeam];
        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col items-center justify-center p-4">
                <div className={`card-cartoon p-8 text-center animate-slide-up bg-gradient-to-br ${team.color}`}>
                    <span className="text-6xl block mb-4">🎤</span>
                    <h2 className="text-2xl font-bold text-white mb-2">{team.name}</h2>
                    <p className="text-white/80 mb-6">استعدوا!</p>

                    <div className="bg-black/20 rounded-xl p-4 mb-6">
                        <div className="flex justify-around text-white">
                            <div>
                                <p className="text-2xl font-bold">{teams[0].score}</p>
                                <p className="text-xs">{teams[0].name}</p>
                            </div>
                            <div className="text-2xl font-bold">-</div>
                            <div>
                                <p className="text-2xl font-bold">{teams[1].score}</p>
                                <p className="text-xs">{teams[1].name}</p>
                            </div>
                        </div>
                    </div>

                    <button onClick={startRound} className="btn-primary px-8 py-4 text-lg">
                        🎯 ابدأ الجولة
                    </button>
                </div>
            </div>
        );
    }

    // Playing
    if (phase === 'playing') {
        const currentWord = roundWords[currentWordIndex];
        const team = teams[currentTeam];

        return (
            <div className={`min-h-screen flex flex-col bg-gradient-to-br ${team.color}`} style={{ paddingBottom: '5rem' }}>
                {/* Timer & Score - Fixed at top */}
                <header className="sticky top-0 z-40 p-4 text-white bg-black/20 backdrop-blur-sm">
                    <div className="flex justify-between items-center max-w-md mx-auto">
                        <div className="text-center">
                            <p className="text-2xl font-bold">{roundScore}</p>
                            <p className="text-xs">النقاط</p>
                        </div>
                        <div className={`text-center ${timeLeft <= 10 ? 'animate-pulse' : ''}`}>
                            <p className={`text-4xl font-black ${timeLeft <= 10 ? 'text-yellow-300' : ''}`}>
                                {timeLeft}
                            </p>
                            <p className="text-xs">ثانية</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold">{skipsLeft}</p>
                            <p className="text-xs">تخطي</p>
                        </div>
                    </div>
                </header>

                {/* Word */}
                <div className="flex-1 flex items-center justify-center p-4">
                    <div className="card-cartoon p-8 text-center animate-pop-in max-w-sm w-full">
                        <p className="text-sm text-muted-foreground mb-2">اوصف هذه الكلمة:</p>
                        <p className="text-3xl font-black text-primary">{currentWord}</p>
                    </div>
                </div>

                {/* Buttons - Fixed at bottom above nav */}
                <div className="sticky bottom-20 z-30 p-4 bg-black/20 backdrop-blur-sm">
                    <div className="flex gap-3 max-w-md mx-auto">
                        <button
                            onClick={skipWord}
                            disabled={skipsLeft <= 0}
                            className={`flex-1 py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform ${skipsLeft > 0 ? 'bg-yellow-500 text-yellow-900' : 'bg-gray-500 text-gray-300'
                                }`}
                        >
                            ⏭️ تخطي ({skipsLeft})
                        </button>
                        <button
                            onClick={correctAnswer}
                            className="flex-1 py-4 rounded-xl bg-green-500 text-white font-bold text-lg shadow-lg active:scale-95 transition-transform"
                        >
                            ✓ صحيح!
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Round end
    if (phase === 'roundEnd') {
        const team = teams[currentTeam];
        return (
            <div className="min-h-screen bg-background safe-area-inset flex flex-col items-center justify-center p-4">
                <div className="card-cartoon p-8 text-center animate-slide-up">
                    <span className="text-6xl block mb-4">⏱️</span>
                    <h2 className="text-2xl font-bold mb-4">انتهى الوقت!</h2>

                    <div className={`bg-gradient-to-br ${team.color} rounded-xl p-4 mb-6`}>
                        <p className="text-white/80 text-sm">{team.name}</p>
                        <p className="text-4xl font-black text-white">+{roundScore}</p>
                    </div>

                    <div className="bg-muted rounded-xl p-4 mb-6">
                        <div className="flex justify-around">
                            <div className="text-center">
                                <p className="text-2xl font-bold">{teams[0].score}</p>
                                <p className="text-xs text-muted-foreground">{teams[0].name}</p>
                            </div>
                            <div className="text-2xl font-bold text-muted-foreground">-</div>
                            <div className="text-center">
                                <p className="text-2xl font-bold">{teams[1].score}</p>
                                <p className="text-xs text-muted-foreground">{teams[1].name}</p>
                            </div>
                        </div>
                    </div>

                    <button onClick={nextTeam} className="btn-primary px-8">
                        الفريق التالي ←
                    </button>
                </div>
            </div>
        );
    }

    // Game end
    const winner = teams.reduce((a, b) => a.score > b.score ? a : b);
    return (
        <div className="min-h-screen bg-background safe-area-inset flex flex-col items-center justify-center p-4">
            <div className="text-center animate-slide-up">
                <span className="text-8xl block mb-6">🏆</span>
                <h1 className="text-3xl font-bold mb-4">فاز {winner.name}!</h1>

                <div className="flex justify-center gap-8 mb-8">
                    {teams.map((team, i) => (
                        <div key={i} className={`p-4 rounded-xl ${winner === team ? 'bg-success/20 ring-4 ring-success' : 'bg-muted'}`}>
                            <p className="text-3xl font-black">{team.score}</p>
                            <p className="text-sm">{team.name}</p>
                        </div>
                    ))}
                </div>

                <div className="flex gap-3">
                    <button onClick={resetGame} className="btn-primary px-6">
                        🔄 لعب مجدداً
                    </button>
                    <Link to="/" onClick={() => playClick()} className="btn-secondary px-6">
                        🏠 الرئيسية
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default WordGuessGame;

