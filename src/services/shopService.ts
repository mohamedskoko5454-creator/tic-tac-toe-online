/**
 * Shop Service
 * 
 * Buy themes and avatars with coins
 */

import { getTotalCoins, addCoins } from './dailyChallengesService';

export interface ShopItem {
    id: string;
    name: string;
    emoji: string;
    type: 'theme' | 'avatar' | 'effect';
    price: number;
    description: string;
    preview?: string;
}

export const SHOP_ITEMS: ShopItem[] = [
    // Themes
    { id: 'theme-galaxy', name: 'مجرة الفضاء', emoji: '🌌', type: 'theme', price: 100, description: 'ثيم فضائي مع نجوم متلألئة' },
    { id: 'theme-ocean', name: 'أعماق المحيط', emoji: '🌊', type: 'theme', price: 100, description: 'ثيم مائي هادئ' },
    { id: 'theme-forest', name: 'غابة ساحرة', emoji: '🌲', type: 'theme', price: 150, description: 'ثيم طبيعي أخضر' },
    { id: 'theme-fire', name: 'لهب النار', emoji: '🔥', type: 'theme', price: 200, description: 'ثيم ناري حماسي' },
    { id: 'theme-gold', name: 'الذهب الملكي', emoji: '👑', type: 'theme', price: 500, description: 'ثيم ذهبي فاخر' },

    // Special Avatars
    { id: 'avatar-dragon', name: 'التنين', emoji: '🐉', type: 'avatar', price: 150, description: 'أفاتار التنين الأسطوري' },
    { id: 'avatar-phoenix', name: 'العنقاء', emoji: '🦅', type: 'avatar', price: 150, description: 'أفاتار طائر العنقاء' },
    { id: 'avatar-unicorn', name: 'يونيكورن', emoji: '🦄', type: 'avatar', price: 200, description: 'أفاتار اليونيكورن السحري' },
    { id: 'avatar-robot', name: 'الروبوت', emoji: '🤖', type: 'avatar', price: 100, description: 'أفاتار الروبوت المستقبلي' },
    { id: 'avatar-alien', name: 'الفضائي', emoji: '👽', type: 'avatar', price: 250, description: 'أفاتار المخلوق الفضائي' },

    // Effects
    { id: 'effect-confetti', name: 'الورق الملون', emoji: '🎊', type: 'effect', price: 80, description: 'تأثير احتفالي عند الفوز' },
    { id: 'effect-fireworks', name: 'ألعاب نارية', emoji: '🎆', type: 'effect', price: 120, description: 'تأثير ألعاب نارية' },
    { id: 'effect-stars', name: 'نجوم متساقطة', emoji: '✨', type: 'effect', price: 100, description: 'تأثير نجوم لامعة' },
];

const PURCHASED_KEY = 'shop-purchased';

/**
 * Get purchased items
 */
export function getPurchasedItems(): string[] {
    const saved = localStorage.getItem(PURCHASED_KEY);
    if (!saved) return [];
    try {
        return JSON.parse(saved);
    } catch {
        return [];
    }
}

/**
 * Check if item is purchased
 */
export function isItemPurchased(itemId: string): boolean {
    return getPurchasedItems().includes(itemId);
}

/**
 * Purchase an item
 */
export function purchaseItem(itemId: string): { success: boolean; message: string; newBalance?: number } {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) {
        return { success: false, message: 'العنصر غير موجود' };
    }

    if (isItemPurchased(itemId)) {
        return { success: false, message: 'لديك هذا العنصر بالفعل!' };
    }

    const currentCoins = getTotalCoins();
    if (currentCoins < item.price) {
        return { success: false, message: `تحتاج ${item.price - currentCoins} عملة إضافية` };
    }

    // Deduct coins
    addCoins(-item.price);

    // Add to purchased
    const purchased = getPurchasedItems();
    purchased.push(itemId);
    localStorage.setItem(PURCHASED_KEY, JSON.stringify(purchased));

    return {
        success: true,
        message: `تم شراء ${item.name}!`,
        newBalance: getTotalCoins()
    };
}

/**
 * Get items by type
 */
export function getItemsByType(type: ShopItem['type']): ShopItem[] {
    return SHOP_ITEMS.filter(i => i.type === type);
}
