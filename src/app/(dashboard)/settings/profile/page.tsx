'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { User, Save, Globe, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useUserStats } from '@/hooks/useUserStats';
import { API_URL, API_KEY } from '@/lib/config';
import LanguageSelector from '@/components/profile/LanguageSelector';

export default function SettingsProfilePage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();

    const [displayName, setDisplayName] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (stats) {
            setDisplayName(stats.displayName || user?.firstName || '');
        }
    }, [stats, user]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'x-api-key': API_KEY },
                body: JSON.stringify({ displayName })
            });
            if (res.ok) {
                toast.success('Profile updated successfully!');
                refreshStats();
            } else toast.error('Failed to update profile.');
        } catch (err) { console.error(err); toast.error("An error occurred."); } finally { setIsSaving(false); }
    };

    if (!stats) return (
        <div className="flex justify-center items-center h-48">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Edit Profile</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Update your public profile information and learning details.</p>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Display Name</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <User className="w-5 h-5 text-slate-400" />
                        </div>
                        <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full pl-12 pr-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-0 transition-all outline-none"
                            placeholder="Enter your display name"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2 uppercase tracking-wider">
                            <Globe className="w-4 h-4 text-indigo-500" />
                            Target Language
                        </h2>
                        <LanguageSelector
                            currentLang={stats?.targetLanguage || 'Spanish'}
                            field="targetLanguage"
                            onUpdate={async () => {
                                await user?.reload();
                                await refreshStats();
                            }}
                        />
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2 uppercase tracking-wider">
                            <MessageSquare className="w-4 h-4 text-emerald-500" />
                            Native Language
                        </h2>
                        <LanguageSelector
                            currentLang={stats?.nativeLanguage || 'English'}
                            field="nativeLanguage"
                            onUpdate={async () => {
                                await user?.reload();
                                await refreshStats();
                            }}
                        />
                    </div>
                </div>

                <div className="pt-4">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="w-full md:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isSaving ? (
                            <>Saving...</>
                        ) : (
                            <>
                                <Save className="w-4 h-4 group-hover:scale-110 transition-transform" /> Save Changes
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
