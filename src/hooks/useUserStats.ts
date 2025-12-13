import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';

interface UserStats {
    tokens: number;
    tier: 'Free' | 'Tier1' | 'Tier2' | 'Tier3';
    streak: number;
}

export const useUserStats = () => {
    const { isLoaded, userId, getToken } = useAuth();
    const { user } = useUser(); // Clerk user object
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        if (!userId) return;
        try {
            const token = await getToken();
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            console.log("Fetching Stats...", `${apiUrl}/api/user/stats`);
            const res = await fetch(`${apiUrl}/api/user/stats`, {
                headers: { Authorization: `Bearer ${token}` }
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
    };

    useEffect(() => {
        if (isLoaded && userId) {
            fetchStats();
        }
    }, [isLoaded, userId]);

    return { stats, loading, refetch: fetchStats };
};
