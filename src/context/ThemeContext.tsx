/**
 * Theme Context
 * 
 * Manages the application's visual theme.
 * Provides theme state and toggle functionality to all components.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeName, Theme, THEMES, getTheme } from '../types/player';

const THEME_STORAGE_KEY = 'games-hub-theme';

interface ThemeContextType {
    currentTheme: Theme;
    setTheme: (themeName: ThemeName) => void;
    themes: Theme[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [currentTheme, setCurrentTheme] = useState<Theme>(THEMES[0]);

    // Load saved theme on mount
    useEffect(() => {
        const savedThemeName = localStorage.getItem(THEME_STORAGE_KEY) as ThemeName;
        if (savedThemeName) {
            const theme = getTheme(savedThemeName);
            setCurrentTheme(theme);
            applyTheme(theme);
        } else {
            applyTheme(THEMES[0]);
        }
    }, []);

    // Apply theme to CSS variables
    const applyTheme = (theme: Theme) => {
        const root = document.documentElement;
        root.style.setProperty('--theme-background', theme.colors.background);
        root.style.setProperty('--theme-card', theme.colors.card);
        root.style.setProperty('--theme-primary', theme.colors.primary);
        root.style.setProperty('--theme-accent', theme.colors.accent);
        root.style.setProperty('--theme-player-x', theme.colors.playerX);
        root.style.setProperty('--theme-player-o', theme.colors.playerO);

        // Apply data-theme attribute for CSS
        root.setAttribute('data-theme', theme.name);
    };

    const setTheme = (themeName: ThemeName) => {
        const theme = getTheme(themeName);
        setCurrentTheme(theme);
        localStorage.setItem(THEME_STORAGE_KEY, themeName);
        applyTheme(theme);
    };

    return (
        <ThemeContext.Provider value={{
            currentTheme,
            setTheme,
            themes: THEMES
        }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};
