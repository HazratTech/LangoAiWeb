'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion } from 'framer-motion';
import { Sparkles, MessageSquare, Globe, ArrowRight, Coffee, Plane, User, HelpCircle } from 'lucide-react';

interface EmptyChatStateProps {
    onStartNewChat?: () => void;
    activeLanguage?: string;
}

export default function EmptyChatState({ onStartNewChat, activeLanguage }: EmptyChatStateProps) {
    const isChatActive = !!activeLanguage;

    const conversationStarters = [
        {
            icon: <User className="w-4 h-4 text-indigo-500" />,
            title: "Introductions",
            hint: `Say hello and share where you are from in ${activeLanguage || 'your target language'}.`
        },
        {
            icon: <Coffee className="w-4 h-4 text-amber-500" />,
            title: "Cafe & Dining",
            hint: `Order a morning drink and ask about today's pastry recommendation.`
        },
        {
            icon: <Plane className="w-4 h-4 text-emerald-500" />,
            title: "Travel & Directions",
            hint: `Ask for directions to the nearest train station or hotel check-in.`
        },
        {
            icon: <HelpCircle className="w-4 h-4 text-purple-500" />,
            title: "Ask a Grammar Question",
            hint: `Ask how to use past tense verbs or pronounce tricky words naturally.`
        }
    ];

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] max-w-2xl mx-auto text-center p-4 md:p-8 relative">
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="w-full space-y-6"
            >
                {/* Header Icon */}
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto shadow-xs">
                    {isChatActive ? (
                        <MessageSquare className="w-8 h-8" />
                    ) : (
                        <Globe className="w-8 h-8" />
                    )}
                </div>

                <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>24/7 Conversational AI Tutor</span>
                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {isChatActive
                            ? `Practice Speaking ${activeLanguage}`
                            : "Start Your Language Immersion"}
                    </h2>

                    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
                        {isChatActive
                            ? `Type below or use the microphone to practice speaking. Your tutor gives instant pronunciation and grammar feedback.`
                            : "Select a language thread from the menu or start a new conversation."}
                    </p>
                </div>

                {isChatActive ? (
                    <div className="pt-2 text-left">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-3 text-center">
                            Suggested Scenarios to Practice
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {conversationStarters.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors space-y-1"
                                >
                                    <div className="flex items-center gap-2 font-bold text-xs text-slate-900 dark:text-white">
                                        {item.icon}
                                        <span>{item.title}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                        {item.hint}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    onStartNewChat && (
                        <button
                            onClick={onStartNewChat}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                        >
                            <MessageSquare className="w-4 h-4" />
                            <span>Start New Conversation</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    )
                )}
            </motion.div>
        </div>
    );
}
