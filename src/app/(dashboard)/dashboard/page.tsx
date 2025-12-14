'use client';

import { API_URL, API_KEY } from '@/lib/config';

import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import LearningMap from '@/components/dashboard/LearningMap';
import { Flame, Star, BookOpen, Trophy, Target, Zap, Map, Copy, Video, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

import { LANGUAGES } from '@/constants/languages';
import { useUserStats } from '@/hooks/useUserStats';

import { useRewardedAd } from '@/hooks/useRewardedAd';

export default function DashboardPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();

    const { showAd: handleWatchAd, isAdLoading: isWatchingAd } = useRewardedAd(refreshStats);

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



    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Welcome back, {user?.firstName || 'Scholar'}! 👋
                    </h1>
                    <p className="text-gray-500 mt-1">Ready to continue your language journey?</p>
                </div>
                {(!stats?.lastDailyClaim || new Date(stats.lastDailyClaim).toDateString() !== new Date().toDateString()) && (
                    <button
                        onClick={handleClaim}
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-2 rounded-full font-bold shadow-lg hover:scale-105 transition-transform flex items-center gap-2"
                    >
                        <span>🎁</span> Claim Daily Gift
                    </button>
                )}
            </div>

            {/* Language Tabs */}
            {/* Added 'px-4' or 'pl-2' to prevent cutting off the first item's scale effect */}
            <div className="flex gap-2 overflow-x-auto py-4 px-2 no-scrollbar -mx-2">
                {LANGUAGES.slice().sort((a, b) => {
                    if (a.code === selectedLanguage) return -1;
                    if (b.code === selectedLanguage) return 1;
                    return 0; // Keep original order for others
                }).map(lang => (
                    <button
                        key={lang.code}
                        onClick={async () => {
                            setSelectedLanguage(lang.code);
                            // Persist to profile
                            try {
                                const token = await getToken();
                                await fetch(`${API_URL}/api/user/profile`, {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        Authorization: `Bearer ${token}`,
                                        'x-api-key': API_KEY
                                    },
                                    body: JSON.stringify({ targetLanguage: lang.code })
                                });
                                await refreshStats(); // Sync Global State
                            } catch (e) { console.error("Failed to sync language", e); }
                        }}
                        className={`
                                flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all whitespace-nowrap
                                ${selectedLanguage === lang.code
                                ? 'bg-indigo-600 text-white shadow-md transform scale-105'
                                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-100'}
                            `}
                    >
                        <span className="text-xl">{lang.flag}</span>
                        <span>{lang.label}</span>
                    </button>
                ))}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={<Flame className="text-orange-500" />} label="Generate Lesson" value="New" subValue="Random Topic" color="bg-orange-50" />
                <StatCard icon={<Trophy className="text-yellow-500" />} label="Total XP" value={stats?.xp || 0} subValue="Level 5" color="bg-yellow-50" />
                <StatCard icon={<Target className="text-blue-500" />} label="Lessons" value={stats?.lessonsCompleted || 0} subValue="Completed" color="bg-blue-50" />
                <StatCard icon={<Zap className="text-purple-500" />} label="Streak" value={stats?.currentStreak || 0} subValue="Days" color="bg-purple-50" />
            </div>

            {/* Learning Map */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 min-h-[500px]">
                <h2 className="text-xl font-bold text-gray-800 mb-8 flex items-center gap-2">
                    <Map className="w-5 h-5 text-indigo-500" />
                    Your Learning Path ({selectedLanguage})
                </h2>

                {loading ? (
                    <div className="text-center py-20 text-gray-400">Loading your adventure...</div>
                ) : (
                    <LearningMap
                        lessons={lessons}
                        currentLanguage={selectedLanguage}
                        onRefresh={() => fetchLessons(selectedLanguage)}
                        nextLessonTitle={stats?.languageProgress?.[selectedLanguage]?.currentUnit === undefined ? "Start Course" : "Next Lesson"}
                    />
                )}
            </div>

            {/* Earn Gems Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Referral Card */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                                <Users className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-gray-800 text-lg">Invite Friends</h3>
                        </div>
                        <p className="text-gray-500 text-sm mb-6">Earn <span className="text-purple-600 font-bold">20 Gems</span> for every friend who joins!</p>

                        <div className="bg-gray-50 p-3 rounded-xl flex items-center justify-between border border-gray-200 mb-6">
                            <code className="font-mono font-bold text-gray-700 tracking-wider">
                                {stats?.referralCode || 'Generating...'}
                            </code>
                            <button onClick={handleCopyCode} className="text-gray-400 hover:text-purple-600 transition-colors">
                                <Copy className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={referralInput}
                                onChange={(e) => setReferralInput(e.target.value)}
                                placeholder="Have a code?"
                                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                            <button
                                onClick={handleRedeemReferral}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-md transition-all"
                            >
                                Claim
                            </button>
                        </div>
                    </div>
                </div>

                {/* Ad Card */}
                {stats?.tier === 'Free' && (
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600">
                                    <Video className="w-6 h-6" />
                                </div>
                                <h3 className="font-bold text-gray-800 text-lg">Watch & Earn</h3>
                            </div>
                            <p className="text-gray-500 text-sm mb-6">Watch a short video to earn <span className="text-indigo-600 font-bold">10 Gems</span> instantly.</p>

                            <div className="flex items-center justify-between bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 mb-6">
                                <span className="text-sm font-medium text-gray-600">Daily Limit</span>
                                <div className="flex items-center gap-1 font-bold text-indigo-600">
                                    <span>{stats?.dailyAdCount || 0}</span>
                                    <span className="text-gray-400">/</span>
                                    <span>5</span>
                                </div>
                            </div>

                            <button
                                onClick={handleWatchAd}
                                disabled={isWatchingAd || (stats?.dailyAdCount || 0) >= 5}
                                className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition-all flex items-center justify-center gap-2
                                    ${isWatchingAd ? 'bg-gray-400 cursor-wait' :
                                        (stats?.dailyAdCount || 0) >= 5 ? 'bg-gray-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-[1.02]'
                                    }`}
                            >
                                {isWatchingAd ? (
                                    <>
                                        <span className="animate-spin">⏳</span> Watching...
                                    </>
                                ) : (
                                    <>
                                        <Video className="w-4 h-4" /> Watch Video
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
