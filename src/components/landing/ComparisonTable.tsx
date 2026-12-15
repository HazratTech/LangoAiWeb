'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { Check, X } from 'lucide-react';

const COMPARISON_ROWS = [
    {
        title: 'Spoken Conversational Practice',
        desc: 'Spontaneous dialogue with immediate audio responses in 40+ languages',
        langos: '24/7 AI Voice Tutor',
        legacy: 'Multiple choice button taps',
        langosPositive: true,
    },
    {
        title: 'Phonetic Pronunciation Feedback',
        desc: 'Syllable-level breakdown of vowel length, tones, and accent nuances',
        langos: 'Instant phonetic scoring',
        legacy: 'Generic pass / fail buzzer',
        langosPositive: true,
    },
    {
        title: 'Spaced Repetition (SRS) Integration',
        desc: 'Words you struggle with during conversations are auto-saved for review',
        langos: 'Automated SM-2 recall',
        legacy: 'Static flashcard decks',
        langosPositive: true,
    },
    {
        title: 'Daily Practice Quotas & Hearts',
        desc: 'Zero cartoon lockouts, lost hearts, or gem penalties when making mistakes',
        langos: 'Generous practice credits',
        legacy: 'Hearts lock you out',
        langosPositive: true,
    },
    {
        title: 'Asian & Middle Eastern Voice Quality',
        desc: 'Accurate neural phonetic models for Arabic, Urdu, Japanese, Korean, and Bengali',
        langos: 'Native neural voices',
        legacy: 'Robotic synthesis',
        langosPositive: true,
    },
];

export default function ComparisonTable() {
    return (
        <section className="py-24 bg-white border-b border-slate-200/60">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16 max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
                        Built for Fluency, Not Gamification
                    </h2>
                    <p className="text-lg md:text-xl text-slate-600 font-normal">
                        See why serious language learners switch from tap-based games to Langos AI.
                    </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-xs">
                    <table className="w-full border-collapse bg-white text-left">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50/80">
                                <th className="py-4.5 px-6 text-slate-900 font-bold text-sm tracking-wide w-2/5">
                                    Capability
                                </th>
                                <th className="py-4.5 px-6 text-indigo-700 font-black text-base w-3/10 bg-indigo-50/50">
                                    Langos AI
                                </th>
                                <th className="py-4.5 px-6 text-slate-500 font-semibold text-sm w-3/10">
                                    Legacy Language Apps
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {COMPARISON_ROWS.map((row, i) => (
                                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-5 px-6">
                                        <div className="font-bold text-slate-900 text-sm sm:text-base">{row.title}</div>
                                        <div className="text-xs sm:text-sm text-slate-500 font-normal mt-0.5">{row.desc}</div>
                                    </td>
                                    <td className="py-5 px-6 bg-indigo-50/20 font-semibold text-slate-900 text-sm">
                                        <div className="flex items-center gap-2 text-indigo-950 font-bold">
                                            <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                                            </span>
                                            <span>{row.langos}</span>
                                        </div>
                                    </td>
                                    <td className="py-5 px-6 text-slate-500 text-sm">
                                        <div className="flex items-center gap-2 text-slate-500">
                                            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                                                <X className="w-3.5 h-3.5 stroke-[2.5]" />
                                            </span>
                                            <span>{row.legacy}</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
