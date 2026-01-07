'use client';

import { API_URL, API_KEY } from '@/lib/config';
import { useRouter } from 'next/navigation';
import { Check, Zap, Loader2, Star, Shield, HelpCircle, Timer, Flame, TrendingUp, Calendar, Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import Script from 'next/script';
import { useUserStats } from '@/hooks/useUserStats';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Pricing | Langos AI - Affordable AI Language Learning',
    description: 'Choose the perfect plan for your language learning journey. Start free with 25 Gems/month or go Pro with 1,500 Gems. Regional pricing available. Cancel anytime.',
    keywords: ['Langos Pricing', 'AI Language Tutor Cost', 'Language Learning Subscription', 'Free Language App', 'Pro Plan'],
    openGraph: {
        title: 'Langos AI Pricing - Start Learning for Free',
        description: 'Flexible pricing for every learner. Free tier available. Upgrade to Pro for unlimited AI conversations.',
        type: 'website',
    }
};


declare global {
    interface Window {
        Razorpay: any;
    }
}

// Global Sales Calendar Configuration
// Note: Intentionally excluding specific themes as per user request.
const SALE_EVENTS = [
    { name: "New Year's Kickoff", startMonth: 0, startDay: 1, endMonth: 0, endDay: 31, discount: 60, type: 'holiday' },
    { name: "Valentine's Special", startMonth: 1, startDay: 1, endMonth: 1, endDay: 15, discount: 55, type: 'holiday' },
    { name: "Spring Learning Drive", startMonth: 2, startDay: 1, endMonth: 4, endDay: 30, discount: 50, type: 'seasonal' },
    { name: "Summer Fluency Sale", startMonth: 5, startDay: 1, endMonth: 7, endDay: 31, discount: 55, type: 'seasonal' },
    { name: "Back to School", startMonth: 8, startDay: 1, endMonth: 9, endDay: 15, discount: 50, type: 'seasonal' },
    { name: "Halloween Spooktacular", startMonth: 9, startDay: 20, endMonth: 9, endDay: 31, discount: 60, type: 'holiday' },
    { name: "Black Friday Cyber Month", startMonth: 10, startDay: 1, endMonth: 10, endDay: 30, discount: 70, type: 'holiday' },
    { name: "Winter Holiday Special", startMonth: 11, startDay: 1, endMonth: 11, endDay: 31, discount: 60, type: 'holiday' },
];

const getSaleEvent = () => {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();

    // Default Fallback
    let event = {
        name: "Global Market Flash Sale",
        endDate: new Date(now.getFullYear(), month, day + 2), // Ends in 2 days
        discount: 50,
        type: 'flash'
    };

    // Find matching Holiday/Season
    const match = SALE_EVENTS.find(e =>
        (month > e.startMonth || (month === e.startMonth && day >= e.startDay)) &&
        (month < e.endMonth || (month === e.endMonth && day <= e.endDay))
    );

    if (match) {
        event = {
            name: match.name,
            endDate: new Date(now.getFullYear(), match.endMonth, match.endDay, 23, 59, 59),
            discount: match.discount,
            type: match.type
        };
    }

    return event;
};

export default function PricingPage() {
    const { getToken, userId } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();
    const [pricing, setPricing] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [timeLeft, setTimeLeft] = useState<{ days: number, hours: number, minutes: number, seconds: number } | null>(null);
    const [currentSale, setCurrentSale] = useState<any>(null);

    const [downgradeWarning, setDowngradeWarning] = useState(false);
    const [switchModal, setSwitchModal] = useState<any>(null); // NEW: For Immediate/Schedule Choice
    const [paypalPaymentPlan, setPaypalPaymentPlan] = useState<any>(null); // NEW: Controls PayPal Modal

    const [paypalClientId, setPaypalClientId] = useState(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || null);
    const router = useRouter();

    useEffect(() => {
        fetchPricing(); // This gets the Base Price from the backend

        // Always Fetch Runtime Keys to ensure Frontend matches Backend
        const fetchKeys = async () => {
            // Strict sync with backend
            try {
                const res = await fetch(`${API_URL}/api/payment/key`, { headers: { 'x-api-key': API_KEY } });
                if (res.ok) {
                    const data = await res.json();
                    if (data.paypalClientId) {
                        console.log("Syncing PayPal Key from Backend:", data.paypalClientId);
                        setPaypalClientId(data.paypalClientId);
                    }
                }
            } catch (e) { console.error("Failed to fetch runtime keys", e); }
        };
        fetchKeys();

        // Initialize Sale Event
        const sale = getSaleEvent();
        setCurrentSale(sale);

        // Countdown Logic
        const calculateTimeLeft = () => {
            const now = new Date();
            const diff = sale.endDate.getTime() - now.getTime();

            if (diff > 0) {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
                const minutes = Math.floor((diff / 1000 / 60) % 60);
                const seconds = Math.floor((diff / 1000) % 60);
                setTimeLeft({ days, hours, minutes, seconds });
            } else {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            }
        };

        calculateTimeLeft();
        const timer = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(timer);
    }, []);

    const fetchPricing = async () => {
        try {
            const res = await fetch(`${API_URL}/api/payment/pricing`, {
                headers: { 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setPricing(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePurchase = async (plan: any, force: boolean = false, immediate: boolean = false) => {
        if (!userId) {
            router.push('/sign-up');
            return;
        }

        // Logic to trigger Switch Modal
        // If we have active time AND this is not a 'force' call already
        const hasActiveTime = stats?.subscriptionEndDate && new Date(stats.subscriptionEndDate) > new Date();
        const isActiveStatus = ['active', 'cancelled'].includes(stats?.subscriptionStatus || '');

        // If it's a cross/upgrade/downgrade and we haven't chosen immediate yet, AND we have time left
        if (hasActiveTime && isActiveStatus && !force && !immediate && !switchModal) {
            setSwitchModal(plan);
            return;
        }

        if (processing) return;
        setProcessing(true);

        // PAYPAL INTERCEPTION
        // Robust Check: If Currency is USD OR Region is not India (and not 'IN' fallback), use PayPal
        if (pricing?.currency === 'USD' || (pricing?.code && pricing.code !== 'IN')) {
            console.log("Global/Emerging Market Detected. Switching to PayPal Flow.");
            setProcessing(false);
            setPaypalPaymentPlan({ ...plan, immediatePreference: immediate });
            return;
        }

        try {
            // Downgrade Protection (Legacy, kept just in case, but Modal handles it better)
            // if (!force && stats?.tier === 'Tier2' && plan.id === 'standard') ...

            const token = await getToken();

            // 1. Create Order / Subscription
            const orderRes = await fetch(`${API_URL}/api/payment/create-order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    planId: plan.id,
                    amount: plan.amount,
                    currency: pricing.currency,
                    immediate: immediate // Pass explicit flag
                })
            });

            if (!orderRes.ok) {
                const errData = await orderRes.json();
                throw new Error(errData.error || errData.message || "Failed to create order");
            }
            const order = await orderRes.json();

            // 2. Open Razorpay
            let keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

            // Fallback: Fetch from server if missing in client build
            if (!keyId) {
                try {
                    const keyRes = await fetch(`${API_URL}/api/payment/key`, {
                        headers: { 'x-api-key': API_KEY }
                    });
                    if (keyRes.ok) {
                        const keyData = await keyRes.json();
                        keyId = keyData.keyId;
                    }
                } catch (e) {
                    console.error("Failed to fetch fallback key", e);
                }
            }

            if (!keyId) {
                console.error("Razorpay Key ID is missing");
                toast.error("System Error: Payment configuration missing. Please contact support.");
                setProcessing(false);
                return;
            }

            // Detect Subscription vs One-Time
            const options: any = {
                key: keyId,
                name: "Langos AI",
                description: order.actionType === 'queue'
                    ? `Scheduled: Starts ${new Date(order.startAt).toLocaleDateString()}`
                    : `Upgrade to ${plan.name}`,
                handler: async function (response: any) {
                    try {
                        const verifyRes = await fetch(`${API_URL}/api/payment/verify`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                                'x-api-key': API_KEY
                            },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                razorpay_subscription_id: response.razorpay_subscription_id, // NEW
                                planTokens: plan.tokens,
                                planName: plan.name
                            })
                        });

                        if (verifyRes.ok) {
                            const data = await verifyRes.json();
                            if (data.action === 'queued') {
                                toast.success(`📅 Subscription Scheduled! Starts on ${new Date(data.startTime).toLocaleDateString()}`);
                            } else {
                                toast.success(`🎉 Subscription Active! Added ${plan.tokens} Gems.`);
                            }
                            await refreshStats(); // Refresh stats
                            router.push('/dashboard');
                        } else {
                            toast.error("Payment verification failed.");
                        }
                    } catch (e) {
                        console.error(e);
                        toast.error("Payment verification failed.");
                    }
                },
                prefill: {
                    name: user?.fullName,
                    email: user?.emailAddresses[0]?.emailAddress,
                },
                theme: {
                    color: "#4f46e5"
                }
            };

            if (order.isSubscription) {
                options.subscription_id = order.id;
                // No 'amount' or 'order_id' for subscriptions
            } else {
                options.order_id = order.id;
                options.amount = order.amount;
                options.currency = order.currency;
            }

            const rzp = new window.Razorpay(options);
            rzp.open();

        } catch (error: any) {
            console.error("Purchase Error:", error);
            toast.error(`Payment Error: ${error.message}`);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <>
            <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white pb-20">
                {/* Background Gradients */}
                <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-r from-indigo-100 via-purple-100 to-cyan-50 rounded-[100%] opacity-60 blur-3xl -z-10 pointer-events-none" />

                {/* Navbar */}
                <nav className="fixed w-full z-50 transition-all duration-300 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                    <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => router.push('/')}>
                            <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform relative">
                                <Image src="/logo.png" alt="Lango" fill className="object-cover rounded-lg" sizes="36px" />
                            </div>
                            <span className="font-black text-xl tracking-tight text-slate-900">Langos</span>
                        </div>
                        {userId && (
                            <button
                                onClick={() => router.push('/dashboard')}
                                className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-2"
                            >
                                &larr; Back to Dashboard
                            </button>
                        )}
                    </div>
                </nav>

                {loading ? (
                    <div className="flex justify-center items-center h-[80vh]">
                        <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                    </div>
                ) : (
                    <main className="max-w-7xl mx-auto px-6 pt-32 pb-16">
                        {/* Urgency Banner */}
                        <div className="max-w-lg mx-auto mb-12 animate-fade-in-up">
                            <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-2xl p-1 shadow-lg shadow-red-500/30">
                                <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Globe className="w-5 h-5 animate-pulse text-white" />
                                        <span className="font-bold text-sm uppercase tracking-wide">
                                            {currentSale?.name || "Flash Sale"}
                                        </span>
                                    </div>
                                    <div className="font-mono font-black text-xl tracking-widest tabular-nums flex items-center gap-1">
                                        <span className="text-xs font-medium opacity-70 mr-2 uppercase tracking-tight">Ends in:</span>
                                        {timeLeft && (
                                            <>
                                                {timeLeft.days > 0 && <span>{timeLeft.days}d </span>}
                                                {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="text-center space-y-6 mb-16">
                            <div className="flex flex-col items-center gap-3 animate-fade-in-up">
                                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-50 border border-red-100 text-red-600 rounded-full">
                                    <Flame className="w-4 h-4 fill-current animate-bounce" />
                                    <span className="text-xs font-bold uppercase tracking-wide">
                                        Global Market Event • {currentSale?.discount}% OFF
                                    </span>
                                </div>
                                {/* NEW: Cancel Anytime Badge - Enhanced Visibility - PRESERVED */}
                                <div className="inline-flex items-center gap-2 px-6 py-2 bg-emerald-100 border border-emerald-200 text-emerald-800 rounded-full shadow-sm shadow-emerald-500/10 hover:scale-105 transition-transform cursor-default">
                                    <Calendar className="w-4 h-4" />
                                    <span className="text-xs font-black uppercase tracking-wider">No Commitment — Cancel Anytime</span>
                                </div>
                            </div>

                            <h1 className="text-4xl md:text-7xl font-extrabold text-slate-900 tracking-tight animate-fade-in-up delay-100">
                                Lock in your <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-orange-600 to-amber-500">Language Fluency.</span>
                            </h1>
                            <p className="text-xl text-slate-500 max-w-2xl mx-auto animate-fade-in-up delay-200">
                                Global prices rising soon. Secure the <strong>{currentSale?.discount}% discount</strong> during our {currentSale?.name}.
                                <br />
                                <span className="text-sm mt-4 block text-slate-400 font-medium">
                                    Regional Pricing for <span className="text-slate-700 font-bold">{pricing?.region || 'Global Market'}</span>
                                </span>
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                            {/* Free Plan */}
                            <PricingCard
                                title="Novice Wizard"
                                price="Free"
                                tokens="25 Gems"
                                desc="Perfect for getting started."
                                features={[
                                    "Model: GPT-4o Mini",
                                    "25 Gems / Month",
                                    "Basic AI Voices",
                                    "Daily Streak Rewards",
                                    "Ad-Supported"
                                ]}
                                color="bg-white border-slate-200 hover:border-slate-300"
                                btnColor="bg-slate-100 hover:bg-slate-200 text-slate-900"
                                btnText={userId && (!stats?.tier || stats.tier === 'Free') ? "Current Plan" : "Basic Access"}
                                disabled
                                delay="delay-300"
                            />

                            {/* Dynamic Plans */}
                            {pricing?.plans.map((plan: any, index: number) => {
                                // Fix: Ensure user is logged in before checking tier
                                let isCurrentPlan = false;
                                // Check if subscription is ACTUALLY active (not cancelled)
                                const isSubActive = stats?.subscriptionStatus === 'active';

                                // Correct Mapping: Tier1 = Standard, Tier2 = Pro
                                if (userId && stats?.tier === 'Tier1' && plan.id === 'standard' && isSubActive) isCurrentPlan = true;
                                if (userId && stats?.tier === 'Tier2' && plan.id === 'pro' && isSubActive) isCurrentPlan = true;

                                const isPro = plan.id === 'pro';

                                // Dynamic Discount Logic
                                // Use displayAmount for UI if available, else fallback to standard amount
                                const displayAmount = plan.displayAmount || (plan.amount / 100).toFixed(2);
                                const displaySymbol = pricing.symbol;

                                // Calculate "Fake Original" based on the DISPLAY amount for consistency
                                // e.g. if Price is $7.17, make Original $14.34
                                const discountMultiplier = currentSale?.discount ? (100 / (100 - currentSale.discount)) : 2;
                                const fakeOriginal = (parseFloat(displayAmount) * discountMultiplier).toFixed(2);
                                const discountLabel = `${currentSale?.discount || 50}% OFF`;

                                // Pending Switch Logic
                                const hasPendingSwitch = !!stats?.queuedSubscriptionId;

                                return (
                                    <PricingCard
                                        key={plan.id}
                                        title={plan.name}
                                        price={`${displaySymbol}${displayAmount}`}
                                        originalPrice={`${displaySymbol}${fakeOriginal}`}
                                        discount={discountLabel}
                                        subPrice={'/mo'} // Removed conditional INR check, just use /mo
                                        tokens={`${plan.tokens} Gems`}
                                        features={isPro ? [
                                            "Model: GPT-4o",
                                            "Fluency Mode (Natural Chat) ✨",
                                            "1,500 Gems / Month",
                                            "Ultra-Realistic AI Voices",
                                            "Unlimited Speaking Practice",
                                            "Early Access Features"
                                        ] : [
                                            "Model: GPT-4o",
                                            "350 Gems / Month",
                                            "Ad-Free Experience",
                                            "Standard AI Voices",
                                            "Advanced Progress Stats"
                                        ]}
                                        highlight={isPro}
                                        color={isPro
                                            ? "bg-white border-red-100 shadow-2xl shadow-red-500/10 scale-105 md:-translate-y-4 z-10 ring-1 ring-red-100"
                                            : "bg-white border-slate-200 hover:border-indigo-100"}
                                        btnColor={
                                            hasPendingSwitch
                                                ? "bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed"
                                                : (isCurrentPlan
                                                    ? "bg-green-100 text-green-700 border border-green-200 cursor-default"
                                                    : (isPro
                                                        ? "bg-gradient-to-r from-red-600 to-orange-600 hover:shadow-lg hover:shadow-red-500/30 text-white"
                                                        : "bg-slate-900 hover:bg-slate-800 text-white"))
                                        }
                                        btnText={
                                            processing ? "Processing..." :
                                                (hasPendingSwitch ? "Pending Switch" :
                                                    (!userId ? "Get Started" :
                                                        (isCurrentPlan ? "Active Plan" :
                                                            (userId && !isSubActive && ((plan.id === 'pro' && stats?.tier === 'Tier2') || (plan.id === 'standard' && stats?.tier === 'Tier1'))
                                                                ? "Renew Subscription"
                                                                : (plan.id === 'standard' && stats?.tier !== 'Tier1' ? "Upgrade Now" : "Go Pro")))))
                                        }
                                        onBuy={() => {
                                            if (hasPendingSwitch) {
                                                toast.error("You have a pending plan change. Please cancel it in your Profile first.");
                                                router.push('/settings/billing');
                                                return;
                                            }
                                            if (!isCurrentPlan) handlePurchase(plan);
                                        }}
                                        disabled={processing || (isCurrentPlan && !hasPendingSwitch)}
                                        delay={isPro ? "delay-500" : "delay-400"}
                                        showCancelAnytime={true}
                                        isGlobal={pricing?.currency === 'USD'}
                                        plan={plan}
                                        userId={userId}
                                        getToken={getToken}
                                        onSuccess={() => { refreshStats(); router.push('/dashboard'); }}
                                    />
                                );
                            })}
                        </div>

                        <div className="text-center mt-20 pt-10 border-t border-slate-200 max-w-2xl mx-auto">
                            <div className="flex items-center justify-center gap-2 mb-4 text-slate-400">
                                <Shield className="w-5 h-5 text-green-500" />
                                <span className="text-sm font-medium">Secure Payment Processing</span>
                            </div>
                            <p className="text-slate-400 text-sm flex items-center justify-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
                                Powered by <img src="https://razorpay.com/assets/razorpay-glyph.svg" className="w-4 h-4 opacity-50" alt="Razorpay" /> Razorpay
                            </p>
                        </div>
                    </main>
                )}

                {/* Downgrade Warning Modal */}
                {downgradeWarning && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                            <div className="flex items-center gap-3 mb-4 text-amber-600">
                                <div className="bg-amber-100 p-2 rounded-full">
                                    <HelpCircle className="w-6 h-6 stroke-[2.5]" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Downgrade to Standard?</h3>
                            </div>

                            {stats?.subscriptionStatus === 'cancelled' ? (
                                <>
                                    <p className="text-slate-600 mb-6 leading-relaxed">
                                        You have already cancelled your <strong className="text-indigo-600">Pro Plan</strong>, but it is active until the cycle ends.
                                        We can <strong>queue the Standard Plan</strong> to start automatically after that.
                                    </p>
                                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6 space-y-3">
                                        <h4 className="font-bold text-amber-800 text-sm uppercase tracking-wide">Queue Summary:</h4>
                                        <ul className="space-y-2 text-sm text-amber-700 font-medium">
                                            <li className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                                Pro remains active until expiry.
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                                Standard plan starts automatically after.
                                            </li>
                                        </ul>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p className="text-slate-600 mb-6 leading-relaxed">
                                        You are currently on the <strong className="text-indigo-600">Pro Plan</strong> with active benefits.
                                        Downgrading now is <strong>not recommended</strong>.
                                    </p>
                                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6 space-y-3">
                                        <h4 className="font-bold text-amber-800 text-sm uppercase tracking-wide">What you will lose immediately:</h4>
                                        <ul className="space-y-2 text-sm text-amber-700 font-medium">
                                            <li className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                                1,500 Gems Limit (Drops to 300)
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                                Ultra-Realistic AI Voices
                                            </li>
                                        </ul>
                                    </div>
                                </>
                            )}

                            <div className="space-y-4">
                                {stats?.subscriptionStatus === 'active' && (
                                    <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <strong>⚠️ Important:</strong> To avoid being charged for both plans at once, please cancel your Pro subscription first.
                                    </div>
                                )}

                                {stats?.subscriptionStatus === 'cancelled' ? (
                                    <button
                                        onClick={() => {
                                            setDowngradeWarning(false);
                                            const standardPlan = pricing?.plans.find((p: any) => p.id === 'standard');
                                            if (standardPlan) handlePurchase(standardPlan, true);
                                        }}
                                        className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-200"
                                    >
                                        Schedule Switch
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => router.push('/settings/billing')}
                                        className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition shadow-lg shadow-slate-200"
                                    >
                                        Go to Billing to Cancel
                                    </button>
                                )}

                                <button
                                    onClick={() => setDowngradeWarning(false)}
                                    className="w-full py-3 text-slate-500 font-bold hover:text-slate-700 transition"
                                >
                                    Stay on Pro Plan
                                </button>
                            </div>
                        </div>
                    </div>
                )}


                {/* PayPal Payment Modal */}
                {
                    paypalPaymentPlan && (
                        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200 relative">
                                <button
                                    onClick={() => setPaypalPaymentPlan(null)}
                                    className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 transition"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>

                                <div className="flex items-center gap-3 mb-6 text-indigo-600">
                                    <div className="bg-indigo-100 p-2 rounded-full">
                                        <Shield className="w-6 h-6 stroke-[2.5]" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900">Complete Payment</h3>
                                </div>

                                <p className="text-slate-600 mb-6">
                                    Proceed with PayPal to upgrade to <strong>{paypalPaymentPlan.name}</strong>.
                                </p>

                                <div className="w-full relative z-0 min-h-[150px]">
                                    <PayPalScriptProvider options={{
                                        clientId: paypalClientId || "test",
                                        intent: "subscription",
                                        vault: true,
                                        components: "buttons"
                                    }}>
                                        <PayPalButtons
                                            style={{ shape: 'rect', color: 'gold', layout: 'vertical', label: 'subscribe' }}
                                            createSubscription={async (data, actions) => {
                                                try {
                                                    const res = await fetch(`${API_URL}/api/payment/create-paypal-sub`, {
                                                        method: 'POST',
                                                        headers: {
                                                            'Content-Type': 'application/json',
                                                            'Authorization': `Bearer ${await getToken()}`,
                                                            'x-api-key': API_KEY
                                                        },
                                                        body: JSON.stringify({
                                                            planId: paypalPaymentPlan.id,
                                                            immediate: paypalPaymentPlan.immediatePreference
                                                        })
                                                    });
                                                    const json = await res.json();
                                                    console.log("SERVER RESPONSE:", json);

                                                    if (!res.ok) throw new Error(json.error);
                                                    if (!json.paypalPlanId) throw new Error("Plan ID missing from server response");

                                                    console.log("Creating Subscription with Plan ID:", json.paypalPlanId);
                                                    if (json.startTime) console.log("Scheduling for:", json.startTime);

                                                    return actions.subscription.create({
                                                        plan_id: json.paypalPlanId,
                                                        start_time: json.startTime // Pass optional scheduled time
                                                    });
                                                } catch (e: any) {
                                                    console.error("PAYPAL CREATE SUBSCRIPTION ERROR:", e);
                                                    toast.error(`PayPal Error: ${e.message}`);
                                                    throw e;
                                                }
                                            }}
                                            onApprove={async (data, actions) => {
                                                try {
                                                    const res = await fetch(`${API_URL}/api/payment/verify-paypal-sub`, {
                                                        method: 'POST',
                                                        headers: {
                                                            'Content-Type': 'application/json',
                                                            'Authorization': `Bearer ${await getToken()}`,
                                                            'x-api-key': API_KEY
                                                        },
                                                        body: JSON.stringify({
                                                            subscriptionId: data.subscriptionID,
                                                            planId: paypalPaymentPlan.id
                                                        })
                                                    });

                                                    if (res.ok) {
                                                        toast.success(`🎉 Subscription Active! Added ${paypalPaymentPlan.tokens} Gems.`);
                                                        refreshStats();
                                                        router.push('/dashboard');
                                                        setPaypalPaymentPlan(null); // Close Modal
                                                    } else {
                                                        toast.error("Verification failed. Please contact support.");
                                                    }
                                                } catch (e) {
                                                    console.error(e);
                                                }
                                            }}
                                        />
                                    </PayPalScriptProvider>
                                </div>
                            </div>
                        </div>
                    )
                }

                {/* Plan Switch Modal */}
                {
                    switchModal && (
                        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                                <div className="flex items-center gap-3 mb-4 text-indigo-600">
                                    <div className="bg-indigo-100 p-2 rounded-full">
                                        <Timer className="w-6 h-6 stroke-[2.5]" />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900">Change Plan</h3>
                                </div>

                                <p className="text-slate-600 mb-6 leading-relaxed">
                                    You still have active days on your current plan. How would you like to switch to <strong>{switchModal.name}</strong>?
                                </p>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => {
                                            const plan = switchModal;
                                            setSwitchModal(null);
                                            handlePurchase(plan, true, false); // Schedule (Default)
                                        }}
                                        className="w-full p-4 rounded-xl border-2 border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 transition-all group text-left relative"
                                    >
                                        <div className="flex items-center gap-3 mb-1">
                                            <Calendar className="w-5 h-5 text-slate-400 group-hover:text-indigo-600" />
                                            <span className="font-bold text-slate-900">Schedule for Later</span>
                                            <span className="ml-auto text-xs font-bold uppercase tracking-wider bg-green-100 text-green-700 px-2 py-0.5 rounded">Recommended</span>
                                        </div>
                                        <p className="text-sm text-slate-500 pl-8">
                                            Start new plan automatically after your current one expires. No time lost.
                                        </p>
                                    </button>

                                    <button
                                        onClick={() => {
                                            const plan = switchModal;
                                            setSwitchModal(null);
                                            handlePurchase(plan, true, true); // Immediate
                                        }}
                                        className="w-full p-4 rounded-xl border-2 border-transparent bg-red-50 hover:bg-red-100 text-left transition-all group"
                                    >
                                        <div className="flex items-center gap-3 mb-1">
                                            <Zap className="w-5 h-5 text-red-500" />
                                            <span className="font-bold text-red-900">Switch Immediately</span>
                                        </div>
                                        <p className="text-sm text-red-700/80 pl-8">
                                            Forfeit remaining days and start new plan right now.
                                        </p>
                                    </button>
                                </div>

                                <button
                                    onClick={() => setSwitchModal(null)}
                                    className="mt-6 w-full py-3 text-slate-400 font-bold hover:text-slate-600 transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )
                }

                <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            </div >
        </>
    );
}



// Helper Component for the Button Logic
function PaymentButton({ isGlobal, plan, onRazorpayBuy, disabled, btnText, btnColor, userId, processing, onSuccess, getToken }: any) {


    return (
        <button
            onClick={onRazorpayBuy}
            disabled={disabled}
            className={`w-full py-4 rounded-2xl font-bold text-sm shadow-md transition-all ${btnColor} ${disabled ? 'cursor-not-allowed opacity-70' : 'hover:-translate-y-1 active:scale-95'}`}
        >
            {btnText}
        </button>
    );
}

function PricingCard({ title, price, originalPrice, discount, subPrice, tokens, features, highlight, color, btnColor, btnText, onBuy, disabled, desc, delay, showCancelAnytime, isGlobal, plan, userId, onSuccess, getToken }: any) {
    return (
        <div className={`p-8 rounded-3xl border flex flex-col relative transition-all duration-500 animate-fade-in-up ${delay} ${color} ${disabled && !highlight ? 'opacity-80' : ''}`}>
            {highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest shadow-lg shadow-red-500/30 flex items-center gap-1">
                    <Flame className="w-3 h-3 fill-white animate-pulse" /> Most Popular
                </div>
            )}
            {discount && (
                <div className="absolute top-4 right-4 bg-red-100 text-red-600 font-black text-xs px-2 py-1 rounded-md transform rotate-3">
                    {discount}
                </div>
            )}

            <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500 mt-1">{desc}</p>
            </div>

            <div className="mb-2">
                {originalPrice && (
                    <div className="text-slate-400 text-sm font-bold line-through ml-1 mb-1">
                        {originalPrice}
                    </div>
                )}
                <div className="flex items-baseline">
                    <div className="text-4xl font-black text-slate-900 tracking-tight">
                        {price}
                    </div>
                    <span className="text-lg text-slate-500 font-medium ml-1">{subPrice}</span>
                </div>
            </div>

            <div className="flex items-center gap-2 text-indigo-600 font-bold mb-8 bg-indigo-50 w-fit px-3 py-1.5 rounded-lg border border-indigo-100/50">
                <Zap className="w-4 h-4 fill-current" />
                {tokens.replace('Tokens', 'Gems')} Included
            </div>

            <ul className="space-y-4 mb-8 flex-1">
                {features.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-slate-600 text-sm font-medium">
                        <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${highlight ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                            <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                        {f}
                    </li>
                ))}
            </ul>

            <PaymentButton
                isGlobal={isGlobal}
                plan={plan}
                onRazorpayBuy={onBuy}
                disabled={disabled}
                btnText={btnText}
                btnColor={btnColor}
                userId={userId}
                onSuccess={onSuccess}
                getToken={getToken}
            />

            {showCancelAnytime && !disabled && (
                <div className="flex items-center justify-center gap-1.5 mt-3 group cursor-default">
                    <Shield className="w-3.5 h-3.5 text-slate-400 group-hover:text-green-500 transition-colors" />
                    <p className="text-xs text-center text-slate-400 font-semibold group-hover:text-slate-600 transition-colors">
                        No commitment. Cancel anytime.
                    </p>
                </div>
            )}

        </div>
    );
}


