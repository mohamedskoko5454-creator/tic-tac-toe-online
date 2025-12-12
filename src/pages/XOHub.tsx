/**
 * XO Hub
 * 
 * Landing page for Tic Tac Toe game modes
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    generateRoomCode,
    findRoomByCode,
    createRoom,
    joinRoom
} from '../services/roomService';
import { getPlayerStats, PlayerStats as Stats } from '../services/statsService';
import { playClick, playError } from '../services/soundService';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import ThemeSelector from '../components/ThemeSelector';
import Leaderboard from '../components/Leaderboard';

const XOHub: React.FC = () => {
    const navigate = useNavigate();
    const { currentTheme } = useTheme();
    const { profile, playerName: savedPlayerName, setPlayerProfile } = useAuth();

    // Form state
    const [playerName, setPlayerName] = useState(() => {
        if (savedPlayerName) return savedPlayerName;
        const local = localStorage.getItem('game-hub-profile');
        if (local) {
            try { return JSON.parse(local).name; } catch { }
        }
        // Fallback similarly to Home
        return '';
    });
    const [roomCode, setRoomCode] = useState('');

    // Loading states
    const [isCreating, setIsCreating] = useState(false);
    const [isJoining, setIsJoining] = useState(false);

    // Error message
    const [error, setError] = useState<string | null>(null);

    // Modal states
    const [showThemes, setShowThemes] = useState(false);
    const [showLeaderboard, setShowLeaderboard] = useState(false);

    // Set player name from saved profile
    useEffect(() => {
        if (savedPlayerName && !playerName) {
            setPlayerName(savedPlayerName);
        }
    }, [savedPlayerName, playerName]);

    /**
     * Validate inputs
     */
    const validateInputs = (requireRoomCode: boolean): string | null => {
        const trimmedName = playerName.trim();
        if (!trimmedName) {
            return 'الرجاء إدخال اسمك 📝';
        }
        if (trimmedName.length < 2) {
            return 'الاسم يجب أن يكون حرفين على الأقل ✏️';
        }

        if (requireRoomCode) {
            const trimmedCode = roomCode.trim();
            if (!trimmedCode) {
                return 'الرجاء إدخال كود الغرفة 🔑';
            }
            if (trimmedCode.length < 4 || trimmedCode.length > 8) {
                return 'كود الغرفة يجب أن يكون 4-8 أحرف 📊';
            }
        }

        return null;
    };

    const handleCreateRoom = async () => {
        playClick();
        setError(null);

        const validationError = validateInputs(false);
        if (validationError) {
            playError();
            setError(validationError);
            return;
        }

        setIsCreating(true);

        try {
            await setPlayerProfile(playerName.trim());

            let code = roomCode.trim().toUpperCase();
            if (!code) {
                code = generateRoomCode();
            }

            const existingRoom = await findRoomByCode(code);

            if (existingRoom) {
                if (existingRoom.player_o_name !== null || existingRoom.status !== 'waiting') {
                    playError();
                    setError('هذا الكود مستخدم بالفعل! جرب كود آخر 🔄');
                    setIsCreating(false);
                    return;
                }
            }

            const room = await createRoom(code, playerName.trim());

            sessionStorage.setItem(`room-${room.id}-role`, 'X');
            sessionStorage.setItem(`room-${room.id}-name`, playerName.trim());

            navigate(`/game/${room.id}`);

        } catch (err) {
            console.error('Failed to create room:', err);
            playError();
            setError('فشل إنشاء الغرفة! حاول مرة أخرى 😕');
        } finally {
            setIsCreating(false);
        }
    };

    const handleJoinRoom = async () => {
        playClick();
        setError(null);

        const validationError = validateInputs(true);
        if (validationError) {
            playError();
            setError(validationError);
            return;
        }

        setIsJoining(true);

        try {
            await setPlayerProfile(playerName.trim());

            const code = roomCode.trim().toUpperCase();
            const existingRoom = await findRoomByCode(code);

            if (!existingRoom) {
                playError();
                setError('الغرفة غير موجودة! تأكد من الكود 🔍');
                setIsJoining(false);
                return;
            }

            if (existingRoom.player_o_name !== null) {
                playError();
                setError('الغرفة ممتلئة! لاعبان بالفعل 👥');
                setIsJoining(false);
                return;
            }

            const room = await joinRoom(existingRoom.id, playerName.trim());

            sessionStorage.setItem(`room-${room.id}-role`, 'O');
            sessionStorage.setItem(`room-${room.id}-name`, playerName.trim());

            navigate(`/game/${room.id}`);

        } catch (err) {
            console.error('Failed to join room:', err);
            playError();
            setError('فشل الانضمام! حاول مرة أخرى 😕');
        } finally {
            setIsJoining(false);
        }
    };

    const isLoading = isCreating || isJoining;

    return (
        <div className="min-h-screen bg-background pb-20">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-10 left-10 text-6xl animate-float opacity-20">✕</div>
                <div className="absolute top-20 right-20 text-5xl animate-bounce-subtle opacity-20">○</div>
                <div className="absolute bottom-32 left-20 text-4xl animate-float opacity-15" style={{ animationDelay: '0.5s' }}>✕</div>
                <div className="absolute bottom-20 right-10 text-6xl animate-bounce-subtle opacity-15" style={{ animationDelay: '1s' }}>○</div>
            </div>

            {/* Header - Fixed */}
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b-4 border-border p-4">
                <div className="max-w-md mx-auto flex items-center justify-between">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>
                        ←
                    </Link>

                    <h1 className="text-2xl font-bold text-gradient">❌⭕ X-O</h1>

                    <div className="flex gap-2">
                        <button
                            onClick={() => { playClick(); setShowLeaderboard(true); }}
                            className="btn-icon"
                        >
                            🏆
                        </button>
                        <button
                            onClick={() => { playClick(); setShowThemes(true); }}
                            className="btn-icon"
                        >
                            {currentTheme.emoji}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-md mx-auto p-4 pb-8 relative z-10">
                {/* Title */}
                <div className="text-center mb-6 animate-slide-up">
                    <div className="text-6xl mb-3 animate-bounce-subtle">🎮</div>
                    <h2 className="text-2xl font-bold mb-2">اختر طريقة اللعب</h2>
                </div>

                {/* Profile stats */}
                {profile && profile.games_played > 0 && (
                    <div className="card-cartoon p-4 mb-6 animate-fade-in">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">{profile.avatar}</span>
                                <div>
                                    <p className="font-bold">{profile.player_name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {profile.wins}W / {profile.losses}L
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-black text-success">
                                    {Math.round((profile.wins / profile.games_played) * 100)}%
                                </p>
                                <p className="text-sm text-muted-foreground">نسبة الفوز</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Game modes */}
                <div className="space-y-4 mb-6">
                    {/* AI Mode */}
                    <Link
                        to="/ai"
                        onClick={() => playClick()}
                        className="card-cartoon p-5 flex items-center gap-4 hover:scale-105 transition-transform"
                    >
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl shadow-cartoon">
                            🤖
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-xl">ضد الكمبيوتر</h3>
                            <p className="text-muted-foreground">4 مستويات صعوبة</p>
                        </div>
                        <span className="text-2xl">←</span>
                    </Link>
                </div>

                {/* Online Mode */}
                <div className="card-cartoon p-5 mb-6">
                    <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                        <span>🌐</span> اللعب أونلاين
                    </h3>

                    {/* Player Name */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold mb-2">
                            👤 اسمك
                            {savedPlayerName && <span className="text-success text-xs"> ✓</span>}
                        </label>
                        <input
                            type="text"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            placeholder="أدخل اسمك..."
                            className="game-input"
                            maxLength={20}
                            disabled={isLoading}
                        />
                    </div>

                    {/* Room Code */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold mb-2">
                            🔑 كود الغرفة <span className="text-muted-foreground font-normal">(اختياري)</span>
                        </label>
                        <input
                            type="text"
                            value={roomCode}
                            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                            placeholder="ABC123"
                            className="game-input font-mono text-center text-xl tracking-wider"
                            maxLength={8}
                            disabled={isLoading}
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-4 p-3 bg-destructive/10 border-2 border-destructive/30 rounded-xl text-destructive text-center animate-shake font-bold">
                            {error}
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="space-y-3">
                        <button
                            onClick={handleCreateRoom}
                            disabled={isLoading}
                            className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2"
                        >
                            {isCreating ? (
                                <>
                                    <span className="animate-spin">⟳</span>
                                    جاري الإنشاء...
                                </>
                            ) : (
                                <>
                                    <span>✨</span>
                                    إنشاء غرفة
                                </>
                            )}
                        </button>

                        <button
                            onClick={handleJoinRoom}
                            disabled={isLoading}
                            className="btn-accent w-full py-4 text-lg flex items-center justify-center gap-2"
                        >
                            {isJoining ? (
                                <>
                                    <span className="animate-spin">⟳</span>
                                    جاري الانضمام...
                                </>
                            ) : (
                                <>
                                    <span>🚀</span>
                                    الانضمام للغرفة
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <p className="text-center text-muted-foreground">
                    شارك الكود مع صديقك للعب معاً! 🎮
                </p>
            </main>

            {/* Theme Selector */}
            {showThemes && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="animate-slide-up w-full max-w-md">
                        <ThemeSelector onClose={() => setShowThemes(false)} />
                    </div>
                </div>
            )}

            {/* Leaderboard */}
            <Leaderboard
                isOpen={showLeaderboard}
                onClose={() => setShowLeaderboard(false)}
                playerName={playerName}
            />
        </div>
    );
};

export default XOHub;

