/**
 * Profile Service
 * 
 * Handles player profiles, leaderboard, and theme preferences
 * Works gracefully even if player_profiles table doesn't exist
 */

import { supabase } from '../supabaseClient';
import { PlayerProfile, LeaderboardEntry, ThemeName } from '../types/player';

// Check if profile tables exist
let profilesTableExists: boolean | null = null;

async function checkProfilesTable(): Promise<boolean> {
    if (profilesTableExists !== null) {
        return profilesTableExists;
    }

    try {
        const { error } = await supabase
            .from('player_profiles')
            .select('id')
            .limit(1);

        // If no error or error is not about missing table, table exists
        profilesTableExists = !error || !error.message.includes('does not exist');
        return profilesTableExists;
    } catch {
        profilesTableExists = false;
        return false;
    }
}

/**
 * Get or create a player profile
 */
export async function getOrCreateProfile(playerName: string): Promise<PlayerProfile> {
    // Check if profiles table exists
    const tableExists = await checkProfilesTable();

    if (!tableExists) {
        // Return a mock profile if table doesn't exist
        return createMockProfile(playerName);
    }

    try {
        // First try to find existing profile
        const { data: existing } = await supabase
            .from('player_profiles')
            .select('*')
            .ilike('player_name', playerName)
            .maybeSingle();

        if (existing) {
            return existing as PlayerProfile;
        }

        // Create new profile
        const { data, error } = await supabase
            .from('player_profiles')
            .insert({
                player_name: playerName,
                theme: 'cartoon',
                avatar: '🎮',
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating profile:', error);
            return createMockProfile(playerName);
        }

        return data as PlayerProfile;
    } catch (error) {
        console.error('Profile error:', error);
        return createMockProfile(playerName);
    }
}

/**
 * Create a mock profile for when database is not available
 */
function createMockProfile(playerName: string): PlayerProfile {
    return {
        id: 'local-' + Date.now(),
        player_name: playerName,
        theme: 'cartoon',
        avatar: '🎮',
        wins: 0,
        losses: 0,
        draws: 0,
        games_played: 0,
        win_rate: 0,
        current_streak: 0,
        best_streak: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };
}

/**
 * Get player profile by name
 */
export async function getProfile(playerName: string): Promise<PlayerProfile | null> {
    const tableExists = await checkProfilesTable();
    if (!tableExists) return null;

    try {
        const { data, error } = await supabase
            .from('player_profiles')
            .select('*')
            .ilike('player_name', playerName)
            .maybeSingle();

        if (error) {
            console.error('Error fetching profile:', error);
            return null;
        }

        return data as PlayerProfile | null;
    } catch {
        return null;
    }
}

/**
 * Update player theme preference
 */
export async function updateTheme(playerName: string, theme: ThemeName): Promise<void> {
    const tableExists = await checkProfilesTable();
    if (!tableExists) return;

    try {
        await supabase
            .from('player_profiles')
            .update({ theme, updated_at: new Date().toISOString() })
            .ilike('player_name', playerName);
    } catch (error) {
        console.error('Error updating theme:', error);
    }
}

/**
 * Update player avatar
 */
export async function updateAvatar(playerName: string, avatar: string): Promise<void> {
    const tableExists = await checkProfilesTable();
    if (!tableExists) return;

    try {
        await supabase
            .from('player_profiles')
            .update({ avatar, updated_at: new Date().toISOString() })
            .ilike('player_name', playerName);
    } catch (error) {
        console.error('Error updating avatar:', error);
    }
}

/**
 * Record a game result
 */
export async function recordGameResult(
    playerName: string,
    result: 'win' | 'loss' | 'draw'
): Promise<PlayerProfile | null> {
    const tableExists = await checkProfilesTable();
    if (!tableExists) return null;

    try {
        // First get or create the profile
        let profile = await getOrCreateProfile(playerName);

        // If it's a mock profile, don't try to update
        if (profile.id.startsWith('local-')) {
            return null;
        }

        // Calculate new stats
        const wins = result === 'win' ? profile.wins + 1 : profile.wins;
        const losses = result === 'loss' ? profile.losses + 1 : profile.losses;
        const draws = result === 'draw' ? profile.draws + 1 : profile.draws;
        const gamesPlayed = profile.games_played + 1;
        const currentStreak = result === 'win' ? profile.current_streak + 1 : 0;
        const bestStreak = currentStreak > profile.best_streak ? currentStreak : profile.best_streak;

        // Update the profile
        const { data, error } = await supabase
            .from('player_profiles')
            .update({
                wins,
                losses,
                draws,
                games_played: gamesPlayed,
                current_streak: currentStreak,
                best_streak: bestStreak,
                updated_at: new Date().toISOString(),
            })
            .eq('id', profile.id)
            .select()
            .single();

        if (error) {
            console.error('Error recording game result:', error);
            return null;
        }

        return data as PlayerProfile;
    } catch (error) {
        console.error('Error in recordGameResult:', error);
        return null;
    }
}

/**
 * Get the global leaderboard
 */
export async function getLeaderboard(limit: number = 10): Promise<LeaderboardEntry[]> {
    const tableExists = await checkProfilesTable();
    if (!tableExists) return [];

    try {
        const { data, error } = await supabase
            .from('player_profiles')
            .select('player_name, avatar, wins, losses, draws, games_played, win_rate, best_streak')
            .gte('games_played', 1)
            .order('win_rate', { ascending: false })
            .order('wins', { ascending: false })
            .order('games_played', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('Error fetching leaderboard:', error);
            return [];
        }

        // Add rank to each entry
        return (data || []).map((entry, index) => ({
            ...entry,
            rank: index + 1,
        })) as LeaderboardEntry[];
    } catch {
        return [];
    }
}

/**
 * Get player rank
 */
export async function getPlayerRank(playerName: string): Promise<number | null> {
    try {
        const leaderboard = await getLeaderboard(100);
        const playerEntry = leaderboard.find(
            entry => entry.player_name.toLowerCase() === playerName.toLowerCase()
        );
        return playerEntry?.rank || null;
    } catch {
        return null;
    }
}
