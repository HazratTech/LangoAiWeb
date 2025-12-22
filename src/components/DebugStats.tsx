'use client';

import { useUserStatsContext } from '@/context/UserStatsContext';
import { useEffect } from 'react';

export default function DebugStats() {
    const { stats, loading } = useUserStatsContext();

    useEffect(() => {
        console.log('DEBUG STATS:', { loading, stats });
    }, [loading, stats]);

    return null;
}
