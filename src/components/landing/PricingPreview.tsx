'use client';

import { Check, Zap, ArrowRight, Shield } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';

export default function PricingPreview() {
    const { isSignedIn } = useAuth();

    return (
        <section id="pricing" className="py-24 bg-slate-50 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                        Simple, Transparent Pricing.
                    </h2>
                    <p className="text-xl text-slate-600 leading-relaxed">
                        Start for free, upgrade when you're ready to master fluency.
                        <br className="hidden md:block" />
                        <span className="font-bold text-indigo-600"> No hidden fees. Cancel anytime.</span>
                    </p>
                </div>

                <div className="flex justify-center max-w-lg mx-auto">
                    {/* Free Plan Teaser */}
                    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm hover:border-indigo-100 transition-all flex flex-col w-full relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />

                        <div className="mb-6 relative">
                            <h3 className="text-xl font-bold text-slate-900">Start for Free</h3>
                            <div className="mt-4 flex items-baseline text-slate-900">
                                <span className="text-4xl font-black tracking-tight">Free</span>
                                <span className="ml-1 text-xl font-semibold text-slate-500">/ forever</span>
                            </div>
                            <p className="text-slate-500 mt-4 font-medium">Experience the power of AI tutoring with zero commitment.</p>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1 relative">
                            {[
                                "25 Gems / Month",
                                "Basic AI Voices",
                                "Daily Streak Rewards",
                                "Ad-Supported Experience"
                            ].map((feature, i) => (
                                <li key={i} className="flex items-start gap-3 text-slate-600">
                                    <div className="mt-0.5 w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 stroke-[3]" />
                                    </div>
                                    <span className="font-medium">{feature}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="relative">
                            <Link href="/pricing" className="w-full">
                                <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2">
                                    See Full Pricing & Plans
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </Link>
                            <p className="text-center text-xs text-slate-400 mt-3">
                                Looking for more? Check out our Pro tier.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
