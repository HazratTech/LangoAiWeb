'use client';

import { API_URL, API_KEY } from '@/lib/config';

import DashboardLayout from '@/components/layout/DashboardLayout';
import { useRouter } from 'next/navigation';
import { Check, Zap, Globe, Star, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import Script from 'next/script';
import { useUserStats } from '@/hooks/useUserStats';

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function PricingPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats } = useUserStats();
    const [pricing, setPricing] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const router = useRouter(); // Import useRouter

    useEffect(() => {
        fetchPricing();
    }, []);

    // Redirect if already Premium AND Auto-Renew is ON
    useEffect(() => {
        if (!loading && stats?.tier && stats.tier !== 'Free' && stats?.autoRenew) {
            router.push('/dashboard');
        }
    }, [stats, loading, router]);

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

            if (!orderRes.ok) throw new Error("Failed to create order");
            const order = await orderRes.json();

            // 2. Open Razorpay
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_placeholder', // User needs to set this in client .env
                amount: order.amount,
                currency: order.currency,
                name: "Langos AI",
                description: `Upgrade to ${plan.name}`,
                order_id: order.id,
                handler: async function (response: any) {
                    // 3. Verify Payment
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
                            alert(`🎉 Success! Added ${plan.tokens} Gems.`);
                            // Optionally redirect or refresh user stats
                            window.location.href = '/dashboard';
                        } else {
                            alert("Payment verification failed.");
                        }
                    } catch (e) {
                        console.error(e);
                        alert("Payment verification failed.");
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

        } catch (error) {
            console.error("Purchase Error:", error);
            alert("Failed to initiate payment. Please try again.");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex justify-center items-center h-96">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Script src="https://checkout.razorpay.com/v1/checkout.js" />

            <div className="p-8 max-w-6xl mx-auto space-y-12">
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-extrabold text-gray-900">Choose Your Magic Plan 🪄</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Detected Region: <span className="font-bold text-indigo-600">{pricing?.region}</span>
                        <br />
                        <span className="text-sm">Pricing optimized for your location.</span>
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Always show Free Plan */}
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
                        color="bg-gray-50 border-gray-200"
                        btnColor="bg-gray-800 hover:bg-gray-900"
                        btnText={!stats?.tier || stats.tier === 'Free' ? "Current Plan" : "Basic Access"}
                        disabled
                    />

                    {/* Dynamic Plans */}
                    {pricing?.plans.map((plan: any) => {
                        // Determine if this is the current plan
                        // Mapping: Archmage -> Tier1, Apprentice -> Tier2
                        // This logic needs to match paymentController.ts
                        let isCurrentPlan = false;
                        if (stats?.tier === 'Tier1' && plan.id === 'archmage') isCurrentPlan = true;
                        if (stats?.tier === 'Tier2' && plan.id === 'apprentice') isCurrentPlan = true;
                        if (stats?.tier === 'Tier3' && plan.id === 'apprentice') isCurrentPlan = true; // Handling Tier3 case just in case

                        return (
                            <PricingCard
                                key={plan.id}
                                title={plan.name}
                                price={`${pricing.symbol}${(plan.amount / 100).toFixed(2)}`} // Amount is in cents/paise
                                subPrice={pricing.currency === 'INR' ? '/ month' : ''}
                                tokens={`${plan.tokens} Gems`}
                                features={plan.id === 'archmage' ? [
                                    "Unlimited Potential",
                                    "Pro Voice Mode",
                                    "Roleplay Scenarios",
                                    "Early Access Features"
                                ] : [
                                    "More AI Chat Time",
                                    "Advanced Lessons",
                                    "Priority Support",
                                    "No Ads"
                                ]}
                                highlight={plan.id === 'apprentice'}
                                color={plan.id === 'archmage' ? "bg-indigo-50 border-indigo-200" : "bg-white border-yellow-400 shadow-xl scale-105"}
                                btnColor={isCurrentPlan ? "bg-green-600 hover:bg-green-700" : (plan.id === 'archmage' ? "bg-indigo-600 hover:bg-indigo-700" : "bg-gradient-to-r from-yellow-400 to-orange-500 hover:scale-105")}
                                btnText={processing ? "Processing..." : (isCurrentPlan ? "Active Plan ✅" : (plan.id === 'apprentice' ? "Upgrade Now" : "Go Pro"))}
                                onBuy={() => !isCurrentPlan && handlePurchase(plan)}
                                disabled={processing || isCurrentPlan}
                            />
                        );
                    })}
                </div>

                <div className="text-center bg-blue-50 p-8 rounded-3xl mt-12">
                    <h3 className="text-2xl font-bold text-blue-900 mb-4 flex items-center justify-center gap-2">
                        <Globe className="w-6 h-6" />
                        Values in {pricing?.currency}
                    </h3>
                    <p className="text-blue-700">
                        Secure payments processed by Razorpay.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}

function PricingCard({ title, price, subPrice, tokens, features, highlight, color, btnColor, btnText, onBuy, disabled }: any) {
    return (
        <div className={`p-8 rounded-3xl border flex flex-col ${color} transition-all`}>
            {highlight && (
                <div className="self-center -mt-12 mb-4 bg-yellow-400 text-yellow-900 font-bold px-4 py-1 rounded-full text-sm uppercase tracking-wide">
                    Most Popular
                </div>
            )}
            <h3 className="text-2xl font-bold text-gray-800 mb-2">{title}</h3>
            <div className="text-4xl font-extrabold text-gray-900 mb-1">
                {price}
                <span className="text-lg text-gray-500 font-normal">{subPrice}</span>
            </div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold mb-6 bg-indigo-50 w-fit px-3 py-1 rounded-lg">
                <Zap className="w-4 h-4" />
                {tokens.replace('Tokens', 'Gems')}
            </div>

            <ul className="space-y-4 mb-8 flex-1">
                {features.map((f: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-gray-600">
                        <Check className="w-5 h-5 text-green-500 shrink-0" />
                        {f}
                    </li>
                ))}
            </ul>

            <button
                onClick={onBuy}
                disabled={disabled}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-transform ${btnColor} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                {btnText}
            </button>
        </div>
    );
}
