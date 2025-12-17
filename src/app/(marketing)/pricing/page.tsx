'use client';

import { API_URL, API_KEY } from '@/lib/config';
import { useRouter } from 'next/navigation';
import { Check, Zap, Loader2, Star, Shield, HelpCircle, Timer, Flame, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import Script from 'next/script';
import { useUserStats } from '@/hooks/useUserStats';
import Image from 'next/image';
import Link from 'next/link';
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
    const [timeLeft, setTimeLeft] = useState({ hours: 11, minutes: 59, seconds: 59 });

    const router = useRouter();

    useEffect(() => {
        fetchPricing();

        // Fake Countdown Timer logic (resets every 12 hours)
        const timer = setInterval(() => {
            const now = new Date();
            const end = new Date();
            end.setHours(23, 59, 59, 999); // End of day

            // Or just a simple countdown for demo effect
            setTimeLeft(prev => {
                if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
                if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
                if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
                return { hours: 12, minutes: 0, seconds: 0 }; // Reset
            });
        }, 1000);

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
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white pb-20">
            {/* Background Gradients */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-r from-indigo-100 via-purple-100 to-cyan-50 rounded-[100%] opacity-60 blur-3xl -z-10 pointer-events-none" />

            {/* Navbar */}
            <nav className="fixed w-full z-50 transition-all duration-300 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-3 cursor-pointer group" onClick={() => router.push('/')}>
                        <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                            <img src="/logo.png" alt="Lango" className="w-full h-full object-cover rounded-lg" />
                        </div>
                        <span className="font-black text-xl tracking-tight text-slate-900">Langos</span>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors flex items-center gap-2"
                    >
                        &larr; Back to Dashboard
                    </button>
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
                        <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-2xl p-1 shadow-lg shadow-red-500/30">
                            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Timer className="w-5 h-5 animate-pulse" />
                                    <span className="font-bold text-sm uppercase tracking-wide">Sale Ends Soon</span>
                                </div>
                                <div className="font-mono font-black text-xl tracking-widest">
                                    {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="text-center space-y-6 mb-16">
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-red-50 border border-red-100 text-red-600 rounded-full mb-4 animate-fade-in-up">
                            <Flame className="w-4 h-4 fill-current animate-bounce" />
                            <span className="text-xs font-bold uppercase tracking-wide">Winter Flash Sale • Extended</span>
                        </div>

                        <h1 className="text-4xl md:text-7xl font-extrabold text-slate-900 tracking-tight animate-fade-in-up delay-100">
                            Lock in your <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-orange-600 to-amber-500">Language Fluency.</span>
                        </h1>
                        <p className="text-xl text-slate-500 max-w-2xl mx-auto animate-fade-in-up delay-200">
                            Prices are going up soon. Grab the limited-time <strong>60% discount</strong> while it lasts.
                            <br />
                            <span className="text-sm mt-4 block text-slate-400 font-medium">
                                Pricing for <span className="text-slate-700 font-bold">{pricing?.region || 'Global'}</span>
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
                            // Correct Mapping: Tier1 = Standard, Tier2 = Pro
                            if (userId && stats?.tier === 'Tier1' && plan.id === 'standard') isCurrentPlan = true;
                            if (userId && stats?.tier === 'Tier2' && plan.id === 'pro') isCurrentPlan = true;

                            const isPro = plan.id === 'pro';

                            // Fake Urgency Math
                            const realPrice = plan.amount / 100;
                            const fakeMultiplier = 2.5; // 2.5x markup
                            const fakeOriginal = (realPrice * fakeMultiplier).toFixed(2);
                            const discountPercent = Math.round((1 - (1 / fakeMultiplier)) * 100);

                            return (
                                <PricingCard
                                    key={plan.id}
                                    title={plan.name}
                                    price={`${pricing.symbol}${realPrice.toFixed(2)}`}
                                    originalPrice={`${pricing.symbol}${fakeOriginal}`}
                                    discount={`${discountPercent}% OFF`}
                                    subPrice={pricing.currency === 'INR' ? '/mo' : ''}
                                    tokens={`${plan.tokens} Gems`}
                                    desc={isPro ? "For serious learners." : "Everything in Free, plus:"}
                                    features={isPro ? [
                                        "1,500 Gems / Month",
                                        "Ultra-Realistic AI Voices",
                                        "Unlimited Speaking Practice",
                                        "Early Access Features"
                                    ] : [
                                        "300 Gems / Month",
                                        "Ad-Free Experience",
                                        "Standard AI Voices",
                                        "Advanced Progress Stats"
                                    ]}
                                    highlight={isPro}
                                    color={isPro
                                        ? "bg-white border-red-100 shadow-2xl shadow-red-500/10 scale-105 md:-translate-y-4 z-10 ring-1 ring-red-100"
                                        : "bg-white border-slate-200 hover:border-indigo-100"}
                                    btnColor={isCurrentPlan
                                        ? "bg-green-100 text-green-700 border border-green-200 cursor-default"
                                        : (isPro
                                            ? "bg-gradient-to-r from-red-600 to-orange-600 hover:shadow-lg hover:shadow-red-500/30 text-white"
                                            : "bg-slate-900 hover:bg-slate-800 text-white")}
                                    btnText={
                                        processing ? "Processing..." :
                                            (!userId ? "Get Started" :
                                                (isCurrentPlan ? "Active Plan" : (plan.id === 'standard' && stats?.tier !== 'Tier1' ? "Upgrade Now" : "Go Pro")))
                                    }
                                    onBuy={() => !isCurrentPlan && handlePurchase(plan)}
                                    disabled={processing || isCurrentPlan}
                                    delay={isPro ? "delay-500" : "delay-400"}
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
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />
        </div >
    );
}

function PricingCard({ title, price, originalPrice, discount, subPrice, tokens, features, highlight, color, btnColor, btnText, onBuy, disabled, desc, delay }: any) {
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

            <button
                onClick={onBuy}
                disabled={disabled}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-md transition-all ${btnColor} ${disabled ? 'cursor-not-allowed opacity-70' : 'hover:-translate-y-1 active:scale-95'}`}
            >
                {btnText}
            </button>


        </div>
    );
}
