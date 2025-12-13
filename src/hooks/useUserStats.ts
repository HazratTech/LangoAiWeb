import { useState, useEffect, useCallback } from 'react';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth, useUser } from '@clerk/nextjs';

interface UserStats {
    tokens: number;
    tier: 'Free' | 'Tier1' | 'Tier2' | 'Tier3';
    streak: number;
    subscriptionEndDate?: string; // Date string from JSON
    autoRenew?: boolean;
}

export const useUserStats = () => {
    const { isLoaded, userId, getToken } = useAuth();
    const { user } = useUser(); // Clerk user object
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = useCallback(async () => {
        if (!userId) return;
        try {
            const token = await getToken();
            console.log("Fetching Stats...", `${API_URL}/api/user/stats`);
            const res = await fetch(`${API_URL}/api/user/stats`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                console.log("Stats fetched:", data);
                setStats(data);
            } else {
                console.error("Stats fetch failed:", res.status);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        } finally {
            setLoading(false);
        }
    }, [userId, getToken]);

    useEffect(() => {
        if (isLoaded && userId) {
            fetchStats();
        }
    }, [isLoaded, userId]);

    return { stats, loading, refetch: fetchStats };
};
