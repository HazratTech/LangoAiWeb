'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';

interface UserStats {
    tokens: number;
    tier: 'Free' | 'Tier1' | 'Tier2' | 'Tier3';
    streak: number;
    subscriptionEndDate?: string;
    autoRenew?: boolean;
    nativeLanguage?: string;
    targetLanguage?: string;
    xp?: number;
    lessonsCompleted?: number;
    currentStreak?: number; // Sometimes API returns currentStreak
    lastDailyClaim?: string;
    languageProgress?: Record<string, any>;
    referralCode?: string;
    referralCount?: number;
    dailyAdCount?: number;
    onboardingCompleted?: boolean;
}

interface UserStatsContextType {
    stats: UserStats | null;
    loading: boolean;
    refreshStats: () => Promise<void>;
}

const UserStatsContext = createContext<UserStatsContextType | undefined>(undefined);

export function UserStatsProvider({ children }: { children: React.ReactNode }) {
    const { isLoaded, userId, getToken } = useAuth();
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshStats = useCallback(async () => {
        if (!userId) return;
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/stats`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    }, [userId, getToken]);

    useEffect(() => {
        if (isLoaded && userId) {
            refreshStats();
        }
    }, [isLoaded, userId, refreshStats]);

    return (
        <UserStatsContext.Provider value={{ stats, loading, refreshStats }}>
            {children}
        </UserStatsContext.Provider>
    );
}

export const useUserStatsContext = () => {
    const context = useContext(UserStatsContext);
    if (context === undefined) {
        throw new Error('useUserStatsContext must be used within a UserStatsProvider');
    }
    return context;
};
