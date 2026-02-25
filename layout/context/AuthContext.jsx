"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    const login = async (email, password) => {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Login failed');
        }

        setAccessToken(result.data.accessToken);
        setUser(result.data.user);

        const userRole = result.data.user.role;

        if (userRole === 'admin') {
            router.push('/admin/dashboard');
        } else if (userRole === 'user') {
            router.push('/users/dashboard');
        } else {
            router.push('/auth/login');
        }

        return result;
    };

     const register = async (name, email, password) => {
         setLoading(true);
         try {
             const response = await fetch("/api/auth/register", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({ name, email, password })
             });
             const result = await response.json();

             if (!response.ok) {
                 throw new Error(result.message || "Registrasi gagal");
             }

             setAccessToken(result.data.accessToken);
             setUser(result.data.user);

             const userRole = result.data.user.role;
             const path = userRole === "admin" ? "/admin/dashboard" : userRole === "user" ? "/users/dashboard" : "/auth/login";
             router.push(path);

             return result;
         } catch (error) {
             throw error;
         } finally {
             setLoading(false);
         }
     };

    const logout = async () => {
        try {
            await fetch('/api/auth/logout', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ accessToken })
            });
        } finally {
            setAccessToken(null);
            setUser(null);
            router.push('/auth/login');
        }
    };

const refreshUserData = useCallback(async () => {
    const currentToken = accessToken;
    if (!currentToken || !user?.role) return;

        const endpoint = user.role === 'admin' ? '/api/admin/profile' : '/api/users/profile';

    try {
        const res = await fetch(endpoint, {
            headers: { 'Authorization': `Bearer ${currentToken}` },
            cache: 'no-store' // Mencegah caching di level fetch
        });
        const result = await res.json();
        if (res.ok) {
            const freshUser = result.data.user;
            // Tambahkan timestamp ke URL avatar secara global untuk cache-busting
            if (freshUser.avatar_url) {
                freshUser.avatar_url = `${freshUser.avatar_url.split('?')[0]}?t=${new Date().getTime()}`;
            }
            setUser(freshUser); // Update state user secara global dengan data baru
        } else {
            console.error("Failed to refresh user data from:", endpoint);
        }
    } catch (error) {
        console.error("Error refreshing user data:", error);
    }
}, [accessToken, user]);

    const checkUserSession = useCallback(async () => {
        try {
            const response = await fetch('/api/auth/refresh-token', {
                method: 'POST',
            });
            const result = await response.json();

            if (!response.ok) {
                throw new Error('No valid session');
            }

            setAccessToken(result.data.accessToken);
            setUser(result.data.user);
        } catch (error) {
            // Hapus data sesi tetapi jangan otomatis redirect ke /auth/login
            // Supaya halaman publik (seperti landing page) tetap bisa diakses
            setAccessToken(null);
            setUser(null);
            // Jika perlu, dapat panggil endpoint logout untuk membersihkan cookie di server
            // await fetch('/api/auth/logout', { method: 'DELETE' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        checkUserSession();
    }, [checkUserSession]);

    const authContextValue = {
        user,
        accessToken,
        loading,
        login,
        register,
        logout,
        refreshUserData
    };

    return (
        <AuthContext.Provider value={authContextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
