'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Image from 'next/image';
import { Globe, Clock, Smartphone, Brain } from 'lucide-react';
import { LANGUAGES } from '@/config/languages';

const STATS = [
    { icon: Globe, label: `${LANGUAGES.length}+ Languages`, sub: "Native phonetic voice models" },
    { icon: Brain, label: "<800ms Voice Latency", sub: "Low-latency conversational reply" },
    { icon: Clock, label: "24/7 Availability", sub: "Private practice without anxiety" },
    { icon: Smartphone, label: "Zero Game Bloat", sub: "Pure speaking, no cartoon hearts" },
];

export default function StatsBanner() {
    return (
        <section className="py-12 bg-white border-y border-slate-200/80 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                    {STATS.map((stat, idx) => (
                        <div key={idx} className="flex flex-col items-center text-center p-4 rounded-2xl hover:bg-slate-50/80 transition-all duration-200 group cursor-default">
                            <div className="w-11 h-11 mb-3 bg-indigo-50 border border-indigo-100/60 rounded-xl flex items-center justify-center group-hover:-translate-y-0.5 transition-transform duration-200">
                                <stat.icon className="w-5 h-5 text-indigo-600" />
                            </div>
                            <div className="font-extrabold text-slate-900 text-base sm:text-lg">{stat.label}</div>
                            <div className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">{stat.sub}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Scrolling Language Marquee - Pure GPU-accelerated CSS marquee (0 JS reflows, 0 CPU) */}
            <div className="relative w-full py-6 bg-slate-50 border-t border-slate-100 overflow-hidden group">
                {/* Gradient Fades */}
                <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

                <div className="flex w-max gap-6 items-center animate-marquee hover:[animation-play-state:paused]">
                    {/* Double the list for continuous marquee loop */}
                    {[...LANGUAGES, ...LANGUAGES].map((lang, i) => (
                        <div key={`${lang.code}-${i}`} className="flex-shrink-0 flex items-center gap-2.5 px-4 py-2 bg-white rounded-full border border-slate-200/80 shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all cursor-default select-none whitespace-nowrap">
                            <div className="relative w-6 h-6 overflow-hidden rounded-full border border-slate-100/50 flex-shrink-0">
                                <Image
                                    src={lang.flag}
                                    alt={lang.label}
                                    width={24}
                                    height={24}
                                    className="object-cover w-full h-full"
                                    loading="lazy"
                                />
                            </div>
                            <span className="text-sm font-bold text-slate-700">{lang.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
                @keyframes marquee {
                    0% {
                        transform: translate3d(0, 0, 0);
                    }
                    100% {
                        transform: translate3d(-50%, 0, 0);
                    }
                }
                .animate-marquee {
                    animation: marquee 35s linear infinite;
                    will-change: transform;
                }
            `}</style>
        </section>
    );
}
