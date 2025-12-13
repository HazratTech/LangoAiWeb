import { useUserStatsContext } from '@/context/UserStatsContext';

export const useUserStats = () => {
    const { stats, loading, refreshStats } = useUserStatsContext();
    return { stats, loading, refetch: refreshStats };
};
