'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import Link from 'next/link';
import {
    Menu,
    ArrowLeft,
    MessageSquare,
    Lock,
    Info,
    ChevronDown,
    PanelLeft,
    PanelLeftClose,
    Sparkles,
    Check
} from 'lucide-react';
import { toast } from 'sonner';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { useChatMode } from '@/context/ChatModeContext';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import { AnimatePresence, motion } from 'framer-motion';
import ModeDetailsModal from './ModeDetailsModal';

export default function ChatLayout({
    children,
    footer,
    sidebar,
    isOpen,
    onToggle,
    showHeaderControls = true
}: {
    children: React.ReactNode;
    footer?: React.ReactNode;
    sidebar?: React.ReactNode;
    isOpen?: boolean;
    onToggle?: (isOpen: boolean) => void;
    showHeaderControls?: boolean;
}) {
    const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(false);
    const [internalMobileOpen, setInternalMobileOpen] = useState(false);
    const [isModeInfoOpen, setIsModeInfoOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { stats } = useUserStatsContext();
    const { mode, setMode } = useChatMode();
    const { openUpgradeModal } = useUpgradeModal();

    const handleModeSwitch = (m: string) => {
        if (m === 'CHAT') {
            const userTier = stats?.tier || 'Free';
            if (userTier === 'Free') {
                openUpgradeModal({
                    title: "Unlock Fluency Mode",
                    subtitle: "Immersion Mode (Strict Target Language) is reserved for Premium Learners."
                });
                return;
            }
        }

        setMode(m as any);

        if (m === 'LEARN') toast.success("Mode: Learn", { description: "Bilingual explanations and grammar tips." });
        else if (m === 'PRACTICE') toast.success("Mode: Practice", { description: "Targeted error corrections." });
        else if (m === 'CHAT') toast.success("Mode: Immersion", { description: "Full conversational immersion." });
    };

    const isMobileOpen = isOpen !== undefined ? isOpen : internalMobileOpen;
    const setIsMobileOpen = (val: boolean) => {
        if (onToggle) onToggle(val);
        else setInternalMobileOpen(val);
    };

    return (
        <div className="flex h-[100dvh] bg-slate-50 dark:bg-slate-950 overflow-hidden font-sans text-slate-800 dark:text-slate-200">
            {/* Sidebar (Desktop Collapsible, Mobile Drawer) */}
            {sidebar && (
                <>
                    {/* Mobile Backdrop */}
                    {isMobileOpen && (
                        <div
                            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 md:hidden"
                            onClick={() => setIsMobileOpen(false)}
                        />
                    )}

                    {/* Mobile Drawer */}
                    <aside
                        className={`fixed inset-y-0 left-0 w-72 z-50 transform transition-transform duration-200 md:hidden shadow-2xl ${
                            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
                        }`}
                    >
                        {sidebar}
                    </aside>

                    {/* Desktop Collapsible Sidebar */}
                    <aside
                        className={`hidden md:flex flex-col transition-all duration-200 shrink-0 border-r border-slate-200 dark:border-slate-800 overflow-hidden ${
                            desktopSidebarOpen ? 'w-64' : 'w-0 border-r-0'
                        }`}
                    >
                        <div className="w-64 h-full">{sidebar}</div>
                    </aside>
                </>
            )}

            {/* Main Conversation Canvas */}
            <div className="flex-1 flex flex-col min-w-0 h-full relative">
                {/* Header Control Strip */}
                <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between z-30 shrink-0">
                    <div className="flex items-center gap-3">
                        {/* Mobile Back / Drawer Trigger */}
                        <div className="flex items-center gap-1 md:hidden">
                            <Link
                                href="/dashboard"
                                className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </Link>
                            {sidebar && (
                                <button
                                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                                    className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                                    title="Toggle conversations"
                                >
                                    <Menu className="w-5 h-5" />
                                </button>
                            )}
                        </div>

                        {/* Desktop Sidebar Toggle */}
                        {sidebar && (
                            <button
                                onClick={() => setDesktopSidebarOpen(!desktopSidebarOpen)}
                                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                                    desktopSidebarOpen
                                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700'
                                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-slate-800'
                                }`}
                                title="Toggle conversations drawer"
                            >
                                <PanelLeft className="w-3.5 h-3.5" />
                                <span>Chats</span>
                            </button>
                        )}

                        {showHeaderControls ? (
                            <div className="flex items-center gap-2.5">
                                <div className="flex items-center gap-2">
                                    <h1 className="font-bold text-sm text-slate-900 dark:text-white tracking-tight">
                                        AI Voice Tutor
                                    </h1>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span>Active</span>
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-indigo-500" />
                                <span className="font-bold text-sm text-slate-900 dark:text-white">
                                    AI Conversational Tutor
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Mode Selector and Credits */}
                    {showHeaderControls && (
                        <div className="flex items-center gap-2 sm:gap-3">
                            {/* Mode Segmented Switcher (Desktop) */}
                            <div className="hidden sm:inline-flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
                                {(['LEARN', 'PRACTICE', 'CHAT'] as const).map((m) => {
                                    const isLocked = m === 'CHAT' && (stats?.tier || 'Free') === 'Free';
                                    const labels = {
                                        LEARN: 'Learn',
                                        PRACTICE: 'Practice',
                                        CHAT: 'Immersion'
                                    };
                                    return (
                                        <button
                                            key={m}
                                            onClick={() => handleModeSwitch(m)}
                                            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                                                mode === m
                                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                            } ${isLocked ? 'opacity-60' : ''}`}
                                        >
                                            <span>{labels[m]}</span>
                                            {isLocked && <Lock className="w-3 h-3 text-slate-400" />}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Mode Info Button */}
                            <button
                                onClick={() => setIsModeInfoOpen(true)}
                                className="hidden sm:flex p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                title="About chat modes"
                                aria-label="About chat modes"
                            >
                                <Info className="w-4 h-4" />
                            </button>

                            {/* Mobile Mode Trigger */}
                            <div className="sm:hidden relative">
                                <button
                                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                    className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center gap-1 border border-slate-200 dark:border-slate-700"
                                >
                                    <span>{mode === 'CHAT' ? 'Immersion' : mode === 'LEARN' ? 'Learn' : 'Practice'}</span>
                                    <ChevronDown className="w-3 h-3" />
                                </button>

                                <AnimatePresence>
                                    {isMobileMenuOpen && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-40"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                            />
                                            <motion.div
                                                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 6, scale: 0.95 }}
                                                className="absolute right-0 top-full mt-1.5 w-44 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 p-1 space-y-0.5"
                                            >
                                                {(['LEARN', 'PRACTICE', 'CHAT'] as const).map((m) => {
                                                    const isLocked = m === 'CHAT' && (stats?.tier || 'Free') === 'Free';
                                                    const labels = {
                                                        LEARN: 'Learn Mode',
                                                        PRACTICE: 'Practice Mode',
                                                        CHAT: 'Immersion Mode'
                                                    };
                                                    return (
                                                        <button
                                                            key={m}
                                                            onClick={() => {
                                                                handleModeSwitch(m);
                                                                setIsMobileMenuOpen(false);
                                                            }}
                                                            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between ${
                                                                mode === m
                                                                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                                                                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                                            }`}
                                                        >
                                                            <span>{labels[m]}</span>
                                                            {isLocked && <Lock className="w-3 h-3" />}
                                                        </button>
                                                    );
                                                })}
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    )}
                </header>

                {/* Chat Scroll Feed */}
                <main className="flex-1 overflow-y-auto relative scroll-smooth custom-scrollbar">
                    {children}
                </main>

                {/* Floating Bottom Input Composer */}
                {footer && (
                    <div className="p-3 sm:p-4 bg-transparent shrink-0">
                        {footer}
                    </div>
                )}
            </div>

            <AnimatePresence>
                {isModeInfoOpen && (
                    <ModeDetailsModal isOpen={isModeInfoOpen} onClose={() => setIsModeInfoOpen(false)} />
                )}
            </AnimatePresence>
        </div>
    );
}
