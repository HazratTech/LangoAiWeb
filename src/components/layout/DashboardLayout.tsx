'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import MobileHeader from '@/components/layout/MobileHeader';
import { useUserStatsContext } from '@/context/UserStatsContext';

export default function DashboardLayout({ children, noPadding = false }: { children: React.ReactNode, noPadding?: boolean }) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { stats, loading } = useUserStatsContext();
    const router = useRouter();

    useEffect(() => {
        console.log('DashboardLayout check:', { loading, statsOnboarding: stats?.onboardingCompleted });
        if (!loading && stats && stats.onboardingCompleted === false) {
            router.push('/onboarding');
        }
    }, [loading, stats, router]);

    if (loading) {
        return (
            <div className="min-h-screen bg-indigo-50 flex items-center justify-center">
                <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="min-h-screen bg-indigo-50 flex flex-col items-center justify-center p-4">
                <p className="text-slate-600 mb-4">Failed to load agent profile.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                >
                    Retry Connection
                </button>
            </div>
        );
    }


    return (
        <div className="flex min-h-screen bg-indigo-50 font-sans">
            <Sidebar isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />

            <main className="flex-1 md:ml-80 flex flex-col h-screen overflow-hidden">
                {!noPadding && <MobileHeader onOpen={() => setIsMobileOpen(true)} />}
                {noPadding && <div className="md:hidden"><MobileHeader onOpen={() => setIsMobileOpen(true)} /></div>}

                {/* Main Content */}
                <div className={`flex-1 overflow-auto ${noPadding ? '' : 'p-4 md:p-8'}`}>
                    {children}
                </div>
            </main>
        </div>
    );
}
