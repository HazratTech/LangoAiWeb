'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { Eye, EyeOff, Lock, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useUserStats } from '@/hooks/useUserStats';
import { API_URL, API_KEY, APP_URL } from '@/lib/config';

export default function SettingsPrivacyPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();

    const [isPublic, setIsPublic] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (stats) {
            // Default to true if undefined
            setIsPublic(stats.isPublic !== undefined ? stats.isPublic : true);
        }
    }, [stats]);

    const handleToggle = async (newState: boolean) => {
        setIsPublic(newState); // Optimistic Update
        setIsSaving(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'x-api-key': API_KEY },
                body: JSON.stringify({ isPublic: newState })
            });

            if (res.ok) {
                toast.success(`Profile is now ${newState ? 'Public' : 'Private'}`);
                refreshStats();
            } else {
                throw new Error('Failed to update');
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to update privacy settings.");
            setIsPublic(!newState); // Revert
        } finally {
            setIsSaving(false);
        }
    };

    if (!stats) return (
        <div className="h-48 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Privacy & Visibility</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Control who can see your profile and progress.</p>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            <div className={`
                relative overflow-hidden rounded-3xl p-6 md:p-8 border transition-all duration-300
                ${isPublic
                    ? 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/30'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'}
            `}>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-start gap-4">
                        <div className={`
                            p-3 rounded-2xl transition-colors
                            ${isPublic ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}
                        `}>
                            {isPublic ? <Globe className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-1">
                                {isPublic ? 'Public Profile' : 'Private Profile'}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
                                {isPublic
                                    ? "Your profile, stats, and achievements are visible to other users. You appear on public leaderboards."
                                    : "Only you can see your profile. You are hidden from all leaderboards and search results."}
                            </p>
                        </div>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={isPublic}
                            onChange={(e) => handleToggle(e.target.checked)}
                            disabled={isSaving}
                        />
                        <div className="w-14 h-7 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                    </label>
                </div>
            </div>

            {/* Public URL Preview */}
            <div className={`transition-opacity duration-300 ${isPublic ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3 uppercase tracking-wider">Public Profile Link</h3>
                <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-100 dark:bg-slate-900 p-4 rounded-xl font-mono text-sm text-slate-600 dark:text-slate-400 truncate border border-slate-200 dark:border-slate-800">
                        {APP_URL}/user/{user?.username || user?.id?.slice(0, 8)}
                    </div>
                </div>
            </div>
        </div>
    );
}
