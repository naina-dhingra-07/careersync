import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const checkAuth = async () => {
        try {
            const res = await api.get('/auth/me');
            setUser(res.data.user);
            setError(null);
        } catch (err) {
            setUser(null);
            // Only set error for non-401 failures (401 just means not logged in)
            if (err.response?.status !== 401) {
                setError('Failed to restore session. Please log in again.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            setUser(res.data.user);
            setError(null);
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed.');
            throw err;
        }
    };

    const register = async (name, email, password, role) => {
        try {
            const res = await api.post('/auth/register', { name, email, password, role });
            setUser(res.data.user);
            setError(null);
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed.');
            throw err;
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (err) {
            // Even if the server call fails, clear user state locally
            console.error('Logout error:', err);
        } finally {
            setUser(null);
            setError(null);
        }
    };

    const value = {
        user,
        loading,
        error,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isStudent: user?.role === 'student',
        isTeacher: user?.role === 'teacher',
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
// Providers and hooks are exported inline above.