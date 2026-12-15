'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { CheckCircle2, Mic, BookmarkCheck } from 'lucide-react';

export default function Features() {
    return (
        <section className="py-24 bg-slate-50 relative overflow-hidden border-b border-slate-200/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
                        How Conversational Acquisition Works
                    </h2>
                    <p className="text-lg md:text-xl text-slate-600 leading-relaxed font-normal">
                        Traditional apps drill multiple-choice buttons. Langos AI trains you to build and speak full sentences aloud.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Feature 1: Real Conversation */}
                    <div className="bg-white rounded-2xl p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 border border-slate-200/80 group">
                        <div className="w-12 h-12 bg-indigo-50 border border-indigo-100/80 rounded-xl flex items-center justify-center mb-5 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <Mic className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Speak, Don&apos;t Tap.</h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
                            Voice-first prompts require you to articulate words aloud before advancing. Builds muscular memory for real speech.
                        </p>
                        {/* Audio Wave Visual */}
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 h-20 flex items-center justify-center gap-1.5">
                            {[16, 28, 44, 20, 36, 48, 24, 12].map((height, i) => (
                                <div
                                    key={i}
                                    className="w-1.5 bg-indigo-500 rounded-full animate-music-bar"
                                    style={{ height: `${height}px`, animationDelay: `${i * 0.12}s` }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Feature 2: Instant Feedback */}
                    <div className="bg-white rounded-2xl p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 border border-slate-200/80 group">
                        <div className="w-12 h-12 bg-emerald-50 border border-emerald-100/80 rounded-xl flex items-center justify-center mb-5 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Instant Syllable Feedback.</h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
                            Target exact pronunciation slips and grammatical agreement errors in red/green without interrupting conversational rhythm.
                        </p>
                        {/* Diff Check Visual */}
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 h-20 flex items-center justify-center flex-col text-sm font-medium">
                            <div className="text-slate-400 line-through decoration-red-400 decoration-2">J&apos;ai suis content</div>
                            <div className="text-emerald-700 font-bold flex items-center gap-1.5 mt-1">
                                Je suis content <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            </div>
                        </div>
                    </div>

                    {/* Feature 3: SRS Vocabulary Bank */}
                    <div className="bg-white rounded-2xl p-7 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 border border-slate-200/80 group">
                        <div className="w-12 h-12 bg-violet-50 border border-violet-100/80 rounded-xl flex items-center justify-center mb-5 text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-colors">
                            <BookmarkCheck className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Spaced Repetition (SRS).</h3>
                        <p className="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
                            Every tricky term encountered in conversation is automatically saved to your vocabulary bank and scheduled for optimal recall.
                        </p>
                        {/* SRS Review Visual */}
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 h-20 flex items-center justify-between px-5">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Next Review</span>
                                <div className="text-sm font-bold text-slate-900">In 3 Days</div>
                            </div>
                            <span className="text-xs font-semibold px-2.5 py-1 bg-violet-100/70 text-violet-700 rounded-full">
                                94% Retention
                            </span>
                        </div>
                    </div>

                </div>
            </div>

            <style jsx>{`
                @keyframes music-bar {
                    0%, 100% { transform: scaleY(0.4); opacity: 0.6; }
                    50% { transform: scaleY(1); opacity: 1; }
                }
                .animate-music-bar {
                    animation: music-bar 1.2s ease-in-out infinite alternate;
                    transform-origin: bottom;
                }
            `}</style>
        </section>
    );
}
