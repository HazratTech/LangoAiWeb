'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Link from 'next/link';
import Image from 'next/image';
import { Home, MoveLeft, HelpCircle } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-slate-950 selection:bg-indigo-500/30">

            {/* Background: Floating Alphabet Particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 text-8xl font-bold text-indigo-500/5 animate-float-slow select-none">あ</div>
                <div className="absolute top-3/4 left-1/3 text-7xl font-bold text-violet-500/5 animate-float-delayed select-none">A</div>
                <div className="absolute top-1/3 right-1/4 text-9xl font-bold text-fuchsia-500/5 animate-float-reverse select-none">文</div>
                <div className="absolute bottom-1/4 right-1/3 text-6xl font-bold text-blue-500/5 animate-pulse-slow select-none">?</div>

                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

                {/* Radial Gradient Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[100px]" />
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex flex-col items-center text-center px-4 animate-in fade-in zoom-in-95 duration-700">

                {/* Creative Logo Integration: Zero Gravity Float */}
                {/* Creative Logo Integration: Zero Gravity Float */}
                <div className="relative mb-6 sm:mb-8 group">
                    {/* Glitch/Ghost Effect behind */}
                    <div className="absolute inset-0 bg-indigo-500/20 rounded-xl blur-xl animate-pulse" />

                    <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 animate-[float_6s_ease-in-out_infinite]">
                        <Image
                            src="/logo.png"
                            alt="Lost LangoAI Bird"
                            fill
                            sizes="(max-width: 640px) 96px, (max-width: 768px) 128px, 160px"
                            className="object-contain drop-shadow-2xl grayscale-[0.2] group-hover:grayscale-0 transition duration-500 bg-white/5 rounded-3xl p-4 backdrop-blur-sm border border-white/10"
                        />
                        {/* "Lost" Question Mark Badge */}
                        <div className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-10 h-10 sm:w-12 sm:h-12 bg-slate-900 rounded-full flex items-center justify-center border-2 border-indigo-500 shadow-lg animate-bounce text-indigo-400">
                            <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                        </div>
                    </div>
                </div>

                {/* Typography */}
                <h1 className="text-6xl sm:text-8xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-indigo-400 via-violet-400 to-fuchsia-400 mb-2 drop-shadow-2xl font-mono tracking-tighter">
                    404
                </h1>

                <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                    Lost in Translation?
                </h2>

                <p className="text-slate-400 max-w-md mx-auto mb-10 text-base sm:text-lg leading-relaxed">
                    It seems executed a query to an unknown dimension. <br />
                    This page doesn't exist in our current linguistic database.
                </p>

                {/* Actions */}
                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto max-w-xs sm:max-w-none mx-auto">
                    <button
                        onClick={() => window.history.back()}
                        className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-all border border-slate-700 font-medium group w-full sm:w-auto"
                    >
                        <MoveLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Go Back
                    </button>

                    <Link href="/dashboard" className="w-full sm:w-auto">
                        <button className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/25 transition-all font-medium hover:scale-105 active:scale-95 w-full sm:w-auto">
                            <Home className="w-4 h-4" />
                            Return to Dashboard
                        </button>
                    </Link>
                </div>
            </div>

            {/* CSS Animations */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(3deg); }
                }
                @keyframes float-slow {
                    0%, 100% { transform: translate(0, 0) rotate(0deg); }
                    50% { transform: translate(20px, -20px) rotate(10deg); }
                }
                @keyframes float-delayed {
                    0%, 100% { transform: translate(0, 0) rotate(0deg); }
                    50% { transform: translate(-20px, 20px) rotate(-5deg); }
                }
                @keyframes float-reverse {
                    0%, 100% { transform: translate(0, 0) rotate(0deg); }
                    50% { transform: translate(15px, 15px) rotate(5deg); }
                }
                .animate-float-slow { animation: float-slow 10s ease-in-out infinite; }
                .animate-float-delayed { animation: float-delayed 12s ease-in-out infinite; }
                .animate-float-reverse { animation: float-reverse 15s ease-in-out infinite; }
            `}</style>
        </div>
    );
}
