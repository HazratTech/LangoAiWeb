'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import MobileHeader from '@/components/layout/MobileHeader';
import MobileBottomNav from '@/components/layout/MobileBottomNav';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { GlobalLoading } from '@/components/ui/GlobalLoading';
import { GlobalError } from '@/components/ui/GlobalError';

export default function DashboardLayoutGroup({ children }: { children: React.ReactNode }) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const { stats, loading, error } = useUserStatsContext();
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
                <GlobalLoading message="Preparing your dashboard..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
                <GlobalError
                    message={error}
                    onRetry={() => window.location.reload()}
                />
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
                <div className={`flex-1 overflow-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-300 ${isChat ? '' : 'pb-20'} md:pb-0`}>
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
