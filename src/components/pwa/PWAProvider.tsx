'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PWAProvider() {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [showInstallBanner, setShowInstallBanner] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [showIOSTip, setShowIOSTip] = useState(false);

    useEffect(() => {
        // 1. Register Service Worker
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker
                    .register('/sw.js')
                    .then((reg) => console.log('[PWA] Service Worker active:', reg.scope))
                    .catch((err) => console.warn('[PWA] Service Worker registration failed:', err));
            });
        }

        // 2. Check if already installed / running standalone
        const isStandalone =
            (typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches) ||
            (typeof window !== 'undefined' && (window.navigator as any).standalone === true);

        if (isStandalone) {
            return; // Already installed, do not show prompt
        }

        // Check if user dismissed recently (within 7 days)
        const dismissedAt = localStorage.getItem('langos_pwa_dismissed');
        if (dismissedAt && Date.now() - parseInt(dismissedAt, 10) < 7 * 24 * 60 * 60 * 1000) {
            return;
        }

        // 3. Android / Chrome / Desktop PWA prompt listener
        const handleBeforeInstall = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e);
            setShowInstallBanner(true);
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);

        // 4. iOS detection
        const userAgent = typeof window !== 'undefined' ? window.navigator.userAgent.toLowerCase() : '';
        const isIPhoneOrIPad = /iphone|ipad|ipod/.test(userAgent);
        const isSafari = userAgent.includes('safari') && !userAgent.includes('crios') && !userAgent.includes('fxios');

        if (isIPhoneOrIPad && isSafari && !isStandalone) {
            setIsIOS(true);
            const timer = setTimeout(() => setShowInstallBanner(true), 4000);
            return () => {
                clearTimeout(timer);
                window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
            };
        }

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
        };
    }, []);

    const handleInstallClick = async () => {
        if (isIOS) {
            setShowIOSTip(true);
            return;
        }

        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            setShowInstallBanner(false);
        }
        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        setShowInstallBanner(false);
        setShowIOSTip(false);
        localStorage.setItem('langos_pwa_dismissed', Date.now().toString());
    };

    if (!showInstallBanner) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 text-white p-4 rounded-2xl shadow-2xl shadow-indigo-950/50 flex flex-col gap-3"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/20 text-white">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h4 className="font-bold text-sm text-white">Install Langos App</h4>
                            <p className="text-xs text-slate-300">
                                Standalone mode, faster audio, and distraction-free learning.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleDismiss}
                        className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                        aria-label="Dismiss"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {showIOSTip ? (
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-200 space-y-1.5 animate-in fade-in">
                        <p className="font-semibold text-indigo-300">To install on iPhone / iPad:</p>
                        <ol className="list-decimal list-inside space-y-1 text-slate-300">
                            <li>Tap the <Share className="w-3.5 h-3.5 inline mx-1 text-blue-400" /> <strong>Share</strong> icon below</li>
                            <li>Scroll down and tap <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-indigo-400" /> <strong>Add to Home Screen</strong></li>
                        </ol>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 pt-1">
                        <button
                            onClick={handleInstallClick}
                            className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>{isIOS ? 'How to Install on iOS' : 'Install to Home Screen'}</span>
                        </button>
                        <button
                            onClick={handleDismiss}
                            className="py-2 px-3 bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                            Not now
                        </button>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
}

