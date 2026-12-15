'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { Check, ArrowRight, Shield, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';

export default function PricingPreview() {
    const { isSignedIn } = useAuth();

    return (
        <section id="pricing" className="py-24 bg-slate-50 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full mb-4">
                        <Sparkles className="w-4 h-4 text-indigo-600" />
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                            Honest &amp; Transparent Pricing
                        </span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                        Invest in Fluency. Simple Plans.
                    </h2>
                    <p className="text-lg md:text-xl text-slate-600 leading-relaxed">
                        Start free to build your daily habit. Upgrade to Pro for unlimited AI voice conversations and rapid fluency.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
                    {/* Free Plan */}
                    <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between relative hover:border-slate-300 transition-all">
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold text-slate-900">Free Learner</h3>
                                <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">
                                    Starter
                                </span>
                            </div>
                            <div className="flex items-baseline text-slate-900 mb-3">
                                <span className="text-4xl font-black tracking-tight">$0</span>
                                <span className="ml-1.5 text-base font-semibold text-slate-500">/ forever</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-6">
                                Everything you need to start speaking and building a daily practice habit.
                            </p>

                            <ul className="space-y-3.5 mb-8">
                                {[
                                    "Daily Core Lessons & Unit 1 Access",
                                    "Interactive Pronunciation Scorer",
                                    "Spaced Repetition (SRS) Flashcards",
                                    "Real-time Grammar & Spelling Check",
                                    "Daily Streak & Fluency Tracker"
                                ].map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-700 text-sm font-medium">
                                        <div className="mt-0.5 w-5 h-5 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                                            <Check className="w-3 h-3 stroke-[3]" />
                                        </div>
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="block w-full">
                                <button className="w-full py-4 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-2xl font-bold transition-all text-sm">
                                    Start Free Practice
                                </button>
                            </Link>
                            <p className="text-center text-xs text-slate-400 mt-3 font-medium">
                                No credit card required.
                            </p>
                        </div>
                    </div>

                    {/* Pro Plan */}
                    <div className="bg-white rounded-3xl p-8 border-2 border-indigo-600 shadow-xl shadow-indigo-500/10 flex flex-col justify-between relative scale-100 md:scale-[1.03] transition-all">
                        {/* Most Popular Badge */}
                        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-bold px-4 py-1 rounded-full text-xs uppercase tracking-wider shadow-md">
                            Most Popular • 7-Day Free Trial
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-4 pt-1">
                                <h3 className="text-xl font-bold text-slate-900">Langos Pro</h3>
                                <span className="text-xs font-bold px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                                    Full Fluency
                                </span>
                            </div>
                            <div className="flex items-baseline text-slate-900 mb-3">
                                <span className="text-4xl font-black tracking-tight">$0</span>
                                <span className="ml-1.5 text-base font-semibold text-slate-500">for 7 days</span>
                                <span className="ml-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                    then cancel or continue
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 mb-6">
                                Total language immersion with unlimited AI speech practice and real-time coaching.
                            </p>

                            <ul className="space-y-3.5 mb-8">
                                {[
                                    "Unlimited AI Voice Tutor Practice",
                                    "Full Access to All Languages & CEFR Levels",
                                    "Phonetic Pronunciation & Accent Coach",
                                    "Real-World Conversational Roleplays",
                                    "Streak Freeze Protection (Miss a day safely)",
                                    "Ad-Free & Unlimited Learning"
                                ].map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3 text-slate-900 text-sm font-semibold">
                                        <div className="mt-0.5 w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                                            <Check className="w-3 h-3 stroke-[3]" />
                                        </div>
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <Link href="/pricing" className="block w-full">
                                <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 text-sm hover:scale-[1.02] active:scale-98">
                                    Start 7-Day Free Trial
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </Link>
                            <div className="flex items-center justify-center gap-1.5 mt-3 text-slate-400">
                                <Shield className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-xs text-slate-500 font-medium">Cancel anytime with 1 click</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
