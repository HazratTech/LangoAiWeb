'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Type, BookOpen, Trophy, User, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MobileBottomNav() {
    const pathname = usePathname();

    const navItems = [
        { name: 'Home', href: '/dashboard', icon: Home },
        { name: 'Lessons', href: '/lessons', icon: BookOpen },
        { name: 'Tutor', href: '/chat', icon: MessageSquare },
        { name: 'ABC', href: '/alphabet', icon: Type },
        { name: 'Rank', href: '/leaderboard', icon: Trophy },
        { name: 'Profile', href: '/profile', icon: User },
    ];

    // Logic to hide on detail pages (Native App Feel)
    // We only show on the exact "Tab" roots.
    // e.g. /profile is shown, /settings/profile is hidden.
    const isParentScreen = navItems.some(item => item.href === pathname);

    // Also handle specific landing cases if necessary, but exact match is safest for "Details Screen" logic.
    // If user goes to /lesson/123, it won't match /lessons, so it hides. Perfect.
    // Explicitly hide on Chat screen to maximize space (Native App Feel)
    if (!isParentScreen || pathname === '/chat') return null;

    return (
        <div className="md:hidden fixed bottom-6 left-4 right-4 z-50 animate-in slide-in-from-bottom-10 duration-500">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
                <nav className="flex items-center gap-1 p-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] overflow-x-auto no-scrollbar mask-gradient">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="relative min-w-[70px] flex-1 flex flex-col items-center gap-1 py-3 group shrink-0"
                            >
                                {/* Active Indicator Glow */}
                                {isActive && (
                                    <motion.div
                                        layoutId="bottomNavGlow"
                                        className="absolute inset-0 bg-indigo-500/20 blur-xl"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}

                                {/* Active Indicator Dot */}
                                {isActive && (
                                    <motion.div
                                        layoutId="bottomNavDot"
                                        className="absolute top-0 w-8 h-1 bg-indigo-500 rounded-b-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                                    />
                                )}

                                <div className={`relative p-1 rounded-xl transition-all duration-300 ${isActive ? '-translate-y-1' : ''}`}>
                                    <Icon
                                        className={`w-6 h-6 transition-colors duration-300 ${isActive
                                            ? 'text-indigo-400 fill-indigo-400/20'
                                            : 'text-slate-500 group-hover:text-slate-300'
                                            }`}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />
                                </div>
                                <span className={`text-xs font-semibold transition-all duration-300 ${isActive
                                    ? 'text-indigo-300 translate-y-0 opacity-100'
                                    : 'text-slate-500 translate-y-2 opacity-0 absolute bottom-1'
                                    }`}>
                                    {item.name}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}
