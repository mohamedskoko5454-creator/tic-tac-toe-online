/**
 * Auth Context - Simplified Version
 * 
 * Uses player name only (no email/password required)
 * Saves player data directly to player_profiles table
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getOrCreateProfile } from '../services/profileService';
import { registerOrUpdateUser } from '../services/friendsService';
import { PlayerProfile } from '../types/player';

interface AuthContextType {
    profile: PlayerProfile | null;
    playerName: string | null;
    isLoading: boolean;
    setPlayerProfile: (name: string) => Promise<void>;
    clearProfile: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PLAYER_NAME_KEY = 'xo-player-name';
const SOCIAL_PROFILE_KEY = 'game-hub-profile';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [profile, setProfile] = useState<PlayerProfile | null>(null);
    const [playerName, setPlayerName] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Load saved profile on mount
    useEffect(() => {
        const loadSavedProfile = async () => {
            try {
                let savedName = localStorage.getItem(PLAYER_NAME_KEY);

                // Fallback: check social profile if main profile missing
                if (!savedName) {
                    const social = localStorage.getItem(SOCIAL_PROFILE_KEY);
                    if (social) {
                        try { savedName = JSON.parse(social).name; } catch { }
                    }
                }

                if (savedName) {
                    setPlayerName(savedName);
                    const playerProfile = await getOrCreateProfile(savedName);
                    setProfile(playerProfile);

                    // Sync social user in background
                    registerOrUpdateUser(savedName, playerProfile.avatar).catch(console.error);
                }
            } catch (error) {
                console.error('Error loading saved profile:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadSavedProfile();
    }, []);

    // Set player profile by name
    const setPlayerProfile = useCallback(async (name: string) => {
        try {
            // Save name to localStorage
            localStorage.setItem(PLAYER_NAME_KEY, name);
            sessionStorage.setItem('player-name', name);
            setPlayerName(name);

            // Get or create profile (Stats System)
            const playerProfile = await getOrCreateProfile(name);
            setProfile(playerProfile);

            // Update Social System (Friends & Chat)
            await registerOrUpdateUser(name, playerProfile.avatar);

            // Sync local storage for friends service
            localStorage.setItem(SOCIAL_PROFILE_KEY, JSON.stringify({
                name,
                avatar: playerProfile.avatar
            }));

        } catch (error) {
            console.error('Error setting player profile:', error);
        }
    }, []);

    // Clear profile
    const clearProfile = useCallback(() => {
        localStorage.removeItem(PLAYER_NAME_KEY);
        sessionStorage.removeItem('player-name');
        setPlayerName(null);
        setProfile(null);
    }, []);

    return (
        <AuthContext.Provider value={{
            profile,
            playerName,
            isLoading,
            setPlayerProfile,
            clearProfile,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
