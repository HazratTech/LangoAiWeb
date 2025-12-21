'use client';

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { User, Zap, Trophy, Target, Flame, Settings } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';
import { API_URL, API_KEY } from '@/lib/config';
import Script from 'next/script';
import Link from 'next/link';

export default function ProfilePage() {
    const { user } = useUser();
    const { stats: profile } = useUserStats();

    // Copy function for referral
    const [copySuccess, setCopySuccess] = useState('');
    const copyReferral = () => {
        const link = `https://langos.top/invite/${user?.id?.slice(0, 8)}`;
        navigator.clipboard.writeText(link);
        setCopySuccess('Copied!');
        setTimeout(() => setCopySuccess(''), 2000);
    };

    if (!profile) return (
        <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-950 text-indigo-500 font-mono animate-pulse">
            LOADING AGENT PROFILE...
        </div>
    );

    return (
        <div className="min-h-full pb-20 bg-slate-50 dark:bg-slate-950">
            {/* Header / Hero */}
            <div className="relative bg-slate-900 border-b border-slate-800 pt-10 pb-24 overflow-hidden">
                {/* Mobile Settings Icon */}
                <div className="absolute top-4 right-4 z-50 md:hidden">
                    <Link href="/settings/profile" className="p-2.5 bg-white/10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-colors backdrop-blur-sm border border-white/5">
                        <Settings className="w-5 h-5" />
                    </Link>
                </div>

                <div className="absolute inset-0 bg-[#0f172a] opacity-90" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
                {/* Decorative Grid */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

                <div className="relative z-10 max-w-5xl mx-auto px-6 flex flex-col items-center md:items-start">
                    <div className="flex flex-col md:flex-row items-center gap-8 w-full text-center md:text-left">
                        {/* Avatar */}
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-slate-900 bg-slate-800 ring-2 ring-indigo-500/50 shadow-2xl">
                                <img src={user?.imageUrl} alt="Agent" className="w-full h-full object-cover" />
                            </div>
                            <div className="absolute bottom-1 right-1 bg-green-500 w-5 h-5 rounded-full border-4 border-slate-900 shadow-sm" title="Online" />
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                            <h1 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tight">
                                {profile.displayName || user?.firstName || "Agent"}
                            </h1>
                            <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-4">
                                <span className="text-slate-400 font-mono text-sm">@{user?.username || user?.firstName?.toLowerCase() || 'agent'}</span>
                                <span className="text-slate-600">•</span>
                                <span className="text-slate-400 text-sm">Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : 'Recently'}</span>
                            </div>

                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                <span className={`px-4 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-widest ${profile.tier === 'Free'
                                    ? 'bg-slate-800 border-slate-700 text-slate-400'
                                    : 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                                    }`}>
                                    {profile.tier === 'Free' ? 'Free Plan' : (profile.tier === 'Tier1' ? 'Standard Plan' : 'Pro Plan')}
                                </span>
                                <Link href="/settings/profile" className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-bold uppercase tracking-widest transition-colors">
                                    Edit Profile
                                </Link>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="hidden md:block text-right">
                            <div className="flex gap-4">
                                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-4 rounded-2xl text-center min-w-[100px]">
                                    <div className="flex justify-center mb-1"><Flame className="w-5 h-5 text-orange-500" /></div>
                                    <p className="text-2xl font-black text-white">{profile.currentStreak || 0}</p>
                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Streak</p>
                                </div>
                                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-4 rounded-2xl text-center min-w-[100px]">
                                    <div className="flex justify-center mb-1"><Zap className="w-5 h-5 text-indigo-400" /></div>
                                    <p className="text-2xl font-black text-white">{Number(profile.tokens).toFixed(0)}</p>
                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Tokens</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Details */}
            <div className="max-w-5xl mx-auto px-6 -mt-10 relative z-20 space-y-8">

                {/* AdSense Placement - Free Only */}
                {profile.tier === 'Free' && (
                    <div className="w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shadow-sm">
                        <p className="text-xs text-slate-400 mb-2 uppercase tracking-widest text-center">Sponsor Transmission</p>
                        <ins className="adsbygoogle block"
                            style={{ display: 'block' }}
                            data-ad-client="ca-pub-2489956198626091"
                            data-ad-slot="8923489234"
                            data-ad-format="auto"
                            data-full-width-responsive="true"></ins>
                        <Script id="adsense-push">
                            {`(adsbygoogle = window.adsbygoogle || []).push({});`}
                        </Script>
                    </div>
                )}

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Left Column - Stats & Achievements */}
                    <div className="xl:col-span-2 space-y-6">

                        {/* Statistics */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xl">
                            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Statistics</h2>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
                                    <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-xl">
                                        <Trophy className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-slate-900 dark:text-white">0</p>
                                        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Top Finishes</p>
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
                                    <div className="p-3 bg-emerald-100 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                                        <Target className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-black text-slate-900 dark:text-white">{profile.xp || 0} XP</p>
                                        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Total XP</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Achievements Placeholder */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xl opacity-50">
                            <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Achievements</h2>
                            <p className="text-sm text-slate-500">Coming soon...</p>
                        </div>
                    </div>

                    {/* Right Column - Friends & Invite */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-lg">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tighter">Recruitment Link</h3>
                            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl mb-4 border border-indigo-100 dark:border-indigo-900/30">
                                <p className="text-indigo-900 dark:text-indigo-200 text-sm font-medium mb-1">Spread the word</p>
                                <p className="text-indigo-600 dark:text-indigo-400 text-xs">Earn 50 Resource Tokens for every recruit.</p>
                            </div>

                            <div className="flex gap-2">
                                <div className="flex-1 bg-slate-100 dark:bg-slate-950 rounded-lg px-3 py-3 text-xs md:text-sm text-slate-600 dark:text-slate-400 truncate font-mono border border-slate-200 dark:border-slate-800">
                                    langos.top/invite/{user?.id?.slice(0, 8)}
                                </div>
                                <button
                                    onClick={copyReferral}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-xs hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-500/20"
                                >
                                    {copySuccess || "Copy"}
                                </button>
                            </div>
                        </div>

                        {/* Friends Placeholder */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-lg">
                            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-4 uppercase tracking-tighter">Friends</h3>
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full mx-auto mb-3 flex items-center justify-center">
                                    <User className="w-8 h-8 text-slate-300" />
                                </div>
                                <p className="text-sm text-slate-500">No friends yet. Invite some!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
