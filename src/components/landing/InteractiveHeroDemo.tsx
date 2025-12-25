'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, GraduationCap, Zap, Sparkles, Wand2 } from 'lucide-react';
import Image from 'next/image';

type Mode = 'LEARN' | 'PRACTICE' | 'CHAT';

const SCENARIOS = {
    LEARN: {
        color: 'from-blue-500 to-cyan-500',
        icon: GraduationCap,
        label: 'Learn Mode',
        user: "Apple",
        ai: "Manzana",
        sub: "Noun • La Manzana",
        description: "Instant Translation & Vocabulary"
    },
    PRACTICE: {
        color: 'from-indigo-500 to-purple-500',
        icon: Zap,
        label: 'Practice Mode',
        user: "I has apple",
        ai: "I have an apple",
        correction: true,
        description: "Real-time Grammar Correction"
    },
    CHAT: {
        color: 'from-emerald-500 to-teal-500',
        icon: MessageCircle,
        label: 'Fluency Mode',
        user: "Do you like apples?",
        ai: "Yes! especially green ones. Do you like them?",
        description: "Natural Conversation & Flow"
    }
};

export default function InteractiveHeroDemo() {
    const [mode, setMode] = useState<Mode>('PRACTICE');
    const [step, setStep] = useState(0); // 0: Idle, 1: User Typing, 2: User Sent, 3: AI Typing, 4: AI Sent

    // Auto-play sequence when mode changes
    useEffect(() => {
        setStep(0);

        // Sequence Timings
        const t1 = setTimeout(() => setStep(1), 500);  // Start "Typing"
        const t2 = setTimeout(() => setStep(2), 1500); // User "Sent"
        const t3 = setTimeout(() => setStep(3), 2000); // AI "Thinking"
        const t4 = setTimeout(() => setStep(4), 3000); // AI "Sent"

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
            clearTimeout(t4);
        };
    }, [mode]);

    const currentScenario = SCENARIOS[mode];
    const Icon = currentScenario.icon;

    return (
        <div className="w-full max-w-md mx-auto relative z-10">
            {/* Phone/Card Container */}
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-200/50 border border-slate-100 overflow-hidden relative transform transition-all duration-500 hover:shadow-indigo-300/50">

                {/* Top Bar: Mode Switcher */}
                <div className="bg-slate-50/80 backdrop-blur-sm p-2 border-b border-slate-100 flex justify-between items-center gap-1">
                    {(Object.keys(SCENARIOS) as Mode[]).map((m) => (
                        <button
                            key={m}
                            onClick={() => setMode(m)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all duration-300 flex flex-col items-center gap-1 ${mode === m
                                ? 'bg-white shadow-sm text-indigo-600 scale-100'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 scale-95'
                                }`}
                        >
                            {m === 'LEARN' && <GraduationCap className="w-4 h-4" />}
                            {m === 'PRACTICE' && <Zap className="w-4 h-4" />}
                            {m === 'CHAT' && <MessageCircle className="w-4 h-4" />}
                            {m}
                        </button>
                    ))}
                </div>

                {/* Chat Area */}
                <div className="p-6 h-[320px] flex flex-col relative bg-gradient-to-b from-slate-50/50 to-white">

                    {/* Floating Info Pill */}
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={mode}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute top-4 left-0 right-0 flex justify-center z-10"
                        >
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r ${currentScenario.color} text-white shadow-lg opacity-90`}>
                                {currentScenario.description}
                            </span>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex-1 flex flex-col justify-center space-y-6">

                        {/* User Message */}
                        <div className="flex justify-end">
                            <AnimatePresence mode='wait'>
                                {step >= 1 ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.8, x: 20 }}
                                        animate={{ opacity: 1, scale: 1, x: 0 }}
                                        className="max-w-[80%]"
                                    >
                                        <div className="bg-slate-900 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-lg shadow-slate-200 text-sm relative">
                                            {step === 1 ? (
                                                <div className="flex gap-1 h-5 items-center px-1">
                                                    <div className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                    <div className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                    <div className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                </div>
                                            ) : (
                                                currentScenario.user
                                            )}

                                            {/* Mistake Marker for Practice Mode */}
                                            {mode === 'PRACTICE' && step >= 2 && (
                                                <div className="absolute -bottom-6 right-0 text-xs text-red-500 font-bold flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                                                    Grammar Mistake
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ) : <div className="h-10" />} {/* Spacer */}
                            </AnimatePresence>
                        </div>

                        {/* AI Response */}
                        <div className="flex justify-start">
                            <AnimatePresence mode='wait'>
                                {step >= 3 ? (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.8, x: -20 }}
                                        animate={{ opacity: 1, scale: 1, x: 0 }}
                                        className="max-w-[90%] flex gap-3"
                                    >
                                        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${currentScenario.color} flex items-center justify-center shadow-lg shrink-0`}>
                                            <Icon className="w-4 h-4 text-white" />
                                        </div>

                                        <div className="bg-white border border-slate-100 text-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm text-sm">
                                            {step === 3 ? (
                                                <div className="flex gap-1 h-5 items-center px-1">
                                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                                </div>
                                            ) : (
                                                <div>
                                                    {mode === 'PRACTICE' ? (
                                                        <div className="flex flex-col gap-1">
                                                            <div className="flex items-center gap-2 text-indigo-600 font-bold">
                                                                <Wand2 className="w-3 h-3" />
                                                                Corrected:
                                                            </div>
                                                            <span>I <span className="font-bold border-b-2 border-indigo-200">have</span> an apple.</span>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            {currentScenario.ai}
                                                            {(currentScenario as any).sub && (
                                                                <div className="mt-1 text-xs text-slate-400 border-t border-slate-100 pt-1 font-medium">
                                                                    {(currentScenario as any).sub}
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ) : <div className="h-10" />}
                            </AnimatePresence>
                        </div>

                    </div>
                </div>

                {/* Decorative Bottom Bar */}
                <div className="bg-slate-50 p-4 flex gap-2 items-center border-t border-slate-100">
                    <div className="flex-1 h-10 bg-white rounded-full border border-slate-200 shadow-sm flex items-center px-4 text-xs text-slate-300">
                        Type a message...
                    </div>
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${currentScenario.color} flex items-center justify-center shadow-md`}>
                        <Sparkles className="w-4 h-4 text-white" />
                    </div>
                </div>
            </div>

            {/* Background Glows */}
            <div className={`absolute inset-0 bg-gradient-to-r ${currentScenario.color} opacity-20 blur-3xl -z-10 rounded-full transition-colors duration-500`} />
        </div>
    );
}
