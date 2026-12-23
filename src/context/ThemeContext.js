'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ThemeProvider as StyledThemeProvider } from 'styled-components';
import { lightTheme, darkTheme } from '@/styles/theme';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    // Default theme is LIGHT as requested
    const [isDark, setIsDark] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const stored = localStorage.getItem('portfolio-theme');
        if (stored === 'dark' || stored === 'light') {
            setIsDark(stored === 'dark');
        } else {
            setIsDark(false);
            localStorage.setItem('portfolio-theme', 'light');
        }
    }, []);

    useEffect(() => {
        if (!mounted) return;
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    }, [isDark, mounted]);

    const toggleTheme = useCallback((event) => {
        const nextVal = !isDark;
        const applyChange = () => {
            setIsDark(nextVal);
            localStorage.setItem('portfolio-theme', nextVal ? 'dark' : 'light');
        };

        // Smooth circular radial reveal via View Transitions API where supported
        if (
            typeof document !== 'undefined' &&
            typeof document.startViewTransition === 'function' &&
            !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ) {
            const x = event?.clientX ?? window.innerWidth - 60;
            const y = event?.clientY ?? 40;
            const endRadius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
            );
            document.documentElement.style.setProperty('--vt-x', `${x}px`);
            document.documentElement.style.setProperty('--vt-y', `${y}px`);
            document.documentElement.style.setProperty('--vt-r', `${endRadius}px`);

            document.startViewTransition(() => {
                applyChange();
            });
        } else {
            applyChange();
        }
    }, [isDark]);

    const theme = isDark ? darkTheme : lightTheme;

    if (!mounted) {
        return (
            <StyledThemeProvider theme={lightTheme}>
                <div style={{ visibility: 'hidden' }}>{children}</div>
            </StyledThemeProvider>
        );
    }

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme }}>
            <StyledThemeProvider theme={theme}>
                {children}
            </StyledThemeProvider>
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        return { isDark: false, toggleTheme: () => {} };
    }
    return context;
}
