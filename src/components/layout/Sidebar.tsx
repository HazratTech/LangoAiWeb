'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import { Home, BookOpen, User, Settings, MessageSquare, X, Globe, Trophy, Type, Sparkles, Flame, Sun, Moon } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';
import { useTheme } from '@/context/ThemeContext';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Alphabet', href: '/alphabet', icon: Type },
    { name: 'Vocabulary', href: '/vocabulary', icon: Globe },
    { name: 'AI Tutor', href: '/chat', icon: MessageSquare },
    { name: 'Lessons', href: '/lessons', icon: BookOpen },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Settings', href: '/settings/profile', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-72 h-screen bg-slate-950 text-white flex-col fixed left-0 top-0 z-50 border-r border-slate-800/80 transition-colors duration-200 select-none">
                <SidebarContent pathname={pathname} />
            </aside>

            {/* Mobile Sidebar Overlay */}
            <div className={`
                fixed inset-0 z-[100] md:hidden bg-slate-950/80 backdrop-blur-sm transition-all duration-300 ease-in-out
                ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
            `}>
                <div onClick={onClose} className="absolute inset-0" />
                <aside className={`
                    absolute left-0 top-0 bottom-0 w-full max-w-[320px] bg-slate-950 border-r border-slate-800 p-0 shadow-2xl transition-transform duration-300 flex flex-col pb-[env(safe-area-inset-bottom)]
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors z-20 cursor-pointer"
                        aria-label="Close navigation"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <SidebarContent pathname={pathname} onNavClick={onClose} isMobile={true} />
                </aside>
            </div>
        </>
    );
}

function SidebarContent({ pathname, onNavClick, isMobile = false }: { pathname: string, onNavClick?: () => void, isMobile?: boolean }) {
    const { stats } = useUserStats();
    const { theme, toggleTheme } = useTheme();

    const isPro = stats?.tier === 'Tier2' || stats?.tier === 'Tier3';

    return (
        <div className={`relative z-10 flex flex-col h-full ${isMobile ? 'pt-[env(safe-area-inset-top)]' : ''}`}>
            {/* Header */}
            <div className="px-5 pt-5 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="relative w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center border border-slate-800 overflow-hidden shadow-xs shrink-0">
                        <Image src="/logo.png" alt="Langos Logo" fill className="object-cover" sizes="36px" />
                    </div>
                    <div className="min-w-0">
                        <span className="text-base font-black text-white tracking-tight block leading-tight">
                            Langos
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                            Language AI
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation List */}
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 min-h-0 [scrollbar-width:thin] [scrollbar-color:rgba(51,65,85,0.4)_transparent]">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavClick}
                            className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 font-medium text-sm relative ${isActive
                                ? 'text-white bg-slate-800 border border-slate-700 shadow-xs'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900/60'
                                }`}
                        >
                            <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                            <span className="truncate">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Account & Status Strip */}
            <div className="p-3.5 pb-6 border-t border-slate-800 bg-slate-950 space-y-3 shrink-0">
                {/* Metric Strip (Streak & Practice Credits) */}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
                    <div className="flex items-center gap-2">
                        <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
                        <span className="font-bold text-slate-200">
                            {stats?.currentStreak || 0}
                            <span className="text-slate-400 font-normal text-[11px] ml-1">streak</span>
                        </span>
                    </div>

                    <Link
                        href="/pricing"
                        onClick={onNavClick}
                        className="flex items-center gap-1.5 pl-3 border-l border-slate-800 hover:text-indigo-400 transition-colors"
                        title="Add practice credits"
                    >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="font-bold text-slate-200 tabular-nums">
                            {stats ? Number(stats.tokens).toFixed(0) : '0'}
                        </span>
                        <span className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 ml-0.5">
                            +Add
                        </span>
                    </Link>
                </div>

                {/* User & Theme Controls */}
                <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <UserButton
                            afterSignOutUrl="/"
                            appearance={{
                                elements: {
                                    avatarBox: "w-8 h-8 rounded-lg border border-slate-700/80 shadow-xs"
                                }
                            }}
                        />
                        <div className="truncate min-w-0">
                            <span className="text-xs font-bold text-slate-200 truncate block leading-tight">
                                {stats?.displayName || 'Learner'}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 tracking-wide block">
                                {isPro ? 'Pro Member' : 'Free Plan'}
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-all cursor-pointer shrink-0"
                        title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                        aria-label="Toggle theme"
                    >
                        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
    );
}
