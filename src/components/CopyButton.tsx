/**
 * CopyButton Component
 * 
 * Button to copy text to clipboard with feedback
 */

import React, { useState } from 'react';
import { playClick } from '../services/soundService';

interface CopyButtonProps {
    text: string;
    className?: string;
}

const CopyButton: React.FC<CopyButtonProps> = ({ text, className = '' }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            playClick();
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    return (
        <button
            onClick={handleCopy}
            className={`
                px-4 py-2 rounded-lg font-bold text-sm
                transition-all duration-200 active:scale-95
                ${copied
                    ? 'bg-green-500 text-white'
                    : 'bg-primary/20 text-primary hover:bg-primary/30'
                }
                ${className}
            `}
        >
            {copied ? '✅ تم النسخ!' : '📋 نسخ الكود'}
        </button>
    );
};

export default CopyButton;
