/**
 * Theme Selector Component
 * 
 * Allows players to choose from different game themes
 */

import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Theme } from '../types/player';

interface ThemeSelectorProps {
    onClose?: () => void;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ onClose }) => {
    const { currentTheme, setTheme, themes } = useTheme();

    const handleThemeSelect = (theme: Theme) => {
        setTheme(theme.name);
    };

    return (
        <div className="bg-card rounded-2xl p-4 shadow-cartoon border-4 border-black/10">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <span className="text-2xl animate-bounce-subtle">🎨</span>
                    اختر المظهر
                </h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground transition-colors text-xl"
                    >
                        ✕
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {themes.map((theme) => (
                    <button
                        key={theme.name}
                        onClick={() => handleThemeSelect(theme)}
                        className={`
              relative p-3 rounded-xl transition-all duration-300
              hover:scale-105 active:scale-95
              ${currentTheme.name === theme.name
                                ? 'ring-4 ring-primary shadow-lg scale-105'
                                : 'hover:shadow-md'
                            }
            `}
                        style={{
                            background: `linear-gradient(135deg, 
                hsl(${theme.colors.primary}) 0%, 
                hsl(${theme.colors.accent}) 100%
              )`,
                        }}
                    >
                        {/* Selection indicator */}
                        {currentTheme.name === theme.name && (
                            <div className="absolute -top-2 -right-2 bg-success text-white rounded-full w-6 h-6 flex items-center justify-center text-sm animate-pop-in">
                                ✓
                            </div>
                        )}

                        {/* Theme preview */}
                        <div className="text-3xl mb-2 filter drop-shadow-lg animate-float">
                            {theme.emoji}
                        </div>

                        {/* Theme name */}
                        <p className="text-xs font-bold text-white drop-shadow-md">
                            {theme.label}
                        </p>
                    </button>
                ))}
            </div>

            {/* Preview hint */}
            <p className="text-center text-sm text-muted-foreground mt-4 animate-pulse">
                انقر على أي مظهر لتطبيقه فوراً ✨
            </p>
        </div>
    );
};

export default ThemeSelector;
