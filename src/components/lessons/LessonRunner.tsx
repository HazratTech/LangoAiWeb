'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ArrowRight, CheckCircle2, ChevronLeft, Volume2, Mic, Loader2 } from 'lucide-react';


import TTSButton from '@/components/common/TTSButton';
import confetti from 'canvas-confetti';

// --- SUB COMPONENTS ---

const ConceptView = ({ data }: { data: any }) => (
    <div className="flex flex-col gap-6">
        <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-500/30">
            <h2 className="text-2xl font-black text-indigo-900 dark:text-indigo-100 mb-4">{data.title}</h2>
            <div className="prose prose-lg dark:prose-invert leading-relaxed text-slate-700 dark:text-slate-300">
                <p>{data.explanation}</p>
            </div>
            {data.keyPoints && (
                <ul className="mt-6 space-y-3">
                    {data.keyPoints.map((point: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 text-slate-800 dark:text-slate-200 font-medium">
                            <div className="min-w-[24px] h-[24px] rounded-full bg-indigo-200 dark:bg-indigo-800 flex items-center justify-center text-indigo-700 dark:text-indigo-300 text-xs font-bold mt-0.5">
                                {i + 1}
                            </div>
                            {point}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    </div>
);

const VocabularyView = ({ data, language }: { data: any, language: string }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.items.map((item: any, i: number) => (
            <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors group"
            >
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {item.word}
                    </h3>
                    <TTSButton text={item.word} language={language} className="text-slate-400 hover:text-indigo-500" />
                </div>
                <div className="text-sm font-mono text-slate-400 mb-2">{item.pronunciation}</div>
                <div className="h-px w-12 bg-slate-100 dark:bg-slate-700 my-3" />
                <p className="text-slate-600 dark:text-slate-300 font-medium">{item.translation}</p>
                {item.example && (
                    <p className="text-xs text-slate-400 mt-2 italic">"{item.example}"</p>
                )}
            </motion.div>
        ))}
    </div>
);

const DialogueView = ({ data, language }: { data: any, language: string }) => (
    <div className="space-y-4 max-w-2xl mx-auto">
        {data.lines.map((line: any, i: number) => (
            <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.2 }}
                className={`flex flex-col ${i % 2 === 0 ? 'items-start' : 'items-end'}`}
            >
                <div className={`p-4 rounded-2xl max-w-[90%] ${i % 2 === 0
                    ? 'bg-white dark:bg-slate-800 rounded-bl-none border border-slate-200 dark:border-slate-700'
                    : 'bg-indigo-600 text-white rounded-br-none'
                    }`}>
                    <div className="flex items-center gap-2 mb-1 opacity-70 text-xs font-bold uppercase tracking-wider">
                        {line.speaker}
                        <TTSButton text={line.text} language={language} className={i % 2 === 0 ? 'text-indigo-600' : 'text-white'} />
                    </div>
                    <p className={`text-lg font-bold ${i % 2 === 0 ? 'text-slate-900 dark:text-white' : 'text-white'}`}>
                        {line.text}
                    </p>
                    <p className={`text-sm ${i % 2 === 0 ? 'text-slate-500 dark:text-slate-400' : 'text-indigo-200'}`}>
                        {line.pronunciation}
                    </p>
                    <p className={`text-sm mt-2 pt-2 border-t ${i % 2 === 0 ? 'border-slate-100 dark:border-slate-700 text-slate-600' : 'border-indigo-500/50 text-indigo-100'}`}>
                        {line.translation}
                    </p>
                </div>
            </motion.div>
        ))}
    </div>
);

const ExerciseView = ({ data, onCorrect, language, isLast, isGenerating }: { data: any, onCorrect: () => void, language: string, isLast: boolean, isGenerating: boolean }) => {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isChecked, setIsChecked] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [buildSentence, setBuildSentence] = useState<string[]>([]);

    const isRTL = ['Urdu', 'Arabic', 'Hebrew', 'Persian', 'Farsi', 'Pashto'].includes(language);

    const checkAnswer = () => {
        setIsChecked(true);
        let correct = false;

        // Normalize strings for robust comparison (trim spaces, handle undefined)
        const normalize = (str: string) => str ? str.trim().normalize("NFC") : "";

        if (data.type === 'sentence_builder') {
            const userAns = buildSentence.join(' ');
            correct = normalize(userAns) === normalize(data.correctAnswer);
        } else {
            // Fill in Blank
            correct = normalize(selectedOption || "") === normalize(data.correctAnswer);

            // Fallback: If AI gave index instead of text (rare but possible)
            if (!correct && !isNaN(Number(data.correctAnswer))) {
                const idx = Number(data.correctAnswer);
                if (data.options[idx] === selectedOption) correct = true;
            }
        }

        setIsCorrect(correct);
        if (correct) {
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        } else {
            console.log("Incorrect Answer Info:", {
                user: selectedOption,
                correct: data.correctAnswer,
                options: data.options,
                match: selectedOption === data.correctAnswer
            });
        }
    };

    // Reset internal state when data changes (new question)
    /* useEffect(() => { ... }, [data]) logic handled by key prop in parent or manual reset */

    return (
        <div className="max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-8 text-center">{data.question}</h3>
            {/* --- INTERFACE TYPES --- */}

            {data.type === 'sentence_builder' && (
                <div className="flex flex-col gap-8">
                    {/* Workspace */}
                    <div
                        className={`min-h-[80px] p-4 bg-slate-100 dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-wrap gap-2 items-center justify-center`}
                        dir={isRTL ? 'rtl' : 'ltr'}
                    >
                        {buildSentence.map((word, i) => (
                            <button
                                key={i}
                                onClick={() => setBuildSentence(prev => prev.filter((_, idx) => idx !== i))}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold shadow-sm hover:scale-105 transition-transform"
                            >
                                {word}
                            </button>
                        ))}
                    </div>
                    {/* Word Bank */}
                    <div className="flex flex-wrap gap-3 justify-center" dir={isRTL ? 'rtl' : 'ltr'}>
                        {data.options.map((word: string, i: number) => (
                            <button
                                key={i}
                                onClick={() => setBuildSentence(prev => [...prev, word])}
                                className="px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600"
                            >
                                {word}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Default / Fallback for all other types (Translate, Quiz, Matching, etc.) */}
            {data.type !== 'sentence_builder' && data.options && (
                <div className="grid grid-cols-1 gap-3" dir={isRTL ? 'rtl' : 'ltr'}>
                    {data.options.map((opt: string, i: number) => (
                        <button
                            key={i}
                            onClick={() => !isChecked && setSelectedOption(opt)}
                            className={`p-4 rounded-xl border-2 font-bold transition-all ${isRTL ? 'text-right' : 'text-left'}
                                ${selectedOption === opt
                                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-300'
                                }
                                ${isChecked && opt === data.correctAnswer ? '!bg-green-100 !border-green-500 !text-green-800' : ''}
                                ${isChecked && opt === selectedOption && !isCorrect ? '!bg-red-100 !border-red-500 !text-red-800' : ''}
                            `}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            )}

            {/* --- CHECK BUTTON (FIXED FOOTER) --- */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-all duration-300">
                <div className="max-w-2xl mx-auto">
                    {isChecked ? (
                        <div className={`p-4 rounded-xl flex items-center justify-between animate-in slide-in-from-bottom-4 ${isCorrect ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' : 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-300'}`}>
                            <div className="font-bold flex items-center gap-2">
                                {isCorrect ? <CheckCircle2 className="w-6 h-6" /> : '❌'}
                                <span className="text-sm sm:text-base">{isCorrect ? 'Excellent!' : `Correct: ${data.correctAnswer}`}</span>
                            </div>
                            {isCorrect && (
                                <button
                                    onClick={onCorrect}
                                    disabled={isGenerating}
                                    className="px-6 py-3 bg-green-600 text-white rounded-lg font-bold shadow-lg hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 active:scale-95 transition-transform"
                                >
                                    {isGenerating ? (
                                        <div className="flex items-center gap-2">
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            <span>Building Mission...</span>
                                        </div>
                                    ) : (
                                        <>
                                            {isLast ? 'Finish' : 'Next'} <ArrowRight className="w-5 h-5" />
                                        </>
                                    )}
                                </button>
                            )}
                            {!isCorrect && (
                                <button onClick={() => { setIsChecked(false); setBuildSentence([]); setSelectedOption(null); }} className="px-6 py-3 bg-rose-600 text-white rounded-lg font-bold shadow-lg hover:bg-rose-700 active:scale-95 transition-transform">
                                    Retry
                                </button>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={checkAnswer}
                            disabled={!selectedOption && buildSentence.length === 0}
                            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 active:scale-95 transition-all"
                        >
                            Check Answer
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- MAIN RUNNER ---

export default function LessonRunner({ lesson, onComplete, isGenerating = false }: { lesson: any, onComplete: () => void, isGenerating?: boolean }) {
    const modules = lesson.modules || [];
    const language = lesson.language || 'English';
    const [currentIndex, setCurrentIndex] = useState(0);

    const currentModule = modules[currentIndex];
    const isLast = currentIndex === modules.length - 1;

    const handleNext = () => {
        if (isLast) {
            onComplete();
        } else {
            setCurrentIndex(prev => prev + 1);
        }
    };

    // Calculate Progress
    const progress = ((currentIndex) / modules.length) * 100;

    return (
        <div className="w-full max-w-4xl mx-auto px-4 pb-32">

            {/* Progress Bar */}
            <div className="mb-8">
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-indigo-500"
                    />
                </div>
                <div className="flex justify-between text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">
                    <span>Step {currentIndex + 1} of {modules.length}</span>
                    <span>{currentModule?.type}</span>
                </div>
            </div>

            {/* Content Area */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    {currentModule?.type === 'concept' && <ConceptView data={currentModule.data} />}
                    {currentModule?.type === 'vocabulary' && <VocabularyView data={currentModule.data} language={language} />}
                    {currentModule?.type === 'dialogue' && <DialogueView data={currentModule.data} language={language} />}
                    {currentModule?.type === 'exercise' && <ExerciseView key={currentIndex} data={currentModule.data} onCorrect={handleNext} language={language} isLast={isLast} isGenerating={isGenerating} />}
                </motion.div>
            </AnimatePresence>

            {/* Navigation Footer (Hidden for Exercises which have their own flow) */}
            {currentModule?.type !== 'exercise' && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 pb-[env(safe-area-inset-bottom)]">
                    <div className="max-w-4xl mx-auto flex gap-3 items-center">
                        <button
                            onClick={() => setCurrentIndex(p => Math.max(0, p - 1))}
                            disabled={currentIndex === 0}
                            className="p-3.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl disabled:opacity-30 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all shrink-0"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={isGenerating}
                            className={`flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed`}
                        >
                            {isGenerating ? (
                                <div className="flex items-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Generating...</span>
                                </div>
                            ) : (
                                <>
                                    {isLast ? 'Complete' : 'Continue'} <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </div >
                </div >
            )}

        </div >
    );
}
