'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { useUser, useClerk, useAuth } from '@clerk/nextjs';
import { Mail, Github, Chrome, Trash2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { API_URL } from '@/lib/config';

export default function SettingsAccountPage() {
    const { user } = useUser();
    const { signOut } = useClerk();
    const { getToken } = useAuth();
    const [deleteConfirmation, setDeleteConfirmation] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    if (!user) return (
        <div className="h-48 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const handleDeleteAccount = async () => {
        if (deleteConfirmation !== 'DELETE') return;

        setIsDeleting(true);
        try {
            // 1. Delete user data from our backend
            const token = await getToken();
            if (token) {
                const res = await fetch(`${API_URL}/api/user`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!res.ok) {
                    throw new Error('Failed to delete user data from server');
                }
            }

            // 2. Delete user authentication from Clerk
            await user.delete();
            toast.success('Account deleted successfully.');
            await signOut();
            window.location.href = '/';
        } catch (error) {
            console.error(error);
            toast.error('Failed to delete account. Please try again.');
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Account Security</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Manage your login methods and account data.</p>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            {/* Email Section */}
            <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Mail className="w-4 h-4 text-indigo-500" />
                    Email Address
                </h3>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-slate-700 dark:text-slate-300 font-mono text-sm">
                            {user.primaryEmailAddress?.emailAddress}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                            Use Clerk User Profile to change email.
                        </p>
                    </div>
                </div>
            </div>

            {/* Connected Accounts */}
            <div className="bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    Connected Identities
                </h3>
                <div className="space-y-3">
                    {user.externalAccounts.map((account) => (
                        <div key={account.id} className="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                            <div className="flex items-center gap-3">
                                {account.provider === 'google' || account.verification?.strategy === 'oauth_google' ? <Chrome className="w-5 h-5 text-slate-600" /> : <Github className="w-5 h-5 text-slate-600" />}
                                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 capitalize">
                                    {account.provider || account.verification?.strategy?.replace('oauth_', '')}
                                </span>
                            </div>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-md">
                                CONNECTED
                            </span>
                        </div>
                    ))}
                    {user.externalAccounts.length === 0 && (
                        <p className="text-sm text-slate-500 italic">No external accounts linked.</p>
                    )}
                </div>
            </div>

            {/* Danger Zone */}
            <div className="rounded-2xl p-6 border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/20">
                <h3 className="text-sm font-bold text-red-600 dark:text-red-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Danger Zone
                </h3>
                <div className="text-sm text-slate-600 dark:text-slate-400 mb-6 space-y-2">
                    <p>Deleting your account is <b className="text-red-500">permanent</b>.</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>All progress and stats will be lost immediately.</li>
                        <li>Any active <b>subscriptions will be cancelled</b> automatically.</li>
                        <li>This action cannot be undone.</li>
                    </ul>
                </div>

                <div className="space-y-4">
                    <label className="block text-xs font-bold text-slate-500 uppercase">
                        Type <span className="text-red-500 user-select-all">DELETE</span> to confirm
                    </label>
                    <div className="flex flex-col md:flex-row gap-4">
                        <input
                            type="text"
                            value={deleteConfirmation}
                            onChange={(e) => setDeleteConfirmation(e.target.value)}
                            placeholder="DELETE"
                            className="w-full md:flex-1 px-4 py-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-bold focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all placeholder:text-slate-300"
                        />
                        <button
                            disabled={deleteConfirmation !== 'DELETE' || isDeleting}
                            onClick={handleDeleteAccount}
                            className="w-full md:w-auto px-6 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            <Trash2 className="w-4 h-4" />
                            {isDeleting ? 'Deleting...' : 'Delete Account'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
