'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion } from 'framer-motion';
import { Medal } from 'lucide-react';

interface LeaderboardRowProps {
    rank: number;
    displayName: string;
    xp: number;
    isCurrentUser: boolean;
}

export default function LeaderboardRow({ rank, displayName, xp, isCurrentUser }: LeaderboardRowProps) {
    const getMedal = (rank: number) => {
        switch (rank) {
            case 1: return <Medal className="w-6 h-6 text-yellow-500" />;
            case 2: return <Medal className="w-6 h-6 text-gray-400" />;
            case 3: return <Medal className="w-6 h-6 text-orange-400" />;
            default: return <span className="font-bold text-gray-500 w-6 text-center">{rank}</span>;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: rank * 0.1 }}
            className={`flex items-center justify-between p-4 rounded-2xl mb-2 ${isCurrentUser ? 'bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-200 dark:border-indigo-500/50' : 'bg-white dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700/50'
                }`}
        >
            <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-8 h-8">
                    {getMedal(rank)}
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold">
                        {displayName.charAt(0).toUpperCase()}
                    </div>
                    <span className={`font-bold ${isCurrentUser ? 'text-indigo-900 dark:text-indigo-300' : 'text-gray-700 dark:text-gray-200'}`}>
                        {displayName} {isCurrentUser && '(You)'}
                    </span>
                </div>
            </div>
            <div className="font-bold text-indigo-600 dark:text-indigo-400">
                {xp} Pts
            </div>
        </motion.div>
    );
}
