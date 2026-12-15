'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Link from 'next/link';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';

export default function HeroActions() {
    const { isSignedIn } = useAuth();

    const scrollToFeatures = () => {
        const element = document.getElementById('method-section');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto">
                <button className="w-full h-13 px-8 bg-slate-900 text-white rounded-xl font-bold text-base shadow-lg shadow-slate-900/15 hover:bg-black hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer">
                    <span>{isSignedIn ? 'Open Voice Dashboard' : 'Try 60-Second Speaking Challenge'}</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </Link>

            <button
                type="button"
                onClick={scrollToFeatures}
                className="w-full sm:w-auto h-13 px-7 bg-white text-slate-700 border border-slate-200/90 rounded-xl font-semibold text-base hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
                <PlayCircle className="w-4 h-4 text-indigo-600" />
                <span>See the 3-Step Method</span>
            </button>
        </div>
    );
}
