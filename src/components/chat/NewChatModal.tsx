'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion } from 'framer-motion';
import Image from 'next/image';
import { LANGUAGES as SUPPORTED_LANGUAGES } from '@/config/languages';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const ModalPortal = ({ children }: { children: React.ReactNode }) => {
    return typeof document !== 'undefined' ? createPortal(children, document.body) : null;
};

interface NewChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    onStartChat: (targetLang: string, nativeLang: string) => void;
    existingConversations: { language: string; nativeLanguage?: string }[];
    defaultNativeLanguage: string;
}

export default function NewChatModal({
    isOpen,
    onClose,
    onStartChat,
    existingConversations,
    defaultNativeLanguage
}: NewChatModalProps) {
    const [selectedNative, setSelectedNative] = useState(defaultNativeLanguage);

    if (!isOpen) return null;

    return (
        <ModalPortal>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/60 z-[100] backdrop-blur-sm"
            />
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md z-[101] shadow-2xl overflow-y-auto max-h-[85vh]"
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                        Start New Conversation
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Native Language Selection */}
                <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                        I Speak (Native Language)
                    </label>
                    <select
                        value={selectedNative}
                        onChange={(e) => setSelectedNative(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                    >
                        {SUPPORTED_LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.label}>{lang.label}</option>
                        ))}
                    </select>
                </div>

                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                    Target Language to Practice
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                    {SUPPORTED_LANGUAGES.map(lang => {
                        const isExisting = existingConversations.some(
                            c => c.language === lang.label && (c.nativeLanguage === selectedNative || (!c.nativeLanguage && selectedNative === 'English'))
                        );

                        return (
                            <button
                                key={lang.code}
                                onClick={() => onStartChat(lang.label, selectedNative)}
                                className={`p-3.5 rounded-xl border transition-all text-left relative flex items-center gap-2.5 cursor-pointer ${
                                    isExisting
                                        ? 'border-indigo-300 dark:border-indigo-500/50 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 shadow-xs'
                                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                                }`}
                            >
                                <div className="w-7 h-5 relative shadow-xs rounded-sm overflow-hidden shrink-0">
                                    <Image src={lang.flag || ''} alt={lang.label} fill className="object-cover" />
                                </div>
                                <span className="font-bold text-xs sm:text-sm truncate">{lang.label}</span>
                                {isExisting && (
                                    <span className="absolute top-1.5 right-1.5 text-[9px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">
                                        Resume
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                <button
                    onClick={onClose}
                    className="mt-6 w-full py-2.5 text-slate-500 dark:text-slate-400 font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                    Cancel
                </button>
            </motion.div>
        </ModalPortal>
    );
}
