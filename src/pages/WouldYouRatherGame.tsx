/**
 * Would You Rather Game
 * 
 * Fun choice game for parties
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop } from '../services/soundService';

interface Question {
    id: number;
    optionA: string;
    optionB: string;
}

import { WOULD_YOU_RATHER } from '../data/partyGamesData';

// Map textual options to Question interface
const questions: Question[] = WOULD_YOU_RATHER.map((q, i) => ({
    id: i + 1,
    optionA: q.optionA,
    optionB: q.optionB
}));

const WouldYouRatherGame: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [votes, setVotes] = useState<{ a: number; b: number }[]>(
        questions.map(() => ({ a: 0, b: 0 }))
    );
    const [hasVoted, setHasVoted] = useState(false);
    const [myChoice, setMyChoice] = useState<'a' | 'b' | null>(null);
    const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([]);

    useEffect(() => {
        const shuffled = [...questions].sort(() => Math.random() - 0.5);
        setShuffledQuestions(shuffled);

        // Load fake votes
        const fakeVotes = questions.map(() => ({
            a: Math.floor(Math.random() * 100) + 50,
            b: Math.floor(Math.random() * 100) + 50,
        }));
        setVotes(fakeVotes);
    }, []);

    const currentQuestion = shuffledQuestions[currentIndex];

    const handleVote = (choice: 'a' | 'b') => {
        if (hasVoted) return;

        playPop();
        setMyChoice(choice);
        setHasVoted(true);

        setVotes(prev => {
            const updated = [...prev];
            if (choice === 'a') {
                updated[currentIndex] = { ...updated[currentIndex], a: updated[currentIndex].a + 1 };
            } else {
                updated[currentIndex] = { ...updated[currentIndex], b: updated[currentIndex].b + 1 };
            }
            return updated;
        });
    };

    const nextQuestion = () => {
        playClick();
        if (currentIndex < shuffledQuestions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setHasVoted(false);
            setMyChoice(null);
        } else {
            setCurrentIndex(0);
            setHasVoted(false);
            setMyChoice(null);
        }
    };

    const getPercentage = (choice: 'a' | 'b') => {
        const total = votes[currentIndex].a + votes[currentIndex].b;
        if (total === 0) return 50;
        return Math.round((choice === 'a' ? votes[currentIndex].a : votes[currentIndex].b) / total * 100);
    };

    if (shuffledQuestions.length === 0) {
        return <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="animate-spin text-4xl">⏳</div>
        </div>;
    }

    return (
        <div className="min-h-screen bg-background pb-20">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">🤷 هل تفضل</h1>
                    <div className="text-sm font-bold text-muted-foreground">
                        {currentIndex + 1}/{shuffledQuestions.length}
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                <div className="text-center mb-6 animate-fade-in">
                    <div className="text-5xl mb-4">🤔</div>
                    <h2 className="text-2xl font-bold mb-2">هل تفضل...</h2>
                </div>

                <div className="w-full space-y-4">
                    {/* Option A */}
                    <button
                        onClick={() => handleVote('a')}
                        disabled={hasVoted}
                        className={`
                            w-full p-6 rounded-2xl text-center font-bold text-lg transition-all
                            ${hasVoted
                                ? myChoice === 'a'
                                    ? 'bg-primary text-white scale-102'
                                    : 'bg-muted opacity-80'
                                : 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white hover:scale-105 active:scale-95'
                            }
                            ${hasVoted ? '' : 'shadow-xl'}
                        `}
                    >
                        <span>{currentQuestion.optionA}</span>
                        {hasVoted && (
                            <div className="mt-3">
                                <div className="w-full bg-white/30 h-3 rounded-full overflow-hidden mb-2">
                                    <div
                                        className="h-full bg-white transition-all duration-500"
                                        style={{ width: `${getPercentage('a')}%` }}
                                    />
                                </div>
                                <span className="text-2xl font-black">{getPercentage('a')}%</span>
                            </div>
                        )}
                    </button>

                    {/* VS */}
                    <div className="text-center text-2xl font-black text-gradient">أو</div>

                    {/* Option B */}
                    <button
                        onClick={() => handleVote('b')}
                        disabled={hasVoted}
                        className={`
                            w-full p-6 rounded-2xl text-center font-bold text-lg transition-all
                            ${hasVoted
                                ? myChoice === 'b'
                                    ? 'bg-primary text-white scale-102'
                                    : 'bg-muted opacity-80'
                                : 'bg-gradient-to-br from-pink-500 to-rose-500 text-white hover:scale-105 active:scale-95'
                            }
                            ${hasVoted ? '' : 'shadow-xl'}
                        `}
                    >
                        <span>{currentQuestion.optionB}</span>
                        {hasVoted && (
                            <div className="mt-3">
                                <div className="w-full bg-white/30 h-3 rounded-full overflow-hidden mb-2">
                                    <div
                                        className="h-full bg-white transition-all duration-500"
                                        style={{ width: `${getPercentage('b')}%` }}
                                    />
                                </div>
                                <span className="text-2xl font-black">{getPercentage('b')}%</span>
                            </div>
                        )}
                    </button>
                </div>

                {hasVoted && (
                    <button
                        onClick={nextQuestion}
                        className="mt-8 btn-primary px-8 py-4 text-lg animate-slide-up"
                    >
                        السؤال التالي ←
                    </button>
                )}
            </main>
        </div>
    );
};

export default WouldYouRatherGame;
