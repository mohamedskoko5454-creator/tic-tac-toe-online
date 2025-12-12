/**
 * ScrollToTop Component
 * 
 * Automatically scrolls to top when navigating to a new page
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ScrollToTop: React.FC = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        // Scroll to top on route change
        window.scrollTo(0, 0);

        // Also reset any scrollable containers
        document.body.scrollTop = 0;
        document.documentElement.scrollTop = 0;
    }, [pathname]);

    return null;
};

export default ScrollToTop;
