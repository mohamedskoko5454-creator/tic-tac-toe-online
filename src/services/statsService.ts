/**
 * Statistics Service
 * 
 * Manages player statistics using localStorage.
 * Tracks wins, losses, and draws for each player name.
 */

// Key prefix for localStorage
const STATS_KEY_PREFIX = 'tictactoe_stats_';

/**
 * Player statistics interface
 */
export interface PlayerStats {
  playerName: string;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
}

/**
 * Get the localStorage key for a player
 */
function getStatsKey(playerName: string): string {
  // Normalize the player name to lowercase for consistent storage
  return `${STATS_KEY_PREFIX}${playerName.toLowerCase().trim()}`;
}

/**
 * Get statistics for a player
 * Returns default stats if player hasn't played before
 */
export function getPlayerStats(playerName: string): PlayerStats {
  const key = getStatsKey(playerName);
  const stored = localStorage.getItem(key);
  
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return {
        playerName: playerName.trim(),
        wins: parsed.wins || 0,
        losses: parsed.losses || 0,
        draws: parsed.draws || 0,
        gamesPlayed: parsed.gamesPlayed || 0,
      };
    } catch {
      // If parsing fails, return default stats
      console.warn('Failed to parse stored stats, returning defaults');
    }
  }
  
  // Return default stats for new player
  return {
    playerName: playerName.trim(),
    wins: 0,
    losses: 0,
    draws: 0,
    gamesPlayed: 0,
  };
}

/**
 * Save statistics for a player
 */
function savePlayerStats(stats: PlayerStats): void {
  const key = getStatsKey(stats.playerName);
  localStorage.setItem(key, JSON.stringify({
    wins: stats.wins,
    losses: stats.losses,
    draws: stats.draws,
    gamesPlayed: stats.gamesPlayed,
  }));
}

/**
 * Record a win for a player
 */
export function recordWin(playerName: string): PlayerStats {
  const stats = getPlayerStats(playerName);
  stats.wins += 1;
  stats.gamesPlayed += 1;
  savePlayerStats(stats);
  return stats;
}

/**
 * Record a loss for a player
 */
export function recordLoss(playerName: string): PlayerStats {
  const stats = getPlayerStats(playerName);
  stats.losses += 1;
  stats.gamesPlayed += 1;
  savePlayerStats(stats);
  return stats;
}

/**
 * Record a draw for a player
 */
export function recordDraw(playerName: string): PlayerStats {
  const stats = getPlayerStats(playerName);
  stats.draws += 1;
  stats.gamesPlayed += 1;
  savePlayerStats(stats);
  return stats;
}

/**
 * Calculate win rate percentage
 */
export function getWinRate(stats: PlayerStats): number {
  if (stats.gamesPlayed === 0) return 0;
  return Math.round((stats.wins / stats.gamesPlayed) * 100);
}

/**
 * Clear all statistics (for testing/reset purposes)
 */
export function clearAllStats(): void {
  const keysToRemove: string[] = [];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(STATS_KEY_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  
  keysToRemove.forEach(key => localStorage.removeItem(key));
}
