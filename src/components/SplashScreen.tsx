/**
 * Splash Screen Component
 * 
 * Beautiful animated loading screen for the app
 */

import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
    onComplete: () => void;
    duration?: number;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, duration = 2500 }) => {
    const [progress, setProgress] = useState(0);
    const [phase, setPhase] = useState<'loading' | 'complete'>('loading');
    const [tip] = useState(() => {
        const tips = [
            '💡 أكمل التحديات اليومية للمزيد من العملات!',
            '🎯 تدرب كل يوم لتحسين مهاراتك!',
            '👥 شارك النتائج مع أصدقائك!',
            '🎡 ادور العجلة يومياً مجاناً!',
            '🛒 اشترِ مظاهر جديدة من المتجر!',
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    });

    useEffect(() => {
        // Progress animation
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 2;
            });
        }, duration / 50);

        // Complete after duration
        const timer = setTimeout(() => {
            setPhase('complete');
            setTimeout(onComplete, 500);
        }, duration);

        return () => {
            clearInterval(interval);
            clearTimeout(timer);
        };
    }, [duration, onComplete]);

    return (
        <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 transition-opacity duration-500 ${phase === 'complete' ? 'opacity-0' : 'opacity-100'}`}>
            {/* Animated background orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute w-96 h-96 bg-purple-500/30 rounded-full blur-3xl -top-48 -left-48 animate-pulse" />
                <div className="absolute w-96 h-96 bg-pink-500/30 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute w-64 h-64 bg-blue-500/20 rounded-full blur-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{ animationDelay: '0.5s' }} />
            </div>

            {/* Floating game emojis */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {['🎮', '🎲', '🎯', '🏆', '⭐', '🎪', '🎰', '🃏'].map((emoji, i) => (
                    <div
                        key={i}
                        className="absolute text-4xl opacity-20 animate-float"
                        style={{
                            left: `${10 + (i * 12)}%`,
                            top: `${20 + ((i % 3) * 25)}%`,
                            animationDelay: `${i * 0.3}s`,
                            animationDuration: `${3 + Math.random() * 2}s`,
                        }}
                    >
                        {emoji}
                    </div>
                ))}
            </div>

            {/* Logo */}
            <div className="relative z-10 text-center animate-pop-in">
                {/* Animated rings */}
                <div className="relative w-40 h-40 mx-auto mb-8">
                    <div className="absolute inset-0 rounded-full border-4 border-white/20 animate-ping" style={{ animationDuration: '2s' }} />
                    <div className="absolute inset-4 rounded-full border-4 border-white/30 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.3s' }} />
                    <div className="absolute inset-8 rounded-full border-4 border-white/40 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.6s' }} />

                    {/* Center logo */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-28 h-28 rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/50 animate-bounce-subtle">
                            <img src="/logo.png" alt="Saadoun Hub" className="w-full h-full object-cover" />
                        </div>
                    </div>
                </div>

                {/* App name */}
                <h1 className="text-4xl font-black text-white mb-2 tracking-wider">
                    <span className="bg-gradient-to-r from-yellow-200 via-pink-200 to-purple-200 bg-clip-text text-transparent">
                        Saadoun Hub
                    </span>
                </h1>
                <p className="text-white/60 text-lg mb-6">مركز الألعاب العربي ⭐</p>

                {/* Progress bar */}
                <div className="w-64 mx-auto mb-6">
                    <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 rounded-full transition-all duration-100"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="text-white/50 text-sm mt-2">جاري التحميل... {progress}%</p>
                </div>

                {/* Tip */}
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-4 max-w-xs mx-auto border border-white/10">
                    <p className="text-white/90 text-sm">{tip}</p>
                </div>

                {/* Feature highlights */}
                <div className="flex gap-4 justify-center mt-8 text-white/70 text-sm">
                    <div className="flex flex-col items-center gap-1 bg-white/5 px-4 py-2 rounded-xl">
                        <span className="text-2xl">🎯</span>
                        <span>30+ لعبة</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 bg-white/5 px-4 py-2 rounded-xl">
                        <span className="text-2xl">👥</span>
                        <span>متعدد اللاعبين</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 bg-white/5 px-4 py-2 rounded-xl">
                        <span className="text-2xl">🏆</span>
                        <span>تحديات</span>
                    </div>
                </div>
            </div>

            {/* Bottom branding */}
            <div className="absolute bottom-8 text-center text-white/40 text-sm">
                <p>صنع بـ ❤️ للاعبين العرب</p>
                <p className="text-xs mt-1">الإصدار 2.0</p>
            </div>
        </div>
    );
};

export default SplashScreen;
