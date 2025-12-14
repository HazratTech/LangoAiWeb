'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { User, Save, Zap, Globe, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import LanguageSelector from '@/components/profile/LanguageSelector';

import SubscriptionCancelModal from '@/components/ui/SubscriptionCancelModal';
import { API_URL, API_KEY } from '@/lib/config';

import { useUserStats } from '@/hooks/useUserStats';
import Link from 'next/link';
import Script from 'next/script';

export default function ProfilePage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats(); // Use global stats
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [profile, setProfile] = useState<any>(null);
    const [displayName, setDisplayName] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [loading, setLoading] = useState(false); // For cancel action
    const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [watchingAd, setWatchingAd] = useState(false);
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
                setDisplayName(data.displayName || '');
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
                toast.success('Profile updated successfully!');
                fetchStats();
            } else toast.error('Failed to update profile.');
        } catch (err) { console.error(err); toast.error("An error occurred."); } finally { setIsSaving(false); }
    };

    const handleWatchAd = async () => {
        if (watchingAd) return;
        setWatchingAd(true);
        // Simulate 3s Ad
        setTimeout(async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/user/ad-reward`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                const data = await res.json();
                if (res.status === 200) {
                    toast.success(`🎉 ${data.message}`);
                    refreshStats();
                } else {
                    toast.error(`⚠️ ${data.error}`);
                }
            } catch (error) {
                console.error("Claim Error:", error);
                toast.error("Failed to claim reward.");
            } finally {
                setWatchingAd(false);
            }
        }, 3000);
    };

    const copyReferral = () => {
        const link = `https://langos.top/invite/${user?.id?.slice(0, 8)}`; // Mock link
        navigator.clipboard.writeText(link);
        toast.success("Referral link copied!");
    };

    if (!profile) return (
        <div className="flex justify-center items-center h-96 text-indigo-400">Loading Profile...</div>
    );

    return (
        <>
            <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8">
                {/* Header Section */}
                <div className="relative bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 rounded-3xl p-8 border border-indigo-500/30 shadow-2xl overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100"></div>
                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                        <div className="p-1 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-full shadow-lg shadow-purple-500/20">
                            <div className="bg-gray-900 p-1 rounded-full">
                                <img src={user?.imageUrl} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-gray-900" />
                            </div>
                        </div>
                        <div className="text-center md:text-left">
                            <h1 className="text-3xl font-extrabold text-white mb-2">{profile.displayName || "Explorer"}</h1>
                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-sm font-bold">
                                    {profile.tier === 'Free' ? 'Novice Wizard' : (profile.tier === 'Tier1' ? 'Archmage 🌟' : 'Apprentice 🔮')}
                                </span>
                                <span className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-200 text-sm font-bold">
                                    🔥 {profile.currentStreak || 0} Day Streak
                                </span>
                            </div>
                        </div>
                        <div className="ml-auto hidden md:block">
                            <div className="text-right">
                                <p className="text-indigo-300 text-sm font-medium uppercase tracking-wider">Total Gems</p>
                                <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-indigo-200">
                                    💎 {profile.tokens}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* AdSense Placement */}
                {/* AdSense Placement - Free Only */}
                {profile.tier === 'Free' && (
                    <div className="w-full text-center my-4 overflow-hidden rounded-xl border border-gray-100 shadow-sm bg-white p-4">
                        <p className="text-xs text-gray-400 mb-2 uppercase tracking-widest">Sponsored</p>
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Settings Column */}
                    {/* Settings Column */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Personal Details */}
                        <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 border border-white/50 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <User className="w-6 h-6 text-indigo-600" />
                                <h2 className="text-xl font-bold text-gray-800">Personalize</h2>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Display Name</label>
                                    <input
                                        type="text"
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                            <Globe className="w-5 h-5 text-indigo-500" />
                                            Target Language
                                        </h2>
                                        <LanguageSelector
                                            currentLang={stats?.targetLanguage || 'Spanish'}
                                            field="targetLanguage"
                                            onUpdate={async () => {
                                                await user?.reload();
                                                await refreshStats(); // Sync Global & Dashboard
                                                fetchStats(); // Update Local Profile View
                                            }}
                                        />
                                    </div>

                                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                            <MessageSquare className="w-5 h-5 text-indigo-500" />
                                            Native Language
                                        </h2>
                                        <LanguageSelector
                                            currentLang={stats?.nativeLanguage || 'English'}
                                            field="nativeLanguage"
                                            onUpdate={async () => {
                                                await user?.reload();
                                                await refreshStats(); // Sync Global & Dashboard
                                                fetchStats(); // Update Local Profile View
                                            }}
                                        />
                                    </div>
                                </div>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="w-full py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Save Profile'}
                                </button>
                                {message && <p className="text-center text-sm font-medium text-green-600">{message}</p>}
                            </div>
                        </div>

                        {/* Subscription Management */}
                        <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 border border-white/50 shadow-sm relative overflow-visible">
                            <div className="flex items-center gap-3 mb-6 relative z-10">
                                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                                    <Zap className="w-5 h-5" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-800">My Plan</h2>
                            </div>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                                <div>
                                    <p className="text-sm text-gray-500 font-medium mb-1">Current Tier</p>
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-2xl font-black text-gray-900">
                                            {profile.tier === 'Free' ? 'Novice Wizard' : (profile.tier === 'Tier1' ? 'Archmage' : 'Apprentice')}
                                        </h3>
                                        {profile.tier !== 'Free' && (
                                            <span className={`text-xs font-bold px-2 py-1 rounded-full border ${profile.autoRenew ? 'bg-green-100 text-green-700 border-green-200' : 'bg-yellow-100 text-yellow-700 border-yellow-200'}`}>
                                                {profile.autoRenew ? 'Active' : 'Expiring'}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-2">
                                        {profile.tier === 'Free'
                                            ? 'Upgrade to unlock advanced AI features.'
                                            : (
                                                <>
                                                    {profile.autoRenew ? 'Renews on ' : 'Expires on '}
                                                    <span className="font-bold text-gray-700">
                                                        {profile.subscriptionEndDate ? new Date(profile.subscriptionEndDate).toLocaleDateString() : 'Unknown'}
                                                    </span>
                                                </>
                                            )}
                                    </p>
                                </div>

                                <div className="flex gap-3 w-full md:w-auto isolate">
                                    {profile.tier === 'Free' ? (
                                        <a href="/pricing" className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all flex-1 md:flex-none text-center cursor-pointer relative z-20">
                                            Upgrade Now 🚀
                                        </a>
                                    ) : (
                                        <div className="flex gap-3 w-full">
                                            {profile.autoRenew ? (
                                                <>
                                                    <a href="/pricing" className="bg-indigo-50 text-indigo-700 border border-indigo-200 px-4 py-3 rounded-xl font-bold hover:bg-indigo-100 transition-colors flex-1 text-center text-sm flex items-center justify-center cursor-pointer relative z-20">
                                                        Change Plan
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            console.log("CLICKED CANCEL RENEWAL");
                                                            setIsCancelModalOpen(true);
                                                        }}
                                                        className="bg-red-50 text-red-600 border border-red-200 px-4 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors flex-1 text-center text-sm cursor-pointer relative z-[9999]"
                                                    >
                                                        Cancel Renewal
                                                    </button>
                                                </>
                                            ) : (
                                                <a href="/pricing" className="bg-green-50 text-green-700 border border-green-200 px-6 py-3 rounded-xl font-bold hover:bg-green-100 transition-colors flex-1 text-center text-sm flex items-center justify-center cursor-pointer relative z-20">
                                                    Resubscribe 🔄
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Earn Gems Column */}
                    <div className="space-y-6">
                        {profile.tier === 'Free' && (
                            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                    <Zap className="w-24 h-24" />
                                </div>
                                <h3 className="text-lg font-bold mb-1">Need more Gems?</h3>
                                <p className="text-yellow-100 text-sm mb-4">Watch a short ad to recharge your magic.</p>
                                <button
                                    onClick={handleWatchAd}
                                    disabled={watchingAd}
                                    className="w-full py-3 bg-white/20 backdrop-blur-md rounded-xl font-bold border border-white/30 hover:bg-white/30 transition-all flex items-center justify-center gap-2"
                                >
                                    {watchingAd ? (
                                        <>⏳ Watching...</>
                                    ) : (
                                        <>📺  Watch Ad (+5 💎)</>
                                    )}
                                </button>
                            </div>
                        )}

                        <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">Invite Friends</h3>
                            <p className="text-gray-500 text-sm mb-4">Earn 50 Gems for every wizard who joins!</p>
                            <div className="flex gap-2">
                                <div className="flex-1 bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-600 truncate font-mono">
                                    langos.top/invite/{user?.id?.slice(0, 8)}
                                </div>
                                <button
                                    onClick={copyReferral}
                                    className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg font-bold text-sm hover:bg-indigo-200 transition-colors"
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
                        const res = await fetch(`${API_URL}/api/payment/cancel`, {
                            method: 'POST',
                            headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                        });
                        if (res.ok) {
                            await fetchStats(); // Refetch to update UI
                        } else {
                            throw new Error('Failed to cancel');
                        }
                    } catch (e) {
                        console.error(e);
                        toast.error("Failed to cancel subscription. Please try again.");
                        throw e;
                    }
                }}
                expiryDate={profile.subscriptionEndDate}
            />
        </>
    );
}
