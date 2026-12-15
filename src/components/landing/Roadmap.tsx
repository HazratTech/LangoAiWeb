/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React from 'react';
import { CheckCircle2, Sparkles, Rocket, Cpu, Mic, Smartphone, MessageCircle, Target, Brain, Trophy } from 'lucide-react';

const Roadmap = () => {
    const timeline = [
        {
            year: "2025",
            month: "December",
            title: "The Intelligence Update",
            status: "completed",
            icon: <Cpu className="w-6 h-6 text-indigo-400" />,
            description: "A complete overhaul of our AI engine to support adaptive learning and natural conversations.",
            features: [
                "Adaptive Proficiency Engine (Fluent Mode)",
                "Natural Intent Detection Layer",
                "GPT-4o Integration (Tier 1 & 2)",
                "Real-time Voice Feedback"
            ]
        },
        {
            year: "2026",
            month: "Q1",
            title: "Start Speaking Confidently",
            status: "upcoming",
            icon: <MessageCircle className="w-6 h-6 text-violet-400" />,
            description: "Building the habit of daily speaking with fun, low-pressure tools.",
            features: [
                "New Year Roleplay Mode (Parties, Goals)",
                "Weekly Speaking Challenges",
                "Language Confidence Score",
                "Public Learning Profile (Optional)"
            ]
        },
        {
            year: "2026",
            month: "Q2",
            title: "Speak With Purpose",
            status: "upcoming",
            icon: <Target className="w-6 h-6 text-pink-400" />,
            description: "Targeted practice for real-world situations and smarter error correction.",
            features: [
                "Topic-Based Fluency Packs (Work, Travel)",
                "Mistake Pattern Analysis",
                "Writing Mode (Emails & Texts)",
                "Custom AI Personas (Coach, Friend)"
            ]
        },
        {
            year: "2026",
            month: "Q3",
            title: "Reach Real Fluency",
            status: "upcoming",
            icon: <Brain className="w-6 h-6 text-cyan-400" />,
            description: "Deepening your connection with natural accents and long-context memory.",
            features: [
                "Accent & Dialect Awareness",
                "Fluency Milestones",
                "Personal Mistake Memory",
                "Long Conversation Mode"
            ]
        },
        {
            year: "2026",
            month: "Q4",
            title: "Master & Maintain",
            status: "upcoming",
            icon: <Trophy className="w-6 h-6 text-amber-400" />,
            description: "Advanced tools to polish your skills and manage multiple languages.",
            features: [
                "Monthly Progress Reports",
                "Multi-Language Switching",
                "Goal-Based Learning Paths",
                "Advanced Roleplay Packs (Negotiations)"
            ]
        }
    ];

    return (
        <section id="roadmap" className="py-24 bg-slate-900 relative overflow-hidden">
            {/* Ambient Background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse-slow" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse-slow delay-1000" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 mb-6">
                        <Rocket className="w-4 h-4" />
                        <span className="text-sm font-bold uppercase tracking-wider">Product Roadmap</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight">
                        Building the Future of <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Language Learning</span>
                    </h2>
                    <p className="text-lg text-slate-400">
                        We're moving fast. Here's what we've delivered recently and what's coming next on our mission to fluency.
                    </p>
                </div>

                <div className="relative">
                    {/* Vertical Line */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-indigo-500 via-violet-500 to-slate-800 rounded-full opacity-20 hidden md:block" />

                    <div className="space-y-12 md:space-y-24">
                        {timeline.map((item, index) => (
                            <div key={index} className={`relative flex flex-col md:flex-row items-center ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>

                                {/* Timeline Dot (Center) */}
                                <div className="absolute left-1/2 transform -translate-x-1/2 w-8 h-8 rounded-full bg-slate-900 border-4 border-slate-800 z-10 hidden md:flex items-center justify-center">
                                    <div className={`w-3 h-3 rounded-full ${item.status === 'completed' ? 'bg-indigo-500 animate-pulse' : 'bg-slate-600'}`} />
                                </div>

                                {/* Content Side */}
                                <div className="w-full md:w-1/2 px-4 md:px-12 mb-8 md:mb-0">
                                    <div className="group relative">
                                        {/* Glow Effect */}
                                        <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur-sm" />

                                        <div className="relative bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 p-6 rounded-2xl hover:border-indigo-500/30 transition-all duration-300">
                                            {/* Header */}
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${item.status === 'completed'
                                                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                                                : 'bg-violet-500/10 border-violet-500/20 text-violet-400'
                                                            }`}>
                                                            {item.status === 'completed' ? 'Delivered' : 'Coming Soon'}
                                                        </span>
                                                        <span className="text-sm font-medium text-slate-400">{item.month} {item.year}</span>
                                                    </div>
                                                    <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                                                        {item.title}
                                                    </h3>
                                                </div>
                                                <div className="p-3 bg-slate-700/50 rounded-xl">
                                                    {item.icon}
                                                </div>
                                            </div>

                                            {/* Description */}
                                            <p className="text-slate-400 mb-6 leading-relaxed">
                                                {item.description}
                                            </p>

                                            {/* Features List */}
                                            <ul className="space-y-3">
                                                {item.features.map((feature, idx) => (
                                                    <li key={idx} className="flex items-start gap-3 text-slate-300 text-sm">
                                                        {item.status === 'completed' ? (
                                                            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                                                        ) : (
                                                            <Sparkles className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                                                        )}
                                                        {feature}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Empty Side for Balance */}
                                <div className="w-full md:w-1/2 px-4 md:px-12 hidden md:block" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Roadmap;
