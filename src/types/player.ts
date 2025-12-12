/**
 * Player Profile Types for Tic Tac Toe Online
 * 
 * Types for player profiles, leaderboard, and themes
 */

// Available game themes
export type ThemeName =
    | 'default'
    | 'dark'
    | 'neon'
    | 'retro'
    | 'cartoon'
    | 'ocean'
    | 'sunset'
    | 'candy'
    // Shop themes
    | 'galaxy'
    | 'forest'
    | 'fire'
    | 'gold';

export interface Theme {
    name: ThemeName;
    label: string;
    emoji: string;
    description: string;
    colors: {
        background: string;
        card: string;
        primary: string;
        accent: string;
        playerX: string;
        playerO: string;
    };
}

// Player profile from database
export interface PlayerProfile {
    id: string;
    player_name: string;
    theme: ThemeName;
    avatar: string;
    wins: number;
    losses: number;
    draws: number;
    games_played: number;
    win_rate: number;
    current_streak: number;
    best_streak: number;
    created_at: string;
    updated_at: string;
}

// Leaderboard entry
export interface LeaderboardEntry {
    rank: number;
    player_name: string;
    avatar: string;
    wins: number;
    losses: number;
    draws: number;
    games_played: number;
    win_rate: number;
    best_streak: number;
}

// Available avatars
export const AVATARS = [
    '🎮', '👾', '🤖', '🎯', '🏆', '⭐', '🔥', '💎',
    '🦊', '🐱', '🐶', '🦁', '🐼', '🐸', '🦄', '🐲',
    '👨‍🚀', '🧙‍♂️', '🥷', '🦸', '👻', '🎃', '🌟', '💫',
    '🎨', '🎵', '🎸', '⚡', '🌈', '🍀', '🎪', '🎭',
];

// Theme configurations
export const THEMES: Theme[] = [
    {
        name: 'cartoon',
        label: 'كرتوني ممتع',
        emoji: '🎪',
        description: 'ألوان زاهية ورسوم كرتونية مرحة',
        colors: {
            background: '45 100% 95%',
            card: '0 0% 100%',
            primary: '280 85% 60%',
            accent: '45 100% 55%',
            playerX: '200 90% 50%',
            playerO: '340 85% 55%',
        },
    },
    {
        name: 'neon',
        label: 'نيون متوهج',
        emoji: '💫',
        description: 'ألوان نيون ساطعة مع توهج',
        colors: {
            background: '260 30% 8%',
            card: '260 30% 12%',
            primary: '280 100% 65%',
            accent: '180 100% 50%',
            playerX: '180 100% 50%',
            playerO: '320 100% 60%',
        },
    },
    {
        name: 'retro',
        label: 'ريترو كلاسيكي',
        emoji: '🕹️',
        description: 'أسلوب ألعاب الفيديو القديمة',
        colors: {
            background: '120 30% 10%',
            card: '120 25% 15%',
            primary: '120 100% 45%',
            accent: '50 100% 50%',
            playerX: '120 100% 50%',
            playerO: '0 100% 50%',
        },
    },
    {
        name: 'ocean',
        label: 'أعماق المحيط',
        emoji: '🌊',
        description: 'ألوان البحر الهادئة',
        colors: {
            background: '200 50% 95%',
            card: '0 0% 100%',
            primary: '200 85% 50%',
            accent: '170 80% 45%',
            playerX: '200 90% 45%',
            playerO: '30 90% 55%',
        },
    },
    {
        name: 'sunset',
        label: 'غروب الشمس',
        emoji: '🌅',
        description: 'ألوان الغروب الدافئة',
        colors: {
            background: '35 60% 95%',
            card: '0 0% 100%',
            primary: '15 90% 55%',
            accent: '340 80% 55%',
            playerX: '280 70% 55%',
            playerO: '25 95% 55%',
        },
    },
    {
        name: 'candy',
        label: 'حلوى سكرية',
        emoji: '🍬',
        description: 'ألوان الحلويات اللطيفة',
        colors: {
            background: '330 50% 96%',
            card: '0 0% 100%',
            primary: '330 80% 60%',
            accent: '180 70% 55%',
            playerX: '200 80% 55%',
            playerO: '330 85% 60%',
        },
    },
    {
        name: 'dark',
        label: 'الوضع الداكن',
        emoji: '🌙',
        description: 'مظهر داكن أنيق',
        colors: {
            background: '240 15% 8%',
            card: '240 15% 12%',
            primary: '245 85% 65%',
            accent: '15 90% 55%',
            playerX: '220 90% 65%',
            playerO: '340 80% 65%',
        },
    },
    {
        name: 'default',
        label: 'الافتراضي',
        emoji: '🎯',
        description: 'المظهر الأساسي',
        colors: {
            background: '240 20% 98%',
            card: '0 0% 100%',
            primary: '245 85% 60%',
            accent: '15 90% 60%',
            playerX: '220 90% 56%',
            playerO: '340 80% 58%',
        },
    },
    // ===== Shop Themes (Premium) =====
    {
        name: 'galaxy',
        label: 'مجرة الفضاء',
        emoji: '🌌',
        description: 'ثيم فضائي مع نجوم متلألئة',
        colors: {
            background: '260 50% 5%',
            card: '260 40% 10%',
            primary: '270 100% 70%',
            accent: '200 100% 60%',
            playerX: '200 100% 65%',
            playerO: '320 100% 70%',
        },
    },
    {
        name: 'forest',
        label: 'غابة ساحرة',
        emoji: '🌲',
        description: 'ثيم طبيعي أخضر',
        colors: {
            background: '120 40% 94%',
            card: '0 0% 100%',
            primary: '140 70% 40%',
            accent: '80 70% 50%',
            playerX: '140 80% 35%',
            playerO: '30 80% 50%',
        },
    },
    {
        name: 'fire',
        label: 'لهب النار',
        emoji: '🔥',
        description: 'ثيم ناري حماسي',
        colors: {
            background: '15 30% 8%',
            card: '15 30% 12%',
            primary: '15 100% 55%',
            accent: '45 100% 55%',
            playerX: '45 100% 50%',
            playerO: '0 100% 55%',
        },
    },
    {
        name: 'gold',
        label: 'الذهب الملكي',
        emoji: '👑',
        description: 'ثيم ذهبي فاخر',
        colors: {
            background: '45 30% 95%',
            card: '0 0% 100%',
            primary: '45 90% 50%',
            accent: '30 80% 45%',
            playerX: '45 95% 45%',
            playerO: '280 70% 55%',
        },
    },
];

// Map shop item IDs to theme names
export const SHOP_THEME_MAP: Record<string, ThemeName> = {
    'theme-galaxy': 'galaxy',
    'theme-ocean': 'ocean',
    'theme-forest': 'forest',
    'theme-fire': 'fire',
    'theme-gold': 'gold',
};

export function getTheme(name: ThemeName): Theme {
    return THEMES.find(t => t.name === name) || THEMES[0];
}

export function getThemeByShopId(shopId: string): Theme | null {
    const themeName = SHOP_THEME_MAP[shopId];
    if (!themeName) return null;
    return THEMES.find(t => t.name === themeName) || null;
}

