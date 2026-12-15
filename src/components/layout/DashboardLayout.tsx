'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import MobileHeader from '@/components/layout/MobileHeader';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { GlobalLoading } from '@/components/ui/GlobalLoading';
import { GlobalError } from '@/components/ui/GlobalError';

export default function DashboardLayout({ children, noPadding = false }: { children: React.ReactNode, noPadding?: boolean }) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { stats, loading, error } = useUserStatsContext();
    const router = useRouter();

    useEffect(() => {
        console.log('DashboardLayout check:', { loading, statsOnboarding: stats?.onboardingCompleted });
        if (!loading && stats && stats.onboardingCompleted === false) {
            router.push('/onboarding');
        }
    }, [loading, stats, router]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
                <GlobalLoading message="Syncing your progress..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-indigo-50 flex flex-col items-center justify-center p-4">
                <GlobalError
                    message={error}
                    onRetry={() => window.location.reload()}
                />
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
