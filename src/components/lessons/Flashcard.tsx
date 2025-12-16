'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Repeat } from 'lucide-react';

interface FlashcardProps {
    word: string;
    translation: string;
    exampleSentence: string;
}

export default function Flashcard({ word, translation, exampleSentence }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    return (
        <div className='perspective-1000 w-full h-64 cursor-pointer group' onClick={() => setIsFlipped(!isFlipped)} style={{ perspective: '1000px' }}>
            <motion.div
                className='relative w-full h-full text-center transition-all duration-500'
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* Front */}
                <div
                    className='absolute w-full h-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-3xl shadow-sm hover:shadow-md flex flex-col items-center justify-center p-6 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/30 transition-colors'
                    style={{ backfaceVisibility: 'hidden' }}
                >
                    <span className="absolute top-4 right-4 text-xs font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest flex items-center gap-1 group-hover:text-indigo-400 transition-colors">
                        <Repeat className="w-3 h-3" /> Flip
                    </span>
                    <h3 className='text-3xl font-black text-slate-800 dark:text-white mb-2'>{word}</h3>
                    <p className='text-slate-400 dark:text-slate-500 text-sm font-medium'>Tap to reveal definition</p>
                </div>

                {/* Back */}
                <div
                    className='absolute w-full h-full rounded-3xl shadow-xl flex flex-col items-center justify-center p-6 bg-gradient-to-br from-indigo-600 to-purple-700 dark:from-indigo-900 dark:to-slate-900 border border-indigo-500/30 text-white'
                    style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: 'hidden'
                    }}
                >
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.1] rounded-3xl pointer-events-none" />
                    <h3 className='text-2xl font-bold mb-4 relative z-10'>{translation}</h3>
                    <div className="w-8 h-1 bg-white/20 rounded-full mb-4" />
                    <p className='text-center italic opacity-90 text-lg font-light relative z-10'>"{exampleSentence}"</p>
                </div>
            </motion.div>
        </div>
    );
}
