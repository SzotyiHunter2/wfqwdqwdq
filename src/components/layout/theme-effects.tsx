
'use client';

import { useTheme } from '@/context/theme-context';
import { useMemo } from 'react';

export function ThemeEffects() {
    const { theme } = useTheme();

    const effectElements = useMemo(() => {
        switch (theme) {
            case 'christmas':
                return Array.from({ length: 150 }).map((_, i) => {
                    const style = {
                        left: `${Math.random() * 100}vw`,
                        animationDuration: `${Math.random() * 5 + 5}s`,
                        animationDelay: `${Math.random() * 5}s`,
                        width: `${Math.random() * 3 + 1}px`,
                        height: `${Math.random() * 3 + 1}px`,
                        opacity: Math.random() * 0.7 + 0.3,
                    };
                    return <div key={i} className="snowflake" style={style}></div>;
                });
            default:
                return [];
        }
    }, [theme]);

    if (theme !== 'christmas') {
        return null;
    }

    return (
        <>
            <style jsx global>{`
                @keyframes fall {
                    0% { transform: translateY(-10vh) translateX(0) rotate(0deg); }
                    100% { transform: translateY(110vh) translateX(15px) rotate(360deg); }
                }
                .snowflake {
                    position: fixed; top: -10vh; background: white; border-radius: 50%;
                    pointer-events: none; z-index: 9999; animation-name: fall;
                    animation-timing-function: linear; animation-iteration-count: infinite;
                }
            `}</style>
            <div className="effects-container pointer-events-none" aria-hidden="true">
                {effectElements}
            </div>
        </>
    );
}
