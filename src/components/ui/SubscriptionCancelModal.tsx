/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Zap, Shield } from 'lucide-react';
import { useState } from 'react';

interface SubscriptionCancelModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
    expiryDate?: string;
}

export default function SubscriptionCancelModal({ isOpen, onClose, onConfirm, expiryDate }: SubscriptionCancelModalProps) {
    const [step, setStep] = useState<'confirm' | 'success'>('confirm');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await onConfirm();
            setStep('success');
        } catch (error) {
            console.error(error);
            // Optionally handle error state
        } finally {
            setLoading(false);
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
                            className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative"
                        >
                            {step === 'confirm' ? (
                                <div className="p-8 text-center">
                                    <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
                                        <AlertCircle className="w-8 h-8 text-red-500" />
                                    </div>

                                    <h3 className="text-2xl font-black text-gray-900 mb-2">
                                        Turn off Auto-Renewal?
                                    </h3>

                                    <p className="text-gray-500 mb-8 leading-relaxed">
                                        You will keep your premium benefits until{' '}
                                        <span className="font-bold text-gray-800">
                                            {expiryDate ? new Date(expiryDate).toLocaleDateString() : 'the end of the billing period'}
                                        </span>
                                        , but you won't be charged again.
                                    </p>

                                    <div className="flex flex-col gap-3">
                                        <button
                                            onClick={onClose}
                                            className="w-full py-3.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                                        >
                                            <span>Keep My Plan</span>
                                            <Shield className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={handleConfirm}
                                            disabled={loading}
                                            className="w-full py-3.5 rounded-xl font-bold text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                                        >
                                            {loading ? 'Processing...' : 'Yes, Turn Off Renewal'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="p-8 text-center bg-gradient-to-b from-indigo-50 to-white">
                                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                                        <CheckCircle className="w-8 h-8 text-green-600" />
                                    </div>

                                    <h3 className="text-2xl font-black text-gray-900 mb-2">
                                        Optimization Complete
                                    </h3>

                                    <p className="text-gray-500 mb-6">
                                        Auto-renewal is off. You're still an Archmage for now!
                                    </p>

                                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-indigo-100 mb-6 text-left">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                            <span className="font-bold text-gray-800">Don't miss out!</span>
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            Resubscribe anytime to keep your study streak and unlimited AI access.
                                        </p>
                                    </div>

                                    <button
                                        onClick={onClose}
                                        className="w-full py-3.5 rounded-xl font-bold text-indigo-600 bg-white border-2 border-indigo-100 hover:border-indigo-200 hover:bg-indigo-50 transition-all"
                                    >
                                        Got it
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
