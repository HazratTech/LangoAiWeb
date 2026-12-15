'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, Crown, Sparkles, Check, Mic } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface UpgradeModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    subtitle?: string;
}

export default function UpgradeModal({ isOpen, onClose, title, subtitle }: UpgradeModalProps) {
    const router = useRouter();

    const handleUpgrade = () => {
        onClose();
        router.push('/pricing');
    };

    // Defaults
    const displayTitle = title || "Need More AI Practice?";
    const displaySubtitle = subtitle || "Unlock unlimited conversational speaking and personalized AI feedback.";
    const isVoicePromo = title?.toLowerCase().includes('voice');

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        {/* Modal */}
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative"
                        >
                            {/* Close Button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors z-10"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>

                            {/* Header / Hero */}
                            <div className={`
                                p-8 text-center relative overflow-hidden
                                ${isVoicePromo
                                    ? 'bg-gradient-to-br from-rose-900 via-purple-900 to-rose-800'
                                    : 'bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800'}
                            `}>
                                {/* Decorative elements */}
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-purple-500/20 blur-3xl rounded-full pointer-events-none"></div>
                                <div className="absolute bottom-0 right-0 w-32 h-32 bg-cyan-500/20 blur-2xl rounded-full pointer-events-none"></div>

                                <motion.div
                                    initial={{ scale: 0.5, rotate: -10 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                                    className={`
                                        w-20 h-20 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg transform -rotate-6
                                        ${isVoicePromo
                                            ? 'bg-gradient-to-br from-rose-400 to-red-600 shadow-rose-500/30'
                                            : 'bg-gradient-to-br from-yellow-300 to-orange-500 shadow-orange-500/30'}
                                    `}
                                >
                                    {isVoicePromo ? (
                                        <Mic className="w-10 h-10 text-white" />
                                    ) : (
                                        <Sparkles className="w-10 h-10 text-white" />
                                    )}
                                </motion.div>

                                <h2 className="text-3xl font-black text-white mb-2 leading-tight">
                                    {displayTitle}
                                </h2>
                                <p className="text-indigo-200 font-medium">
                                    {displaySubtitle}
                                </p>
                            </div>

                            {/* Content */}
                            <div className="p-8">
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                                        <div className="bg-indigo-100 p-2 rounded-xl text-indigo-600">
                                            <Crown className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Upgrade to Pro</h3>
                                            <p className="text-sm text-gray-500">Unlimited generations & ad-free.</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                                        <div className="bg-orange-100 p-2 rounded-xl text-orange-600">
                                            <Zap className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Interactive Lessons</h3>
                                            <p className="text-sm text-gray-500">Master languages faster with AI.</p>
                                        </div>
                                    </div>

                                    {/* NEW FEATURE HIGHLIGHT */}
                                    <div className="flex items-center gap-4 p-4 bg-rose-50 rounded-2xl border border-rose-100">
                                        <div className="bg-rose-100 p-2 rounded-xl text-rose-600">
                                            <Mic className="w-5 h-5 text-rose-600" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Real-Time Voice Coaching</h3>
                                            <p className="text-sm text-gray-500">AI corrects your pronunciation instantly.</p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleUpgrade}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group"
                                >
                                    Get Unlimited Access
                                    <Zap className="w-5 h-5 group-hover:fill-white transition-colors" />
                                </button>


                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
