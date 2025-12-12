/**
 * Auth Page - Name Entry
 * 
 * Simple name-only authentication with guest mode
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { playClick, playGameStart } from '../services/soundService';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const AuthPage: React.FC = () => {
    const navigate = useNavigate();
    const { setPlayerProfile } = useAuth();
    const { currentTheme } = useTheme();

    const isDark = currentTheme.name === 'dark' || currentTheme.name === 'neon' || currentTheme.name === 'retro';

    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('يرجى إدخال اسم المستخدم');
            return;
        }

        setLoading(true);
        playClick();

        try {
            await setPlayerProfile(name.trim());
            playGameStart();
            navigate('/');
        } catch (err: any) {
            setError(err.message || 'حدث خطأ، يرجى المحاولة مرة أخرى');
        } finally {
            setLoading(false);
        }
    };

    const handleGuestLogin = async () => {
        playClick();
        const guestName = `ضيف_${Math.floor(Math.random() * 10000)}`;
        await setPlayerProfile(guestName);
        playGameStart();
        navigate('/');
    };

    return (
        <div className={`min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden ${isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-sky-100 via-blue-50 to-pink-100'
            }`}>
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-10 right-10 w-32 h-32 rounded-full blur-3xl ${isDark ? 'bg-blue-500/20' : 'bg-blue-300/40'
                    }`} />
                <div className={`absolute bottom-20 left-10 w-40 h-40 rounded-full blur-3xl ${isDark ? 'bg-pink-500/20' : 'bg-pink-300/40'
                    }`} />
                <div className={`absolute top-1/3 left-1/4 w-24 h-24 rounded-full blur-2xl ${isDark ? 'bg-cyan-500/20' : 'bg-cyan-300/30'
                    }`} />

                {/* Floating game icons */}
                <div className="absolute top-20 left-10 text-4xl opacity-20 animate-float">🎮</div>
                <div className="absolute top-40 right-20 text-3xl opacity-20 animate-bounce-subtle">🎲</div>
                <div className="absolute bottom-40 right-10 text-4xl opacity-20 animate-float" style={{ animationDelay: '1s' }}>🏆</div>
                <div className="absolute bottom-20 left-20 text-3xl opacity-20 animate-bounce-subtle" style={{ animationDelay: '0.5s' }}>⭐</div>
            </div>

            {/* Logo */}
            <div className="text-center mb-8 z-10 animate-fade-in">
                <div className="relative inline-block">
                    <div className="w-24 h-24 mx-auto mb-4 relative">
                        <div className="w-full h-full rounded-3xl bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 flex items-center justify-center shadow-2xl transform hover:scale-105 transition-transform">
                            <span className="text-5xl">🎮</span>
                        </div>
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-orange-400 to-yellow-500 rounded-lg flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-lg">+</span>
                        </div>
                    </div>
                </div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Saadoun Hub
                </h1>
            </div>

            {/* Welcome text */}
            <div className="text-center mb-8 z-10 animate-slide-up">
                <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    أهلاً بك في عالم الألعاب
                </h2>
                <p className={`${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    اختر اسماً وابدأ اللعب الآن!
                </p>
            </div>

            {/* Auth Form */}
            <div className={`w-full max-w-sm z-10 animate-slide-up ${isDark ? 'bg-slate-800/80' : 'bg-white/80'
                } backdrop-blur-xl rounded-3xl p-6 shadow-2xl`}
                style={{ animationDelay: '0.1s' }}
            >
                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-4 text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="أدخل اسمك هنا..."
                            className={`w-full px-4 py-4 rounded-xl border-2 outline-none transition-all text-center text-lg font-bold ${isDark
                                ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
                                : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-blue-500'
                                }`}
                            maxLength={20}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading || !name.trim()}
                        className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                    >
                        {loading ? (
                            <span className="animate-pulse">جاري الدخول...</span>
                        ) : (
                            '🚀 ابدأ اللعب'
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div className="flex items-center my-6">
                    <div className={`flex-1 h-px ${isDark ? 'bg-slate-600' : 'bg-slate-200'}`}></div>
                    <span className={`px-4 text-sm ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>أو</span>
                    <div className={`flex-1 h-px ${isDark ? 'bg-slate-600' : 'bg-slate-200'}`}></div>
                </div>

                {/* Guest mode */}
                <button
                    onClick={handleGuestLogin}
                    className={`w-full py-3 rounded-xl font-medium transition-all ${isDark
                        ? 'text-slate-400 hover:text-slate-300 hover:bg-slate-700'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                        }`}
                >
                    المتابعة كضيف 👤
                </button>
            </div>

            {/* Bottom navigation preview */}
            <div className={`fixed bottom-0 left-0 right-0 ${isDark ? 'bg-slate-800/90' : 'bg-white/90'
                } backdrop-blur-xl border-t ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                <div className="max-w-md mx-auto flex justify-around py-3">
                    <div className="flex flex-col items-center text-blue-500">
                        <span className="text-2xl">🏠</span>
                        <span className="text-xs mt-1 font-medium">الرئيسية</span>
                    </div>
                    <div className={`flex flex-col items-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span className="text-2xl">🎮</span>
                        <span className="text-xs mt-1">الألعاب</span>
                    </div>
                    <div className={`flex flex-col items-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span className="text-2xl">👥</span>
                        <span className="text-xs mt-1">المجتمع</span>
                    </div>
                    <div className={`flex flex-col items-center ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        <span className="text-2xl">👤</span>
                        <span className="text-xs mt-1">ملفي</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;
