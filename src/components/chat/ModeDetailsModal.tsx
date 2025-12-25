'use client';

import { X, BookOpen, PenTool, MessageCircle, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ModeDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function ModeDetailsModal({ isOpen, onClose }: ModeDetailsModalProps) {
    if (!isOpen) return null;

    const modes = [
        {
            id: 'LEARN',
            icon: BookOpen,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10',
            title: 'Learn Mode',
            desc: 'Interactive lessons tailored to your level. The AI explains grammar rules, vocabulary, and nuances in your native language.',
            features: ['Bilingual Explanations', 'Grammar Breakdown', 'Beginner Friendly']
        },
        {
            id: 'PRACTICE',
            icon: PenTool,
            color: 'text-indigo-500',
            bg: 'bg-indigo-500/10',
            title: 'Practice Mode',
            desc: 'Focused drilling and correction. The AI acts as a strict coach, correcting every mistake instantly without long explanations.',
            features: [' Instant Corrections', 'Roleplay Scenarios', 'Skill Refinement']
        },
        {
            id: 'CHAT',
            icon: MessageCircle,
            color: 'text-pink-500',
            bg: 'bg-pink-500/10',
            title: 'Fluency Mode (Chat)',
            desc: 'Total immersion. The AI will strictly speak the target language to help you build flow and confidence. Best for advanced learners.',
            features: ['Total Immersion', 'No Native Lang Support', 'Premium Only', 'Real-world Conv.']
        }
    ];

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-white/10"
            >
                {/* Header */}
                <div className="p-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <span className="text-indigo-500">✨</span> Learning Modes
                    </h2>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {modes.map((mode) => (
                        <div key={mode.id} className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 transition-colors p-4">
                            <div className="flex gap-4">
                                <div className={`w-12 h-12 rounded-xl ${mode.bg} flex items-center justify-center shrink-0`}>
                                    <mode.icon className={`w-6 h-6 ${mode.color}`} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-slate-900 dark:text-white">{mode.title}</h3>
                                        {mode.id === 'CHAT' && <Lock className="w-3 h-3 text-amber-500" />}
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                                        {mode.desc}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {mode.features.map((f, i) => (
                                            <span key={i} className="text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded-md bg-white dark:bg-black/20 text-slate-500 border border-slate-100 dark:border-white/5">
                                                {f}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/50 text-center">
                    <p className="text-xs text-slate-500">Switch modes anytime from the top bar.</p>
                </div>
            </motion.div>
        </div>
    );
}
