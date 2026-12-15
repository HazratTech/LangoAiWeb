'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { MessageSquarePlus, X, Loader2, Send } from 'lucide-react';
import posthog from 'posthog-js';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';

interface FeedbackWidgetProps {
    context?: any; // Context data to send with the event (lessonId, language, etc.)
}

import { useUser } from '@clerk/nextjs';

// ...

export default function FeedbackWidget({ context }: FeedbackWidgetProps) {
    const { user } = useUser();
    const [isOpen, setIsOpen] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!feedback.trim()) return;

        setIsSending(true);
        try {
            // 1. Capture event to PostHog
            posthog.capture('feedback_submitted', {
                text: feedback,
                ...context,
                url: window.location.href
            });

            // 2. Send to Discord via API
            await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    feedback,
                    context: { ...context, url: window.location.href },
                    userEmail: user?.primaryEmailAddress?.emailAddress || 'Anonymous'
                })
            });

            setSent(true);
            setTimeout(() => {
                setIsOpen(false);
                setSent(false);
                setFeedback('');
            }, 2000);
        } catch (error) {
            console.error('Failed to send feedback', error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                title="Report an issue or send feedback"
            >
                <MessageSquarePlus className="w-4 h-4" />
                <span className="hidden sm:inline">Feedback</span>
            </button>

            {isOpen && createPortal(
                <AnimatePresence>
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-700"
                        >
                            <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                                <h3 className="font-bold text-slate-900 dark:text-white">Report an Issue</h3>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-4">
                                {sent ? (
                                    <div className="flex flex-col items-center justify-center py-8 text-center animate-in fade-in zoom-in">
                                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                                            <Send className="w-6 h-6" />
                                        </div>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-100">Thanks for your feedback!</p>
                                        <p className="text-sm text-slate-500 mt-1">We'll look into it shortly.</p>
                                    </div>
                                ) : (
                                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                        <p className="text-sm text-slate-500 dark:text-slate-400">
                                            Spot a bug or have a suggestion? Let us know!
                                        </p>
                                        <textarea
                                            value={feedback}
                                            onChange={(e) => setFeedback(e.target.value)}
                                            placeholder="Describe the issue... (e.g. 'The correct answer for 'Apple' is marked wrong')"
                                            className="w-full h-32 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl resize-none outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                                            autoFocus
                                        />
                                        <div className="flex justify-end gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="px-4 py-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-sm font-medium transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSending || !feedback.trim()}
                                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                                            >
                                                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Feedback'}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </AnimatePresence>,
                document.body
            )}
        </>
    );
}
