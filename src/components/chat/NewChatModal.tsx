'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { LANGUAGES as SUPPORTED_LANGUAGES } from '@/constants/languages';
import { useState } from 'react';
import { createPortal } from 'react-dom';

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

export default function NewChatModal({ isOpen, onClose, onStartChat, existingConversations, defaultNativeLanguage }: NewChatModalProps) {
    const [selectedNative, setSelectedNative] = useState(defaultNativeLanguage);

    if (!isOpen) return null;

    return (
        <ModalPortal>
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
            />
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl p-6 w-full max-w-md z-[101] shadow-2xl overflow-y-auto max-h-[80vh]"
            >
                <h2 className="text-2xl font-black text-gray-800 mb-4">Start New Chat</h2>

                {/* Native Language Selection */}
                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-500 mb-2">I Speak (Native Language)</label>
                    <select
                        value={selectedNative}
                        onChange={(e) => setSelectedNative(e.target.value)}
                        className="w-full p-3 rounded-xl border-2 border-gray-200 font-bold text-gray-700 focus:border-indigo-500 outline-none"
                    >
                        {SUPPORTED_LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.label}>{lang.label}</option>
                        ))}
                    </select>
                </div>

                <p className="text-gray-500 mb-4 font-bold text-sm">I want to learn (Target Language)</p>
                <div className="grid grid-cols-2 gap-3">
                    {SUPPORTED_LANGUAGES.map(lang => {
                        const isExisting = existingConversations.some(
                            c => c.language === lang.label && (c.nativeLanguage === selectedNative || (!c.nativeLanguage && selectedNative === 'English'))
                        );

                        return (
                            <button
                                key={lang.code}
                                onClick={() => onStartChat(lang.label, selectedNative)}
                                className={`p-4 rounded-xl border-2 transition-all text-left relative flex items-center gap-2
                                    ${isExisting ? 'border-indigo-200 bg-indigo-50' : 'border-gray-100 hover:border-indigo-500 hover:bg-indigo-50'}
                                `}
                            >
                                <div className="w-8 h-6 relative shadow-sm rounded-sm overflow-hidden flex-shrink-0">
                                    <Image src={lang.imagePath || ''} alt={lang.label} fill className="object-cover" />
                                </div>
                                <span className="font-bold text-gray-700">{lang.label}</span>
                                {isExisting && <span className="absolute top-2 right-2 text-[10px] text-indigo-500 font-extrabold uppercase tracking-tighter">RESUME</span>}
                            </button>
                        );
                    })}
                </div>
                <button onClick={onClose} className="mt-6 w-full py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-xl">Cancel</button>
            </motion.div>
        </ModalPortal>
    );
}
