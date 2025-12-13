'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import MobileHeader from '@/components/layout/MobileHeader';
import { UserStatsProvider } from '@/context/UserStatsContext';

export default function DashboardLayoutGroup({ children }: { children: React.ReactNode }) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <UserStatsProvider>
            <div className="flex min-h-screen bg-indigo-50 font-sans">
                <Sidebar isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />

                <main className="flex-1 md:ml-80 flex flex-col h-screen overflow-hidden">
                    <div className="md:hidden">
                        <MobileHeader onOpen={() => setIsMobileOpen(true)} />
                    </div>

                    {/* Main Content Area - Scrollable */}
                    {/* We DO NOT add padding here to allow full-width pages like Chat. 
                        Individual pages must add their own padding. */}
                    <div className="flex-1 overflow-auto bg-indigo-50">
                        {children}
                    </div>
                </main>
            </div>
        </UserStatsProvider>
    );
}
