'use client';

import { UserButton } from '@clerk/nextjs';
import { Menu, Zap, ArrowLeft, Diamond } from 'lucide-react'; // Added Diamond
import { useState } from 'react';
import Link from 'next/link';
import { useUserStatsContext } from '@/context/UserStatsContext'; // Added Hook

export default function ChatLayout({
    children,
    footer,
    sidebar,
    isOpen,
    onToggle
}: {
    children: React.ReactNode,
    footer?: React.ReactNode,
    sidebar?: React.ReactNode,
    isOpen?: boolean,
    onToggle?: (isOpen: boolean) => void
}) {
    const [internalOpen, setInternalOpen] = useState(false);
    const { stats } = useUserStatsContext(); // Added stats

    // Controlled vs Uncontrolled mode
    const showSidebar = isOpen !== undefined ? isOpen : internalOpen;
    const setShowSidebar = (val: boolean) => {
        if (onToggle) onToggle(val);
        else setInternalOpen(val);
    };

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300">
            {/* Sidebar (Desktop: Static, Mobile: Absolute/Drawer) */}
            {sidebar && (
                <>
                    {/* Mobile Backdrop */}
                    {showSidebar && (
                        <div
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden"
                            onClick={() => setShowSidebar(false)}
                        />
                    )}
                    <aside className={`
                        w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-r border-slate-200 dark:border-slate-800 flex flex-col z-50
                        fixed inset-y-0 left-0 transform transition-transform duration-300 md:relative md:translate-x-0
                        ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
                        shadow-2xl shadow-indigo-900/5 dark:shadow-indigo-900/20
                    `}>
                        {sidebar}
                    </aside>
                </>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 relative">
                {/* Modern AI Vibe Background */}
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03]"></div>
                    <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse-slow"></div>
                    <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[100px] animate-pulse-slow delay-1000"></div>
                </div>

                <header className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 p-4 flex items-center justify-between relative z-10 shadow-sm shrink-0 transition-colors duration-300">
                    <div className="flex items-center gap-3 md:gap-4">
                        {/* Mobile Back Button */}
                        <Link href="/dashboard" className="md:hidden p-1.5 -ml-1.5 text-slate-400 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>

                        <div className="relative group">
                            {/* Avatar Container */}
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center relative overflow-hidden ring-2 ring-indigo-500/10 dark:ring-indigo-500/30 group-hover:ring-indigo-400 transition-all shadow-lg shadow-indigo-500/10 dark:shadow-indigo-500/20">
                                <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-cyan-500 opacity-10 dark:opacity-20 group-hover:opacity-20 dark:group-hover:opacity-30 transition-opacity"></div>
                                <Zap className="w-4 h-4 md:w-5 md:h-5 text-indigo-500 dark:text-indigo-400 fill-indigo-400/20 animate-pulse" />
                            </div>
                            {/* Status Dot */}
                            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
                                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></span>
                            </div>
                        </div>

                        <div>
                            <h1 className="font-bold text-sm md:text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                                AI Tutor <span className="text-[10px] font-mono py-0.5 px-1.5 rounded bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 dark:border-indigo-500/30">ONLINE</span>
                            </h1>
                            <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide">
                                Neural Link Active
                            </p>
                        </div>
                    </div>

                    {/* Mobile Controls (Gems + Sidebar Toggle) */}
                    <div className="flex items-center gap-2 md:hidden">
                        {/* Gems Display (Mobile Only) */}
                        <Link href="/pricing" className="active:scale-95 transition-transform">
                            <div className="flex items-center gap-1.5 bg-indigo-500/10 dark:bg-indigo-500/20 py-1.5 px-3 rounded-full border border-indigo-500/20">
                                <span className="text-xs">💎</span>
                                <span className="text-xs font-bold tracking-wide text-indigo-700 dark:text-indigo-300 tabular-nums">
                                    {Number(stats?.tokens || 0).toFixed(2)}
                                </span>
                            </div>
                        </Link>

                        {sidebar && (
                            <button
                                onClick={() => setShowSidebar(!showSidebar)}
                                className="p-2 -mr-2 text-slate-400 hover:text-white transition-colors bg-white/5 rounded-lg border border-white/5 active:scale-95"
                            >
                                <Menu className="w-5 h-5" />
                            </button>
                        )}
                    </div>

                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-6 relative z-10 scroll-smooth custom-scrollbar">
                    {children}
                </main>

                {footer && (
                    <div className="px-2 pt-1.5 pb-[env(safe-area-inset-bottom)] bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border-t border-slate-200 dark:border-white/5 relative z-20 shrink-0 transition-colors duration-300">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
