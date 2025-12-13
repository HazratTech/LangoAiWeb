'use client';

import { API_URL, API_KEY } from '@/lib/config';

import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/dashboard/StatCard';
import LearningMap from '@/components/dashboard/LearningMap';
import { Flame, Star, BookOpen, Trophy, Target, Zap, Map } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

import { LANGUAGES } from '@/constants/languages';
import { useUserStats } from '@/hooks/useUserStats';

export default function DashboardPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();

    // Moved hooks to top level
    const [lessons, setLessons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLanguage, setSelectedLanguage] = useState(stats?.targetLanguage || 'Spanish');
    const [timeLeft, setTimeLeft] = useState<string>('');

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
        </div>
    );
}
