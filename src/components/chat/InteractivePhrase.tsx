import { useState } from 'react';
import { motion } from 'framer-motion';
import TTSButton from '../common/TTSButton';
import { Volume2 } from 'lucide-react';

interface InteractivePhraseProps {
    text: string;
    language: string;
    variant?: 'neutral' | 'error' | 'success';
}

export default function InteractivePhrase({ text, language, variant = 'neutral' }: InteractivePhraseProps) {
    const cleanText = text.replace(/\[\[|\]\]/g, '');
    const [isPlaying, setIsPlaying] = useState(false);

    // Dynamic Styles based on Variant
    const styles = {
        neutral: "from-indigo-500/10 to-indigo-600/10 dark:from-indigo-400/20 dark:to-indigo-500/20 border-indigo-500/20 dark:border-indigo-400/30 text-indigo-700 dark:text-indigo-300",
        error: "from-red-500/10 to-rose-500/10 dark:from-red-900/40 dark:to-rose-900/40 border-rose-200 dark:border-rose-700/50 text-rose-700 dark:text-rose-200 line-through decoration-rose-500/50",
        success: "from-emerald-500/10 to-green-500/10 dark:from-emerald-900/40 dark:to-green-900/40 border-emerald-200 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-200 font-bold"
    };

    return (
        <TTSButton
            text={cleanText}
            language={language}
            onPlayStateChange={setIsPlaying}
            className="inline-block mx-1 align-baseline group relative"
        >
            <motion.span
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                    inline-flex items-center gap-1.5 px-3 py-1 rounded-xl my-1
                    bg-gradient-to-r border backdrop-blur-md
                    cursor-pointer select-none
                    hover:shadow-lg hover:shadow-indigo-500/10 dark:hover:shadow-indigo-500/30
                    transition-all duration-300
                    ${styles[variant]}
                    ${isPlaying ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900' : ''}
                `}
            >
                <span className="tracking-wide">
                    {cleanText}
                </span>
                <span className={`
                    w-5 h-5 rounded-full flex items-center justify-center
                    opacity-0 group-hover:opacity-100 transition-opacity -ml-1 group-hover:ml-0
                    ${variant === 'error' ? 'bg-rose-500 text-white' : ''}
                    ${variant === 'success' ? 'bg-emerald-500 text-white' : ''}
                    ${variant === 'neutral' ? 'bg-indigo-500 text-white' : ''}
                `}>
                    <Volume2 className="w-3 h-3" />
                </span>
            </motion.span>
        </TTSButton>
    );
}
