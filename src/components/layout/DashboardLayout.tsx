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
        if (!loading && stats && stats.onboardingCompleted === false) {
            router.push('/onboarding');
        }
    }, [loading, stats, router]);

    if (loading) return null; // Or a spinner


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
