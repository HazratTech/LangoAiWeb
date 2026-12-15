'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { User, Zap, Trophy, Target, Flame, Settings, Copy, Check, Award, BookOpen, Sparkles, MessageSquare } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';
import Script from 'next/script';
import Link from 'next/link';
import { toast } from 'sonner';
import { ADSENSE_CLIENT_ID, ADSENSE_SLOT_ID, APP_URL } from '@/lib/config';

export default function ProfilePage() {
    const { user } = useUser();
    const { stats: profile } = useUserStats();
    const [copied, setCopied] = useState(false);

    const copyReferral = async () => {
        const code = profile?.referralCode || user?.id?.slice(0, 8);
        const link = `${APP_URL}/sign-up?ref=${code}`;
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
            toast.success("Invite link copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Failed to copy link");
        }
    };

    if (!profile) {
        return (
            <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-950 text-indigo-600 dark:text-indigo-400 font-medium animate-pulse">
                Loading learner profile...
            </div>
        );
    }

    const lessonsDone = profile.lessonsCompleted || 0;
    const streak = profile.currentStreak || 0;
    const fluencyScore = profile.xp || 0;

    const achievements = [
        {
            id: 'first_lesson',
            title: 'First Milestone',
            description: 'Completed your first conversational module',
            unlocked: lessonsDone >= 1,
            icon: <BookOpen className="w-5 h-5 text-indigo-500" />
        },
        {
            id: 'streak_3',
            title: 'Consistent Learner',
            description: 'Maintained a 3-day practice streak',
            unlocked: streak >= 3,
            icon: <Flame className="w-5 h-5 text-rose-500" />
        },
        {
            id: 'milestone_5',
            title: 'Syllabus Explorer',
            description: 'Mastered 5 or more curriculum modules',
            unlocked: lessonsDone >= 5,
            icon: <Target className="w-5 h-5 text-emerald-500" />
        },
        {
            id: 'speaking_club',
            title: 'Active Speaker',
            description: 'Practiced speaking with the AI voice tutor',
            unlocked: true,
            icon: <MessageSquare className="w-5 h-5 text-amber-500" />
        }
    ];

    return (
        <div className="min-h-full pb-24 bg-slate-50 dark:bg-slate-950">
            {/* Header Hero Banner */}
            <div className="relative bg-slate-900 border-b border-slate-800 pt-8 pb-20 overflow-hidden">
                <div className="absolute top-4 right-4 z-50 md:hidden">
                    <Link
                        href="/settings/profile"
                        className="p-2.5 bg-white/10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-colors backdrop-blur-sm border border-white/5"
                    >
                        <Settings className="w-5 h-5" />
                    </Link>
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 text-center md:text-left">
                        {/* Avatar */}
                        <div className="relative group">
                            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-slate-900 bg-slate-800 ring-2 ring-indigo-500/50 shadow-xl">
                                <img
                                    src={user?.imageUrl}
                                    alt="Learner"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div
                                className="absolute bottom-1 right-1 bg-emerald-500 w-4 h-4 md:w-5 md:h-5 rounded-full border-4 border-slate-900 shadow-xs"
                                title="Active Learner"
                            />
                        </div>

                        {/* Learner Info */}
                        <div className="flex-1 space-y-2">
                            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                                {profile.displayName || user?.firstName || "Learner"}
                            </h1>

                            <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 text-xs md:text-sm text-slate-400">
                                <span className="font-mono">
                                    @{user?.username || user?.firstName?.toLowerCase() || 'learner'}
                                </span>
                                <span>•</span>
                                <span>
                                    Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Recently'}
                                </span>
                                <span>•</span>
                                <span className="text-indigo-300 font-semibold">
                                    Learning {profile.targetLanguage || 'Spanish'}
                                </span>
                            </div>

                            <div className="flex flex-wrap justify-center md:justify-start gap-2.5 pt-1">
                                <span
                                    className={`px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${
                                        profile.tier === 'Free'
                                            ? 'bg-slate-800 border-slate-700 text-slate-300'
                                            : 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                                    }`}
                                >
                                    {profile.tier === 'Free' ? 'Free Starter' : (profile.tier === 'Tier1' ? 'Standard Plan' : 'Pro Unlimited')}
                                </span>

                                <Link
                                    href="/settings/profile"
                                    className="px-3.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold transition-colors"
                                >
                                    Edit Settings
                                </Link>
                            </div>
                        </div>

                        {/* Quick Stats Block */}
                        <div className="hidden md:flex gap-3">
                            <div className="bg-slate-800/60 border border-slate-700/80 p-4 rounded-2xl text-center min-w-[95px]">
                                <Flame className="w-5 h-5 text-rose-400 mx-auto mb-1 fill-rose-400/20" />
                                <p className="text-2xl font-black text-white">{streak}</p>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Day Streak</p>
                            </div>
                            <div className="bg-slate-800/60 border border-slate-700/80 p-4 rounded-2xl text-center min-w-[95px]">
                                <Zap className="w-5 h-5 text-indigo-400 mx-auto mb-1" />
                                <p className="text-2xl font-black text-white">{Math.floor(profile.tokens || 0)}</p>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">AI Credits</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Details */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10 relative z-20 space-y-8">
                {/* Free Tier Sponsor Banner (Only if Google AdSense is configured) */}
                {profile.tier === 'Free' && ADSENSE_CLIENT_ID && ADSENSE_SLOT_ID && (
                    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-xs">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest text-center mb-1">Sponsored</p>
                        <ins
                            className="adsbygoogle block"
                            style={{ display: 'block' }}
                            data-ad-client={ADSENSE_CLIENT_ID}
                            data-ad-slot={ADSENSE_SLOT_ID}
                            data-ad-format="auto"
                            data-full-width-responsive="true"
                        />
                        <Script id="adsense-push">
                            {`(adsbygoogle = window.adsbygoogle || []).push({});`}
                        </Script>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                    {/* Left Column - Progress & Achievements */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Statistics Grid */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 tracking-tight">
                                Learning Milestones
                            </h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-3.5 bg-slate-50/50 dark:bg-slate-950/40">
                                    <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
                                        <Trophy className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-slate-900 dark:text-white">{lessonsDone}</p>
                                        <p className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Lessons Mastered</p>
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex items-center gap-3.5 bg-slate-50/50 dark:bg-slate-950/40">
                                    <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
                                        <Target className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-slate-900 dark:text-white">{fluencyScore} Pts</p>
                                        <p className="text-[11px] text-slate-500 uppercase font-bold tracking-wider">Fluency Score</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Achievements Grid */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                    Badges &amp; Achievements
                                </h2>
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                    {achievements.filter(a => a.unlocked).length} of {achievements.length} Unlocked
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {achievements.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`p-4 rounded-2xl border transition-all ${
                                            item.unlocked
                                                ? 'bg-white dark:bg-slate-950 border-slate-200/90 dark:border-slate-800'
                                                : 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/50 dark:border-slate-800/50 opacity-60'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                                                {item.icon}
                                            </div>
                                            <div className="space-y-0.5 min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-1">
                                                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                                        {item.title}
                                                    </h4>
                                                    {item.unlocked ? (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                                            <Check className="w-3 h-3" />
                                                            <span>Unlocked</span>
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] font-medium text-slate-400 shrink-0">
                                                            In Progress
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Community & Referral */}
                    <div className="space-y-6">
                        {/* Invite Friends Card */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                    Invite Friends
                                </h3>
                                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                                    +20 Credits Each
                                </span>
                            </div>

                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                Give friends 20 bonus credits to practice conversational languages. You will receive 20 bonus credits as well!
                            </p>

                            <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">
                                        Your Referral Code
                                    </span>
                                    <code className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400 truncate block">
                                        {profile?.referralCode || user?.id?.slice(0, 8) || '...'}
                                    </code>
                                </div>
                                <button
                                    onClick={copyReferral}
                                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                                >
                                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                    <span>{copied ? 'Copied' : 'Share'}</span>
                                </button>
                            </div>

                            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                                <span>Successful Referrals</span>
                                <span className="font-bold text-slate-900 dark:text-white">
                                    {profile?.referralCount || 0}
                                </span>
                            </div>
                        </div>

                        {/* Practice Target Card */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                Active Track
                            </h3>
                            <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30">
                                <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                                    {profile.targetLanguage || 'Spanish'} Immersion
                                </div>
                                <p className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">
                                    Native Support: {profile.nativeLanguage || 'English'}
                                </p>
                            </div>
                            <Link
                                href="/chat"
                                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                            >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>Launch AI Tutor</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
