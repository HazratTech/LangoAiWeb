'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface FlashcardProps {
    word: string;
    translation: string;
    exampleSentence: string;
}

export default function Flashcard({ word, translation, exampleSentence }: FlashcardProps) {
    const [isFlipped, setIsFlipped] = useState(false);

    return (
        <div className='perspective-1000 w-full h-64 cursor-pointer' onClick={() => setIsFlipped(!isFlipped)} style={{ perspective: '1000px' }}>
            <motion.div
                className='relative w-full h-full text-center transition-all duration-500'
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ transformStyle: 'preserve-3d' }}
            >
                {/* Front */}
                <div
                    className='absolute w-full h-full bg-white border-2 border-blue-100 rounded-3xl shadow-lg flex flex-col items-center justify-center p-6'
                    style={{ backfaceVisibility: 'hidden' }}
                >
                    <h3 className='text-3xl font-extrabold text-blue-600 mb-2'>{word}</h3>
                    <p className='text-gray-400 text-sm'>Click to reveal</p>
                </div>

                {/* Back */}
                <div
                    className='absolute w-full h-full rounded-3xl shadow-lg flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                    style={{
                        transform: "rotateY(180deg)",
                        backfaceVisibility: 'hidden'
                    }}
                >
                    <h3 className='text-2xl font-bold mb-4'>{translation}</h3>
                    <p className='text-center italic opacity-90 text-lg'>"{exampleSentence}"</p>
                </div>
            </motion.div>
        </div>
    );
}
