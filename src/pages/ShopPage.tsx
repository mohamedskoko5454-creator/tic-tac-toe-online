/**
 * Shop Page
 * 
 * Buy items with coins
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playPurchase, playUnlock, playDailyDeal } from '../services/soundService';
import { getCoins, spendCoins } from '../services/dailyChallengesService';

interface ShopItem {
    id: string;
    name: string;
    description: string;
    emoji: string;
    price: number;
    type: 'avatar' | 'theme' | 'powerup';
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

const SHOP_ITEMS: ShopItem[] = [
    // Avatars
    { id: 'avatar_robot', name: 'روبوت', description: 'أفاتار روبوت رائع', emoji: '🤖', price: 100, type: 'avatar', rarity: 'common' },
    { id: 'avatar_alien', name: 'كائن فضائي', description: 'أفاتار من الفضاء', emoji: '👽', price: 150, type: 'avatar', rarity: 'common' },
    { id: 'avatar_ninja', name: 'نينجا', description: 'أفاتار نينجا خفي', emoji: '🥷', price: 200, type: 'avatar', rarity: 'rare' },
    { id: 'avatar_wizard', name: 'ساحر', description: 'أفاتار ساحر قوي', emoji: '🧙‍♂️', price: 300, type: 'avatar', rarity: 'rare' },
    { id: 'avatar_dragon', name: 'تنين', description: 'أفاتار تنين ناري', emoji: '🐲', price: 500, type: 'avatar', rarity: 'epic' },
    { id: 'avatar_crown', name: 'ملك', description: 'أفاتار ملكي فاخر', emoji: '👑', price: 1000, type: 'avatar', rarity: 'legendary' },

    // Power-ups
    { id: 'powerup_hint', name: 'تلميحات x5', description: '5 تلميحات للألعاب', emoji: '💡', price: 50, type: 'powerup', rarity: 'common' },
    { id: 'powerup_skip', name: 'تخطي x3', description: '3 تخطيات للأسئلة', emoji: '⏭️', price: 75, type: 'powerup', rarity: 'common' },
    { id: 'powerup_time', name: 'وقت إضافي x3', description: 'وقت إضافي للألعاب', emoji: '⏰', price: 100, type: 'powerup', rarity: 'rare' },
    { id: 'powerup_double', name: 'نقاط مضاعفة', description: 'ضاعف نقاطك!', emoji: '✖️2️⃣', price: 200, type: 'powerup', rarity: 'epic' },

    // Spins
    { id: 'spin_1', name: 'دورة عجلة', description: 'دورة إضافية للعجلة', emoji: '🎡', price: 50, type: 'powerup', rarity: 'common' },
    { id: 'spin_5', name: '5 دورات', description: '5 دورات للعجلة', emoji: '🎰', price: 200, type: 'powerup', rarity: 'rare' },
];

const RARITY_COLORS = {
    common: 'from-gray-400 to-gray-500',
    rare: 'from-blue-400 to-blue-600',
    epic: 'from-purple-400 to-purple-600',
    legendary: 'from-yellow-400 to-amber-500',
};

const RARITY_NAMES = {
    common: 'عادي',
    rare: 'نادر',
    epic: 'ملحمي',
    legendary: 'أسطوري',
};

const ShopPage: React.FC = () => {
    const [coins, setCoins] = useState(getCoins());
    const [selectedType, setSelectedType] = useState<'all' | 'avatar' | 'powerup'>('all');
    const [purchasedItem, setPurchasedItem] = useState<ShopItem | null>(null);
    const [ownedItems, setOwnedItems] = useState<string[]>(() => {
        const saved = localStorage.getItem('owned-items');
        return saved ? JSON.parse(saved) : [];
    });

    const buyItem = (item: ShopItem) => {
        if (coins < item.price) return;
        if (ownedItems.includes(item.id) && item.type === 'avatar') return;

        playPop();

        // Handle bundle logic before spending coins if it relies on randomness, 
        // but easier to spend first then distribute rewards.
        const success = spendCoins(item.price);
        if (success) {
            setCoins(getCoins());

            // Handle Daily Deal Bundle
            if (item.id === 'daily_deal') {
                // Give 10 hints
                const currentHints = parseInt(localStorage.getItem('powerup-hints') || '0');
                localStorage.setItem('powerup-hints', (currentHints + 10).toString());

                // Find random unowned avatar
                const unownedAvatars = SHOP_ITEMS.filter(i => i.type === 'avatar' && !ownedItems.includes(i.id));
                let rewardMsg = "10 تلميحات 💡";

                if (unownedAvatars.length > 0) {
                    const randomAvatar = unownedAvatars[Math.floor(Math.random() * unownedAvatars.length)];
                    const newOwned = [...ownedItems, randomAvatar.id];
                    setOwnedItems(newOwned);
                    localStorage.setItem('owned-items', JSON.stringify(newOwned));

                    // Show custom purchased item for the modal
                    setPurchasedItem({
                        ...item,
                        name: 'حزمة سوبر',
                        description: `حصلت على: ${randomAvatar.emoji} ${randomAvatar.name} + 10 تلميحات!`,
                        emoji: randomAvatar.emoji
                    });
                } else {
                    // Fallback if all avatars owned: Give more hints or skip
                    const currentSkips = parseInt(localStorage.getItem('powerup-skips') || '0');
                    localStorage.setItem('powerup-skips', (currentSkips + 5).toString());

                    setPurchasedItem({
                        ...item,
                        name: 'حزمة سوبر',
                        description: `حصلت على: 10 تلميحات + 5 تخطيات! (لديك كل الأفاتارات)`,
                        emoji: '🎁'
                    });
                }

                playVictory();
                return;
            }

            if (item.type === 'avatar') {
                const newOwned = [...ownedItems, item.id];
                setOwnedItems(newOwned);
                localStorage.setItem('owned-items', JSON.stringify(newOwned));
            } else if (item.id === 'spin_1') {
                const current = parseInt(localStorage.getItem('free-spins') || '0');
                localStorage.setItem('free-spins', (current + 1).toString());
            } else if (item.id === 'spin_5') {
                const current = parseInt(localStorage.getItem('free-spins') || '0');
                localStorage.setItem('free-spins', (current + 5).toString());
            } else if (item.id === 'powerup_hint') {
                const current = parseInt(localStorage.getItem('powerup-hints') || '0');
                localStorage.setItem('powerup-hints', (current + 5).toString());
            } else if (item.id === 'powerup_skip') {
                const current = parseInt(localStorage.getItem('powerup-skips') || '0');
                localStorage.setItem('powerup-skips', (current + 3).toString());
            } else if (item.id === 'powerup_time') {
                const current = parseInt(localStorage.getItem('powerup-time') || '0');
                localStorage.setItem('powerup-time', (current + 3).toString());
            } else if (item.id === 'powerup_double') {
                const current = parseInt(localStorage.getItem('powerup-double') || '0');
                localStorage.setItem('powerup-double', (current + 1).toString());
            }

            setPurchasedItem(item);
            playVictory();
        }
    };

    const filteredItems = selectedType === 'all'
        ? SHOP_ITEMS
        : SHOP_ITEMS.filter(item => item.type === selectedType);

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">🛍️ المتجر</h1>
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-1.5 rounded-full font-bold text-sm flex items-center gap-1">
                        <span>💰</span>
                        <span className="text-amber-900">{coins}</span>
                    </div>
                </div>
            </header>

            <main className="max-w-md mx-auto p-4">
                {/* Category Filter */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {[
                        { id: 'all', label: 'الكل', emoji: '🎁' },
                        { id: 'avatar', label: 'أفاتار', emoji: '😎' },
                        { id: 'powerup', label: 'قوى', emoji: '⚡' },
                    ].map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => { playClick(); setSelectedType(cat.id as any); }}
                            className={`px-4 py-2 rounded-full font-bold whitespace-nowrap transition-all ${selectedType === cat.id
                                ? 'bg-primary text-white'
                                : 'bg-muted'
                                }`}
                        >
                            {cat.emoji} {cat.label}
                        </button>
                    ))}
                </div>

                {/* Daily Deal Section */}
                <div className="mb-8">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <span>🔥</span> صفقة اليوم
                    </h2>
                    <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-1 shadow-lg transform hover:scale-[1.02] transition-all cursor-pointer" onClick={() => buyItem({ id: 'daily_deal', name: 'حزمة سوبر', description: 'أفاتار عشوائي + 500 عملة', emoji: '🎁', price: 250, type: 'powerup', rarity: 'epic' })}>
                        <div className="bg-card/90 backdrop-blur rounded-xl p-4 flex items-center gap-4">
                            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center text-4xl animate-bounce-subtle">
                                🎁
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-lg">حزمة المفاجآت</h3>
                                <p className="text-xs text-muted-foreground">أفاتار عشوائي + 10 تلميحات!</p>
                            </div>
                            <div className="text-right">
                                <div className="text-xs text-muted-foreground line-through">400</div>
                                <div className="font-bold text-lg text-primary">250 🪙</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items Grid */}
                <div className="grid grid-cols-2 gap-4">
                    {filteredItems.map(item => {
                        const isOwned = ownedItems.includes(item.id) && item.type === 'avatar';
                        const canAfford = coins >= item.price;

                        return (
                            <div
                                key={item.id}
                                className={`bg-card rounded-2xl border-2 overflow-hidden transition-all ${isOwned ? 'border-green-500 opacity-75' : 'border-border'
                                    }`}
                            >
                                {/* Rarity Banner */}
                                <div className={`bg-gradient-to-r ${RARITY_COLORS[item.rarity]} py-1 text-center`}>
                                    <span className="text-white text-xs font-bold">{RARITY_NAMES[item.rarity]}</span>
                                </div>

                                <div className="p-4 text-center">
                                    <span className="text-5xl block mb-2">{item.emoji}</span>
                                    <h3 className="font-bold">{item.name}</h3>
                                    <p className="text-xs text-muted-foreground mb-3">{item.description}</p>

                                    <button
                                        onClick={() => buyItem(item)}
                                        disabled={!canAfford || isOwned}
                                        className={`w-full py-2 rounded-xl font-bold text-sm transition-all ${isOwned
                                            ? 'bg-green-500 text-white'
                                            : canAfford
                                                ? 'bg-primary text-white hover:scale-105'
                                                : 'bg-muted text-muted-foreground'
                                            }`}
                                    >
                                        {isOwned ? '✓ مملوك' : `🪙 ${item.price}`}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Get More Coins */}
                <div className="mt-8 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-2xl p-6 text-center text-white">
                    <h3 className="text-xl font-bold mb-2">💰 تحتاج عملات أكثر؟</h3>
                    <p className="opacity-80 mb-4">العب الألعاب وادور العجلة واربح!</p>
                    <Link
                        to="/lucky-wheel"
                        onClick={() => playClick()}
                        className="inline-block bg-white text-amber-600 px-6 py-3 rounded-xl font-bold"
                    >
                        🎡 عجلة الحظ
                    </Link>
                </div>
            </main>

            {/* Purchase Modal */}
            {purchasedItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-card rounded-2xl p-8 max-w-sm w-full text-center animate-pop-in">
                        <div className="text-8xl mb-4">{purchasedItem.emoji}</div>
                        <h2 className="text-2xl font-bold mb-2">تم الشراء!</h2>
                        <p className="text-muted-foreground mb-6">
                            حصلت على {purchasedItem.name}
                        </p>
                        <button
                            onClick={() => setPurchasedItem(null)}
                            className="btn-primary w-full py-3"
                        >
                            ✓ رائع!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ShopPage;
