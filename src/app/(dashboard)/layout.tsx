'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import MobileHeader from '@/components/layout/MobileHeader';
export default function DashboardLayoutGroup({ children }: { children: React.ReactNode }) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
            <Sidebar isOpen={isMobileOpen} onClose={() => setIsMobileOpen(false)} />

            <main className="flex-1 md:ml-72 flex flex-col h-screen overflow-hidden">
                <div className="md:hidden">
                    <MobileHeader onOpen={() => setIsMobileOpen(true)} />
                </div>

                {/* Main Content Area - Scrollable */}
                {/* We DO NOT add padding here to allow full-width pages like Chat. 
                    Individual pages must add their own padding. */}
                <div className="flex-1 overflow-auto bg-indigo-50 dark:bg-slate-950/50 transition-colors duration-300">
                    {children}
                </div>
            </main>
        </div>
    );
}
