/**
 * App Logo Component
 * 
 * A beautiful animated logo for the Saadoun Hub app
 */

import React from 'react';

interface AppLogoProps {
    size?: 'sm' | 'md' | 'lg' | 'xl';
    showText?: boolean;
    showSubtitle?: boolean;
    className?: string;
}

const AppLogo: React.FC<AppLogoProps> = ({
    size = 'md',
    showText = true,
    showSubtitle = true,
    className = ''
}) => {
    const sizeClasses = {
        sm: { icon: 'w-8 h-8', title: 'text-sm', subtitle: 'text-[8px]' },
        md: { icon: 'w-10 h-10', title: 'text-lg', subtitle: 'text-[10px]' },
        lg: { icon: 'w-14 h-14', title: 'text-xl', subtitle: 'text-xs' },
        xl: { icon: 'w-20 h-20', title: 'text-2xl', subtitle: 'text-sm' },
    };

    const classes = sizeClasses[size];

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            {/* Logo Image */}
            <div className={`${classes.icon} rounded-xl overflow-hidden shadow-lg relative`}>
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer z-10" />
                <img 
                    src="/logo.png" 
                    alt="Saadoun Hub Logo" 
                    className="w-full h-full object-cover"
                />
            </div>

            {/* Text */}
            {showText && (
                <div>
                    <h1 className={`${classes.title} font-black bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent`}>
                        Saadoun Hub
                    </h1>
                    {showSubtitle && (
                        <p className={`${classes.subtitle} text-muted-foreground -mt-0.5`}>
                            مركز الألعاب العربي ⭐
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default AppLogo;


