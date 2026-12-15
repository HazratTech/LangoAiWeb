'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { useState } from 'react';

interface CancelSwitchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
    currentPlanName: string;
    targetPlanName: string;
    date: string;
}

export default function CancelSwitchModal({ isOpen, onClose, onConfirm, currentPlanName, targetPlanName, date }: CancelSwitchModalProps) {
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await onConfirm();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            onClose();
        }
    };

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
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        {/* Modal */}
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative border border-slate-100 dark:border-slate-800"
                        >
                            <div className="p-8 text-center">
                                <div className="mx-auto w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-6">
                                    <AlertCircle className="w-8 h-8 text-amber-600 dark:text-amber-500" />
                                </div>

                                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                                    Cancel Scheduled Switch?
                                </h3>

                                <p className="text-slate-500 dark:text-slate-400 mb-8 leading-relaxed text-sm">
                                    You are currently scheduled to switch to <strong className="text-slate-800 dark:text-slate-200">{targetPlanName}</strong> on <span className="font-mono">{date}</span>.
                                    <br /><br />
                                    If you cancel, you will remain on your <strong className="text-slate-800 dark:text-slate-200">{currentPlanName}</strong> and no changes will be made.
                                </p>

                                <div className="flex flex-col gap-3">
                                    <button
                                        onClick={onClose}
                                        disabled={loading}
                                        className="w-full py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 transition-all transform hover:scale-[1.02]"
                                    >
                                        Back (Prekeep Switch)
                                    </button>
                                    <button
                                        onClick={handleConfirm}
                                        disabled={loading}
                                        className="w-full py-3.5 rounded-xl font-bold text-amber-600 dark:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Cancelling...' : 'Confirm Cancellation'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
