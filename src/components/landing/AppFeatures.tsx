'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { MessageSquareText, Mic, BrainCircuit, Trophy, Languages, Wand2 } from 'lucide-react';
import { LANGUAGES } from '@/config/languages';

const features = [
    {
        icon: <MessageSquareText className="w-6 h-6" />,
        title: "Natural Conversations",
        description: "Practice in real-world contexts. Order coffee, book hotels, or chat about life—just like a local.",
        color: "blue"
    },
    {
        icon: <Mic className="w-6 h-6" />,
        title: "Voice Feedback",
        description: "Get instant pronunciation scoring. We'll tell you if your 'R's need rolling or your tones need tweaking.",
        color: "indigo"
    },
    {
        icon: <BrainCircuit className="w-6 h-6" />,
        title: "Smart Review",
        description: "Our AI tracks every mistake. Spaced repetition ensures you master the tricky stuff before moving on.",
        color: "violet"
    },
    {
        icon: <Trophy className="w-6 h-6" />,
        title: "Fluency Metrics",
        description: "Measure conversational minutes, pronunciation accuracy, and active vocabulary retention across every session.",
        color: "amber"
    },
    {
        icon: <Languages className="w-6 h-6" />,
        title: `${LANGUAGES.length}+ Languages`,
        description: "From Spanish to Korean. Access a vast library of languages with native-level audio and cultural nuances.",
        color: "emerald"
    },
    {
        icon: <Wand2 className="w-6 h-6" />,
        title: "Instant Corrections",
        description: "Stuck? Get grammar explanations and cultural tips in real-time without breaking the flow.",
        color: "rose"
    }
];

export default function AppFeatures() {
    return (
        <section className="py-24 bg-white relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
                        Everything needed to speak fluently
                    </h2>
                    <p className="text-lg md:text-xl text-slate-600 font-normal leading-relaxed">
                        Practical speech tools built for daily fluency. No gimmicks, just focused conversational practice.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                    {features.map((feature, index) => (
                        <div key={index} className="p-7 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
                            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 bg-indigo-50 border border-indigo-100/60 text-indigo-600 group-hover:-translate-y-0.5 transition-transform duration-200">
                                {feature.icon}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                            <p className="text-slate-600 text-sm leading-relaxed font-normal">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
