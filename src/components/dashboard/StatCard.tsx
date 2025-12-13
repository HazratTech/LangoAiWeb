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
        <div className={`p-4 rounded-2xl border ${color} bg-white transition-transform hover:scale-105`}>
            <div className="flex items-center gap-3 mb-2">
                {icon}
                <span className="text-gray-500 font-bold text-xs uppercase tracking-wider">{label}</span>
            </div>
            <div className="text-2xl font-black text-gray-800">{value}</div>
            {subValue && <div className="text-xs text-gray-400 font-medium mt-1">{subValue}</div>}
        </div>
    );
}
