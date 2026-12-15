/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Roadmap from '@/components/landing/Roadmap';

export const metadata: Metadata = {
    title: 'Product Roadmap | The Future of AI Language Learning',
    description: 'Explore our vision for 2026 and beyond. From adaptive AI tutors to real-world fluency packs, see what we are building to help you master languages faster.',
    keywords: ['AI Language Learning', 'Roadmap', 'Language App Features', 'Future of EdTech', 'Speaking Practice', 'Fluency Goals'],
    openGraph: {
        title: 'Langos Roadmap - The Mission to Fluency',
        description: 'See the future of language learning. Adaptive AI, Voice Realism, and Cultural Mastery coming in 2026.',
        type: 'website',
    }
};



export default function RoadmapPage() {
    return (
        <main className="min-h-screen bg-slate-900 selection:bg-indigo-500 selection:text-white">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 w-full z-50 px-6 py-6 bg-gradient-to-b from-slate-900/90 to-transparent backdrop-blur-[2px]">
                <div className="max-w-7xl mx-auto">
                    <Link href="/" className="inline-flex items-center gap-3 group">
                        <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300 relative">
                            <Image src="/logo.png" alt="Lango" fill className="object-cover rounded-xl" sizes="40px" />
                        </div>
                        <span className="text-xl font-black text-white tracking-tight">Langos</span>
                    </Link>
                </div>
            </nav>

            {/* The Full Roadmap Component handles its own internal layout */}
            <div className="pt-20">
                <Roadmap />
            </div>
        </main>
    );
}
