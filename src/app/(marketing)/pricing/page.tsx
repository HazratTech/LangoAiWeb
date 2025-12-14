'use client';

import { API_URL, API_KEY } from '@/lib/config';
import { useRouter } from 'next/navigation';
import { Check, Zap, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import Script from 'next/script';
import { useUserStats } from '@/hooks/useUserStats';
import Image from 'next/image';
import { toast } from 'sonner';

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function PricingPage() {
    const { getToken, userId } = useAuth();
    const { user } = useUser();
    const { stats } = useUserStats();
    const [pricing, setPricing] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const router = useRouter();

    useEffect(() => {
        fetchPricing();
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

    const handlePurchase = async (plan: any) => {
        if (!userId) {
            router.push('/sign-up');
            return;
        }

        if (processing) return;
        setProcessing(true);

        try {
            const token = await getToken();

            // 1. Create Order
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
                    currency: pricing.currency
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

            const options = {
                key: keyId,
                amount: order.amount,
                currency: order.currency,
                name: "Langos AI",
                description: `Upgrade to ${plan.name}`,
                order_id: order.id,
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
                                planTokens: plan.tokens,
                                planName: plan.name
                            })
                        });

                        if (verifyRes.ok) {
                            toast.success(`🎉 Success! Added ${plan.tokens} Gems.`);
                            window.location.href = '/dashboard';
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
        <div className="min-h-screen bg-slate-900 font-sans text-white">
            {/* Navbar */}
            <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push('/')}>
                        <Image
                            src="/logo.png"
                            alt="Langos Logo"
                            width={32}
                            height={32}
                            className="rounded-lg shadow-lg shadow-indigo-500/20"
                        />
                        <span className="font-bold text-xl tracking-tight text-white">Langos</span>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="text-sm font-semibold text-slate-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                        &larr; Back to Dashboard
                    </button>
                </div>
            </nav>

            {loading ? (
                <div className="flex justify-center items-center h-[80vh]">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
            ) : (
                <main className="max-w-6xl mx-auto px-6 py-16">
                    <div className="text-center space-y-4 mb-16">
                        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
                            Choose Your Magic Plan 🪄
                        </h1>
                        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                            Unlock your full potential with an AI tutor that knows no bounds.
                            <br />
                            <span className="text-sm mt-2 block opacity-70">
                                Pricing for <span className="font-bold text-white">{pricing?.region || 'Global'}</span>
                            </span>
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Free Plan */}
                        <PricingCard
                            title="Novice Wizard"
                            price="Free"
                            tokens="25 Gems"
                            features={[
                                "Access to AI Tutor",
                                "Basic Lesson Generation",
                                "Daily Rewards",
                                "Limited History"
                            ]}
                            color="bg-slate-800/50 border-slate-700 hover:border-slate-600"
                            btnColor="bg-slate-700 hover:bg-slate-600 text-white"
                            btnText={userId && (!stats?.tier || stats.tier === 'Free') ? "Current Plan" : "Basic Access"}
                            disabled
                        />

                        {/* Dynamic Plans */}
                        {pricing?.plans.map((plan: any) => {
                            // Fix: Ensure user is logged in before checking tier
                            let isCurrentPlan = false;
                            // Tier 1 = Pro, Tier 2 = Standard
                            if (userId && stats?.tier === 'Tier1' && plan.id === 'pro') isCurrentPlan = true;
                            if (userId && stats?.tier === 'Tier2' && plan.id === 'standard') isCurrentPlan = true;
                            // Handle upgrade path: if Tier2 (Standard) and looking at Pro, it's not current.

                            return (
                                <PricingCard
                                    key={plan.id}
                                    title={plan.name}
                                    price={`${pricing.symbol}${(plan.amount / 100).toFixed(2)}`}
                                    subPrice={pricing.currency === 'INR' ? '/mo' : ''}
                                    tokens={`${plan.tokens} Gems`}
                                    features={plan.id === 'pro' ? [
                                        "1,500 AI Interactions",
                                        "Pro Voice Mode",
                                        "Roleplay Scenarios",
                                        "Early Access Features"
                                    ] : [
                                        "300 AI Interactions",
                                        "Advanced Lessons",
                                        "Priority Support",
                                        "No Ads"
                                    ]}
                                    highlight={plan.id === 'pro'}
                                    color={plan.id === 'pro'
                                        ? "bg-gradient-to-b from-slate-800 to-slate-900 border-indigo-500/50 shadow-2xl shadow-indigo-500/10 scale-105 z-10"
                                        : "bg-slate-800/50 border-slate-700 h-full"}
                                    btnColor={isCurrentPlan
                                        ? "bg-green-600/20 text-green-400 border border-green-600/50 cursor-default"
                                        : (plan.id === 'pro'
                                            ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25"
                                            : "bg-slate-700 hover:bg-slate-600 text-white")}
                                    btnText={
                                        processing ? "Processing..." :
                                            (!userId ? "Get Started" :
                                                (isCurrentPlan ? "Active Plan" : (plan.id === 'standard' && stats?.tier !== 'Tier1' ? "Upgrade Now" : "Go Pro")))
                                    }
                                    onBuy={() => !isCurrentPlan && handlePurchase(plan)}
                                    // Disable only if processing or already active. Logged out users can click to sign up.
                                    disabled={processing || isCurrentPlan}
                                />
                            );
                        })}
                    </div>

                    <div className="text-center mt-16 pt-8 border-t border-slate-800">
                        <p className="text-slate-500 text-sm flex items-center justify-center gap-2">
                            Secure payments processed by <img src="https://razorpay.com/assets/razorpay-glyph.svg" className="w-4 h-4 invert opacity-50" alt="Razorpay" /> Razorpay
                        </p>
                    </div>
                </main>
            )}
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
        </div >
    );
}

function PricingCard({ title, price, subPrice, tokens, features, highlight, color, btnColor, btnText, onBuy, disabled }: any) {
    return (
        <div className={`p-8 rounded-3xl border flex flex-col relative transition-all duration-300 ${color} ${disabled ? 'opacity-75' : ''}`}>
            {highlight && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white font-bold px-4 py-1 rounded-full text-xs uppercase tracking-widest shadow-lg shadow-indigo-500/50">
                    Most Popular
                </div>
            )}
            <h3 className="text-lg font-bold text-slate-300 mb-2">{title}</h3>
            <div className="text-4xl font-extrabold text-white mb-1">
                {price}
                <span className="text-base text-slate-500 font-medium ml-1">{subPrice}</span>
            </div>
            <div className="flex items-center gap-2 text-cyan-400 font-bold mb-8 bg-cyan-950/30 w-fit px-3 py-1 rounded-lg border border-cyan-400/20">
                <Zap className="w-4 h-4" />
                {tokens.replace('Tokens', 'Gems')}
            </div>

            <ul className="space-y-4 mb-8 flex-1">
                {features.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-slate-300 text-sm">
                        <Check className="w-5 h-5 text-indigo-400 shrink-0" />
                        {f}
                    </li>
                ))}
            </ul>

            <button
                onClick={onBuy}
                disabled={disabled}
                className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-md transition-all ${btnColor} ${disabled ? 'cursor-not-allowed opacity-50' : 'hover:-translate-y-1'}`}
            >
                {btnText}
            </button>
        </div>
    );
}
