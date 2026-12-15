/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import Link from 'next/link';
import Image from 'next/image';
import { Menu, Zap, Sparkles } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';

export default function MobileHeader({ onOpen }: { onOpen: () => void }) {
    const { stats } = useUserStats();

    return (
        <div className="md:hidden flex items-center justify-between p-3.5 bg-slate-950 text-white sticky top-0 z-40 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center overflow-hidden border border-slate-800 shadow-xs">
                    <Image src="/logo.png" alt="Lango" width={32} height={32} className="object-cover" />
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-black text-white leading-none">Langos</span>
                    <span className="text-[10px] font-medium text-slate-400">Language AI</span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {/* AI Tier Badge */}
                <div className="hidden sm:flex items-center gap-1.5 bg-slate-900 rounded-full px-2.5 py-1 border border-slate-800">
                    <div className={`w-2 h-2 rounded-full ${stats?.tier && stats?.tier !== 'Free' ? 'bg-cyan-400' : 'bg-emerald-400'}`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        {stats?.tier === 'Tier2' || stats?.tier === 'Tier3' ? 'Pro' : 'Free'}
                    </span>
                </div>

                <Link href="/pricing" title="AI Practice Credits">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 rounded-full border border-slate-800 active:scale-95 transition-transform">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="font-bold text-xs tracking-wide text-slate-200 tabular-nums">{Math.floor(stats?.tokens || 0)}</span>
                    </div>
                </Link>
                <button
                    onClick={onOpen}
                    className="p-1.5 hover:bg-slate-900 rounded-lg transition-colors text-slate-300 hover:text-white"
                >
                    <Menu className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
