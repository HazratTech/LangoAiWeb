'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion } from 'framer-motion';
import { Sun, Moon, Sparkles, ArrowRight, Mic, Flame, BookOpen } from 'lucide-react';
import Link from 'next/link';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import { useState, useEffect } from 'react';

interface DashboardHeaderProps {
    user: any;
    stats: any;
    selectedLanguage: string;
    onLanguageSelect: (code: string) => void;
    onClaim: () => void;
}

export default function DashboardHeader({
    user,
    stats,
    selectedLanguage,
    onLanguageSelect,
    onClaim
}: DashboardHeaderProps) {
    const [greeting, setGreeting] = useState('Welcome back');
    const [Icon, setIcon] = useState<any>(Sun);

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) {
            setGreeting('Good morning');
            setIcon(Sun);
        } else if (hour < 18) {
            setGreeting('Good afternoon');
            setIcon(Sun);
        } else {
            setGreeting('Good evening');
            setIcon(Moon);
        }
    }, []);

    const isClaimAvailable =
        !stats?.lastDailyClaim ||
        new Date(stats.lastDailyClaim).toDateString() !== new Date().toDateString();

    const streakCount = stats?.currentStreak || 0;
    const progressLevel = stats?.languageProgress?.[selectedLanguage]?.currentUnit
        ? `Unit ${stats.languageProgress[selectedLanguage].currentUnit} • Level A${Math.min(2, Math.max(1, Math.ceil((stats.languageProgress[selectedLanguage].currentUnit || 1) / 2)))}`
        : 'Level A1 Breakthrough';

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-30 rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl shadow-indigo-950/20"
        >
            {/* Subtle Ambient Glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-indigo-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-[350px] h-[350px] bg-purple-500/10 rounded-full blur-[90px] translate-y-1/2 -translate-x-1/3" />
            </div>

            <div className="relative z-10 p-6 md:p-8 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 md:gap-8">
                {/* Left: Learner Greeting & Personalized Track */}
                <div className="space-y-3 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{selectedLanguage} Track</span>
                            <span className="text-slate-400">•</span>
                            <span className="text-indigo-200">{progressLevel}</span>
                        </div>

                        {streakCount > 0 && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-bold">
                                <Flame className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                                <span>{streakCount} Day Streak</span>
                            </div>
                        )}

                        {isClaimAvailable && (
                            <button
                                onClick={onClaim}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-xs"
                                title="Claim +5 daily bonus credits"
                            >
                                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                <span>Claim +5 Daily Credits</span>
                            </button>
                        )}
                    </div>

                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                        <span className="text-slate-400 font-medium text-lg md:text-xl flex items-center gap-2 mb-1">
                            {greeting},
                            <Icon className={`w-4 h-4 ${greeting.startsWith('Good evening') ? 'text-indigo-300' : 'text-amber-400'}`} />
                        </span>
                        {user?.firstName || 'Learner'}
                    </h1>

                    <p className="text-slate-300 text-sm md:text-base leading-relaxed">
                        Practice active speaking and recall vocabulary today. Everyday immersion builds fluent conversational muscle memory.
                    </p>
                </div>

                {/* Right: Language Dropdown & Quick Voice Action */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 w-full lg:w-auto">
                    <div className="w-full sm:w-auto">
                        <LanguageDropdown selectedCode={selectedLanguage} onSelect={onLanguageSelect} />
                    </div>

                    <Link
                        href="/chat"
                        className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all group"
                    >
                        <Mic className="w-4 h-4 text-indigo-200 group-hover:scale-110 transition-transform" />
                        <span>Practice Speaking with AI</span>
                        <ArrowRight className="w-4 h-4 text-indigo-200 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}
