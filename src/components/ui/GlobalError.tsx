/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React from 'react';
import { WifiOff, RotateCcw, Home } from 'lucide-react';

import Link from 'next/link';

interface GlobalErrorProps {
    message?: string;
    onRetry?: () => void;
}

export const GlobalError: React.FC<GlobalErrorProps> = ({
    message = "Something went wrong while connecting to LangoAI.",
    onRetry
}) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] w-full p-8 text-center animate-in fade-in zoom-in-95 duration-500">

            {/* Icon Container */}
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-red-500/10 rounded-full animate-ping duration-[3s]" />
                <div className="relative bg-white dark:bg-slate-800 p-6 rounded-full shadow-2xl ring-1 ring-slate-200 dark:ring-slate-700">
                    <WifiOff className="w-12 h-12 text-red-500" />
                </div>
            </div>

            {/* Text Content */}
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                Connection Interrupted
            </h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
                {message}
                <br />
                <span className="text-xs opacity-75">Please check your internet connection or try again.</span>
            </p>

            {/* Actions */}
            <div className="flex items-center gap-4">
                <Link href="/">
                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                        <Home className="w-4 h-4" />
                        Go Home
                    </button>
                </Link>

                {onRetry && (
                    <button
                        onClick={onRetry}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-lg shadow-violet-500/25 transition"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Retry Connection
                    </button>
                )}
            </div>
        </div>
    );
};
