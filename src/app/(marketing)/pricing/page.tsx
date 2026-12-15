'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { API_URL, API_KEY } from '@/lib/config';
import { useRouter } from 'next/navigation';
import { Check, Zap, Loader2, Shield, HelpCircle, Timer, Calendar, Globe, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import Script from 'next/script';
import { useUserStats } from '@/hooks/useUserStats';
import Image from 'next/image';
import { toast } from 'sonner';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function PricingPage() {
    const { getToken, userId } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();
    const [pricing, setPricing] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('monthly');
    const [downgradeWarning, setDowngradeWarning] = useState(false);
    const [switchModal, setSwitchModal] = useState<any>(null);
    const [paypalPaymentPlan, setPaypalPaymentPlan] = useState<any>(null);

    const [paypalClientId, setPaypalClientId] = useState(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || null);
    const router = useRouter();

    useEffect(() => {
        fetchPricing();

        const fetchKeys = async () => {
            try {
                const res = await fetch(`${API_URL}/api/payment/key`, { headers: { 'x-api-key': API_KEY } });
                if (res.ok) {
                    const data = await res.json();
                    if (data.paypalClientId) {
                        setPaypalClientId(data.paypalClientId);
                    }
                }
            } catch (e) {
                console.error("Failed to fetch runtime keys", e);
            }
        };
        fetchKeys();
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

        const hasActiveTime = stats?.subscriptionEndDate && new Date(stats.subscriptionEndDate) > new Date();
        const isActiveStatus = ['active', 'cancelled'].includes(stats?.subscriptionStatus || '');

        if (hasActiveTime && isActiveStatus && !force && !immediate && !switchModal) {
            setSwitchModal(plan);
            return;
        }

        if (processing) return;
        setProcessing(true);

        if (pricing?.currency === 'USD' || (pricing?.code && pricing.code !== 'IN')) {
            setProcessing(false);
            setPaypalPaymentPlan({ ...plan, immediatePreference: immediate });
            return;
        }

        try {
            const token = await getToken();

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
                    immediate: immediate
                })
            });

            if (!orderRes.ok) {
                const errData = await orderRes.json();
                throw new Error(errData.error || errData.message || "Failed to create order");
            }
            const order = await orderRes.json();

            let keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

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
                toast.error("System Error: Payment configuration missing. Please contact support.");
                setProcessing(false);
                return;
            }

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
                                razorpay_subscription_id: response.razorpay_subscription_id,
                                planTokens: plan.tokens,
                                planName: plan.name
                            })
                        });

                        if (verifyRes.ok) {
                            const data = await verifyRes.json();
                            if (data.action === 'queued') {
                                toast.success(`Subscription Scheduled! Starts on ${new Date(data.startTime).toLocaleDateString()}`);
                            } else {
                                toast.success(`Welcome to ${plan.name}! Full access unlocked.`);
                            }
                            await refreshStats();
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
                                <Image src="/logo.png" alt="Langos AI" fill className="object-cover rounded-lg" sizes="36px" />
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
                        {/* Header Section */}
                        <div className="text-center space-y-5 mb-14">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full">
                                <Sparkles className="w-4 h-4 text-indigo-600" />
                                <span className="text-xs font-bold uppercase tracking-wide">
                                    Simple, Transparent Pricing
                                </span>
                            </div>

                            <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight">
                                Invest in Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600">Fluency.</span>
                            </h1>

                            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                                Start free with daily guided practice. Upgrade to Pro for unlimited AI voice conversations, instant pronunciation coaching, and rapid conversational fluency.
                            </p>

                            {/* Trust Pill Bar */}
                            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-700 shadow-xs">
                                    <Shield className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>7-Day Risk-Free Trial on Pro</span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-700 shadow-xs">
                                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>Cancel Anytime in 1 Click</span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-700 shadow-xs">
                                    <Globe className="w-3.5 h-3.5 text-slate-500" />
                                    <span>{pricing?.region || 'Global'} Pricing ({pricing?.currency || 'USD'})</span>
                                </div>
                            </div>

                            {/* Billing Interval Toggle (Monthly vs Annual - Save 40%) */}
                            <div className="flex items-center justify-center gap-3 pt-6 pb-2">
                                <div className="bg-slate-200/80 p-1.5 rounded-full flex items-center border border-slate-300/50 shadow-inner">
                                    <button
                                        type="button"
                                        onClick={() => setBillingInterval('monthly')}
                                        className={`px-5 py-2 rounded-full text-xs md:text-sm font-bold transition-all cursor-pointer ${
                                            billingInterval === 'monthly'
                                                ? 'bg-white text-slate-900 shadow-md shadow-slate-900/10'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                        Monthly Billing
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setBillingInterval('annual')}
                                        className={`px-5 py-2 rounded-full text-xs md:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                                            billingInterval === 'annual'
                                                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25'
                                                : 'text-slate-600 hover:text-slate-900'
                                        }`}
                                    >
                                        <span>Annual Billing</span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                            billingInterval === 'annual'
                                                ? 'bg-emerald-400 text-emerald-950'
                                                : 'bg-emerald-100 text-emerald-700'
                                        }`}>
                                            SAVE 40%
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Pricing Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
                            {/* Free Plan */}
                            <PricingCard
                                title="Free Learner"
                                price="Free"
                                subPrice="/ forever"
                                desc="Everything you need to build a daily language habit."
                                valueBadge="Daily Practice Access"
                                features={[
                                    "Daily Core Lessons & Unit 1 Access",
                                    "Interactive Pronunciation Scorer",
                                    "Spaced Repetition (SRS) Flashcards",
                                    "Real-time Grammar & Spelling Check",
                                    "Daily Streak & Fluency Tracker"
                                ]}
                                color="bg-white border-slate-200 hover:border-slate-300"
                                btnColor="bg-slate-100 hover:bg-slate-200 text-slate-900"
                                btnText={userId && (!stats?.tier || stats.tier === 'Free') ? "Current Plan" : "Start Free"}
                                onBuy={() => router.push(userId ? '/dashboard' : '/sign-up')}
                                disabled={userId && (!stats?.tier || stats.tier === 'Free')}
                                delay="delay-100"
                            />

                            {/* Dynamic Plans (Standard & Pro) */}
                            {pricing?.plans
                                .filter((plan: any) => plan.interval === billingInterval || (!plan.interval && billingInterval === 'monthly'))
                                .map((plan: any) => {
                                    const isSubActive = stats?.subscriptionStatus === 'active';
                                    const isPro = plan.id === 'pro' || plan.id === 'pro-annual';
                                    const isStandard = plan.id === 'standard' || plan.id === 'standard-annual';
                                    let isCurrentPlan = false;
                                    if (userId && stats?.tier === 'Tier1' && isStandard && isSubActive) isCurrentPlan = true;
                                    if (userId && stats?.tier === 'Tier2' && isPro && isSubActive) isCurrentPlan = true;

                                    const displayAmount = plan.displayAmount || (plan.amount / 100).toFixed(2);
                                    const displaySymbol = pricing.symbol;
                                    const hasPendingSwitch = !!stats?.queuedSubscriptionId;

                                    return (
                                        <PricingCard
                                            key={plan.id}
                                            title={isPro ? "Langos Pro" : "Langos Standard"}
                                            price={`${displaySymbol}${displayAmount}`}
                                            subPrice={plan.interval === 'annual' ? '/mo (billed annually)' : '/mo'}
                                            desc={isPro
                                                ? "Total language immersion with 2,500+ monthly AI credits and voice coaching."
                                                : "For consistent learners building active conversational fluency."}
                                            valueBadge={isPro ? "2,500+ AI Practice Credits Included" : "500 AI Practice Credits Included"}
                                            features={isPro ? [
                                                "2,500+ Monthly AI Practice Credits (~80-100 full sessions)",
                                                "Unlimited AI Voice Tutor & Real-Life Roleplays",
                                                "All Languages & All CEFR Levels (A1–C2)",
                                                "Real-time Phonetic Pronunciation & Accent Coach",
                                                "Smart Spaced Repetition (SRS) Flashcard Retention",
                                                "Ultra-Realistic Native Neural Voices (Zero Distortion)",
                                                "Streak Freeze Protection & Zero Ad Interruptions"
                                            ] : [
                                                "500 Monthly AI Practice Credits (~20-25 full sessions)",
                                                "Unlimited Guided Lessons across all Units",
                                                "Contextual Grammar & Syntax Explanations",
                                                "Spaced Repetition (SRS) Vocabulary Bank",
                                                "Ad-Free Learning Experience"
                                            ]}
                                            highlight={isPro}
                                            color={isPro
                                                ? "bg-white border-2 border-indigo-600 shadow-2xl shadow-indigo-500/10 scale-100 md:scale-[1.03] z-10"
                                                : "bg-white border-slate-200 hover:border-indigo-100"}
                                            btnColor={
                                                hasPendingSwitch
                                                    ? "bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed"
                                                    : (isCurrentPlan
                                                        ? "bg-green-100 text-green-700 border border-green-200 cursor-default"
                                                        : (isPro
                                                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg hover:shadow-indigo-500/25 text-white"
                                                            : "bg-slate-900 hover:bg-slate-800 text-white"))
                                            }
                                            btnText={
                                                processing ? "Processing..." :
                                                    (hasPendingSwitch ? "Pending Switch" :
                                                        (!userId ? (isPro ? "Start 7-Day Free Trial" : "Get Started") :
                                                            (isCurrentPlan ? "Active Plan" :
                                                                (userId && !isSubActive && ((isPro && stats?.tier === 'Tier2') || (isStandard && stats?.tier === 'Tier1'))
                                                                    ? "Renew Subscription"
                                                                    : (isPro ? "Start 7-Day Free Trial" : "Upgrade to Standard")))))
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
                                            delay={isPro ? "delay-300" : "delay-200"}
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

                        {/* Security, Trust & Guarantee Badges */}
                        <div className="mt-20 pt-10 border-t border-slate-200 max-w-4xl mx-auto space-y-6 text-center">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col items-center gap-1.5">
                                    <Shield className="w-5 h-5 text-emerald-500" />
                                    <span className="font-bold text-xs text-slate-800">256-Bit SSL</span>
                                    <span className="text-[10px] text-slate-500">Bank-level security</span>
                                </div>
                                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col items-center gap-1.5">
                                    <Sparkles className="w-5 h-5 text-indigo-500" />
                                    <span className="font-bold text-xs text-slate-800">Verified Gateways</span>
                                    <span className="text-[10px] text-slate-500">PayPal &amp; Razorpay</span>
                                </div>
                                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col items-center gap-1.5">
                                    <Calendar className="w-5 h-5 text-purple-500" />
                                    <span className="font-bold text-xs text-slate-800">7-Day Guarantee</span>
                                    <span className="text-[10px] text-slate-500">100% money back</span>
                                </div>
                                <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col items-center gap-1.5">
                                    <Check className="w-5 h-5 text-blue-500" />
                                    <span className="font-bold text-xs text-slate-800">1-Click Cancel</span>
                                    <span className="text-[10px] text-slate-500">Zero phone calls</span>
                                </div>
                            </div>
                            <p className="text-slate-500 text-xs max-w-md mx-auto">
                                All subscriptions are billed securely in local or global currencies. Cancel anytime directly in your profile settings.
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
                                <h3 className="text-xl font-bold text-slate-900">Switch to Standard?</h3>
                            </div>

                            {stats?.subscriptionStatus === 'cancelled' ? (
                                <>
                                    <p className="text-slate-600 mb-6 leading-relaxed">
                                        You have already cancelled your <strong className="text-indigo-600">Pro Plan</strong>, but it is active until the current billing cycle ends.
                                        We can queue the Standard Plan to start automatically after that.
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
                                        You are currently on the <strong className="text-indigo-600">Pro Plan</strong> with full voice immersion.
                                    </p>
                                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6 space-y-3">
                                        <h4 className="font-bold text-amber-800 text-sm uppercase tracking-wide">Standard plan differences:</h4>
                                        <ul className="space-y-2 text-sm text-amber-700 font-medium">
                                            <li className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                                30 minutes daily voice limit
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                                Standard AI voices
                                            </li>
                                        </ul>
                                    </div>
                                </>
                            )}

                            <div className="space-y-4">
                                {stats?.subscriptionStatus === 'active' && (
                                    <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100">
                                        <strong>Notice:</strong> To change your plan, manage your subscription in Billing settings.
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
                                        Go to Billing Settings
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
                {paypalPaymentPlan && (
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
                                Proceed with PayPal to subscribe to <strong>{paypalPaymentPlan.name}</strong>.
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

                                                if (!res.ok) throw new Error(json.error);
                                                if (!json.paypalPlanId) throw new Error("Plan ID missing from server response");

                                                return actions.subscription.create({
                                                    plan_id: json.paypalPlanId,
                                                    start_time: json.startTime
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
                                                    toast.success(`Subscription Active! Welcome to ${paypalPaymentPlan.name}.`);
                                                    refreshStats();
                                                    router.push('/dashboard');
                                                    setPaypalPaymentPlan(null);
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
                )}

                {/* Plan Switch Modal */}
                {switchModal && (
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
                                        handlePurchase(plan, true, false);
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
                                        handlePurchase(plan, true, true);
                                    }}
                                    className="w-full p-4 rounded-xl border-2 border-transparent bg-indigo-50 hover:bg-indigo-100 text-left transition-all group"
                                >
                                    <div className="flex items-center gap-3 mb-1">
                                        <Zap className="w-5 h-5 text-indigo-600" />
                                        <span className="font-bold text-indigo-950">Switch Immediately</span>
                                    </div>
                                    <p className="text-sm text-indigo-800/80 pl-8">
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
                )}

                <Script src="https://checkout.razorpay.com/v1/checkout.js" />
            </div>
        </>
    );
}

// Pricing Card Component
function PricingCard({
    title,
    price,
    subPrice,
    desc,
    valueBadge,
    features,
    highlight,
    color,
    btnColor,
    btnText,
    onBuy,
    disabled,
    delay,
    showCancelAnytime
}: any) {
    return (
        <div className={`p-8 rounded-3xl border flex flex-col justify-between relative transition-all duration-300 ${delay} ${color} ${disabled && !highlight ? 'opacity-85' : ''}`}>
            {highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold px-4 py-1 rounded-full text-xs uppercase tracking-wider shadow-md shadow-indigo-500/20 flex items-center gap-1.5 whitespace-nowrap">
                    <Sparkles className="w-3.5 h-3.5 fill-white" /> Most Popular • 7-Day Free Trial
                </div>
            )}

            <div>
                <div className="mb-6">
                    <h3 className="text-xl font-bold text-slate-900">{title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{desc}</p>
                </div>

                <div className="mb-4">
                    <div className="flex items-baseline">
                        <div className="text-4xl font-black text-slate-900 tracking-tight">
                            {price}
                        </div>
                        <span className="text-base text-slate-500 font-medium ml-1.5">{subPrice}</span>
                    </div>
                </div>

                {valueBadge && (
                    <div className="flex items-center gap-2 text-indigo-700 font-bold mb-7 bg-indigo-50/80 w-fit px-3 py-1.5 rounded-xl border border-indigo-100/70 text-xs">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                        {valueBadge}
                    </div>
                )}

                <ul className="space-y-3.5 mb-8">
                    {features.map((f: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 text-slate-700 text-sm font-medium">
                            <div className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${highlight ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                                <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                            <span>{f}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <button
                    onClick={onBuy}
                    disabled={disabled}
                    className={`w-full py-4 rounded-2xl font-bold text-sm shadow-md transition-all ${btnColor} ${disabled ? 'cursor-not-allowed opacity-70' : 'hover:-translate-y-0.5 active:scale-98 cursor-pointer'}`}
                >
                    {btnText}
                </button>

                {showCancelAnytime && !disabled && (
                    <div className="flex items-center justify-center gap-1.5 mt-3 group cursor-default">
                        <Shield className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                        <p className="text-xs text-center text-slate-400 font-semibold group-hover:text-slate-600 transition-colors">
                            No commitment. Cancel anytime.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
