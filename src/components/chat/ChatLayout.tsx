'use client';

import { UserButton } from '@clerk/nextjs';
import { Menu, Zap, ArrowLeft, Diamond, Lock, Info, ChevronDown } from 'lucide-react'; // Added Lock, Info
import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner'; // Added toast
import { useUserStatsContext } from '@/context/UserStatsContext';
import { useChatMode } from '@/context/ChatModeContext';
import { useUpgradeModal } from '@/context/UpgradeModalContext'; // Added Hook
import { AnimatePresence, motion } from 'framer-motion';
import ModeDetailsModal from './ModeDetailsModal';

export default function ChatLayout({
    children,
    footer,
    sidebar,
    isOpen,
    onToggle,
    showHeaderControls = true // Default to true
}: {
    children: React.ReactNode,
    footer?: React.ReactNode,
    sidebar?: React.ReactNode,
    isOpen?: boolean,
    onToggle?: (isOpen: boolean) => void,
    showHeaderControls?: boolean // New Prop
}) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [isModeInfoOpen, setIsModeInfoOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Mobile Dropdown State
    const { stats } = useUserStatsContext(); // Added stats
    const { mode, setMode } = useChatMode(); // Consumed Context
    const { openUpgradeModal } = useUpgradeModal();

    const handleModeSwitch = (m: string) => {
        if (m === 'CHAT') {
            const userTier = stats?.tier || 'Free';
            if (userTier === 'Free') {
                openUpgradeModal({
                    title: "Unlock Fluency Mode",
                    subtitle: "Chat Mode (Total Immersion) is reserved for Premium Learners."
                });
                return;
            }
        }

        setMode(m as any);

        // Feedback
        if (m === 'LEARN') toast.success("Mode: LEARN", { description: "Beginner friendly. Explanations in native language." });
        else if (m === 'PRACTICE') toast.success("Mode: PRACTICE", { description: "Guided corrections. Best for improvement." });
        else if (m === 'CHAT') toast.success("Mode: CHAT", { description: "Total Immersion. Flow focused." });
    };

    // Controlled vs Uncontrolled mode
    const showSidebar = isOpen !== undefined ? isOpen : internalOpen;
    const setShowSidebar = (val: boolean) => {
        if (onToggle) onToggle(val);
        else setInternalOpen(val);
    };

    return (
        <div className="flex h-[100dvh] bg-slate-50 dark:bg-slate-950 overflow-hidden relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300">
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

                <header className="bg-white/80 dark:bg-slate-900/50 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 p-4 flex items-center justify-between relative z-30 shadow-sm shrink-0 transition-colors duration-300">
                    <div className="flex items-center gap-3 md:gap-4">
                        {/* Mobile Back Button */}
                        <Link href="/dashboard" className="md:hidden p-1.5 -ml-1.5 text-slate-400 hover:text-white transition-colors">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>

                        {showHeaderControls ? (
                            <>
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
                                    <h1 className="font-bold text-sm md:text-base text-slate-900 dark:text-white tracking-tight flex items-center gap-2 hidden md:flex">
                                        AI Tutor
                                    </h1>

                                    {/* Mobile Title & Dropdown Trigger */}
                                    <div className="md:hidden flex flex-col ml-2 leading-none relative">
                                        <span className="font-bold text-sm text-slate-900 dark:text-white">AI Tutor</span>
                                        <button
                                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                            className="text-[11px] font-bold text-indigo-500 dark:text-indigo-400 flex items-center gap-1 mt-0.5 active:scale-95 transition-transform w-fit hover:text-indigo-600 dark:hover:text-indigo-300"
                                        >
                                            {mode} Mode <ChevronDown className={`w-3 h-3 transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} />
                                        </button>

                                        {/* Mobile Dropdown Menu */}
                                        <AnimatePresence>
                                            {isMobileMenuOpen && (
                                                <>
                                                    <div className="fixed inset-0 z-40" onClick={() => setIsMobileMenuOpen(false)} />
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                                                        className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden ring-1 ring-black/5"
                                                    >
                                                        <div className="p-1.5 flex flex-col gap-0.5">
                                                            {['LEARN', 'PRACTICE', 'CHAT'].map((m) => {
                                                                const isLocked = m === 'CHAT' && (stats?.tier || 'Free') === 'Free';
                                                                return (
                                                                    <button
                                                                        key={m}
                                                                        onClick={() => {
                                                                            handleModeSwitch(m);
                                                                            setIsMobileMenuOpen(false);
                                                                        }}
                                                                        className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-between transition-colors ${mode === m
                                                                            ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                                                                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                                            } ${isLocked ? 'opacity-50' : ''}`}
                                                                    >
                                                                        <div className="flex items-center gap-2">
                                                                            {m}
                                                                        </div>
                                                                        {isLocked && <Lock className="w-3 h-3" />}
                                                                        {mode === m && !isLocked && <Zap className="w-3 h-3 fill-current" />}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </motion.div>
                                                </>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <div className="hidden md:flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg mt-1 gap-0.5 border border-slate-200 dark:border-white/5 w-fit">
                                        {['LEARN', 'PRACTICE', 'CHAT'].map((m) => {
                                            const isLocked = m === 'CHAT' && (stats?.tier || 'Free') === 'Free';
                                            return (
                                                <button
                                                    key={m}
                                                    onClick={() => handleModeSwitch(m)}
                                                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all flex items-center gap-1 ${mode === m
                                                        ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white'
                                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                                                        } ${isLocked ? 'opacity-70' : ''}`}
                                                >
                                                    {m}
                                                    {isLocked && <Lock className="w-2.5 h-2.5" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button
                                        onClick={() => setIsModeInfoOpen(true)}
                                        className="hidden md:inline-flex ml-1 p-1 text-slate-400 hover:text-indigo-500 transition-colors"
                                    >
                                        <Info className="w-4 h-4" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Diamond className="w-6 h-6 text-indigo-500" />
                                <span className="font-bold text-slate-900 dark:text-white">AI Learning</span>
                            </div>
                        )}
                    </div>

                    {/* Mobile Controls (Gems + Sidebar Toggle) */}
                    <div className="flex items-center gap-2 md:hidden shrink-0">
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
                                className="p-2 -mr-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors active:scale-95"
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


            <AnimatePresence>
                {isModeInfoOpen && <ModeDetailsModal isOpen={isModeInfoOpen} onClose={() => setIsModeInfoOpen(false)} />}
            </AnimatePresence>
        </div >
    );
}
