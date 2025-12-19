'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { User, Save, Zap, Globe, MessageSquare, Timer } from 'lucide-react';
import { toast } from 'sonner';
import LanguageSelector from '@/components/profile/LanguageSelector';

import SubscriptionCancelModal from '@/components/ui/SubscriptionCancelModal';
import CancelSwitchModal from '@/components/ui/CancelSwitchModal';
import { API_URL, API_KEY } from '@/lib/config';

import { useRewardedAd } from '@/hooks/useRewardedAd';
import { useUserStats } from '@/hooks/useUserStats';
import Link from 'next/link';
import Script from 'next/script';

export default function ProfilePage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();
    const [profile, setProfile] = useState<any>(null);
    const [displayName, setDisplayName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [isSwitchCancelModalOpen, setIsSwitchCancelModalOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [copySuccess, setCopySuccess] = useState('');

    useEffect(() => {
        if (user) {
            fetchStats();
        }
    }, [user]);

    const fetchStats = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/stats`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                // "Display name should take from onboarding (data.displayName) and if ... then user google account first name"
                setDisplayName(data.displayName || user?.firstName || '');
            }
        } catch (e) { console.error(e); }
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage('');
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, 'x-api-key': API_KEY },
                body: JSON.stringify({ displayName })
            });
            if (res.ok) {
                toast.success('Agent Identity updated successfully!');
                fetchStats();
            } else toast.error('Failed to update identity.');
        } catch (err) { console.error(err); toast.error("An error occurred."); } finally { setIsSaving(false); }
    };

    const copyReferral = () => {
        const link = `https://langos.top/invite/${user?.id?.slice(0, 8)}`;
        navigator.clipboard.writeText(link);
        toast.success("Referral data copied to clipboard!");
        setCopySuccess('Copied!');
        setTimeout(() => setCopySuccess(''), 2000);
    };

    if (!profile) return (
        <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-950 text-indigo-500 font-mono animate-pulse">
            INITIALIZING AGENT PROFILE...
        </div>
    );

    return (
        <div className="min-h-full pb-20 bg-slate-50 dark:bg-slate-950">
            {/* Header / Hero */}
            <div className="relative bg-slate-900 border-b border-slate-800 pt-10 pb-24 overflow-hidden">
                <div className="absolute inset-0 bg-[#0f172a] opacity-90" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
                {/* Decorative Grid */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
                <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-indigo-500/10 to-transparent" />
                <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-indigo-500/10 to-transparent" />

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
                                <span className={`px-4 py-1.5 rounded-lg border text-xs font-bold uppercase tracking-widest ${profile.tier === 'Free'
                                    ? 'bg-slate-800 border-slate-700 text-slate-400'
                                    : 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                                    }`}>
                                    {profile.tier === 'Free' ? 'Free Plan' : (profile.tier === 'Tier1' ? 'Standard Plan' : 'Pro Plan')}
                                </span>
                                <span className="px-4 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                                    <Zap className="w-3 h-3" />
                                    {profile.currentStreak || 0} Day Streak
                                </span>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="hidden md:block text-right">
                            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-4 rounded-2xl">
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Resource Balance</p>
                                <p className="text-3xl font-black text-white flex items-center justify-end gap-2">
                                    <span className="text-indigo-400 text-xl">💎</span> {Number(profile.tokens).toFixed(2)}
                                </p>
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
                    {/* Settings Column */}
                    <div className="xl:col-span-2 space-y-6">
                        {/* Personal Details */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xl">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                                    <User className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Operative Settings</h2>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Codename (Display Name)</label>
                                    <input
                                        type="text"
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        className="w-full px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold focus:border-indigo-500 focus:ring-0 transition-all outline-none"
                                        placeholder="Enter agent codename"
                                    />
                                    <p className="mt-2 text-xs text-slate-400">This name will be visible on the leaderboard and mission reports.</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                                fetchStats();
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
                                                fetchStats();
                                            }}
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black uppercase tracking-widest shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? (
                                        <>Updating Database...</>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 group-hover:scale-110 transition-transform" /> Save Settings
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Subscription Management */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative">
                            {/* Background accent */}
                            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-full blur-3xl" />

                            <div className="flex items-center gap-4 mb-6 relative z-10">
                                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                                    <Zap className="w-6 h-6" />
                                </div>
                                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Clearance Level</h2>
                            </div>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                                <div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mb-2">Current Tier</p>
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
                                            ? 'Upgrade to Elite status for unlimited access to advanced simulation modules.'
                                            : (
                                                <>
                                                    {profile.autoRenew ? 'Next billing cycle begins ' : 'Clearance expires on '}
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
                                            Upgrade Clearance <Zap className="w-4 h-4 fill-white" />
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
                                                Switch to <strong>{profile.queuedPlanId === 'tier2' ? 'Pro Plan' : 'Standard Plan'}</strong> on {new Date(profile.queuedStartDate).toLocaleDateString()}.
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
                    </div>

                    {/* Sidebar / Extra Column */}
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
                    </div>
                </div>
            </div>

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
                        await fetchStats();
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
                date={new Date(profile.queuedStartDate).toLocaleDateString()}
                onConfirm={async () => {
                    try {
                        const token = await getToken();
                        const res = await fetch(`${API_URL}/api/payment/cancel-queued`, {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                        });
                        if (res.ok) {
                            toast.success("Scheduled change cancelled.");
                            fetchStats();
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
