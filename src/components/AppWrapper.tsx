/**
 * App Wrapper with Splash Screen
 * 
 * Shows splash screen on every app load
 */

import React, { useState } from 'react';
import SplashScreen from './SplashScreen';

interface AppWrapperProps {
    children: React.ReactNode;
}

const AppWrapper: React.FC<AppWrapperProps> = ({ children }) => {
    // Always show splash on mount
    const [showSplash, setShowSplash] = useState(true);

    const handleSplashComplete = () => {
        setShowSplash(false);
    };

    if (showSplash) {
        return <SplashScreen onComplete={handleSplashComplete} duration={2000} />;
    }

    return <>{children}</>;
};

export default AppWrapper;
