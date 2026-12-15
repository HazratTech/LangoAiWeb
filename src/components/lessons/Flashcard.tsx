'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Repeat } from 'lucide-react';
import TTSButton from '@/components/common/TTSButton';

interface FlashcardProps {
    word: string;
    translation: string;
    exampleSentence: string;
    language?: string;
}

export default function Flashcard({ word, translation, exampleSentence, language = 'Spanish' }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    return (
        <div
            className="perspective-1000 w-full h-64 cursor-pointer group select-none"
            onClick={() => setIsFlipped(!isFlipped)}
            style={{ perspective: '1000px' }}
        >
            <motion.div
                className="relative w-full h-full text-center transition-all duration-500"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* Front Side */}
                <div
                    className="absolute w-full h-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs hover:shadow-md flex flex-col items-center justify-between p-6 transition-all"
                    style={{ backfaceVisibility: 'hidden' }}
                >
                    <div className="w-full flex items-center justify-between text-xs">
                        <TTSButton
                            text={word}
                            language={language}
                            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                        />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1 group-hover:text-indigo-500 transition-colors">
                            <Repeat className="w-3 h-3" /> Flip
                        </span>
                    </div>

                    <div className="my-auto">
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-1">
                            {word}
                        </h3>
                        <p className="text-slate-400 text-xs font-medium">Tap card to see definition</p>
                    </div>

                    <div className="w-full text-center">
                        <span className="text-[11px] font-medium text-slate-400">Target Vocabulary</span>
                    </div>
                </div>

                {/* Back Side */}
                <div
                    className="absolute w-full h-full rounded-3xl shadow-md flex flex-col items-center justify-between p-6 bg-slate-900 text-white border border-slate-800"
                    style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: 'hidden'
                    }}
                >
                    <div className="w-full flex items-center justify-between text-xs">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Meaning</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Repeat className="w-3 h-3" /> Flip Back
                        </span>
                    </div>

                    <div className="my-auto space-y-3 px-2">
                        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{translation}</h3>
                        {exampleSentence && (
                            <p className="text-xs sm:text-sm text-slate-300 italic max-w-sm mx-auto leading-relaxed">
                                "{exampleSentence}"
                            </p>
                        )}
                    </div>

                    <div className="w-full flex items-center justify-center">
                        <TTSButton
                            text={exampleSentence || translation}
                            language={language}
                            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-indigo-300 transition-colors"
                        />
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
