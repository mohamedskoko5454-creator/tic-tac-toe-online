/**
 * Game Loading Screen
 * 
 * Animated loading screen for individual games
 */

import React, { useEffect, useState } from 'react';

interface GameLoadingProps {
    gameName: string;
    gameEmoji: string;
    gameColor?: string;
    onComplete: () => void;
    tips?: string[];
}

const DEFAULT_TIPS = [
    'اضغط سريعاً لتكسب نقاط أكثر! ⚡',
    'تدرب كل يوم لتحسين مهاراتك! 💪',
    'شارك النتيجة مع أصدقائك! 👥',
    'أكمل التحديات اليومية للمكافآت! 🎁',
    'استخدم العملات لشراء مظاهر جديدة! 🛍️',
];

const GameLoading: React.FC<GameLoadingProps> = ({
    gameName,
    gameEmoji,
    gameColor = 'from-primary to-accent',
    onComplete,
    tips = DEFAULT_TIPS,
}) => {
    const [tip] = useState(() => tips[Math.floor(Math.random() * tips.length)]);
    const [dots, setDots] = useState('');

    useEffect(() => {
        // Dots animation
        const dotsInterval = setInterval(() => {
            setDots(prev => prev.length >= 3 ? '' : prev + '.');
        }, 400);

        // Complete after short delay
        const timer = setTimeout(onComplete, 1500);

        return () => {
            clearInterval(dotsInterval);
            clearTimeout(timer);
        };
    }, [onComplete]);

    return (
        <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br ${gameColor}`}>
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-30">
                <div className="absolute w-64 h-64 bg-white rounded-full blur-3xl -top-32 -left-32 animate-pulse" />
                <div className="absolute w-64 h-64 bg-white rounded-full blur-3xl -bottom-32 -right-32 animate-pulse" style={{ animationDelay: '0.5s' }} />
            </div>

            {/* Game icon */}
            <div className="relative z-10 text-center animate-pop-in">
                <div className="w-32 h-32 rounded-3xl bg-white/20 backdrop-blur flex items-center justify-center mb-6 mx-auto shadow-2xl">
                    <span className="text-7xl animate-bounce-subtle">{gameEmoji}</span>
                </div>

                <h1 className="text-3xl font-bold text-white mb-2">{gameName}</h1>
                <p className="text-white/80 text-lg mb-8">جاري التحميل{dots}</p>

                {/* Loading spinner */}
                <div className="w-16 h-16 mx-auto mb-8 relative">
                    <div className="absolute inset-0 border-4 border-white/30 rounded-full" />
                    <div className="absolute inset-0 border-4 border-white border-t-transparent rounded-full animate-spin" />
                </div>

                {/* Tip */}
                <div className="bg-white/10 backdrop-blur rounded-xl px-6 py-3 max-w-xs mx-auto">
                    <p className="text-white/90 text-sm">💡 {tip}</p>
                </div>
            </div>
        </div>
    );
};

export default GameLoading;
