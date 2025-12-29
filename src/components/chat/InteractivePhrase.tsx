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

    // Auto-detect script to ensure correct font (e.g. Arabic highlights in English text)
    const detectedConfig = detectScriptLanguage(cleanText);
    const config = (detectedConfig?.fontClass) ? detectedConfig : getLanguageConfig(language);

    // Dynamic Styles based on Variant
    // Dynamic Styles based on Variant (Refined for Minimalist/Industry Look)
    const styles = {
        neutral: "bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20",
        error: "bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-500/20 line-through decoration-rose-400/50",
        success: "bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20 font-medium"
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
                    inline-flex items-center gap-1 px-2 py-0.5 rounded-md
                    cursor-pointer select-none
                    transition-all duration-200
                    ${styles[variant]}
                    ${isPlaying ? 'ring-1 ring-indigo-500' : ''}
                    ${config.fontClass || ''}
                `}
            >
                <span className={`${(config.code === 'Arabic' || config.code === 'Urdu') ? '' : 'tracking-normal'} text-[0.95em]`}>
                    {cleanText}
                </span>
                <span className={`
                    w-4 h-4 rounded-full flex items-center justify-center
                    opacity-50 group-hover:opacity-100 transition-opacity
                    ${variant === 'error' ? 'text-rose-500' : ''}
                    ${variant === 'success' ? 'text-emerald-500' : ''}
                    ${variant === 'neutral' ? 'text-indigo-500' : ''}
                `}>
                    <Volume2 className="w-3 h-3" />
                </span>
            </motion.span>
        </TTSButton>
    );
}
