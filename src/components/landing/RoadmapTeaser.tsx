/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React from 'react';
import { Compass, ArrowRight, MessageCircle } from 'lucide-react';
import Link from 'next/link';

const RoadmapTeaser = () => {
    return (
        <section className="py-24 bg-slate-900 relative overflow-hidden">
            {/* Simple Ambient Background - Less distraction than full roadmap */}
            <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-12">

                    {/* Left: Text & CTA */}
                    <div className="w-full md:w-1/2 text-left">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 mb-6 group cursor-pointer hover:bg-indigo-500/20 transition-colors">
                            <Compass className="w-4 h-4 group-hover:rotate-45 transition-transform" />
                            <span className="text-sm font-bold uppercase tracking-wider">Coming Soon</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tight leading-tight">
                            Targeted Fluency <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Roadmap for 2026</span>
                        </h2>
                        <p className="text-lg text-slate-300 mb-8 max-w-xl font-normal leading-relaxed">
                            Upcoming releases include custom regional dialect personas, professional workplace roleplays, and automated offline audio review.
                        </p>

                        <div className="flex flex-wrap gap-4">
                            <Link href="/roadmap">
                                <button className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg hover:bg-indigo-700 hover:gap-3 transition-all shadow-lg shadow-indigo-500/30">
                                    Explore Full Roadmap
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                            </Link>
                        </div>
                    </div>

                    {/* Right: Feature Preview Card (The "Spoiler") */}
                    <div className="w-full md:w-1/2 relative group">
                        {/* Tilt/Hover Effect Container */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                        <div className="relative bg-slate-800 border border-slate-700 p-8 rounded-2xl shadow-2xl backdrop-blur-sm">
                            <div className="flex items-center justify-between mb-6">
                                <span className="px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 text-xs font-bold border border-violet-500/20">
                                    NEXT UP: Q1 2026
                                </span>
                                <MessageCircle className="w-6 h-6 text-violet-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4">Start Speaking Confidently</h3>
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0 text-xs font-bold text-slate-300">1</div>
                                    <span className="text-slate-300">New Year Roleplay Mode (Parties, Goals, Plans)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0 text-xs font-bold text-slate-300">2</div>
                                    <span className="text-slate-300">Weekly Speaking Challenges for Habit Building</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0 text-xs font-bold text-slate-300">3</div>
                                    <span className="text-slate-300">Language Confidence Score Tracking</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default RoadmapTeaser;
