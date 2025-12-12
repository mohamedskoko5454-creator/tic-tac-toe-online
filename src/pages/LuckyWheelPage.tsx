/**
 * Lucky Wheel Page
 * 
 * Spin the wheel to win coins and rewards!
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory } from '../services/soundService';
import { addCoins, getCoins, spendCoins } from '../services/dailyChallengesService';

interface WheelSlice {
    reward: number;
    label: string;
    color: string;
    emoji: string;
}

const WHEEL_SLICES: WheelSlice[] = [
    { reward: 10, label: '10', color: '#ef4444', emoji: '🪙' },
    { reward: 25, label: '25', color: '#f97316', emoji: '🪙' },
    { reward: 50, label: '50', color: '#eab308', emoji: '💰' },
    { reward: 5, label: '5', color: '#22c55e', emoji: '🪙' },
    { reward: 100, label: '100', color: '#3b82f6', emoji: '💎' },
    { reward: 15, label: '15', color: '#8b5cf6', emoji: '🪙' },
    { reward: 200, label: '200', color: '#ec4899', emoji: '🏆' },
    { reward: 20, label: '20', color: '#06b6d4', emoji: '🪙' },
];

const SPIN_KEY = 'last-spin-date';
const FREE_SPINS_KEY = 'free-spins';

const LuckyWheelPage: React.FC = () => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [result, setResult] = useState<WheelSlice | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [coins, setCoins] = useState(0);
    const [canSpin, setCanSpin] = useState(false);
    const [freeSpins, setFreeSpins] = useState(0);
    const [timeUntilNextSpin, setTimeUntilNextSpin] = useState('');

    // Check if can spin
    useEffect(() => {
        const checkSpinAvailability = () => {
            const lastSpin = localStorage.getItem(SPIN_KEY);
            const savedFreeSpins = parseInt(localStorage.getItem(FREE_SPINS_KEY) || '0');
            setFreeSpins(savedFreeSpins);

            if (savedFreeSpins > 0) {
                setCanSpin(true);
                setTimeUntilNextSpin('');
                return;
            }

            if (!lastSpin) {
                setCanSpin(true);
                return;
            }

            const lastSpinDate = new Date(lastSpin);
            const now = new Date();
            const hoursSinceLastSpin = (now.getTime() - lastSpinDate.getTime()) / (1000 * 60 * 60);

            if (hoursSinceLastSpin >= 24) {
                setCanSpin(true);
                setTimeUntilNextSpin('');
            } else {
                setCanSpin(false);
                const hoursLeft = Math.ceil(24 - hoursSinceLastSpin);
                const minutesLeft = Math.ceil((24 - hoursSinceLastSpin) * 60) % 60;
                setTimeUntilNextSpin(`${hoursLeft}س ${minutesLeft}د`);
            }
        };

        checkSpinAvailability();
        setCoins(getCoins());
        const interval = setInterval(checkSpinAvailability, 60000);
        return () => clearInterval(interval);
    }, []);

    // Spin the wheel
    const spin = () => {
        if (isSpinning || !canSpin) return;
        playClick();

        const sliceIndex = Math.floor(Math.random() * WHEEL_SLICES.length);
        const slice = WHEEL_SLICES[sliceIndex];

        // Calculate rotation
        const sliceAngle = 360 / WHEEL_SLICES.length;
        const targetAngle = 360 - (sliceIndex * sliceAngle) - (sliceAngle / 2);
        const spins = 5 + Math.floor(Math.random() * 3);
        const finalRotation = rotation + (spins * 360) + targetAngle;

        setIsSpinning(true);
        setRotation(finalRotation);

        // Handle result after spin
        setTimeout(() => {
            setIsSpinning(false);
            setResult(slice);
            setShowResult(true);
            playVictory();

            // Add coins
            const newTotal = addCoins(slice.reward);
            setCoins(newTotal);

            // Update spin availability
            if (freeSpins > 0) {
                const newFreeSpins = freeSpins - 1;
                setFreeSpins(newFreeSpins);
                localStorage.setItem(FREE_SPINS_KEY, newFreeSpins.toString());
                if (newFreeSpins === 0) {
                    localStorage.setItem(SPIN_KEY, new Date().toISOString());
                    setCanSpin(false);
                }
            } else {
                localStorage.setItem(SPIN_KEY, new Date().toISOString());
                setCanSpin(false);
            }
        }, 4000);
    };

    // Buy extra spin
    const buyExtraSpin = () => {
        const cost = 50;
        if (coins >= cost) {
            const success = spendCoins(cost);
            if (success) {
                playPop();
                setCoins(getCoins());
                const newFreeSpins = freeSpins + 1;
                setFreeSpins(newFreeSpins);
                localStorage.setItem(FREE_SPINS_KEY, newFreeSpins.toString());
                setCanSpin(true);
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-900 to-blue-900 pb-24">
            <header className="sticky top-0 z-40 bg-black/30 backdrop-blur border-b border-white/10 p-4">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <Link to="/" className="btn-icon bg-white/10 text-white" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-white">🎡 عجلة الحظ</h1>
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-1.5 rounded-full font-bold text-sm flex items-center gap-1">
                        <span>💰</span>
                        <span className="text-amber-900">{coins}</span>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                {/* Wheel Container */}
                <div className="relative w-80 h-80 my-8">
                    {/* Pointer */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
                        <div className="w-0 h-0 border-l-[15px] border-r-[15px] border-t-[30px] border-l-transparent border-r-transparent border-t-yellow-400 drop-shadow-lg" />
                    </div>

                    {/* Wheel */}
                    <div
                        className="w-full h-full rounded-full border-8 border-yellow-400 shadow-2xl overflow-hidden transition-transform"
                        style={{
                            transform: `rotate(${rotation}deg)`,
                            transitionDuration: isSpinning ? '4s' : '0s',
                            transitionTimingFunction: 'cubic-bezier(0.17, 0.67, 0.12, 0.99)',
                        }}
                    >
                        <svg viewBox="0 0 100 100" className="w-full h-full">
                            {WHEEL_SLICES.map((slice, i) => {
                                const angle = 360 / WHEEL_SLICES.length;
                                const startAngle = i * angle;
                                const endAngle = startAngle + angle;

                                const startRad = (startAngle - 90) * Math.PI / 180;
                                const endRad = (endAngle - 90) * Math.PI / 180;

                                const x1 = 50 + 50 * Math.cos(startRad);
                                const y1 = 50 + 50 * Math.sin(startRad);
                                const x2 = 50 + 50 * Math.cos(endRad);
                                const y2 = 50 + 50 * Math.sin(endRad);

                                const largeArc = angle > 180 ? 1 : 0;
                                const path = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`;

                                const midAngle = (startAngle + angle / 2 - 90) * Math.PI / 180;
                                const textX = 50 + 33 * Math.cos(midAngle);
                                const textY = 50 + 33 * Math.sin(midAngle);

                                return (
                                    <g key={i}>
                                        <path d={path} fill={slice.color} stroke="#fff" strokeWidth="0.5" />
                                        <text
                                            x={textX}
                                            y={textY}
                                            fill="white"
                                            fontSize="6"
                                            fontWeight="bold"
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            transform={`rotate(${startAngle + angle / 2}, ${textX}, ${textY})`}
                                        >
                                            {slice.emoji} {slice.label}
                                        </text>
                                    </g>
                                );
                            })}
                            {/* Center */}
                            <circle cx="50" cy="50" r="8" fill="#fbbf24" stroke="#fff" strokeWidth="2" />
                        </svg>
                    </div>
                </div>

                {/* Spin Button */}
                <button
                    onClick={spin}
                    disabled={isSpinning || !canSpin}
                    className={`w-full py-5 rounded-2xl font-bold text-2xl transition-all ${canSpin && !isSpinning
                        ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-white shadow-lg shadow-amber-500/30 hover:scale-105'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    {isSpinning ? '🎡 جاري الدوران...' : canSpin ? '🎯 دوّر العجلة!' : `⏰ ${timeUntilNextSpin}`}
                </button>

                {/* Free spins indicator */}
                {freeSpins > 0 && (
                    <p className="text-green-400 mt-3 font-bold">
                        ✨ لديك {freeSpins} دورة مجانية!
                    </p>
                )}

                {/* Buy extra spin */}
                {!canSpin && (
                    <button
                        onClick={buyExtraSpin}
                        disabled={coins < 50}
                        className={`mt-4 px-6 py-3 rounded-xl font-bold ${coins >= 50
                            ? 'bg-purple-500 text-white hover:bg-purple-600'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        💰 شراء دورة إضافية (50 عملة)
                    </button>
                )}

                {/* Info */}
                <div className="mt-8 bg-white/10 backdrop-blur rounded-2xl p-4 w-full">
                    <h3 className="font-bold text-white mb-3">🎁 الجوائز الممكنة:</h3>
                    <div className="grid grid-cols-4 gap-2">
                        {WHEEL_SLICES.map((slice, i) => (
                            <div
                                key={i}
                                className="text-center p-2 rounded-lg"
                                style={{ backgroundColor: slice.color + '40' }}
                            >
                                <span className="block text-lg">{slice.emoji}</span>
                                <span className="text-white text-sm font-bold">{slice.reward}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Result Modal */}
            {showResult && result && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div className="bg-gradient-to-br from-yellow-400 to-amber-500 rounded-3xl p-8 max-w-sm w-full text-center animate-pop-in">
                        <div className="text-8xl mb-4 animate-bounce">{result.emoji}</div>
                        <h2 className="text-3xl font-black text-white mb-2">مبروك!</h2>
                        <p className="text-white/80 mb-4">لقد ربحت</p>
                        <div className="text-6xl font-black text-white mb-6">
                            {result.reward} 🪙
                        </div>
                        <button
                            onClick={() => setShowResult(false)}
                            className="w-full py-4 bg-white text-amber-600 rounded-2xl font-bold text-xl"
                        >
                            ✓ رائع!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LuckyWheelPage;
