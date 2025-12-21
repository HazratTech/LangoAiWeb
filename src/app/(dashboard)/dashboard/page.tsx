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

            {/* Mission Header - Mobile Compact & Visual */}
            <div className="relative z-30 rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-5 md:p-8 shadow-2xl shadow-indigo-500/10 transition-colors duration-300 group">
                {/* Decorative BG - Clipped */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
                    <div className="absolute top-0 right-0 w-[250px] md:w-[500px] h-[250px] md:h-[500px] bg-gradient-to-bl from-indigo-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                </div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-wider text-[10px] md:text-xs bg-indigo-500/5 px-2 py-1 rounded-full border border-indigo-500/10">
                            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                            Mission Control
                        </div>

                        {/* Language Selector */}
                        <div className="shrink-0 relative z-50">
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
                    </div>

                    <div className="flex items-end justify-between gap-4">
                        <div className="flex-1 min-w-0 z-10">
                            {/* Dynamic Greeting */}
                            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[0.9] mb-2">
                                <span className="block text-slate-400 dark:text-slate-500 text-xl md:text-2xl font-bold uppercase tracking-wider mb-1">
                                    {(() => {
                                        const hour = new Date().getHours();
                                        if (hour < 12) return 'Good Morning,';
                                        if (hour < 18) return 'Good Afternoon,';
                                        return 'Good Evening,';
                                    })()}
                                </span>
                                <div className="flex items-center gap-2 pb-2">
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-600 block truncate max-w-[280px] md:max-w-md">
                                        {user?.firstName || 'Cadet'}
                                    </span>
                                    <span>🚀</span>
                                </div>
                            </h1>
                            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium max-w-[200px] leading-relaxed hidden xs:block">
                                Your <span className="text-indigo-500 font-bold">{selectedLanguage}</span> mission awaits.
                            </p>
                        </div>

                        {/* Hero Visual - Filling the Void */}
                        <div className="hidden xs:flex absolute right-0 bottom-0 pointer-events-none opacity-20 md:opacity-100 md:static md:w-48 md:h-48 md:-my-10 transition-all duration-500">
                            <div className="relative">
                                <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full animate-pulse" />
                                <Image
                                    src="/logo-transparent.png"
                                    alt="Mascot"
                                    width={160}
                                    height={160}
                                    className="relative z-10 drop-shadow-2xl w-24 h-24 md:w-40 md:h-40 object-contain rotate-[-10deg] group-hover:rotate-0 transition-transform duration-300"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Daily Claim - Integrated seamlessly */}
                    {(!stats?.lastDailyClaim || new Date(stats.lastDailyClaim).toDateString() !== new Date().toDateString()) && (
                        <div className="mt-6 md:mt-8">
                            <button
                                onClick={handleClaim}
                                className="w-full md:w-auto md:min-w-[340px] relative px-6 py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl font-black text-white shadow-xl shadow-orange-500/20 hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-98 transition-all overflow-hidden group/btn"
                            >
                                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20 mix-blend-overlay" />
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000 ease-in-out" />

                                <div className="relative flex items-center justify-between gap-6">
                                    <div className="flex items-center gap-3">
                                        <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                                            <span className="text-lg">🎁</span>
                                        </div>
                                        <div className="text-left">
                                            <div className="text-[10px] uppercase tracking-widest font-bold opacity-90">Daily Reward</div>
                                            <div className="text-sm font-bold opacity-75">Available Now</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 bg-white/20 px-3 py-1.5 rounded-lg text-sm font-bold backdrop-blur-md whitespace-nowrap">
                                        Claim <span className="ml-1">→</span>
                                    </div>
                                </div>
                            </button>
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
