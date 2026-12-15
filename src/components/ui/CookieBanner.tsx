'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cookie } from 'lucide-react';
import Link from 'next/link';

export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Check if user has already consented
        const hasConsented = localStorage.getItem('cookie_consent');
        if (!hasConsented) {
            // Show banner after a small delay for better UX
            const timer = setTimeout(() => setIsVisible(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem('cookie_consent', 'true');
        setIsVisible(false);
    };

    const handleDecline = () => {
        // We still store a flag so we don't annoy them again, but we could store 'false'
        localStorage.setItem('cookie_consent', 'false');
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 z-50 md:max-w-md"
                >
                    <div className="bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-2xl border border-gray-100 flex flex-col gap-4">
                        <div className="flex items-start gap-4">
                            <div className="bg-indigo-100 p-3 rounded-full shrink-0">
                                <Cookie className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-900 mb-1">We use cookies</h3>
                                <p className="text-sm text-gray-600 leading-relaxed">
                                    Langos AI uses cookies to enhance your learning experience and analyze traffic.
                                    By continuing, you agree to our <Link href="/legal/cookie-policy" className="text-indigo-600 font-semibold hover:underline">Cookie Policy</Link>.
                                </p>
                            </div>
                            <button
                                onClick={handleDecline}
                                aria-label="Close"
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleDecline}
                                className="flex-1 py-2.5 px-4 rounded-xl border-2 border-gray-200 font-bold text-gray-600 hover:bg-gray-50 transition-all text-sm"
                            >
                                Necessary Only
                            </button>
                            <button
                                onClick={handleAccept}
                                className="flex-1 py-2.5 px-4 rounded-xl bg-gray-900 font-bold text-white hover:bg-black transition-all shadow-lg hover:shadow-xl text-sm"
                            >
                                Accept All
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
