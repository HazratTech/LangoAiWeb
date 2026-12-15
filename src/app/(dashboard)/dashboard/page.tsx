'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { API_URL, API_KEY, APP_URL } from '@/lib/config';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import LearningMap from '@/components/dashboard/LearningMap';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import {
    Flame,
    Trophy,
    Target,
    Copy,
    Users,
    BookOpen,
    ArrowRight,
    Loader2,
    Sparkles,
    Mic,
    MessageSquare,
    CheckCircle2,
    Calendar,
    Globe,
    Zap,
    Compass,
    Type,
    Clock,
    Check
} from 'lucide-react';
import Link from 'next/link';
import { useUserStats } from '@/hooks/useUserStats';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
    const router = useRouter();
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();

    const [lessons, setLessons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [startingLesson, setStartingLesson] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const cached = localStorage.getItem('preferredLanguage');
            if (cached) return cached;
        }
        return stats?.targetLanguage || 'Spanish';
    });
    const [referralInput, setReferralInput] = useState('');
    const [submittingReferral, setSubmittingReferral] = useState(false);
    const [copied, setCopied] = useState(false);
    const [vocabCount, setVocabCount] = useState<number>(0);

    useEffect(() => {
        if (user && stats?.targetLanguage) {
            setSelectedLanguage(stats.targetLanguage);
            if (typeof window !== 'undefined') {
                localStorage.setItem('preferredLanguage', stats.targetLanguage);
            }
        }
    }, [user, stats]);

    useEffect(() => {
        if (user) {
            fetchLessons(selectedLanguage);
            fetchVocabCount(selectedLanguage);
        }
    }, [user, selectedLanguage]);

    const fetchLessons = async (lang: string) => {
        try {
            setLoading(true);
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/lessons?language=${lang}`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) setLessons(await res.json());
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchVocabCount = async (lang: string) => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/vocabulary?language=${lang}`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setVocabCount(Array.isArray(data) ? data.length : 0);
            }
        } catch (e) {
            // Non-blocking
        }
    };

    const handleClaim = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/claim-daily`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            const data = await res.json();

            if (res.ok) {
                toast.success(`Claimed 5 daily credits! Total: ${data.tokens}`);
                refreshStats();
            } else {
                toast.error(data.error || "Failed to claim credits.");
            }
        } catch (error) {
            console.error("Claim Error:", error);
            toast.error("Something went wrong.");
        }
    };

    const activeLesson = lessons.find(l => !l.isCompleted);

    const handleStartNextLesson = async () => {
        if (startingLesson) return;

        if (activeLesson) {
            router.push(`/lessons/${activeLesson._id}`);
            return;
        }

        setStartingLesson(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/lessons/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    topic: 'Create',
                    difficulty: 'beginner',
                    targetLanguage: selectedLanguage
                })
            });

            if (res.status === 402) {
                openUpgradeModal();
                return;
            }

            if (res.ok) {
                const newLesson = await res.json();
                refreshStats();
                router.push(`/lessons/${newLesson._id}`);
            } else {
                toast.error("Could not start lesson. Please try again.");
            }
        } catch (err) {
            console.error("Failed to start lesson:", err);
            toast.error("Network error. Please try again.");
        } finally {
            setStartingLesson(false);
        }
    };

    const handleCopyCode = async () => {
        const code = stats?.referralCode || user?.id?.slice(0, 8);
        if (!code) return;
        try {
            await navigator.clipboard.writeText(`${APP_URL}/sign-up?ref=${code}`);
            setCopied(true);
            toast.success("Invite link copied to clipboard!");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Failed to copy link");
        }
    };

    const handleRedeemReferral = async () => {
        if (!referralInput.trim() || submittingReferral) return;
        setSubmittingReferral(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/claim-referral`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'x-api-key': API_KEY },
                body: JSON.stringify({ referralCode: referralInput.trim() })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success(data.message || "Invite code redeemed! +20 AI Credits added.");
                setReferralInput('');
                refreshStats();
            } else {
                toast.error(data.error || "Failed to redeem code.");
            }
        } catch {
            toast.error("Failed to redeem code");
        } finally {
            setSubmittingReferral(false);
        }
    };

    const handleLanguageSelect = async (code: string) => {
        setSelectedLanguage(code);
        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ targetLanguage: code })
            });
            await refreshStats();
        } catch (e) {
            console.error("Failed to sync language", e);
        }
    };

    const isClaimAvailable =
        !stats?.lastDailyClaim ||
        new Date(stats.lastDailyClaim).toDateString() !== new Date().toDateString();

    const streakCount = stats?.currentStreak || 0;
    const completedCount = lessons.filter(l => l.isCompleted).length;
    const totalCount = lessons.length;
    const currentUnitNumber = stats?.languageProgress?.[selectedLanguage]?.currentUnit || 1;
    const progressLevel = `CEFR Level A${Math.min(2, Math.max(1, Math.ceil(currentUnitNumber / 2)))}`;

    // Days of the week for habit tracker
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayIndex = (new Date().getDay() + 6) % 7; // 0 = Mon, 6 = Sun

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8 pb-32">
            {/* Top Learner Console Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    {/* Left: Greeting & Personalized Status */}
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60">
                                {selectedLanguage} • {progressLevel}
                            </span>

                            {streakCount > 0 && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60">
                                    <Flame className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                                    <span>{streakCount} Day Streak</span>
                                </span>
                            )}

                            {isClaimAvailable && (
                                <button
                                    onClick={handleClaim}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 transition-all cursor-pointer shadow-xs hover:scale-105 active:scale-95"
                                >
                                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Claim +5 Daily Credits</span>
                                </button>
                            )}
                        </div>

                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                            Welcome back, {user?.firstName || 'Learner'}
                        </h1>

                        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl leading-relaxed">
                            Consistent conversational immersion is the fastest path to native speaking confidence. Complete your daily milestone below.
                        </p>
                    </div>

                    {/* Right: Quick Controls & Speaking Trigger */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 w-full lg:w-auto shrink-0">
                        <div className="w-full sm:w-auto">
                            <LanguageDropdown selectedCode={selectedLanguage} onSelect={handleLanguageSelect} />
                        </div>

                        <Link
                            href="/chat"
                            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all group"
                        >
                            <Mic className="w-4 h-4 text-indigo-200 group-hover:scale-110 transition-transform" />
                            <span>Practice Speaking with AI</span>
                            <ArrowRight className="w-4 h-4 text-indigo-200 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                    </div>
                </div>

                {/* Quick Metrics Strip */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Current Track</span>
                        <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
                            {selectedLanguage}
                        </div>
                        <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Unit {currentUnitNumber} Breakthrough</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">AI Practice Credits</span>
                        <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{Math.floor(stats?.tokens || 0)}</span>
                            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        </div>
                        <Link href="/pricing" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold">
                            {stats?.tier === 'Tier2' ? 'Pro Unlimited' : 'Add Credits +'}
                        </Link>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Modules Mastered</span>
                        <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                            {stats?.lessonsCompleted || completedCount}
                        </div>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Recorded Lessons</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Fluency Points</span>
                        <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                            {stats?.xp || 0} Pts
                        </div>
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">Weekly XP Score</span>
                    </div>
                </div>
            </div>

            {/* Main Learning Hub & Right Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                {/* Left (2 Cols): Primary Session & Learning Roadmaps */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Primary "Up Next" Learning Session Hero Card */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-all space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                                    {activeLesson ? "Up Next • Active Lesson" : "Unit 1 • Next Milestone"}
                                </span>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>~3-4 mins</span>
                                </span>
                            </div>

                            <Link
                                href="/lessons"
                                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                            >
                                <span>Browse Full Syllabus</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                {activeLesson ? activeLesson.title : "Lesson 1: Greetings & Introductions"}
                            </h2>
                            <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
                                {activeLesson
                                    ? `Continue your structured path in ${selectedLanguage}. Practice active vocabulary, natural sentence building, and speaking.`
                                    : `Master foundational greetings, polite courtesy phrases, and basic introductions in ${selectedLanguage}.`
                                }
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                            <button
                                onClick={handleStartNextLesson}
                                disabled={startingLesson}
                                className="w-full sm:w-auto px-7 py-3.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {startingLesson ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                                        <span>Preparing Lesson...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>{activeLesson ? "Continue Lesson" : "Start Lesson 1"}</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </>
                                )}
                            </button>

                            <Link
                                href="/chat"
                                className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2"
                            >
                                <Mic className="w-4 h-4 text-indigo-500" />
                                <span>Practice Topic via Voice AI</span>
                            </Link>
                        </div>
                    </div>

                    {/* 3 Core Daily Practice Pillars */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* 1. Voice Tutor */}
                        <Link
                            href="/chat"
                            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
                        >
                            <div className="space-y-3">
                                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                                    <Mic className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                        AI Voice Tutor
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                        Practice real conversation scenarios with instant feedback.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                <span>Start Speaking</span>
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                        </Link>

                        {/* 2. Vocabulary Bank */}
                        <Link
                            href="/vocabulary"
                            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
                        >
                            <div className="space-y-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                                    <BookOpen className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                        Vocabulary Bank
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                        {vocabCount > 0 ? `${vocabCount} words saved in your active spaced-repetition deck.` : 'Review words with spaced repetition before they fade.'}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                <span>Review Flashcards</span>
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                        </Link>

                        {/* 3. Alphabet & Script Guide */}
                        <Link
                            href="/alphabet"
                            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all group flex flex-col justify-between"
                        >
                            <div className="space-y-3">
                                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                                    <Type className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                                        Alphabet &amp; Script
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                        Master phonetic sounds, stroke rules, and character tracing.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400">
                                <span>Practice Strokes</span>
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                        </Link>
                    </div>

                    {/* Structured Curriculum Roadmap */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Compass className="w-5 h-5 text-indigo-500" />
                                    <span>Curriculum Roadmap</span>
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Sequential CEFR milestones for {selectedLanguage}
                                </p>
                            </div>

                            <button
                                onClick={() => fetchLessons(selectedLanguage)}
                                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                            >
                                Refresh Path
                            </button>
                        </div>

                        {loading ? (
                            <div className="text-center py-16">
                                <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-3" />
                                <p className="text-slate-400 text-xs font-medium animate-pulse">Loading roadmap...</p>
                            </div>
                        ) : (
                            <LearningMap
                                lessons={lessons}
                                currentLanguage={selectedLanguage}
                                onRefresh={() => fetchLessons(selectedLanguage)}
                            />
                        )}
                    </div>
                </div>

                {/* Right Column: Habit Tracker, Community & Referral */}
                <div className="space-y-6">
                    {/* Weekly Habit Tracker (Activity Heatmap) */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl">
                                    <Calendar className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Daily Habit</h4>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">This week's consistency</p>
                                </div>
                            </div>

                            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                                <Flame className="w-3.5 h-3.5 fill-current" />
                                {streakCount}d
                            </span>
                        </div>

                        {/* Days of the Week Grid */}
                        <div className="grid grid-cols-7 gap-1.5 pt-1 text-center">
                            {days.map((day, idx) => {
                                const isPastOrToday = idx <= todayIndex;
                                const isToday = idx === todayIndex;
                                const isPracticed = (streakCount > 0 && isPastOrToday && (todayIndex - idx) < streakCount);

                                return (
                                    <div key={day} className="space-y-1.5">
                                        <span className={`text-[10px] font-bold block ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>
                                            {day}
                                        </span>
                                        <div
                                            className={`w-8 h-8 mx-auto rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                                                isPracticed
                                                    ? 'bg-emerald-500 text-white shadow-xs'
                                                    : isToday
                                                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-2 border-indigo-500 text-indigo-600 dark:text-indigo-400 animate-pulse'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                            }`}
                                        >
                                            {isPracticed ? (
                                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                            ) : isToday ? (
                                                '•'
                                            ) : (
                                                ''
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 text-center leading-relaxed pt-1">
                            {streakCount > 0
                                ? `You are on a ${streakCount}-day streak! Practice today to keep your momentum.`
                                : "Practice a lesson today to ignite your daily learning streak!"}
                        </p>
                    </div>

                    {/* Community Rank / Leaderboard Snapshot */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl">
                                    <Trophy className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Community Rank</h4>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Weekly leaderboard</p>
                                </div>
                            </div>

                            <Link
                                href="/leaderboard"
                                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                                View All
                            </Link>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Your Weekly Score</span>
                                <div className="text-lg font-black text-slate-900 dark:text-white">
                                    {stats?.xp || 0} Pts
                                </div>
                            </div>
                            <Link
                                href="/leaderboard"
                                className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:bg-indigo-600 transition-colors inline-flex items-center gap-1.5"
                            >
                                <span>Leaderboard</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </div>

                    {/* Invite Friends / Referral Card */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl">
                                    <Users className="w-4 h-4" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Invite Friends</h4>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">+20 Credits each</p>
                                </div>
                            </div>

                            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                                <Users className="w-3.5 h-3.5 text-slate-400" />
                                <span>{stats?.referralCount || 0}</span>
                            </span>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Share your referral link with colleagues or friends. Both of you get +20 practice credits.
                        </p>

                        <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                            <code className="text-xs font-mono font-bold text-slate-900 dark:text-white truncate">
                                {stats?.referralCode || '...'}
                            </code>
                            <button
                                onClick={handleCopyCode}
                                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                            >
                                <Copy className="w-3 h-3" />
                                <span>{copied ? 'Copied' : 'Share'}</span>
                            </button>
                        </div>

                        {!stats?.referredBy && (
                            <div className="flex gap-2 pt-1">
                                <input
                                    type="text"
                                    value={referralInput}
                                    onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                                    placeholder="Friend's invite code"
                                    className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white uppercase tracking-wider font-mono outline-none focus:border-indigo-500"
                                />
                                <button
                                    disabled={submittingReferral || !referralInput.trim()}
                                    onClick={handleRedeemReferral}
                                    className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs hover:bg-indigo-600 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                                >
                                    {submittingReferral ? '...' : 'Claim'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
