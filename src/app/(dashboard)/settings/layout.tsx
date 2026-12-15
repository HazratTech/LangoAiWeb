/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { SettingsSidebar } from '@/components/settings/SettingsSidebar';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-full pb-20 bg-slate-50 dark:bg-slate-950">
            <div className="max-w-5xl mx-auto px-4 md:px-6 pt-6 md:pt-10">
                <div className="flex items-center gap-4 mb-6 md:mb-8">
                    <Link href="/profile" className="md:hidden p-2 -ml-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
                        <ArrowLeft className="w-6 h-6" />
                    </Link>
                    <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">Settings</h1>
                </div>

                <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                    {/* Settings Navigation */}
                    <div className="w-full md:w-64 flex-shrink-0">
                        <div className="sticky top-20 md:top-24 z-10">
                            <SettingsSidebar />
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 min-w-0">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xl">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
