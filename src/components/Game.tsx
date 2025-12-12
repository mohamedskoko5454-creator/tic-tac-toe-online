/**
 * Game Component
 * 
 * The main game screen with:
 * - Real-time game board
 * - Player names and status
 * - Chat feature
 * - Theme integration
 * - Cartoon-style design
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Room, PlayerRole } from '../types/room';
import {
  getRoomById,
  updateGameState,
  subscribeToRoom,
  unsubscribeFromRoom,
  resetRoom
} from '../services/roomService';
import {
  isValidMove,
  makeMove,
  getGameResult,
  getOpponent
} from '../utils/gameLogic';
import { recordWin, recordLoss, recordDraw } from '../services/statsService';
import { recordGameResult } from '../services/profileService';
import {
  playMoveX,
  playMoveO,
  playVictory,
  playDraw,
  playLose,
  playJoin,
  playGameStart,
  playClick
} from '../services/soundService';
import { useTheme } from '../context/ThemeContext';
import Board from './Board';
import ChatBox from './ChatBox';
import ThemeSelector from './ThemeSelector';
import Leaderboard from './Leaderboard';

const Game: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { currentTheme } = useTheme();

  // Game state
  const [room, setRoom] = useState<Room | null>(null);
  const [myRole, setMyRole] = useState<PlayerRole | 'spectator' | null>(null);
  const [myName, setMyName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMakingMove, setIsMakingMove] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  // UI state
  const [showChat, setShowChat] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  // Refs
  const statsRecordedRef = useRef(false);
  const prevBoardRef = useRef<string>('');
  const prevStatusRef = useRef<string>('');
  const [subscription, setSubscription] = useState<RealtimeChannel | null>(null);

  /**
   * Play sound effect when board changes
   */
  const playMoveSound = useCallback((newBoard: string, oldBoard: string) => {
    if (!oldBoard || newBoard === oldBoard) return;

    for (let i = 0; i < 9; i++) {
      if (oldBoard[i] === '.' && newBoard[i] !== '.') {
        if (newBoard[i] === 'X') {
          playMoveX();
        } else {
          playMoveO();
        }
        break;
      }
    }
  }, []);

  /**
   * Record statistics when game ends
   */
  const recordGameStats = useCallback((gameRoom: Room) => {
    if (statsRecordedRef.current) return;
    if (myRole === 'spectator' || !myRole || !myName) return;
    if (gameRoom.status !== 'finished' || !gameRoom.winner) return;

    statsRecordedRef.current = true;

    if (gameRoom.winner === 'draw') {
      recordDraw(myName);
      recordGameResult(myName, 'draw');
      playDraw();
    } else if (gameRoom.winner === myRole) {
      recordWin(myName);
      recordGameResult(myName, 'win');
      playVictory();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
    } else {
      recordLoss(myName);
      recordGameResult(myName, 'loss');
      playLose();
    }
  }, [myRole, myName]);

  /**
   * Load room data and set up subscription
   */
  useEffect(() => {
    if (!roomId) {
      setError('غرفة غير صالحة');
      setIsLoading(false);
      return;
    }

    const storedRole = sessionStorage.getItem(`room-${roomId}-role`) as PlayerRole | 'spectator' | null;
    const storedName = sessionStorage.getItem(`room-${roomId}-name`);

    if (!storedRole) {
      setError('يجب الانضمام للغرفة أولاً');
      setIsLoading(false);
      return;
    }

    setMyRole(storedRole);
    setMyName(storedName || (storedRole === 'spectator' ? 'متفرج' : ''));

    const fetchRoom = async () => {
      try {
        const roomData = await getRoomById(roomId);
        if (!roomData) {
          setError('الغرفة غير موجودة');
          return;
        }
        setRoom(roomData);
        prevBoardRef.current = roomData.board;
        prevStatusRef.current = roomData.status;
        playJoin();
      } catch (err) {
        console.error('Failed to fetch room:', err);
        setError('فشل تحميل اللعبة');
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoom();

    const channel = subscribeToRoom(roomId, (updatedRoom) => {
      playMoveSound(updatedRoom.board, prevBoardRef.current);
      prevBoardRef.current = updatedRoom.board;

      if (prevStatusRef.current === 'finished' && updatedRoom.status === 'playing') {
        statsRecordedRef.current = false;
        playGameStart();
      }

      prevStatusRef.current = updatedRoom.status;
      setRoom(updatedRoom);
    });

    setSubscription(channel);

    return () => {
      if (channel) {
        unsubscribeFromRoom(channel);
      }
    };
  }, [roomId, playMoveSound]);

  /**
   * Record stats when game ends
   */
  useEffect(() => {
    if (room && room.status === 'finished' && room.winner) {
      recordGameStats(room);
    }
  }, [room?.status, room?.winner, recordGameStats]);

  /**
   * Handle cell click
   */
  const handleCellClick = useCallback(async (cellIndex: number) => {
    if (myRole === 'spectator') return;
    if (isMakingMove || !room || !myRole) return;

    if (!isValidMove(room.board, cellIndex, room.current_turn, myRole, room.status)) {
      return;
    }

    setIsMakingMove(true);
    setError(null);

    try {
      const newBoard = makeMove(room.board, cellIndex, myRole);

      if (myRole === 'X') {
        playMoveX();
      } else {
        playMoveO();
      }

      const { status, winner } = getGameResult(newBoard);
      const nextTurn = status === 'finished' ? room.current_turn : getOpponent(myRole);

      await updateGameState(room.id, newBoard, nextTurn, status, winner);

    } catch (err) {
      console.error('Failed to make move:', err);
      setError('فشل في اللعب! حاول مرة أخرى');
    } finally {
      setIsMakingMove(false);
    }
  }, [room, myRole, isMakingMove]);

  /**
   * Handle Play Again
   */
  const handlePlayAgain = async () => {
    if (!room || isResetting) return;

    playClick();
    setIsResetting(true);
    setError(null);

    try {
      await resetRoom(room.id);
    } catch (err) {
      console.error('Failed to reset game:', err);
      setError('فشل بدء لعبة جديدة');
    } finally {
      setIsResetting(false);
    }
  };

  /**
   * Check if can play
   */
  const canPlay = useCallback((): boolean => {
    if (!room || !myRole || myRole === 'spectator') return false;
    if (room.status !== 'playing') return false;
    if (room.current_turn !== myRole) return false;
    if (isMakingMove) return false;
    return true;
  }, [room, myRole, isMakingMove]);

  /**
   * Get status message
   */
  const getStatusMessage = (): { text: string; emoji: string } => {
    if (!room) return { text: 'جاري التحميل...', emoji: '⏳' };

    if (room.status === 'finished') {
      if (room.winner === 'draw') {
        return { text: 'تعادل!', emoji: '🤝' };
      }
      const winnerName = room.winner === 'X' ? room.player_x_name : room.player_o_name;

      if (myRole === 'spectator') {
        return { text: `${winnerName} فاز!`, emoji: '🏆' };
      }

      const didIWin = room.winner === myRole;
      return didIWin
        ? { text: 'أنت الفائز!', emoji: '🎉' }
        : { text: `${winnerName} فاز!`, emoji: '😢' };
    }

    if (room.status === 'waiting') {
      return myRole === 'spectator'
        ? { text: 'في انتظار اللاعب O...', emoji: '⏳' }
        : { text: 'في انتظار خصمك...', emoji: '👀' };
    }

    if (myRole === 'spectator') {
      const currentPlayerName = room.current_turn === 'X' ? room.player_x_name : room.player_o_name;
      return { text: `دور ${currentPlayerName}`, emoji: room.current_turn === 'X' ? '✕' : '○' };
    }

    if (room.current_turn === myRole) {
      return { text: 'دورك!', emoji: '🎯' };
    }

    const opponentName = myRole === 'X' ? room.player_o_name : room.player_x_name;
    return { text: `دور ${opponentName}...`, emoji: '⏳' };
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center animate-fade-in">
          <div className="text-6xl mb-4 animate-bounce-subtle">🎮</div>
          <p className="text-muted-foreground text-lg">جاري تحميل اللعبة...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center animate-fade-in card-cartoon">
          <div className="text-6xl mb-4 animate-wiggle">😕</div>
          <p className="text-destructive mb-6 text-lg font-bold">{error}</p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2">
            <span>🏠</span> العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  if (!room) return null;

  const isSpectator = myRole === 'spectator';
  const statusInfo = getStatusMessage();

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Confetti effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="confetti text-2xl"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            >
              {['🎉', '🎊', '⭐', '✨', '🏆'][Math.floor(Math.random() * 5)]}
            </div>
          ))}
        </div>
      )}

      {/* Header */}
      <header className="p-4 border-b-4 border-border bg-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="btn-icon"
            onClick={() => playClick()}
            title="خروج"
          >
            🏠
          </Link>

          <div className="text-center flex-1">
            <p className="text-xs text-muted-foreground font-bold mb-1">كود الغرفة</p>
            <div className="flex items-center justify-center gap-2">
              <p className="room-code text-base py-2 px-4">{room.code}</p>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(room.code);
                  playClick();
                }}
                className="btn-icon text-sm"
                title="نسخ الكود"
              >
                📋
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => { playClick(); setShowChat(true); }}
              className="btn-icon relative"
              title="الدردشة"
            >
              💬
              {unreadMessages > 0 && (
                <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs w-5 h-5 rounded-full flex items-center justify-center animate-bounce-subtle">
                  {unreadMessages}
                </span>
              )}
            </button>
            <button
              onClick={() => { playClick(); setShowThemes(true); }}
              className="btn-icon"
              title="المظهر"
            >
              {currentTheme.emoji}
            </button>
          </div>
        </div>
      </header>

      {/* Main game area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md animate-slide-up">
          {/* Player info */}
          <div className="flex justify-between items-stretch mb-6 gap-4">
            {/* Player X */}
            <div className={`player-card flex-1 player-x ${room.current_turn === 'X' && room.status === 'playing' ? 'active' : ''
              }`}>
              <div className="text-4xl symbol-x mb-2 animate-pop-in">✕</div>
              <p className={`font-bold text-sm truncate ${myRole === 'X' ? 'text-player-x' : ''}`}>
                {room.player_x_name || 'في الانتظار...'}
              </p>
              {myRole === 'X' && (
                <span className="badge-float bg-player-x/20 text-player-x text-xs mt-1">
                  أنت ✨
                </span>
              )}
            </div>

            {/* VS */}
            <div className="flex items-center justify-center">
              <div className="bg-gradient-to-b from-primary to-accent text-white font-black text-xl px-4 py-2 rounded-2xl shadow-cartoon animate-bounce-subtle">
                VS
              </div>
            </div>

            {/* Player O */}
            <div className={`player-card flex-1 player-o ${room.current_turn === 'O' && room.status === 'playing' ? 'active' : ''
              }`}>
              <div className="text-4xl symbol-o mb-2 animate-pop-in">○</div>
              <p className={`font-bold text-sm truncate ${myRole === 'O' ? 'text-player-o' : ''}`}>
                {room.player_o_name || 'في الانتظار...'}
              </p>
              {myRole === 'O' && (
                <span className="badge-float bg-player-o/20 text-player-o text-xs mt-1">
                  أنت ✨
                </span>
              )}
            </div>
          </div>

          {/* Status message */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl shadow-cartoon-lg ${room.status === 'finished' && room.winner === myRole
              ? 'bg-success/20 text-success'
              : room.status === 'finished' && room.winner !== 'draw' && room.winner !== myRole && !isSpectator
                ? 'bg-destructive/20 text-destructive'
                : 'bg-card'
              }`}>
              <span className="text-3xl animate-bounce-subtle">{statusInfo.emoji}</span>
              <p className="text-xl font-bold">{statusInfo.text}</p>
            </div>
          </div>

          {/* Game board */}
          <Board
            board={room.board}
            canPlay={canPlay()}
            onCellClick={handleCellClick}
            winner={room.winner}
            isSpectator={isSpectator}
          />

          {/* Error message */}
          {error && (
            <div
              className="mt-4 p-4 bg-destructive/10 border-2 border-destructive/30 rounded-xl text-destructive text-center animate-shake font-bold"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* Game over actions */}
          {room.status === 'finished' && (
            <div className="mt-6 flex flex-col sm:flex-row gap-3 animate-slide-up">
              {!isSpectator && (
                <button
                  onClick={handlePlayAgain}
                  disabled={isResetting}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {isResetting ? (
                    <>
                      <span className="animate-spin">⟳</span>
                      جاري إعادة التشغيل...
                    </>
                  ) : (
                    <>
                      <span>🔄</span>
                      العب مرة أخرى
                    </>
                  )}
                </button>
              )}

              <button
                onClick={() => { playClick(); setShowLeaderboard(true); }}
                className="btn-accent flex-1 flex items-center justify-center gap-2"
              >
                <span>🏆</span>
                لوحة المتصدرين
              </button>

              <Link
                to="/"
                className="btn-secondary flex-1 text-center flex items-center justify-center gap-2"
                onClick={() => playClick()}
              >
                <span>🏠</span>
                {isSpectator ? 'الرئيسية' : 'غرفة جديدة'}
              </Link>
            </div>
          )}

          {/* Waiting overlay */}
          {room.status === 'waiting' && (
            <div className="mt-6 card-cartoon text-center animate-fade-in">
              <div className="text-4xl mb-3 animate-bounce-subtle">👀</div>
              <p className="text-muted-foreground mb-3">
                {isSpectator ? 'في انتظار اللاعب O...' : 'شارك الكود مع صديقك:'}
              </p>
              <div className="room-code text-xl inline-block mb-3">{room.code}</div>
              {!isSpectator && (
                <p className="text-sm text-muted-foreground animate-pulse">
                  في انتظار انضمامه... 🎮
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Chat */}
      <ChatBox
        roomId={room.id}
        playerName={myName}
        playerRole={myRole as 'X' | 'O' | 'spectator'}
        isOpen={showChat}
        onClose={() => setShowChat(false)}
        onNewMessage={() => !showChat && setUnreadMessages(prev => prev + 1)}
      />

      {/* Theme Selector Modal */}
      {showThemes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="animate-slide-up">
            <ThemeSelector onClose={() => setShowThemes(false)} />
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      <Leaderboard
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        playerName={myName}
      />
    </div>
  );
};

export default Game;
