/**
 * Settings Page - Enhanced Version
 * 
 * Complete settings with sound, theme, notifications, and more
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, setMuted, getMuted } from '../services/soundService';
import { useTheme } from '../context/ThemeContext';

interface SettingsState {
    soundEnabled: boolean;
    musicEnabled: boolean;
    vibrationEnabled: boolean;
    notificationsEnabled: boolean;
    language: 'ar' | 'en';
    fontSize: 'small' | 'medium' | 'large';
}

const SETTINGS_KEY = 'app-settings';

const SettingsPage: React.FC = () => {
    const { currentTheme, setTheme, themes } = useTheme();

    const [settings, setSettings] = useState<SettingsState>(() => {
        const saved = localStorage.getItem(SETTINGS_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch { }
        }
        return {
            soundEnabled: !getMuted(),
            musicEnabled: true,
            vibrationEnabled: true,
            notificationsEnabled: true,
            language: 'ar',
            fontSize: 'medium',
        };
    });

    const [showResetConfirm, setShowResetConfirm] = useState(false);

    // Save settings and apply changes
    useEffect(() => {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

        // Apply sound setting
        setMuted(!settings.soundEnabled);

        // Apply font size
        const fontSizes = {
            small: '14px',
            medium: '16px',
            large: '18px',
        };
        document.documentElement.style.fontSize = fontSizes[settings.fontSize];
    }, [settings]);

    const updateSetting = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
        if (settings.soundEnabled) playClick();
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    const resetAllData = () => {
        playPop();
        localStorage.clear();
        window.location.reload();
    };

    const SettingRow: React.FC<{
        icon: string;
        title: string;
        description?: string;
        children: React.ReactNode;
    }> = ({ icon, title, description, children }) => (
        <div className="flex items-center justify-between p-4 bg-card rounded-xl border-2 border-border">
            <div className="flex items-center gap-3">
                <span className="text-2xl">{icon}</span>
                <div>
                    <p className="font-bold">{title}</p>
                    {description && <p className="text-sm text-muted-foreground">{description}</p>}
                </div>
            </div>
            {children}
        </div>
    );

    const Toggle: React.FC<{ enabled: boolean; onToggle: () => void }> = ({ enabled, onToggle }) => (
        <button
            onClick={onToggle}
            className={`w-14 h-8 rounded-full transition-all ${enabled ? 'bg-primary' : 'bg-muted'}`}
        >
            <div className={`w-6 h-6 bg-white rounded-full shadow-lg transition-all ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
    );

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-50 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">⚙️ الإعدادات</h1>
                    <div className="w-10" />
                </div>
            </header>

            <main className="max-w-md mx-auto p-4 space-y-6">
                {/* Sound Settings */}
                <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                        🔊 الصوت
                    </h2>
                    <div className="space-y-3">
                        <SettingRow icon="🎵" title="المؤثرات الصوتية" description="أصوات الضغط والفوز">
                            <Toggle enabled={settings.soundEnabled} onToggle={() => updateSetting('soundEnabled', !settings.soundEnabled)} />
                        </SettingRow>
                        <SettingRow icon="🎶" title="الموسيقى" description="موسيقى الخلفية">
                            <Toggle enabled={settings.musicEnabled} onToggle={() => updateSetting('musicEnabled', !settings.musicEnabled)} />
                        </SettingRow>
                        <SettingRow icon="📳" title="الاهتزاز" description="اهتزاز عند الضغط">
                            <Toggle enabled={settings.vibrationEnabled} onToggle={() => updateSetting('vibrationEnabled', !settings.vibrationEnabled)} />
                        </SettingRow>
                    </div>
                </section>

                {/* Theme Settings */}
                <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                        🎨 المظهر
                    </h2>
                    <div className="grid grid-cols-3 gap-3">
                        {themes.map(theme => (
                            <button
                                key={theme.name}
                                onClick={() => { playClick(); setTheme(theme.name); }}
                                className={`p-4 rounded-xl border-2 transition-all ${currentTheme.name === theme.name
                                    ? 'border-primary bg-primary/10 scale-105'
                                    : 'border-border bg-card'
                                    }`}
                            >
                                <span className="text-3xl block mb-2">{theme.emoji}</span>
                                <span className="text-sm font-bold">{theme.label}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Font Size */}
                <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                        🔤 حجم الخط
                    </h2>
                    <div className="flex gap-3">
                        {[
                            { id: 'small', label: 'صغير', size: 'text-sm' },
                            { id: 'medium', label: 'متوسط', size: 'text-base' },
                            { id: 'large', label: 'كبير', size: 'text-lg' },
                        ].map(option => (
                            <button
                                key={option.id}
                                onClick={() => updateSetting('fontSize', option.id as any)}
                                className={`flex-1 py-3 rounded-xl font-bold transition-all ${settings.fontSize === option.id
                                    ? 'bg-primary text-white'
                                    : 'bg-muted'
                                    } ${option.size}`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Notifications */}
                <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                        🔔 الإشعارات
                    </h2>
                    <div className="space-y-3">
                        <SettingRow icon="📬" title="الإشعارات" description="تحديات يومية ومكافآت">
                            <Toggle enabled={settings.notificationsEnabled} onToggle={() => updateSetting('notificationsEnabled', !settings.notificationsEnabled)} />
                        </SettingRow>
                    </div>
                </section>

                {/* About */}
                <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                        ℹ️ عن التطبيق
                    </h2>
                    <div className="bg-card rounded-xl border-2 border-border p-4 space-y-2">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">الإصدار</span>
                            <span className="font-bold">2.0.0</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">المطور</span>
                            <span className="font-bold">محمد سعدون</span>
                        </div>
                    </div>
                </section>

                {/* Danger Zone */}
                <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-red-500">
                        ⚠️ منطقة الخطر
                    </h2>
                    <button
                        onClick={() => setShowResetConfirm(true)}
                        className="w-full p-4 bg-red-100 dark:bg-red-900/30 border-2 border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-xl font-bold"
                    >
                        🗑️ مسح جميع البيانات
                    </button>
                </section>
            </main>

            {/* Reset Confirmation Modal */}
            {showResetConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-card rounded-2xl p-6 max-w-sm w-full animate-pop-in text-center">
                        <div className="text-6xl mb-4">⚠️</div>
                        <h3 className="text-xl font-bold mb-2">هل أنت متأكد؟</h3>
                        <p className="text-muted-foreground mb-6">
                            سيتم حذف جميع بياناتك بما في ذلك العملات والتقدم والإنجازات.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowResetConfirm(false)}
                                className="flex-1 py-3 bg-muted rounded-xl font-bold"
                            >
                                إلغاء
                            </button>
                            <button
                                onClick={resetAllData}
                                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold"
                            >
                                حذف الكل
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsPage;
