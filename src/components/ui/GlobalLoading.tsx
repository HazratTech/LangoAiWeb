/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React from 'react';
import Image from 'next/image';

interface GlobalLoadingProps {
    message?: string;
}

export const GlobalLoading: React.FC<GlobalLoadingProps> = ({
    message = "Preparing your learning space..."
}) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen w-full p-8 animate-in fade-in duration-500">
            <div className="relative group">
                {/* Glow Effect */}
                <div className="absolute -inset-4 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse" />

                {/* Logo Container */}
                <div className="relative w-24 h-24 mb-6 transition-transform duration-700 hover:scale-105">
                    {/* Breathing Animation Wrapper */}
                    <div className="w-full h-full animate-[bounce_3s_infinite]">
                        <Image
                            src="/logo.png"
                            alt="LangoAI Loading"
                            fill
                            className="object-contain drop-shadow-2xl"
                            sizes="96px"
                            priority
                        />
                    </div>
                </div>
            </div>

            {/* Loading Text */}
            <div className="flex flex-col items-center space-y-3">
                <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 animate-pulse">
                    LangoAI
                </h3>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-in slide-in-from-bottom-2 fade-in duration-700">
                    {message}
                </p>

                {/* Loading Spinner/Bar */}
                <div className="w-12 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-4">
                    <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 w-1/2 animate-[shimmer_1.5s_infinite_translateX(-100%)]" />
                </div>
            </div>

            <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
        </div>
    );
};
