'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import TTSButton from '../common/TTSButton';
import { Volume2 } from 'lucide-react';
import { getLanguageConfig, detectScriptLanguage } from '@/config/languages';

interface InteractivePhraseProps {
    text: string;
    language: string;
    variant?: 'neutral' | 'error' | 'success';
}

export default function InteractivePhrase({ text, language, variant = 'neutral' }: InteractivePhraseProps) {
    const cleanText = text.replace(/\[\[|\]\]/g, '');
    const [isPlaying, setIsPlaying] = useState(false);

    const detectedConfig = detectScriptLanguage(cleanText);
    const config = (detectedConfig?.fontClass) ? detectedConfig : getLanguageConfig(language);

    const styles = {
        neutral: "bg-indigo-50/90 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/80 shadow-xs",
        error: "bg-rose-50/90 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/80 line-through decoration-rose-400 shadow-xs",
        success: "bg-emerald-50/90 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80 font-medium shadow-xs"
    };

    return (
        <TTSButton
            text={cleanText}
            language={language}
            onPlayStateChange={setIsPlaying}
            className="inline-block mx-0.5 align-middle group relative"
        >
            <motion.span
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                    inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-semibold
                    cursor-pointer select-none transition-all duration-150
                    ${styles[variant]}
                    ${isPlaying ? 'ring-2 ring-indigo-500' : ''}
                    ${config.fontClass || ''}
                `}
            >
                <span>{cleanText}</span>
                <Volume2 className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />
            </motion.span>
        </TTSButton>
    );
}
