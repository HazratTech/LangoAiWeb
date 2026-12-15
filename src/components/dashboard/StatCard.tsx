'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

interface StatCardProps {
    label: string;
    value: string | number;
    subValue?: string;
    icon: React.ReactNode;
    color: string;
}

export default function StatCard({ label, value, subValue, icon, color }: StatCardProps) {
    return (
        <div className="group relative p-4 md:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 ${color} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110 pointer-events-none`} />

            <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex items-center gap-2.5 mb-3">
                    <div className={`p-2 rounded-xl ${color} text-white shadow-xs shrink-0`}>
                        {icon}
                    </div>
                    <span className="text-slate-500 dark:text-slate-400 font-bold text-xs uppercase tracking-wider truncate">
                        {label}
                    </span>
                </div>

                <div className="space-y-1">
                    <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {value}
                    </div>
                    {subValue && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5 truncate">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />
                            <span className="truncate">{subValue}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
