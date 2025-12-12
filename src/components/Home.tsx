/**
 * Home Component
 * 
 * The landing page with:
 * - Create/Join/Watch games
 * - Player name saved automatically
 * - Theme selection
 * - Mobile-first design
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
import PlayerStats from './PlayerStats';
import ThemeSelector from './ThemeSelector';
import Leaderboard from './Leaderboard';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { currentTheme } = useTheme();
  const { profile, playerName: savedPlayerName, setPlayerProfile, isLoading: authLoading } = useAuth();

  // Form state
  // Use profile name if exists, otherwise fallback to local profile or empty
  const [playerName, setPlayerName] = useState(() => {
    if (savedPlayerName) return savedPlayerName;
    const local = localStorage.getItem('game-hub-profile');
    if (local) {
      try { return JSON.parse(local).name; } catch { }
    }
    return '';
  });
  const [roomCode, setRoomCode] = useState('');

  // Player statistics
  const [stats, setStats] = useState<Stats | null>(null);

  // Loading states
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isWatching, setIsWatching] = useState(false);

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

  // Load stats when player name changes
  useEffect(() => {
    if (playerName.trim().length >= 2) {
      const playerStats = getPlayerStats(playerName);
      setStats(playerStats);
      sessionStorage.setItem('player-name', playerName.trim());
    } else {
      setStats(null);
    }
  }, [playerName]);

  /**
   * Validate inputs
   */
  const validateInputs = (requireRoomCode: boolean, requireName: boolean = true): string | null => {
    if (requireName) {
      const trimmedName = playerName.trim();
      if (!trimmedName) {
        return 'الرجاء إدخال اسمك 📝';
      }
      if (trimmedName.length < 2) {
        return 'الاسم يجب أن يكون حرفين على الأقل ✏️';
      }
      if (trimmedName.length > 20) {
        return 'الاسم يجب أن يكون 20 حرف أو أقل 📏';
      }
    }

    if (requireRoomCode) {
      const trimmedCode = roomCode.trim();
      if (!trimmedCode) {
        return 'الرجاء إدخال كود الغرفة 🔑';
      }
      if (trimmedCode.length < 4 || trimmedCode.length > 8) {
        return 'كود الغرفة يجب أن يكون 4-8 أحرف 📊';
      }
      if (!/^[A-Za-z0-9]+$/.test(trimmedCode)) {
        return 'كود الغرفة يجب أن يحتوي على أحرف وأرقام فقط 🔤';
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
      // Save player profile
      await setPlayerProfile(playerName.trim());

      let code = roomCode.trim().toUpperCase();
      if (!code) {
        code = generateRoomCode();
      }

      const existingRoom = await findRoomByCode(code);

      if (existingRoom) {
        if (existingRoom.player_o_name !== null) {
          playError();
          setError('هذا الكود مستخدم بالفعل! جرب كود آخر 🔄');
          setIsCreating(false);
          return;
        }
        if (existingRoom.status === 'playing' || existingRoom.status === 'finished') {
          playError();
          setError('لعبة جارية بهذا الكود! جرب كود آخر 🎮');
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
      setError(err instanceof Error ? err.message : 'فشل إنشاء الغرفة! حاول مرة أخرى 😕');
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
      // Save player profile
      await setPlayerProfile(playerName.trim());

      const code = roomCode.trim().toUpperCase();
      const existingRoom = await findRoomByCode(code);

      if (!existingRoom) {
        playError();
        setError('الغرفة غير موجودة! تأكد من الكود 🔍');
        setIsJoining(false);
        return;
      }

      if (existingRoom.status === 'finished') {
        playError();
        setError('هذه اللعبة انتهت! 🏁');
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
      setError(err instanceof Error ? err.message : 'فشل الانضمام! حاول مرة أخرى 😕');
    } finally {
      setIsJoining(false);
    }
  };

  const handleWatchGame = async () => {
    playClick();
    setError(null);

    const validationError = validateInputs(true, false);
    if (validationError) {
      playError();
      setError(validationError);
      return;
    }

    setIsWatching(true);

    try {
      const code = roomCode.trim().toUpperCase();
      const existingRoom = await findRoomByCode(code);

      if (!existingRoom) {
        playError();
        setError('الغرفة غير موجودة! تأكد من الكود 🔍');
        setIsWatching(false);
        return;
      }

      sessionStorage.setItem(`room-${existingRoom.id}-role`, 'spectator');
      sessionStorage.setItem(`room-${existingRoom.id}-name`, playerName.trim() || 'متفرج');

      navigate(`/game/${existingRoom.id}`);

    } catch (err) {
      console.error('Failed to watch game:', err);
      playError();
      setError(err instanceof Error ? err.message : 'فشل البحث عن الغرفة! 😕');
    } finally {
      setIsWatching(false);
    }
  };

  const isLoading = isCreating || isJoining || isWatching;

  // Show loading while auth initializes
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-fade-in">
          <div className="text-6xl mb-4 animate-bounce-subtle">🎮</div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background safe-area-inset">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 text-6xl animate-float opacity-20">✕</div>
        <div className="absolute top-20 right-20 text-5xl animate-bounce-subtle opacity-20">○</div>
        <div className="absolute bottom-32 left-20 text-4xl animate-float opacity-15" style={{ animationDelay: '0.5s' }}>✕</div>
        <div className="absolute bottom-20 right-10 text-6xl animate-bounce-subtle opacity-15" style={{ animationDelay: '1s' }}>○</div>
      </div>

      {/* Top buttons */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-sm border-b-4 border-border p-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {/* Profile Button */}
          <Link
            to="/profile"
            className="btn-icon"
            onClick={() => playClick()}
            title="الملف الشخصي"
          >
            <span className="text-xl">{profile?.avatar || '👤'}</span>
          </Link>

          <div className="flex gap-2">
            <button
              onClick={() => { playClick(); setShowLeaderboard(true); }}
              className="btn-icon"
              title="لوحة المتصدرين"
            >
              🏆
            </button>
            <button
              onClick={() => { playClick(); setShowThemes(true); }}
              className="btn-icon"
              title="تغيير المظهر"
            >
              {currentTheme.emoji}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 pb-8">
        <div className="w-full max-w-md animate-slide-up relative z-10">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-5xl sm:text-6xl mb-3 animate-bounce-subtle">
              🎮
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gradient mb-2">
              X-O Online
            </h1>
            <p className="text-muted-foreground">
              {profile ? `مرحباً ${profile.player_name}! 👋` : 'العب مع أصدقائك! 🎉'}
            </p>
          </div>

          {/* Profile stats if exists */}
          {profile && profile.games_played > 0 && (
            <div className="mb-4 animate-fade-in">
              <div className="card-cartoon mobile-card flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{profile.avatar}</span>
                  <div>
                    <p className="font-bold">{profile.player_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {profile.wins}W / {profile.losses}L / {profile.draws}D
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-success">
                    {profile.games_played > 0 ? Math.round((profile.wins / profile.games_played) * 100) : 0}%
                  </p>
                  <p className="text-xs text-muted-foreground">نسبة الفوز</p>
                </div>
              </div>
            </div>
          )}

          {/* Game card */}
          <div className="card-cartoon mobile-card">
            {/* Player Name Input */}
            <div className="mb-4">
              <label
                htmlFor="playerName"
                className="block text-sm font-bold text-foreground mb-2 flex items-center gap-2"
              >
                <span>👤</span> اسمك في اللعبة
                {savedPlayerName && (
                  <span className="text-xs text-success">✓ محفوظ</span>
                )}
              </label>
              <input
                id="playerName"
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="أدخل اسمك هنا..."
                className="game-input mobile-input"
                maxLength={20}
                disabled={isLoading}
                dir="auto"
              />
              <p className="text-xs text-muted-foreground mt-1">
                سيتم حفظ إنجازاتك تلقائياً! 🏆
              </p>
            </div>

            {/* Local Stats (for new players) */}
            {!profile && stats && stats.gamesPlayed > 0 && (
              <div className="mb-4 animate-fade-in">
                <PlayerStats stats={stats} />
              </div>
            )}

            {/* Room Code Input */}
            <div className="mb-4">
              <label
                htmlFor="roomCode"
                className="block text-sm font-bold text-foreground mb-2 flex items-center gap-2"
              >
                <span>🔑</span> كود الغرفة
                <span className="text-muted-foreground font-normal text-xs">
                  (اختياري للإنشاء)
                </span>
              </label>
              <input
                id="roomCode"
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="مثال: ABC123"
                className="game-input mobile-input font-mono tracking-wider text-center text-lg"
                maxLength={8}
                disabled={isLoading}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div
                className="mb-4 p-3 bg-destructive/10 border-2 border-destructive/30 rounded-xl text-destructive text-sm text-center animate-shake font-bold"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Play vs AI - New! */}
              <Link
                to="/ai"
                onClick={() => playClick()}
                className="btn-primary w-full flex items-center justify-center gap-2 mobile-btn bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                <span className="text-xl">🤖</span>
                العب ضد الكمبيوتر
              </Link>

              {/* Divider */}
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t-2 border-border"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-4 text-sm text-muted-foreground font-bold">أو العب أونلاين</span>
                </div>
              </div>

              <button
                onClick={handleCreateRoom}
                disabled={isLoading}
                className="btn-primary w-full flex items-center justify-center gap-2 mobile-btn"
              >
                {isCreating ? (
                  <>
                    <span className="animate-spin text-xl">⟳</span>
                    جاري الإنشاء...
                  </>
                ) : (
                  <>
                    <span className="text-xl">✨</span>
                    إنشاء غرفة جديدة
                  </>
                )}
              </button>

              <button
                onClick={handleJoinRoom}
                disabled={isLoading}
                className="btn-accent w-full flex items-center justify-center gap-2 mobile-btn"
              >
                {isJoining ? (
                  <>
                    <span className="animate-spin text-xl">⟳</span>
                    جاري الانضمام...
                  </>
                ) : (
                  <>
                    <span className="text-xl">🚀</span>
                    الانضمام للغرفة
                  </>
                )}
              </button>

              {/* Watch game button */}
              <button
                onClick={handleWatchGame}
                disabled={isLoading || !roomCode.trim()}
                className="btn-secondary w-full flex items-center justify-center gap-2 mobile-btn"
              >
                {isWatching ? (
                  <>
                    <span className="animate-spin text-xl">⟳</span>
                    جاري التحميل...
                  </>
                ) : (
                  <>
                    <span className="text-xl">👁️</span>
                    مشاهدة اللعبة
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground mt-4">
            شارك الكود مع صديقك للعب معاً! 🎮
          </p>
        </div>
      </main>

      {/* Theme Selector Modal */}
      {showThemes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="animate-slide-up w-full max-w-md">
            <ThemeSelector onClose={() => setShowThemes(false)} />
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      <Leaderboard
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        playerName={playerName}
      />
    </div>
  );
};

export default Home;
