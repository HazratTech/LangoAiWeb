'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useSessionList, useUser, useSession } from '@clerk/nextjs';
import { Laptop, Smartphone, Globe, Clock, LogOut, AlertTriangle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useUserStats } from '@/hooks/useUserStats';

export default function SettingsSecurityPage() {
    const { isLoaded, sessions } = useSessionList();
    const { session: currentSession } = useSession();
    const { user } = useUser();
    const { stats } = useUserStats();

    // Device Limits
    const getLimit = () => {
        if (!stats) return 1; // Default safe
        if (stats.tier === 'Tier3' || stats.tier === 'Tier2') return 4;
        if (stats.tier === 'Tier1') return 2;
        return 1; // Free
    };

    const limit = getLimit();
    const activeCount = sessions?.length || 0;
    const isOverLimit = activeCount > limit;

    const handleRevoke = async (sessionId: string) => {
        try {
            const session = sessions?.find(s => s.id === sessionId);
            if (session) {
                await session.end();
                toast.success("Device logged out successfully.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to revoke session.");
        }
    };

    if (!isLoaded || !stats) return (
        <div className="flex justify-center items-center h-48">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Security & Devices</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Manage your active sessions and login security.</p>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            {/* Limit Banner */}
            <div className={`
                rounded-2xl p-4 border flex items-center gap-4
                ${isOverLimit
                    ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-300'
                    : (activeCount === limit ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-900/30 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-300')}
            `}>
                <div className={`p-2 rounded-lg ${isOverLimit ? 'bg-red-100 dark:bg-red-900/30' : (activeCount === limit ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30')}`}>
                    {isOverLimit ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider">Device Compliance</h3>
                    <p className="text-xs opacity-90">
                        You are using <strong>{activeCount}</strong> of <strong>{limit}</strong> allowed devices for your {stats.tier === 'Free' ? 'Free' : (stats.tier === 'Tier1' ? 'Standard' : 'Pro')} Plan.
                        {isOverLimit && " Please remove extra devices to avoid account suspension."}
                    </p>
                </div>
            </div>

            {/* Session List */}
            <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Active Sessions</h3>

                {sessions?.map((session) => {
                    const isCurrent = currentSession?.id === session.id;
                    return <SessionCard key={session.id} session={session} isCurrent={isCurrent} onRevoke={() => handleRevoke(session.id)} />;
                })}
            </div>
        </div>
    );
}

function SessionCard({ session, isCurrent, onRevoke }: { session: any, isCurrent: boolean, onRevoke: () => void }) {
    // Determine icon based on user agent (simplified heuristic)
    const isMobile = /mobile|android|iphone|ipad/i.test(session.latestActivity?.userAgent || '');
    const browser = session.latestActivity?.browserName || 'Unknown Browser';
    const os = session.latestActivity?.deviceType || session.latestActivity?.osName || 'Unknown OS';
    const lastActive = new Date(session.lastActiveAt).toLocaleString();

    return (
        <div className={`flex flex-col lg:flex-row items-start lg:items-center justify-between p-4 rounded-2xl border ${isCurrent ? 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-900/30 shadow-sm' : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'}`}>
            <div className="flex items-start gap-4 mb-4 md:mb-0">
                <div className={`p-3 rounded-xl border ${isCurrent ? 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-900/30' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'}`}>
                    {isMobile ? <Smartphone className={`w-6 h-6 ${isCurrent ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`} /> : <Laptop className={`w-6 h-6 ${isCurrent ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`} />}
                </div>
                <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {browser} on {os}
                        {isCurrent && <span className="bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">This Device</span>}
                    </h4>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-slate-500 font-mono">
                        <span className="flex items-center gap-1">
                            <Globe className="w-3 h-3" /> {session.latestActivity?.ipAddress}
                        </span>
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {lastActive}
                        </span>
                    </div>
                </div>
            </div>

            <button
                onClick={onRevoke}
                className="w-full md:w-auto px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg text-xs font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2"
            >
                <LogOut className="w-3 h-3" />
                Logout Device
            </button>
        </div>
    )
}
