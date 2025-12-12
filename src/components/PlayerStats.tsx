/**
 * PlayerStats Component
 * 
 * Displays player statistics in a fun cartoon style
 */

import React from 'react';
import { PlayerStats as Stats } from '../services/statsService';

interface PlayerStatsProps {
  stats: Stats;
}

const PlayerStats: React.FC<PlayerStatsProps> = ({ stats }) => {
  const winRate = stats.gamesPlayed > 0
    ? Math.round((stats.wins / stats.gamesPlayed) * 100)
    : 0;

  const getRankEmoji = () => {
    if (winRate >= 80) return '🏆';
    if (winRate >= 60) return '🥇';
    if (winRate >= 40) return '🥈';
    if (winRate >= 20) return '🥉';
    return '🎮';
  };

  const getRankTitle = () => {
    if (winRate >= 80) return 'بطل أسطوري';
    if (winRate >= 60) return 'محترف';
    if (winRate >= 40) return 'جيد';
    if (winRate >= 20) return 'مبتدئ';
    return 'جديد';
  };

  return (
    <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-2xl p-4 border-2 border-primary/20 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl animate-bounce-subtle">{getRankEmoji()}</span>
          <div>
            <p className="text-xs text-muted-foreground">رتبتك</p>
            <p className="font-bold text-sm text-foreground">{getRankTitle()}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">نسبة الفوز</p>
          <p className={`font-black text-xl ${winRate >= 50 ? 'text-success' : 'text-muted-foreground'
            }`}>
            {winRate}%
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="bg-card rounded-xl p-2 shadow-sm">
          <p className="text-lg font-black text-foreground">{stats.gamesPlayed}</p>
          <p className="text-xs text-muted-foreground">مباريات</p>
        </div>
        <div className="bg-success/10 rounded-xl p-2 shadow-sm">
          <p className="text-lg font-black text-success">{stats.wins}</p>
          <p className="text-xs text-success/70">فوز 🎉</p>
        </div>
        <div className="bg-destructive/10 rounded-xl p-2 shadow-sm">
          <p className="text-lg font-black text-destructive">{stats.losses}</p>
          <p className="text-xs text-destructive/70">خسارة</p>
        </div>
        <div className="bg-accent/10 rounded-xl p-2 shadow-sm">
          <p className="text-lg font-black text-accent">{stats.draws}</p>
          <p className="text-xs text-accent/70">تعادل 🤝</p>
        </div>
      </div>

      {/* Win streak hint */}
      {stats.wins >= 3 && (
        <p className="text-center text-xs text-muted-foreground mt-2 animate-pulse">
          🔥 استمر هكذا! أنت تتحسن!
        </p>
      )}
    </div>
  );
};

export default PlayerStats;
