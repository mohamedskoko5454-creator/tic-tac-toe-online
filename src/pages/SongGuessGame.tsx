/**
 * Song Guess Game - Fixed Version
 * 
 * Guess the artist from the song name!
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playLose, playVictory } from '../services/soundService';
import { addCoins, recordGamePlay } from '../services/dailyChallengesService';
import { SONG_LYRICS } from '../data/wordGamesData';

interface SongData {
    question: string;
    correctAnswer: string;
    options: string[];
}

// Map SONG_LYRICS to SongData interface - shuffle options properly
const prepareSongs = (): SongData[] => {
    return SONG_LYRICS.map(s => {
        // Shuffle options without including the answer visible
        const shuffledOptions = [...s.options].sort(() => Math.random() - 0.5);
        return {
            question: s.lyrics,
            correctAnswer: s.answer,
            options: shuffledOptions
        };
    }).sort(() => Math.random() - 0.5);
};

const SongGuessGame: React.FC = () => {
    const [gameState, setGameState] = useState<'menu' | 'playing' | 'result'>('menu');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(3);
    const [songs, setSongs] = useState<SongData[]>([]);
    const [answered, setAnswered] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [highScore, setHighScore] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);

    useEffect(() => {
        const saved = localStorage.getItem('song_guess_highscore');
        if (saved) setHighScore(parseInt(saved));
    }, []);

    const startGame = () => {
        playClick();
        setSongs(prepareSongs());
        setCurrentIndex(0);
        setScore(0);
        setLives(3);
        setCorrectCount(0);
        setAnswered(false);
        setSelectedAnswer(null);
        setGameState('playing');
    };

    const handleAnswer = (answer: string) => {
        if (answered) return;

        setAnswered(true);
        setSelectedAnswer(answer);

        const song = songs[currentIndex];
        const isCorrect = answer === song.correctAnswer;

        if (isCorrect) {
            playPop();
            setScore(s => s + 10);
            setCorrectCount(c => c + 1);
        } else {
            playLose();
            setLives(l => l - 1);
        }

        setTimeout(() => {
            const newLives = isCorrect ? lives : lives - 1;

            if (newLives <= 0) {
                // Game over
                const finalScore = score + (isCorrect ? 10 : 0);
                if (finalScore > highScore) {
                    setHighScore(finalScore);
                    localStorage.setItem('song_guess_highscore', String(finalScore));
                }
                if (finalScore > 0) addCoins(Math.floor(finalScore / 10));
                recordGamePlay(finalScore > 50);
                playVictory();
                setGameState('result');
            } else if (currentIndex >= songs.length - 1) {
                // Completed all songs
                const finalScore = score + (isCorrect ? 10 : 0);
                if (finalScore > highScore) {
                    setHighScore(finalScore);
                    localStorage.setItem('song_guess_highscore', String(finalScore));
                }
                addCoins(Math.floor(finalScore / 10));
                recordGamePlay(true);
                playVictory();
                setGameState('result');
            } else {
                // Next question
                setCurrentIndex(i => i + 1);
                setAnswered(false);
                setSelectedAnswer(null);
            }
        }, 1500);
    };

    // Menu
    if (gameState === 'menu') {
        return (
            <div className="min-h-screen bg-background pb-24">
                <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                    <div className="max-w-md mx-auto flex items-center justify-between">
                        <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                        <h1 className="text-2xl font-bold text-gradient">🎵 خمّن الفنان</h1>
                        <div className="w-10"></div>
                    </div>
                </header>

                <main className="max-w-md mx-auto p-4 flex flex-col items-center mt-8">
                    <div className="text-center mb-8 animate-slide-up">
                        <div className="text-7xl mb-4">🎤</div>
                        <h2 className="text-2xl font-bold mb-2">خمّن مغني الأغنية</h2>
                        <p className="text-muted-foreground">من يغني هذه الأغنية الشهيرة؟</p>
                    </div>

                    <div className="card-cartoon p-6 mb-6 text-center w-full max-w-xs">
                        <p className="text-lg font-bold text-primary">🏆 أعلى نتيجة</p>
                        <p className="text-4xl font-black">{highScore}</p>
                    </div>

                    <div className="card-cartoon p-4 mb-6 bg-primary/10 text-center">
                        <p className="text-sm">
                            <span className="text-2xl">💡</span><br />
                            سنعرض لك اسم أغنية شهيرة<br />
                            عليك تخمين من يغنيها!
                        </p>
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
                    <div className="text-6xl mb-4">🎉</div>
                    <h2 className="text-2xl font-bold mb-2">أحسنت!</h2>

                    <div className="grid grid-cols-3 gap-4 my-6">
                        <div className="text-center">
                            <p className="text-3xl font-black text-primary">{score}</p>
                            <p className="text-muted-foreground text-sm">النقاط</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-green-500">{correctCount}</p>
                            <p className="text-muted-foreground text-sm">صحيح</p>
                        </div>
                        <div className="text-center">
                            <p className="text-3xl font-black text-amber-500">{highScore}</p>
                            <p className="text-muted-foreground text-sm">الأعلى</p>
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
    const song = songs[currentIndex];
    if (!song) return null;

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
                        <p className="text-sm font-bold">{currentIndex + 1}/{Math.min(songs.length, 10)}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {/* Question display */}
                <div className="card-cartoon p-6 mb-6 text-center w-full bg-gradient-to-br from-purple-500/20 to-pink-500/20">
                    <p className="text-sm text-muted-foreground mb-2">🎵 من يغني هذه الأغنية؟</p>
                    <p className="text-2xl font-bold">{song.question}</p>
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 gap-3 w-full">
                    {song.options.map((option, i) => {
                        const isCorrect = option === song.correctAnswer;
                        const isSelected = option === selectedAnswer;

                        return (
                            <button
                                key={i}
                                onClick={() => handleAnswer(option)}
                                disabled={answered}
                                className={`
                                    p-4 rounded-xl font-bold text-lg transition-all text-center
                                    ${answered
                                        ? isCorrect
                                            ? 'bg-success text-white scale-105'
                                            : isSelected
                                                ? 'bg-destructive text-white'
                                                : 'bg-muted opacity-50'
                                        : 'bg-card border-2 border-border hover:bg-primary hover:text-white active:scale-95'
                                    }
                                `}
                            >
                                {option}
                            </button>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default SongGuessGame;
