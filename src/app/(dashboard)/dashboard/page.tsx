'use client';

import { API_URL, API_KEY } from '@/lib/config';

import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import LearningMap from '@/components/dashboard/LearningMap';
import { Flame, Star, BookOpen, Trophy, Target, Zap, Map, Copy, Video, Users, Rocket, Sparkles, Sword, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

import { LANGUAGES } from '@/constants/languages';
import { useUserStats } from '@/hooks/useUserStats';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import { calculateLevel, getBadge } from '@/lib/levelUtils';

import { useRouter } from 'next/navigation';


export default function DashboardPage() {
    const router = useRouter();
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();

    // Moved hooks to top level
    const [lessons, setLessons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLanguage, setSelectedLanguage] = useState(stats?.targetLanguage || 'Spanish');
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [referralInput, setReferralInput] = useState('');

    useEffect(() => {
        if (user && stats?.targetLanguage) {
            setSelectedLanguage(stats.targetLanguage);
        }
    }, [user, stats]);

    useEffect(() => {
        if (user) {
            fetchLessons(selectedLanguage);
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
        } catch (error) { console.error(error); }
        finally { setLoading(false); }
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
                toast.success(`🎉 You claimed 5 tokens! Balance: ${data.tokens}`);
                refreshStats(); // Update context (inc. Sidebar streak)
            } else {
                toast.error(data.error || "Failed to claim tokens.");
            }
        } catch (error) {
            console.error("Claim Error:", error);
            toast.error("Something went wrong.");
        }
    };

    const handleCopyCode = () => {
        if (stats?.referralCode) {
            navigator.clipboard.writeText(stats.referralCode);
            toast.success("Referral code copied!");
        }
    };

    const handleRedeemReferral = async () => {
        if (!referralInput.trim()) return;
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/claim-referral`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'x-api-key': API_KEY },
                body: JSON.stringify({ referralCode: referralInput })
            });
            const data = await res.json();
            if (res.ok) {
                toast.success(data.message);
                setReferralInput('');
                refreshStats();
            } else {
                toast.error(data.error);
            }
        } catch (e) { toast.error("Failed to redeem code"); }
    };

    const nextLessonTitle = stats?.languageProgress?.[selectedLanguage]?.currentUnit === undefined ? "Start Course" : "Next Lesson";

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-32">

            {/* Mission Header */}
            <div className="relative z-30 rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-6 md:p-10 shadow-2xl shadow-indigo-500/10 transition-colors duration-300">
                {/* Decorative Tech BG - moved to a contained abs div to allowing dropdown overflow */}
                <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-indigo-300 font-bold uppercase tracking-wider text-xs">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            Mission Control Online
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2 text-slate-900 dark:text-white">
                            Ready for your next mission, {user?.firstName}? 🚀
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 max-w-xl">
                            Your AI Tutor is standing by. Continue your {selectedLanguage} journey and unlock new powers.
                        </p>
                    </div>

                    {(!stats?.lastDailyClaim || new Date(stats.lastDailyClaim).toDateString() !== new Date().toDateString()) ? (
                        <button
                            onClick={handleClaim}
                            className="group relative px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl font-black text-white shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-105 active:scale-95 transition-all"
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-2xl group-hover:animate-bounce">🎁</span>
                                <div className="text-left">
                                    <div className="text-xs font-bold opacity-90 uppercase tracking-wide">Daily Drop</div>
                                    <div className="text-lg leading-none">Claim Reward</div>
                                </div>
                            </div>
                        </button>
                    ) : (
                        <div className="flex flex-col items-end">
                            <LanguageDropdown
                                selectedCode={selectedLanguage}
                                onSelect={async (code) => {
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
                                    } catch (e) { console.error("Failed to sync language", e); }
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 relative z-10">
                <StatCard icon={<Sword />} label="Current Quest" value="New Skill" subValue="Random Topic" color="bg-orange-500" />
                <StatCard
                    icon={<Trophy />}
                    label="XP Gained"
                    value={stats?.xp || 0}
                    subValue={`Lvl ${calculateLevel(stats?.xp || 0).level} ${getBadge(calculateLevel(stats?.xp || 0).level).name}`}
                    color="bg-yellow-500"
                />
                <StatCard icon={<Target />} label="Missions Done" value={stats?.lessonsCompleted || 0} subValue="Completed" color="bg-blue-500" />
                <StatCard icon={<Flame />} label="Active Streak" value={stats?.currentStreak || 0} subValue="Days in a row" color="bg-red-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Map Area */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 md:p-10 shadow-xl shadow-indigo-900/5 dark:shadow-none border border-slate-100 dark:border-white/5 relative overflow-hidden transition-colors duration-300">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-20" />

                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                                <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                                    <Map className="w-6 h-6" />
                                </div>
                                Mission Map: <span className="text-indigo-600">{selectedLanguage}</span>
                            </h2>
                            <button
                                onClick={() => fetchLessons(selectedLanguage)}
                                className="text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors"
                            >
                                Refresh Data
                            </button>
                        </div>

                        {loading ? (
                            <div className="text-center py-32">
                                <div className="animate-spin w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full mx-auto mb-4" />
                                <p className="text-slate-400 font-medium animate-pulse">Scanning learning path...</p>
                            </div>
                        ) : (
                            <LearningMap
                                lessons={lessons}
                                currentLanguage={selectedLanguage}
                                onRefresh={() => fetchLessons(selectedLanguage)}
                                nextLessonTitle={nextLessonTitle}
                            />
                        )}
                    </div>
                </div>

                {/* Side Quest Cards */}
                <div className="space-y-6">
                    {/* Referral Card */}
                    <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-1 rounded-[2rem] shadow-xl shadow-purple-500/20 group">
                        <div className="bg-slate-900 dark:bg-slate-950 rounded-[1.8rem] p-6 h-full relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                            <div className="relative z-10 text-white">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-purple-300">
                                        <Users className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-xl">Recruit Allies</h3>
                                </div>
                                <p className="text-indigo-200 text-sm mb-6">Invite friends to your squad. Earn <span className="text-white font-bold">20 Gems</span> for each recruit!</p>

                                <div className="bg-white/5 p-3 rounded-xl flex items-center justify-between border border-white/10 mb-4">
                                    <code className="font-mono font-bold text-purple-300 tracking-wider">
                                        {stats?.referralCode || '...'}
                                    </code>
                                    <button onClick={handleCopyCode} className="text-white/50 hover:text-white transition-colors">
                                        <Copy className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={referralInput}
                                        onChange={(e) => setReferralInput(e.target.value)}
                                        placeholder="Enter ally code..."
                                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-white/20"
                                    />
                                    <button
                                        onClick={handleRedeemReferral}
                                        className="bg-white text-indigo-900 px-4 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-indigo-50 transition-colors"
                                    >
                                        Join
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Leaderboard Card */}
                    <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-lg shadow-slate-200/50 dark:shadow-none relative overflow-hidden group hover:border-yellow-200 transition-colors duration-300">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Trophy className="w-24 h-24 rotate-12" />
                        </div>

                        <div className="relative z-10">
                            <h3 className="font-black text-slate-800 dark:text-white text-xl mb-1">Hall of Fame</h3>
                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">See who's leading the global rankings.</p>

                            <button
                                onClick={() => router.push('/leaderboard')}
                                className="w-full py-4 bg-yellow-400 text-yellow-950 font-black rounded-xl hover:bg-yellow-300 transition-colors shadow-lg shadow-yellow-400/20 flex items-center justify-center gap-2"
                            >
                                <Trophy className="w-4 h-4 fill-current" />
                                View Rankings
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
