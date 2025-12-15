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
import Image from 'next/image';

import { LANGUAGES } from '@/constants/languages';
import { useUserStats } from '@/hooks/useUserStats';
import LanguageDropdown from '@/components/ui/LanguageDropdown';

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

            {/* Language Selection */}
            <div className="w-full md:w-auto z-30 relative">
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

                {/* Leaderboard Card */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform" />
                    <div className="relative z-10 flex flex-col items-center text-center">
                        <span className="text-4xl mb-4 p-3 bg-indigo-50 rounded-2xl">🏆</span>
                        <h3 className="font-bold text-gray-800 text-lg">Leaderboard</h3>
                        <p className="text-gray-500 text-sm mb-6 mt-2">Compete with others and show off your streak!</p>
                        <button
                            onClick={() => router.push('/leaderboard')}
                            className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors w-full shadow-lg shadow-indigo-200"
                        >
                            View Ranking
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
