'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useEffect, useState, useMemo } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import {
    Crown,
    Medal,
    Trophy,
    User as UserIcon,
    Flame,
    Clock,
    ArrowRight,
    Sparkles,
    MessageSquare,
    BookOpen,
    Shield,
    Globe,
    CheckCircle2
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { API_URL, API_KEY } from '@/lib/config';
import { LANGUAGES } from '@/config/languages';
import { useUserStats } from '@/hooks/useUserStats';

interface LeaderboardUser {
    googleId: string;
    displayName: string;
    imageUrl?: string;
    xp: number;
    streak?: number;
    targetLanguage?: string;
    tier?: string;
    lessonsCompleted?: number;
}

const getLanguageFlag = (lang?: string) => {
    if (!lang) return null;
    const found = LANGUAGES.find(
        (l) => l.label.toLowerCase() === lang.toLowerCase() || l.code.toLowerCase() === lang.toLowerCase()
    );
    return found?.flag || null;
};

export default function LeaderboardPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats } = useUserStats();
    const [users, setUsers] = useState<LeaderboardUser[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/user/leaderboard`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-api-key': API_KEY
                    }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUsers(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error('Failed to load leaderboard', err);
            } finally {
                setLoading(false);
            }
        };
        fetchLeaderboard();
    }, [getToken]);

    // Calculate time until weekly reset (Sunday midnight UTC)
    const timeRemaining = useMemo(() => {
        const now = new Date();
        const day = now.getUTCDay();
        const daysUntilSunday = (7 - day) % 7 || 7;
        const nextSunday = new Date(now);
        nextSunday.setUTCDate(now.getUTCDate() + daysUntilSunday);
        nextSunday.setUTCHours(23, 59, 59, 999);
        const diff = Math.max(0, nextSunday.getTime() - now.getTime());
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        return `${days}d ${hours}h`;
    }, []);

    // Current user standing logic
    const currentUserRank = useMemo(() => {
        if (!user?.id || users.length === 0) return null;
        const idx = users.findIndex((u) => u.googleId === user.id);
        return idx !== -1 ? idx + 1 : null;
    }, [user?.id, users]);

    const userXP = useMemo(() => {
        if (!user?.id) return stats?.xp || 0;
        const found = users.find((u) => u.googleId === user.id);
        return found ? found.xp : stats?.xp || 0;
    }, [user?.id, users, stats?.xp]);

    const gapToPodium = useMemo(() => {
        if (users.length >= 3 && currentUserRank && currentUserRank > 3) {
            const thirdPlaceXP = users[2].xp;
            return Math.max(0, thirdPlaceXP - userXP + 10);
        }
        return 0;
    }, [users, currentUserRank, userXP]);

    if (loading) {
        return (
            <div className="min-h-full bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-12">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4" />
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono animate-pulse">
                    Calculating League Standings...
                </p>
            </div>
        );
    }

    const topThree = users.slice(0, 3);
    const rest = users.slice(3);

    return (
        <div className="min-h-full bg-slate-50 dark:bg-slate-950 pb-24 relative overflow-hidden select-none">
            {/* Ambient Lighting Accents */}
            <div className="absolute top-0 left-1/3 w-96 h-96 bg-indigo-500/10 dark:bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none" />
            <div className="absolute top-40 right-1/4 w-96 h-96 bg-amber-500/10 dark:bg-amber-500/5 blur-[130px] rounded-full pointer-events-none" />

            {/* --- HERO HEADER --- */}
            <div className="relative py-8 md:py-12 px-4 sm:px-6 text-center z-10 max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold mb-4 shadow-xs"
                >
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    <span className="text-slate-900 dark:text-white font-bold">Diamond Fluency League</span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono text-[11px]">
                        <Clock className="w-3 h-3 text-amber-500" />
                        {timeRemaining} left
                    </span>
                </motion.div>

                <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-3">
                    Community Fluency Rankings
                </h1>
                <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm md:text-base font-normal leading-relaxed">
                    Compete with language learners worldwide. Earn XP by completing lessons, speaking with the AI Tutor, and reviewing vocabulary.
                </p>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
                {/* --- YOUR STANDING STRIP --- */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
                >
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-base shadow-xs shrink-0">
                            {currentUserRank ? `#${currentUserRank}` : '—'}
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 dark:text-white text-base truncate">
                                    {stats?.displayName || user?.firstName || 'Your Standing'}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 shrink-0">
                                    YOU
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {currentUserRank && currentUserRank <= 3 ? (
                                    <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                                        <Flame className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500/20" />
                                        In Promotion Zone! Top 3 advance to the next league
                                    </span>
                                ) : currentUserRank && currentUserRank <= 7 ? (
                                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                                        Safe Zone · {gapToPodium > 0 ? `${gapToPodium} XP to reach Podium (#3)` : 'Holding strong position'}
                                    </span>
                                ) : (
                                    <span>
                                        Earn XP through lessons and voice practice to climb the leaderboard!
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                        <div className="text-left sm:text-right sm:border-r sm:border-slate-200 dark:sm:border-slate-800 sm:pr-4">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                                Your Score
                            </span>
                            <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                                {userXP} XP
                            </span>
                        </div>

                        <Link
                            href="/lessons"
                            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer active:scale-95"
                        >
                            <span>Earn XP</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </motion.div>

                {/* --- PODIUM (TOP 3 STAGE) --- */}
                {users.length > 0 && (
                    <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-3 mb-14 px-2">
                        {/* 2nd Place (Silver) */}
                        {topThree[1] && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="order-2 md:order-1 flex flex-col items-center w-full md:w-36"
                            >
                                <div className="relative mb-3 flex flex-col items-center">
                                    <div className="w-16 h-16 md:w-18 md:h-18 rounded-full p-1 bg-gradient-to-tr from-slate-300 via-slate-400 to-slate-200 dark:from-slate-600 dark:via-slate-500 dark:to-slate-700 shadow-lg">
                                        <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white dark:border-slate-900 bg-slate-800 flex items-center justify-center">
                                            {topThree[1].imageUrl ? (
                                                <Image src={topThree[1].imageUrl} alt="Rank 2" fill className="object-cover" />
                                            ) : (
                                                <span className="text-slate-300 font-bold text-lg">
                                                    {topThree[1].displayName[0]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-2 bg-slate-700 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full border border-slate-500 shadow-md">
                                        #2
                                    </div>
                                </div>

                                <div className="text-center mb-2 px-1">
                                    <div className="flex items-center justify-center gap-1 mb-0.5">
                                        {(() => {
                                            const flag = getLanguageFlag(topThree[1].targetLanguage);
                                            return flag ? (
                                                <div className="w-3.5 h-2.5 relative rounded-xs overflow-hidden shrink-0 shadow-xs">
                                                    <Image src={flag} alt="flag" fill className="object-cover" />
                                                </div>
                                            ) : null;
                                        })()}
                                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate max-w-[110px]">
                                            {topThree[1].displayName}
                                        </h3>
                                    </div>
                                    <div className="text-slate-500 dark:text-slate-400 font-mono font-bold text-[11px] tabular-nums">
                                        {topThree[1].xp} XP
                                    </div>
                                </div>

                                {/* Pedestal */}
                                <div className="w-full h-20 md:h-24 bg-gradient-to-t from-slate-200/60 to-white/40 dark:from-slate-800/80 dark:to-slate-800/30 backdrop-blur-md border-t-2 border-slate-300 dark:border-slate-600 rounded-t-2xl relative overflow-hidden flex justify-center items-end pb-2 shadow-xs">
                                    <span className="text-3xl md:text-4xl font-black text-slate-400/20 font-mono">2</span>
                                </div>
                            </motion.div>
                        )}

                        {/* 1st Place (Gold Champion) */}
                        {topThree[0] && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="order-1 md:order-2 flex flex-col items-center z-10 w-full md:w-44 mb-4 md:mb-0"
                            >
                                <div className="relative mb-3 flex flex-col items-center">
                                    <Crown className="w-7 h-7 text-amber-500 mb-1 drop-shadow-[0_2px_8px_rgba(245,158,11,0.5)]" />
                                    <div className="w-20 h-20 md:w-22 md:h-22 rounded-full p-1 bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-600 shadow-[0_0_25px_rgba(245,158,11,0.35)]">
                                        <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white dark:border-slate-900 bg-slate-800 flex items-center justify-center">
                                            {topThree[0].imageUrl ? (
                                                <Image src={topThree[0].imageUrl} alt="Rank 1" fill className="object-cover" />
                                            ) : (
                                                <span className="text-amber-400 font-black text-2xl">
                                                    {topThree[0].displayName[0]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-[11px] font-black px-3 py-0.5 rounded-full border border-yellow-300 shadow-md">
                                        #1
                                    </div>
                                </div>

                                <div className="text-center mb-2 px-1">
                                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                                        {(() => {
                                            const flag = getLanguageFlag(topThree[0].targetLanguage);
                                            return flag ? (
                                                <div className="w-4 h-3 relative rounded-xs overflow-hidden shrink-0 shadow-xs">
                                                    <Image src={flag} alt="flag" fill className="object-cover" />
                                                </div>
                                            ) : null;
                                        })()}
                                        <h3 className="font-black text-slate-900 dark:text-white text-sm truncate max-w-[130px]">
                                            {topThree[0].displayName}
                                        </h3>
                                    </div>
                                    <div className="text-amber-500 font-mono font-black text-xs tabular-nums">
                                        {topThree[0].xp} XP
                                    </div>
                                </div>

                                {/* Pedestal */}
                                <div className="w-full h-28 md:h-34 bg-gradient-to-t from-amber-500/20 to-amber-500/5 dark:from-amber-500/15 dark:to-amber-500/5 backdrop-blur-md border-t-2 border-amber-400 rounded-t-2xl relative overflow-hidden flex justify-center items-end pb-3 shadow-md shadow-amber-500/10">
                                    <span className="text-4xl md:text-5xl font-black text-amber-500/25 font-mono">1</span>
                                </div>
                            </motion.div>
                        )}

                        {/* 3rd Place (Bronze) */}
                        {topThree[2] && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="order-3 flex flex-col items-center w-full md:w-36"
                            >
                                <div className="relative mb-3 flex flex-col items-center">
                                    <div className="w-16 h-16 md:w-18 md:h-18 rounded-full p-1 bg-gradient-to-tr from-amber-600 via-amber-700 to-amber-800 shadow-md">
                                        <div className="w-full h-full rounded-full overflow-hidden relative border-2 border-white dark:border-slate-900 bg-slate-800 flex items-center justify-center">
                                            {topThree[2].imageUrl ? (
                                                <Image src={topThree[2].imageUrl} alt="Rank 3" fill className="object-cover" />
                                            ) : (
                                                <span className="text-amber-600 font-bold text-lg">
                                                    {topThree[2].displayName[0]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="absolute -bottom-2 bg-amber-800 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-600 shadow-md">
                                        #3
                                    </div>
                                </div>

                                <div className="text-center mb-2 px-1">
                                    <div className="flex items-center justify-center gap-1 mb-0.5">
                                        {(() => {
                                            const flag = getLanguageFlag(topThree[2].targetLanguage);
                                            return flag ? (
                                                <div className="w-3.5 h-2.5 relative rounded-xs overflow-hidden shrink-0 shadow-xs">
                                                    <Image src={flag} alt="flag" fill className="object-cover" />
                                                </div>
                                            ) : null;
                                        })()}
                                        <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs truncate max-w-[110px]">
                                            {topThree[2].displayName}
                                        </h3>
                                    </div>
                                    <div className="text-slate-500 dark:text-slate-400 font-mono font-bold text-[11px] tabular-nums">
                                        {topThree[2].xp} XP
                                    </div>
                                </div>

                                {/* Pedestal */}
                                <div className="w-full h-16 md:h-20 bg-gradient-to-t from-amber-900/20 to-amber-900/5 dark:from-amber-900/20 dark:to-amber-900/5 backdrop-blur-md border-t-2 border-amber-700 rounded-t-2xl relative overflow-hidden flex justify-center items-end pb-2 shadow-xs">
                                    <span className="text-3xl md:text-4xl font-black text-amber-700/20 font-mono">3</span>
                                </div>
                            </motion.div>
                        )}
                    </div>
                )}

                {/* --- COMPLETE LEADERBOARD TABLE --- */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
                    {/* Promotion Zone Banner */}
                    <div className="px-5 py-2.5 bg-emerald-50/70 dark:bg-emerald-950/30 border-b border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Promotion Zone (Top 3 Advance)</span>
                        </div>
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-medium hidden sm:inline">
                            Season resets Sunday
                        </span>
                    </div>

                    {rest.length > 0 ? (
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                            {rest.map((entry, i) => {
                                const rank = i + 4;
                                const isCurrent = entry.googleId === user?.id;
                                const flag = getLanguageFlag(entry.targetLanguage);

                                return (
                                    <div
                                        key={entry.googleId}
                                        className={`flex items-center justify-between px-4 sm:px-6 py-4 transition-colors duration-150 ${
                                            isCurrent
                                                ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-l-4 border-l-indigo-600'
                                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                            {/* Rank Number */}
                                            <span className="w-8 text-center font-bold font-mono text-sm text-slate-400 dark:text-slate-500">
                                                {rank}
                                            </span>

                                            {/* Avatar */}
                                            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative border border-slate-200 dark:border-slate-700 shrink-0 shadow-xs">
                                                {entry.imageUrl ? (
                                                    <Image src={entry.imageUrl} alt={entry.displayName} fill className="object-cover" />
                                                ) : (
                                                    <div className="flex items-center justify-center h-full text-slate-400 font-bold text-xs">
                                                        {entry.displayName[0]}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Learner Info */}
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-slate-900 dark:text-white text-sm truncate">
                                                        {entry.displayName}
                                                    </span>
                                                    {isCurrent && (
                                                        <span className="text-[9px] px-2 py-0.5 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 rounded-full font-black border border-indigo-200 dark:border-indigo-500/30">
                                                            YOU
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                    {flag && (
                                                        <div className="w-3.5 h-2.5 relative rounded-xs overflow-hidden shrink-0">
                                                            <Image src={flag} alt="flag" fill className="object-cover" />
                                                        </div>
                                                    )}
                                                    <span className="truncate">{entry.targetLanguage || 'Spanish'}</span>

                                                    {entry.streak !== undefined && entry.streak > 0 && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="flex items-center gap-0.5 text-amber-500 font-medium">
                                                                <Flame className="w-3 h-3 fill-amber-500/20" />
                                                                {entry.streak}d
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Score */}
                                        <div className="text-right shrink-0">
                                            <span className="font-black text-slate-900 dark:text-white text-sm md:text-base tabular-nums font-mono">
                                                {entry.xp}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">
                                                XP
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        users.length === 0 && (
                            <div className="p-16 text-center text-slate-500 flex flex-col items-center gap-4">
                                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                                    <Trophy className="w-8 h-8 text-slate-400" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
                                        No learners ranked yet this season
                                    </h4>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Complete a lesson or voice practice to earn XP and claim rank #1!
                                    </p>
                                </div>
                            </div>
                        )
                    )}
                </div>

                {/* --- HOW TO CLIMB ACTIONS --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-8">
                    <Link
                        href="/chat"
                        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 shadow-xs transition-all group"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                <MessageSquare className="w-4 h-4" />
                            </div>
                            <div>
                                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                    AI Voice Tutor
                                </h4>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">+15 XP / session</span>
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            Practice speaking with instant conversational tips and grammar corrections.
                        </p>
                    </Link>

                    <Link
                        href="/lessons"
                        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 shadow-xs transition-all group"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                <BookOpen className="w-4 h-4" />
                            </div>
                            <div>
                                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                    Daily Lessons
                                </h4>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">+25 XP / module</span>
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            Progress through structured CEFR units from breakthrough to fluency.
                        </p>
                    </Link>

                    <Link
                        href="/vocabulary"
                        className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 shadow-xs transition-all group"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                <Sparkles className="w-4 h-4" />
                            </div>
                            <div>
                                <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                    Flashcard Reviews
                                </h4>
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">+5 XP / review</span>
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            Reinforce long-term retention using spaced repetition intervals.
                        </p>
                    </Link>
                </div>

                {/* Footer Note */}
                <div className="text-center mt-8 text-[11px] text-slate-400 uppercase tracking-widest font-mono opacity-60">
                    Leaderboard updates in real-time · Fair play monitored
                </div>
            </div>
        </div>
    );
}
