'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { Zap, Timer } from 'lucide-react';
import { toast } from 'sonner';
import { useUserStats } from '@/hooks/useUserStats';
import { API_URL, API_KEY } from '@/lib/config';
import SubscriptionCancelModal from '@/components/ui/SubscriptionCancelModal';
import CancelSwitchModal from '@/components/ui/CancelSwitchModal';
import { BillingHistory } from '@/components/ui/BillingHistory';

export default function SettingsBillingPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats: profile, refetch: refreshStats } = useUserStats();

    // Modals
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [isSwitchCancelModalOpen, setIsSwitchCancelModalOpen] = useState(false);

    if (!profile) return (
        <div className="flex justify-center items-center h-48">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Subscription & Billing</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Manage your subscription plan and view payment history.</p>
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            {/* Subscription Management */}
            <div className="rounded-3xl p-6 md:p-8 border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50/50 dark:bg-indigo-900/10 relative overflow-hidden">
                <div className="flex items-center gap-4 mb-6 relative z-10">
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                        <Zap className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Current Plan</h3>
                </div>

                <div className="flex flex-col lg:flex-row items-center justify-between gap-6 relative z-10 bg-white dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                                {profile.tier === 'Free' ? 'Free Plan' : (profile.tier === 'Tier1' ? 'Standard Plan' : 'Pro Plan')}
                            </h3>
                            {profile.tier !== 'Free' && (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${profile.autoRenew ? 'bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-300'}`}>
                                    {profile.autoRenew ? 'Active' : 'Expiring'}
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                            {profile.tier === 'Free'
                                ? 'Upgrade to Pro for unlimited AI voice conversations and all CEFR learning modules.'
                                : (
                                    <>
                                        {profile.autoRenew ? 'Next billing cycle begins ' : 'Subscription expires on '}
                                        <span className="font-bold text-slate-700 dark:text-slate-200">
                                            {profile.subscriptionEndDate ? new Date(profile.subscriptionEndDate).toLocaleDateString() : 'Unknown'}
                                        </span>
                                    </>
                                )}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
                        {profile.tier === 'Free' ? (
                            <a href="/pricing" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-500 shadow-lg shadow-indigo-500/30 transition-all text-center flex items-center justify-center gap-2">
                                Upgrade Plan <Zap className="w-4 h-4 fill-white" />
                            </a>
                        ) : (
                            <>
                                {profile.autoRenew ? (
                                    <>
                                        <a href="/pricing" className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-4 py-3 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm text-center">
                                            Change Plan
                                        </a>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setIsCancelModalOpen(true);
                                            }}
                                            className="bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30 px-4 py-3 rounded-xl font-bold hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors text-sm"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <a href="/pricing" className="bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/30 px-6 py-3 rounded-xl font-bold hover:bg-green-100 dark:hover:bg-green-900/20 transition-colors text-center">
                                        Renew Access
                                    </a>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Scheduled Change UI */}
                {profile.queuedSubscriptionId && (
                    <div className="mt-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg">
                                <Timer className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wide">
                                    Scheduled Switch
                                </h4>
                                <p className="text-xs text-amber-700 dark:text-amber-400">
                                    Switch to <strong>{profile.queuedPlanId === 'tier2' ? 'Pro Plan' : 'Standard Plan'}</strong> on {profile.queuedStartDate ? new Date(profile.queuedStartDate).toLocaleDateString() : 'Pending'}.
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsSwitchCancelModalOpen(true)}
                            className="text-xs font-bold text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 underline decoration-2 underline-offset-2 transition-colors"
                        >
                            Cancel Switch
                        </button>
                    </div>
                )}
            </div>

            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />

            {/* Billing History Section */}
            <div>
                <div className="flex items-center gap-4 mb-6">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">Payment History</h3>
                </div>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
                    <BillingHistory />
                </div>
            </div>

            {/* Modals */}
            <SubscriptionCancelModal
                isOpen={isCancelModalOpen}
                onClose={() => setIsCancelModalOpen(false)}
                onConfirm={async () => {
                    try {
                        const token = await getToken();
                        await fetch(`${API_URL}/api/payment/cancel`, {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                        });
                        await refreshStats();
                    } catch (e) {
                        toast.error("Cancellation failed.");
                    }
                }}
                expiryDate={profile.subscriptionEndDate}
            />

            <CancelSwitchModal
                isOpen={isSwitchCancelModalOpen}
                onClose={() => setIsSwitchCancelModalOpen(false)}
                currentPlanName={profile.tier === 'Tier2' ? 'Pro Plan' : (profile.tier === 'Tier1' ? 'Standard Plan' : 'Free Plan')}
                targetPlanName={profile.queuedPlanId === 'tier2' ? 'Pro Plan' : 'Standard Plan'}
                date={profile.queuedStartDate ? new Date(profile.queuedStartDate).toLocaleDateString() : ''}
                onConfirm={async () => {
                    try {
                        const token = await getToken();
                        const res = await fetch(`${API_URL}/api/payment/cancel-queued`, {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                        });
                        if (res.ok) {
                            toast.success("Scheduled change cancelled.");
                            refreshStats();
                        } else {
                            toast.error("Failed to cancel schedule.");
                        }
                    } catch (e) {
                        toast.error("Error cancelling schedule.");
                    }
                }}
            />
        </div>
    );
}
