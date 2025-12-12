/**
 * Coins Display Component
 * 
 * A reusable coins display component for headers
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { playClick } from '../services/soundService';

interface CoinsDisplayProps {
    coins: number;
    showLink?: boolean;
    size?: 'sm' | 'md';
}

const CoinsDisplay: React.FC<CoinsDisplayProps> = ({
    coins,
    showLink = true,
    size = 'md'
}) => {
    const sizeClasses = {
        sm: 'px-2 py-1 text-xs gap-0.5',
        md: 'px-3 py-1.5 text-sm gap-1'
    };

    const content = (
        <div className={`bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full font-bold flex items-center ${sizeClasses[size]}`}>
            <span>💰</span>
            <span className="text-amber-900">{coins.toLocaleString()}</span>
        </div>
    );

    if (showLink) {
        return (
            <Link to="/shop" onClick={() => playClick()}>
                {content}
            </Link>
        );
    }

    return content;
};

export default CoinsDisplay;
