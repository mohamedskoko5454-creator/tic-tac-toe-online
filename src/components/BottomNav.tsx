/**
 * Bottom Navigation Bar - Enhanced Version
 * 
 * Beautiful animated bottom navigation with notifications
 */

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { playClick } from '../services/soundService';
import { getCoins } from '../services/dailyChallengesService';

interface NavItem {
    path: string;
    label: string;
    emoji: string;
    activeEmoji?: string;
    gradient: string;
    notification?: number;
}

const BottomNav: React.FC = () => {
    const location = useLocation();
    const [coins, setCoins] = useState(0);
    const [showCoinPopup, setShowCoinPopup] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        // Fetch initial unread count
        import('../services/messagingService').then(({ getTotalUnreadCount, subscribeToAllMessages }) => {
            getTotalUnreadCount().then(setUnreadCount);

            // Subscribe to new messages to update badge
            const unsubscribe = subscribeToAllMessages(() => {
                // Increment count on new message
                setUnreadCount(prev => prev + 1);
                playClick(); // Or a subtle notification sound
            });

            return unsubscribe;
        });
    }, []);

    const navItems: NavItem[] = [
        {
            path: '/',
            label: 'الرئيسية',
            emoji: '🏠',
            activeEmoji: '🎮',
            gradient: 'from-purple-500 to-pink-500',
        },
        {
            path: '/friends',
            label: 'أصدقاء',
            emoji: '👥',
            activeEmoji: '👫',
            gradient: 'from-blue-500 to-cyan-500',
            notification: unreadCount,
        },
        {
            path: '/wheel',
            label: 'الحظ',
            emoji: '🎡',
            activeEmoji: '🎰',
            gradient: 'from-yellow-500 to-orange-500',
        },
        {
            path: '/challenges',
            label: 'تحديات',
            emoji: '🎯',
            activeEmoji: '🏆',
            gradient: 'from-orange-500 to-red-500',
        },
        {
            path: '/shop',
            label: 'المتجر',
            emoji: '🛒',
            activeEmoji: '🛍️',
            gradient: 'from-amber-500 to-yellow-500',
        },
        {
            path: '/profile',
            label: 'حسابي',
            emoji: '👤',
            activeEmoji: '😎',
            gradient: 'from-indigo-500 to-purple-500',
        },
    ];

    useEffect(() => {
        setCoins(getCoins());

        const handleStorage = () => {
            const newCoins = getCoins();
            if (newCoins > coins) {
                setShowCoinPopup(true);
                setTimeout(() => setShowCoinPopup(false), 2000);
            }
            setCoins(newCoins);
        };

        window.addEventListener('storage', handleStorage);
        const interval = setInterval(() => setCoins(getCoins()), 1000);

        return () => {
            window.removeEventListener('storage', handleStorage);
            clearInterval(interval);
        };
    }, [coins]);

    // Don't show on certain paths
    const hidePaths = ['/game/', '/ai', '/messages/'];
    if (hidePaths.some(p => location.pathname.includes(p))) return null;

    return (
        <>
            {/* Coin Popup */}
            {showCoinPopup && (
                <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] animate-slide-up">
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full font-bold shadow-lg flex items-center gap-2">
                        <span className="animate-bounce">🪙</span>
                        <span>+عملات!</span>
                    </div>
                </div>
            )}

            {/* Main Nav */}
            <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom">
                {/* Glass background */}
                <div className="absolute inset-0 bg-card/95 backdrop-blur-xl border-t border-border/50" />

                <div className="relative max-w-lg mx-auto px-2">
                    <div className="flex justify-around items-center h-20 py-2">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => playClick()}
                                    className="relative flex flex-col items-center justify-center gap-1 min-w-[64px]"
                                >
                                    {/* Icon container */}
                                    <div className={`relative w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${isActive
                                        ? `bg-gradient-to-br ${item.gradient} shadow-lg`
                                        : 'hover:bg-muted/50'
                                        }`}>
                                        <span className={`text-xl ${isActive ? 'scale-105' : ''}`}>
                                            {isActive ? (item.activeEmoji || item.emoji) : item.emoji}
                                        </span>

                                        {/* Notification badge */}
                                        {item.notification && item.notification > 0 && (
                                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[11px] rounded-full flex items-center justify-center font-bold">
                                                {item.notification > 9 ? '9+' : item.notification}
                                            </span>
                                        )}
                                    </div>

                                    {/* Label */}
                                    <span className={`text-[11px] font-semibold leading-tight ${isActive ? 'text-primary' : 'text-muted-foreground'
                                        }`}>
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </nav>
        </>
    );
};

export default BottomNav;
