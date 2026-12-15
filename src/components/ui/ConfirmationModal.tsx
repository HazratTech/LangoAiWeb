'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isDangerous?: boolean;
}

const ModalPortal = ({ children }: { children: React.ReactNode }) => {
    return typeof document !== 'undefined' ? createPortal(children, document.body) : null;
};

export default function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    isDangerous = false
}: ConfirmationModalProps) {
    if (!isOpen) return null;

    return (
        <ModalPortal>
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={onClose}
                            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm z-[101]"
                        >
                            <div className="bg-white/80 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-6 m-4">
                                <div className="flex flex-col items-center text-center">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 
                                        ${isDangerous ? 'bg-red-100 text-red-600' : 'bg-indigo-100 text-indigo-600'}`}>
                                        <AlertTriangle className="w-6 h-6" />
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                                    <p className="text-gray-600 mb-6 leading-relaxed">
                                        {message}
                                    </p>

                                    <div className="flex gap-3 w-full">
                                        <button
                                            onClick={onClose}
                                            className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-100 text-gray-600 font-bold hover:bg-gray-50 transition-colors"
                                        >
                                            {cancelText}
                                        </button>
                                        <button
                                            onClick={() => {
                                                onConfirm();
                                                onClose();
                                            }}
                                            className={`flex-1 px-4 py-2.5 rounded-xl font-bold text-white shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98]
                                                ${isDangerous
                                                    ? 'bg-gradient-to-r from-red-500 to-rose-600 shadow-red-500/30'
                                                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 shadow-indigo-500/30'
                                                }`}
                                        >
                                            {confirmText}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </ModalPortal>
    );
}
