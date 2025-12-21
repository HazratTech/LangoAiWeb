'use client';

import { motion } from 'framer-motion';

interface StatCardProps {
    label: string;
    value: string | number;
    subValue?: string;
    icon: React.ReactNode;
    color: string;
}

export default function StatCard({ label, value, subValue, icon, color }: StatCardProps) {
    return (
        <div className="group relative p-3 md:p-4 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 ${color} opacity-10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110`} />

            <div className="relative z-10">
                <div className="flex items-center gap-2 md:gap-3 mb-2 md:mb-3">
                    <div className={`p-1.5 md:p-2 rounded-lg ${color} text-white shadow-sm`}>
                        {icon}
                    </div>
                    <span className="text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-wider truncate">{label}</span>
                </div>
                <div className="flex items-baseline gap-1">
                    <div className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">{value}</div>
                </div>
                {subValue && (
                    <div className="text-[10px] md:text-xs text-slate-400 font-medium mt-1 flex items-center gap-1 truncate">
                        <div className="w-1 h-1 rounded-full bg-slate-300 shrink-0" />
                        {subValue}
                    </div>
                )}
            </div>
        </div>
    );
}
