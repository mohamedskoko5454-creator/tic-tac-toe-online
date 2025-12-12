/**
 * Settings Service
 * 
 * App settings management
 */

export interface AppSettings {
    soundEnabled: boolean;
    musicEnabled: boolean;
    vibrationEnabled: boolean;
    notificationsEnabled: boolean;
    language: 'ar' | 'en';
}

const SETTINGS_KEY = 'app-settings';

const DEFAULT_SETTINGS: AppSettings = {
    soundEnabled: true,
    musicEnabled: true,
    vibrationEnabled: true,
    notificationsEnabled: true,
    language: 'ar',
};

/**
 * Get current settings
 */
export function getSettings(): AppSettings {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (!saved) return DEFAULT_SETTINGS;

    try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
        return DEFAULT_SETTINGS;
    }
}

/**
 * Save settings
 */
export function saveSettings(settings: Partial<AppSettings>): AppSettings {
    const current = getSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    return updated;
}

/**
 * Toggle sound
 */
export function toggleSound(): boolean {
    const settings = getSettings();
    const newValue = !settings.soundEnabled;
    saveSettings({ soundEnabled: newValue });
    return newValue;
}

/**
 * Check if sound is enabled
 */
export function isSoundEnabled(): boolean {
    return getSettings().soundEnabled;
}
