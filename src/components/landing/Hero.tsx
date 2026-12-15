/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import dynamic from 'next/dynamic';
import { Sparkles, Mic, Zap, ShieldCheck } from 'lucide-react';
import HeroActions from './HeroActions';

// Load the snappy 60-Second Interactive Voice Challenge component
const VoiceChallengeHero = dynamic(() => import('./VoiceChallengeHero'), {
    ssr: false,
    loading: () => (
        <div className="w-full max-w-lg mx-auto min-h-[460px] bg-white border border-slate-200 rounded-3xl shadow-xl p-8 flex flex-col items-center justify-center animate-pulse">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold text-slate-500">Loading Voice Challenge...</p>
        </div>
    ),
});

export default function Hero() {
    return (
        <section className="relative pt-32 pb-20 overflow-hidden bg-slate-50 min-h-[92vh] flex items-center border-b border-slate-200/60">
            {/* Architectural Grid & Ambient Neural Glow */}
            <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
                {/* Subtle Radial Glow */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[480px] bg-indigo-100/40 rounded-full blur-[120px]" />
                {/* Fine Technical Grid */}
                <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-60 [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 lg:gap-16 relative z-10 w-full">

                {/* Left Content: Value Proposition */}
                <div className="flex-1 text-center lg:text-left">
                    {/* Eyebrow Pill */}
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200 rounded-full mb-6 shadow-xs hover:border-slate-300 transition-colors cursor-default">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-semibold tracking-wide uppercase text-slate-700">
                            24/7 AI Voice Tutor • 40+ Languages
                        </span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 mb-6 leading-[1.12] tracking-tight">
                        Speak your new language with confidence.
                    </h1>

                    <p className="text-lg sm:text-xl text-slate-600 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                        Practice speaking Spanish, Arabic, Japanese, or French without performance anxiety. Real-time pronunciation feedback, instant grammar corrections, and generous monthly AI voice credits.
                    </p>

                    <HeroActions />

                    {/* Hard Factual Proof Bar */}
                    <div className="mt-10 pt-8 border-t border-slate-200/80 flex flex-wrap items-center justify-center lg:justify-start gap-y-3 gap-x-6 text-xs sm:text-sm text-slate-600 font-medium">
                        <div className="flex items-center gap-2">
                            <Mic className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>Speech Recognition &amp; Feedback</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                            <span>&lt;800ms Voice Latency</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>No Cartoon Hearts or Lockouts</span>
                        </div>
                    </div>
                </div>

                {/* Right Content: The Interactive 60-Second Speaking Challenge */}
                <div className="flex-1 w-full max-w-lg relative z-10">
                    <VoiceChallengeHero />
                </div>
            </div>
        </section>
    );
}
