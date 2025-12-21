'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import MobileHeader from '@/components/layout/MobileHeader';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import { useUserStatsContext } from '@/context/UserStatsContext';

export default function DashboardLayoutGroup({ children }: { children: React.ReactNode }) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { stats, loading } = useUserStatsContext();
    const router = useRouter();
    const pathname = usePathname();
    const isChat = pathname === '/chat';

    useEffect(() => {
        if (!loading && stats && !stats.onboardingCompleted) {
            router.push('/onboarding');
        }
    }, [loading, stats, router]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
                <div className="animate-spin w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
                <p className="text-slate-600 dark:text-slate-400 mb-4">Failed to load agent profile.</p>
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
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
            <Sidebar isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />

            <main className="flex-1 md:ml-72 flex flex-col h-screen overflow-hidden">
                {!isChat && (
                    <div className="md:hidden">
                        <MobileHeader onOpen={() => setIsMobileOpen(true)} />
                    </div>
                )}

                {/* Main Content Area - Scrollable */}
                {/* We DO NOT add padding here to allow full-width pages like Chat. 
                    Individual pages must add their own padding. */}
                <div className={`flex-1 overflow-auto bg-indigo-50 dark:bg-slate-950/50 transition-colors duration-300 ${isChat ? '' : 'pb-20'} md:pb-0`}>
                    {children}
                </div>

                {/* Mobile Bottom Navigation */}
                <div className="md:hidden">
                    <MobileBottomNav />
                </div>
            </main>
        </div>
    );
}
