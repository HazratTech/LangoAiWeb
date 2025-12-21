'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';

interface UserStats {
    tokens: number;
    tier: 'Free' | 'Tier1' | 'Tier2' | 'Tier3';
    streak: number;
    subscriptionEndDate?: string;
    subscriptionStatus?: 'active' | 'cancelled' | 'expired' | 'past_due';
    autoRenew?: boolean;
    nativeLanguage?: string;
    targetLanguage?: string;
    xp?: number;
    lessonsCompleted?: number;
    currentStreak?: number; // Sometimes API returns currentStreak
    lastDailyClaim?: string;
    languageProgress?: Record<string, {
        xp: number;
        level: number;
        streak: number;
        currentUnit: number;
        currentLesson: number;
        masteredCharacters?: string[];
    }>;
    referralCode?: string;
    referralCount?: number;
    dailyAdCount?: number;
    onboardingCompleted?: boolean;
    queuedSubscriptionId?: string;
    queuedPlanId?: string;
    queuedStartDate?: string;
    displayName?: string;
    isPublic?: boolean;
    preferences?: {
        notifications?: {
            marketing?: boolean;
            reminders?: boolean;
            weeklyReport?: boolean;
        };
    };
}

interface UserStatsContextType {
    stats: UserStats | null;
    loading: boolean;
    refreshStats: () => Promise<void>;
}

const UserStatsContext = createContext<UserStatsContextType | undefined>(undefined);

export function UserStatsProvider({ children }: { children: React.ReactNode }) {
    const { isLoaded, userId, getToken } = useAuth();

    // Initialize as null to match Server (avoids Hydration Mismatch)
    const [stats, setStats] = useState<UserStats | null>(null);

    // Initial Cache Load (Client Only)
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const cached = localStorage.getItem('user_stats_v2');
            if (cached) {
                try {
                    setStats(JSON.parse(cached));
                    setLoading(false); // If cache exists, stop loading immediately
                } catch (e) {
                    console.error("Cache Parse Error", e);
                }
            }
        }
    }, []);

    // Loading is only true if we have NO data at all
    const [loading, setLoading] = useState(!stats);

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
                localStorage.setItem('user_stats_v2', JSON.stringify(data));
            } else {
                console.error("Stats API Error:", res.status, res.statusText);
                // If unauthorized, clear cache/stats
                if (res.status === 401) {
                    setStats(null);
                    localStorage.removeItem('user_stats_v2');
                }
                // If 500, keep existing cache (fallback) if any
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            // Keep stats if we have them from cache
        } finally {
            setLoading(false);
        }
    }, [userId, getToken]);

    // Force refresh and clear cache if userId changes (simple approach: refreshStats handles setStats)
    // But we should probably clear stats if we suspect user saw old data
    useEffect(() => {
        if (isLoaded && userId) {
            // Optional: Check if we should clear stats? 
            // Better: Just fetch. The flicker is acceptable if it corrects data.
            refreshStats();
        } else if (!userId) {
            setStats(null);
            localStorage.removeItem('user_stats_cache');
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
