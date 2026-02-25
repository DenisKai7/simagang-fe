'use client';
import React, { useEffect } from 'react';
import { LayoutProvider } from '../../../layout/context/layoutcontext';

export default function ThemeWrapper({ children }) {
    useEffect(() => {
        // Force theme initialization on client side
        if (typeof window !== 'undefined') {
            // Check for saved theme or use default
            const savedTheme = localStorage.getItem('theme-supra');
            if (savedTheme) {
                document.documentElement.setAttribute('data-theme', savedTheme);
            }

            // Ensure PrimeReact theme is loaded
            const existingThemeLink = document.querySelector('link[data-pc-name="theme"]');
            if (!existingThemeLink) {
                const themeLink = document.createElement('link');
                themeLink.rel = 'stylesheet';
                themeLink.href = '/themes/lara-light-indigo/theme.css';
                themeLink.setAttribute('data-pc-name', 'theme');
                document.head.appendChild(themeLink);
            }
        }
    }, []);

    return (
        <LayoutProvider>
            {children}
        </LayoutProvider>
    );
}
