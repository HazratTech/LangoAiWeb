'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Bell, Mail, Calendar, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { useUserStats } from '@/hooks/useUserStats';
import { API_URL, API_KEY } from '@/lib/config';

export default function SettingsNotificationsPage() {
    const { getToken } = useAuth();
    const { stats, refetch: refreshStats } = useUserStats();

    // Local state for toggles
    const [marketing, setMarketing] = useState(true);
    const [reminders, setReminders] = useState(true);
    const [weeklyReport, setWeeklyReport] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (stats?.preferences?.notifications) {
            const prefs = stats.preferences.notifications;
            if (prefs.marketing !== undefined) setMarketing(prefs.marketing);
            if (prefs.reminders !== undefined) setReminders(prefs.reminders);
            if (prefs.weeklyReport !== undefined) setWeeklyReport(prefs.weeklyReport);
        }
    }, [stats]);

    const handleUpdate = async (key: string, value: boolean) => {
        // Optimistic Update
        if (key === 'marketing') setMarketing(value);
        if (key === 'reminders') setReminders(value);
        if (key === 'weeklyReport') setWeeklyReport(value);

        setIsSaving(true);
        try {
            const token = await getToken();
            const payload = {
                preferences: {
                    notifications: {
                        [key]: value
                    }
                }
            };

            const res = await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'x-api-key': API_KEY },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                // Silent success or small toast
                refreshStats();
            } else {
                throw new Error('Failed to update');
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to update preferences.");
            // Revert state (simplified)
            refreshStats();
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
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Notifications</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Manage how we communicate with you.</p>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            <div className="space-y-4">
                <ToggleRow
                    icon={<Calendar className="w-5 h-5 text-indigo-500" />}
                    title="Daily Practice Reminders"
                    description="Get a friendly nudge to keep your streak alive if you haven't practiced yet."
                    checked={reminders}
                    onChange={(val) => handleUpdate('reminders', val)}
                    disabled={isSaving}
                />

                <ToggleRow
                    icon={<TrendingUp className="w-5 h-5 text-emerald-500" />}
                    title="Weekly Progress Reports"
                    description="Receive a summary of your fluency score, lessons completed, and accuracy every Monday."
                    checked={weeklyReport}
                    onChange={(val) => handleUpdate('weeklyReport', val)}
                    disabled={isSaving}
                />

                <ToggleRow
                    icon={<Bell className="w-5 h-5 text-orange-500" />}
                    title="Product Updates & News"
                    description="Stay informed about new features, languages, and community events."
                    checked={marketing}
                    onChange={(val) => handleUpdate('marketing', val)}
                    disabled={isSaving}
                />
            </div>
        </div>
    );
}

function ToggleRow({ icon, title, description, checked, onChange, disabled }: { icon: React.ReactNode, title: string, description: string, checked: boolean, onChange: (val: boolean) => void, disabled: boolean }) {
    return (
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-start gap-4">
                <div className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 mt-1">
                    {icon}
                </div>
                <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">{title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[250px] md:max-w-md leading-relaxed">{description}</p>
                </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
                <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                    disabled={disabled}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
            </label>
        </div>
    );
}
