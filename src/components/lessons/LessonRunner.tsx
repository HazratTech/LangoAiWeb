'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ArrowRight, CheckCircle2, ChevronLeft, Volume2, Mic, Loader2, Award, X, BookOpen, Sparkles } from 'lucide-react';
import TTSButton from '@/components/common/TTSButton';
import FeedbackWidget from '@/components/common/FeedbackWidget';
import confetti from 'canvas-confetti';
import { getLanguageConfig } from '@/config/languages';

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

const VocabularyView = ({ data, language }: { data: any, language: string }) => {
    const config = getLanguageConfig(language);

    const getTargetText = (item: any) => {
        if (config.isNonLatin) {
            const isWordLatin = /^[a-zA-Z0-9\s.,'?!()[\]-]+$/.test(item.word);
            if (isWordLatin && item.translation) {
                return item.translation;
            }
        }
        return item.word;
    };

    const items = data.items || data.words || data.vocabulary || [];

    if (!items || items.length === 0) {
        return (
            <div className="text-center p-8 text-slate-400 dark:text-slate-500 italic">
                No vocabulary words found for this lesson.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((item: any, i: number) => {
                const textToSpeak = getTargetText(item);
                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors group"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <h3 className={`text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 ${config.fontClass || ''}`}>
                                {item.word}
                            </h3>
                            <TTSButton text={textToSpeak} language={language} className="text-slate-400 hover:text-indigo-500" />
                        </div>
                        <div className="text-sm font-mono text-slate-400 mb-2">{item.pronunciation}</div>
                        <div className="h-px w-12 bg-slate-100 dark:bg-slate-700 my-3" />
                        <p className="text-slate-600 dark:text-slate-300 font-medium">{item.translation}</p>
                        {item.example && (
                            <p className="text-xs text-slate-400 mt-2 italic">"{item.example}"</p>
                        )}
                    </motion.div>
                )
            })}
        </div>
    );
};

const DialogueView = ({ data, language }: { data: any, language: string }) => {
    const config = getLanguageConfig(language);
    return (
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
                        <p className={`text-lg font-bold ${i % 2 === 0 ? 'text-slate-900 dark:text-white' : 'text-white'} ${config.fontClass || ''}`}>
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
};

const RecognitionView = ({ data, onCorrect, onAnswer, isGenerating, isExam = false }: { data: any, onCorrect: (isCorrect: boolean) => void, onAnswer?: (isCorrect: boolean) => void, isGenerating: boolean, isExam?: boolean }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

    const handleCheck = (option: string) => {
        setSelected(option);
        const correct = option === data.correctAnswer;
        setIsCorrect(correct);
        if (onAnswer) onAnswer(correct); // Real-time update

        if (correct) {
            confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
        }
    };

    const handleContinue = () => {
        onCorrect(isCorrect === true);
    };

    const handleRetry = () => {
        setSelected(null);
        setIsCorrect(null);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">
                    {data.goal || "Vocabulary Check"}
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">{data.question}</h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {data.options.map((opt: string, i: number) => (
                    <button
                        key={i}
                        onClick={() => {
                            if (!isCorrect && selected !== opt) handleCheck(opt);
                        }}
                        disabled={selected !== null && !isExam && selected !== opt}
                        className={`p-5 rounded-2xl border-2 font-bold text-lg transition-all text-left flex justify-between items-center group
                            ${selected === opt
                                ? isCorrect
                                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                                    : 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                            }
                        `}
                    >
                        <span>{opt}</span>
                        {selected === opt && (
                            <span className="flex items-center">
                                {isCorrect ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <X className="w-6 h-6 text-rose-500" />}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Actions for Recognition View */}
            {(selected !== null) && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 animate-in slide-in-from-bottom-4">
                    <div className="max-w-2xl mx-auto flex flex-col gap-3">
                        {/* Feedback Text with Positive Recasting */}
                        <div className="text-center space-y-1">
                            <div className={`font-black text-xl ${isCorrect ? 'text-green-600 dark:text-green-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                {isCorrect ? 'Great job! That is correct.' : 'Almost! A more natural choice is:'}
                            </div>
                            {!isCorrect && data.correctAnswer && (
                                <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                    {data.correctAnswer}
                                </div>
                            )}
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3">
                            {!isCorrect && !isExam && (
                                <button
                                    onClick={handleRetry}
                                    className="flex-1 py-3.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                                >
                                    Try Again
                                </button>
                            )}

                            {(isCorrect || isExam) && (
                                <button
                                    onClick={handleContinue}
                                    disabled={isGenerating}
                                    className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                                >
                                    {isGenerating ? <Loader2 className="animate-spin" /> : <>Continue <ArrowRight className="w-5 h-5" /></>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const StructureFocusView = ({ data, onCorrect, isGenerating, isExam = false }: { data: any, onCorrect: (isCorrect: boolean) => void, isGenerating?: boolean, isExam?: boolean }) => {
    // StructureFocusView is always considered "correct" as it's a concept explanation.
    const isCorrect = true;

    return (
        <div className="max-w-2xl mx-auto flex flex-col items-center text-center gap-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-2">
                <BookOpen className="w-8 h-8" />
            </div>

            <h2 className="text-3xl font-black text-slate-900 dark:text-white">Grammar Focus</h2>

            <div className="prose prose-lg dark:prose-invert text-slate-600 dark:text-slate-300 leading-relaxed max-w-none">
                <p>{data.explanation}</p>
            </div>

            <div className="w-full bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Example</p>
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">{data.example.sentence}</p>
                <p className="text-sm font-mono text-slate-400 mb-4">{data.example.pronunciation}</p>
                <p className="text-lg text-slate-700 dark:text-slate-300">{data.example.translation}</p>
            </div>

            {/* Footer for Structure Focus */}
            {/* Footer for Structure Focus */}
            <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800">
                <div className="max-w-xl mx-auto">
                    <button
                        onClick={() => onCorrect(true)}
                        className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-wider hover:bg-indigo-700 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                        disabled={isGenerating}
                    >
                        {isGenerating ? <Loader2 className="animate-spin" /> : <>Got it <ArrowRight className="w-5 h-5" /></>}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ErrorDetectionView = ({ data, onCorrect, onAnswer, isGenerating, isExam = false }: { data: any, onCorrect: (isCorrect: boolean) => void, onAnswer?: (isCorrect: boolean) => void, isGenerating: boolean, isExam?: boolean }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

    const handleCheck = (option: string) => {
        setSelected(option);
        const correct = option === data.correctAnswer;
        setIsCorrect(correct);
        if (onAnswer) onAnswer(correct);

        if (correct) {
            confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
        }
    };

    const handleContinue = () => {
        onCorrect(isCorrect === true);
    };

    const handleRetry = () => {
        setSelected(null);
        setIsCorrect(null);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 text-xs font-bold uppercase tracking-wider">
                    {data.goal || "Find the Mistake"}
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">{data.question}</h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {data.options.map((opt: string, i: number) => (
                    <button
                        key={i}
                        onClick={() => {
                            if (!isCorrect && selected !== opt) handleCheck(opt);
                        }}
                        disabled={selected !== null && !isExam && selected !== opt}
                        className={`p-5 rounded-2xl border-2 font-bold text-lg transition-all text-left flex justify-between items-center group
                            ${selected === opt
                                ? isCorrect
                                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                                    : 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                            }
                        `}
                    >
                        <span>{opt}</span>
                        {selected === opt && (
                            <span className="flex items-center">
                                {isCorrect ? <CheckCircle2 className="w-6 h-6 text-green-500" /> : <X className="w-6 h-6 text-rose-500" />}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {(selected !== null) && (
                <div className={`fixed bottom-0 left-0 right-0 z-50 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-all duration-300 border-t-2 shadow-2xl animate-in slide-in-from-bottom-4
                    ${isCorrect
                        ? 'bg-green-100 dark:bg-green-950 border-green-500' // Success
                        : 'bg-rose-100 dark:bg-rose-950 border-rose-500'    // Error
                    }`}>
                    <div className="max-w-2xl mx-auto p-4 flex flex-col gap-4">
                        {/* Feedback Header */}
                        <div className="flex items-center gap-3">
                            <div className={`rounded-full p-1 ${isCorrect ? 'bg-green-500 text-white' : 'bg-rose-500 text-white'}`}>
                                {isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <X className="w-6 h-6" />}
                            </div>
                            <div className="flex flex-col">
                                <span className={`font-black text-2xl ${isCorrect ? 'text-green-800 dark:text-green-100' : 'text-rose-800 dark:text-rose-100'}`}>
                                    {isCorrect ? 'Great job!' : 'Good try — here is the correction:'}
                                </span>
                                {!isCorrect && data.correctAnswer && (
                                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">
                                        Correct answer: {data.correctAnswer}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="w-full">
                            {!isCorrect && !isExam && (
                                <button onClick={handleRetry} className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-[0_4px_0_0_rgba(225,29,72,1)] hover:bg-rose-700 hover:shadow-[0_2px_0_0_rgba(225,29,72,1)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] transition-all">
                                    Try Again
                                </button>
                            )}
                            {(isCorrect || isExam) && (
                                <button onClick={handleContinue} disabled={isGenerating} className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest shadow-[0_4px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_2px_0_0_rgba(0,0,0,0.2)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] transition-all flex items-center justify-center gap-2
                                    ${isCorrect
                                        ? 'bg-green-600 text-white hover:bg-green-700 shadow-[0_4px_0_0_rgba(22,163,74,1)] hover:shadow-[0_2px_0_0_rgba(22,163,74,1)]'
                                        : 'bg-slate-800 text-white hover:bg-slate-900'
                                    }`}>
                                    {isGenerating ? <Loader2 className="animate-spin" /> : <>Continue <ArrowRight className="w-5 h-5" /></>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const MiniComprehensionView = ({ data, onCorrect, onAnswer, isGenerating, language, isExam = false }: { data: any, onCorrect: (isCorrect: boolean) => void, onAnswer?: (isCorrect: boolean) => void, isGenerating: boolean, language: string, isExam?: boolean }) => {
    const [selected, setSelected] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

    const handleCheck = (option: string) => {
        setSelected(option);
        const correct = option === data.correctAnswer;
        setIsCorrect(correct);
        if (onAnswer) onAnswer(correct);
        if (correct) {
            confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
        }
    };

    const handleContinue = () => {
        onCorrect(isCorrect === true);
    };

    const handleRetry = () => {
        setSelected(null);
        setIsCorrect(null);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500" />

                <div className="flex justify-between items-start mb-6">
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
                        Read & Answer
                    </span>
                    <TTSButton text={data.text.sentence} language={language} />
                </div>

                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 leading-relaxed">
                    {data.text.sentence}
                </h3>
                <p className="text-sm font-mono text-slate-400 mb-4">{data.text.pronunciation}</p>
                <p className="text-lg text-slate-600 dark:text-slate-300 italic mb-8 border-l-2 border-slate-200 dark:border-slate-700 pl-4">
                    "{data.text.translation}"
                </p>

                <div className="h-px bg-slate-100 dark:bg-slate-700 mb-8" />

                <h4 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-6">
                    {data.question}
                </h4>

                <div className="grid grid-cols-1 gap-3">
                    {data.options.map((opt: string, i: number) => (
                        <button
                            key={i}
                            onClick={() => {
                                if (!isCorrect && selected !== opt) handleCheck(opt);
                            }}
                            disabled={selected !== null && !isExam && selected !== opt}
                            className={`p-4 rounded-xl border-2 font-bold transition-all text-left flex justify-between items-center
                                ${selected === opt
                                    ? isCorrect
                                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                                        : 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300'
                                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                                }
                            `}
                        >
                            <span>{opt}</span>
                            {selected === opt && (
                                <span className="flex items-center">
                                    {isCorrect ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <X className="w-5 h-5 text-rose-500" />}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {(selected !== null) && (
                <div className={`fixed bottom-0 left-0 right-0 p-4 z-50 animate-in slide-in-from-bottom-4 transition-colors duration-300 border-t-4 pb-[calc(1rem+env(safe-area-inset-bottom))]
                    ${isCorrect
                        ? 'bg-green-100 dark:bg-green-900 border-green-500'
                        : 'bg-rose-100 dark:bg-rose-900 border-rose-500'
                    }`}>
                    <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className={`flex items-center gap-3 font-bold text-2xl ${isCorrect ? 'text-green-800 dark:text-green-100' : 'text-rose-800 dark:text-rose-100'}`}>
                            {isCorrect
                                ? <><CheckCircle2 className="w-8 h-8 flex-shrink-0" /> <span>Great job!</span></>
                                : <><X className="w-8 h-8 text-rose-500 flex-shrink-0" /> <span>Good attempt — try again</span></>
                            }
                        </div>
                        <div className="flex gap-3 w-full sm:w-auto">
                            {!isCorrect && !isExam && (
                                <button onClick={handleRetry} className="flex-1 sm:flex-none sm:min-w-[150px] py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-wider shadow-lg hover:bg-rose-700 active:scale-95 transition-all text-sm">
                                    Try Again
                                </button>
                            )}
                            {(isCorrect || isExam) && (
                                <button onClick={handleContinue} disabled={isGenerating} className={`flex-1 sm:flex-none sm:min-w-[150px] py-4 rounded-2xl font-black uppercase tracking-wider shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 text-sm ${isCorrect ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-slate-800 text-white hover:bg-slate-900'}`}>
                                    {isGenerating ? <Loader2 className="animate-spin" /> : <>Continue <ArrowRight className="w-5 h-5" /></>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const ExerciseView = ({ data, onCorrect, onAnswer, language, isLast, isGenerating, isExam = false, onBack }: { data: any, onCorrect: (isCorrect: boolean) => void, onAnswer?: (isCorrect: boolean) => void, language: string, isLast: boolean, isGenerating: boolean, isExam?: boolean, onBack: () => void }) => {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isChecked, setIsChecked] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [buildSentence, setBuildSentence] = useState<string[]>([]);

    const config = getLanguageConfig(language);
    const isRTL = config.direction === 'rtl';

    const checkAnswer = () => {
        setIsChecked(true);
        let correct = false;

        // Normalize strings for robust comparison
        const normalize = (str: string, isSentenceBuilder: boolean = false) => {
            if (!str) return "";
            let s = str.trim().normalize("NFC");

            // 1. Remove Diacritics/Tatweel (Arabic/Urdu)
            s = s.replace(/[\u064B-\u065F\u0640]/g, "");
            // 2. Normalize Alif
            s = s.replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627");

            // 3. For Sentence Builder: Strip ALL punctuation to match blocks against full sentence
            if (isSentenceBuilder) {
                s = s.replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
            }

            return s.toLowerCase();
        };

        if (data.type === 'sentence_builder') {
            const separator = config.hasSpaces ? ' ' : '';
            const userAns = buildSentence.join(separator);

            // Compare normalized versions (ignoring punctuation/case)
            correct = normalize(userAns, true) === normalize(data.correctAnswer, true);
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
        if (onAnswer) onAnswer(correct);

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
                                className={`px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold shadow-sm hover:scale-105 transition-transform ${config.fontClass || ''}`}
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
                                className={`px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-lg font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-600 ${config.fontClass || ''}`}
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
                            className={`p-4 rounded-xl border-2 font-bold transition-all ${isRTL ? 'text-right' : 'text-left'} ${config.fontClass || ''}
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
            <div className={`fixed bottom-0 left-0 right-0 z-50 pb-[calc(1rem+env(safe-area-inset-bottom))] transition-colors duration-300 ease-out border-t
                ${isChecked
                    ? (isCorrect
                        ? 'bg-green-100 dark:bg-green-950 border-green-500' // Success State
                        : 'bg-rose-100 dark:bg-rose-950 border-rose-500'    // Error State
                    )
                    : 'bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-slate-200 dark:border-slate-800 p-4' // Default
                }
                ${isChecked ? 'p-4' : ''}
            `}>
                <div className="max-w-4xl mx-auto flex flex-col gap-4">
                    {/* Only show Back/Feedback when NOT checking an answer, to keep Success UI clean */}
                    {!isChecked && (
                        <div className="flex items-center gap-3 w-full mb-2">
                            <FeedbackWidget context={{ language, moduleType: data.type }} />
                            <div className="flex-1" />
                            <button
                                onClick={onBack}
                                className="p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl hover:border-slate-200 dark:hover:border-slate-700 transition-all"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                        </div>
                    )}

                    <div className="w-full">
                        {isChecked ? (
                            <div className="flex flex-col gap-4 w-full animate-in slide-in-from-bottom-2">
                                {/* Result Message (Vertical Stack) */}
                                <div className="flex flex-col gap-2 w-full">
                                    <div className="flex items-center gap-3">
                                        <div className={`rounded-full p-1 ${isCorrect ? 'bg-green-500 text-white' : 'bg-rose-500 text-white'}`}>
                                            {isCorrect ? <CheckCircle2 className="w-6 h-6" /> : <X className="w-6 h-6" />}
                                        </div>
                                        <div className={`font-black text-2xl ${isCorrect ? 'text-green-800 dark:text-green-100' : 'text-rose-800 dark:text-rose-100'}`}>
                                            {isCorrect ? 'Excellent!' : 'Correct Solution:'}
                                        </div>
                                    </div>
                                    {!isCorrect && (
                                        <div className="text-rose-800 dark:text-rose-200 font-medium text-lg ml-11">
                                            {data.correctAnswer}
                                        </div>
                                    )}
                                </div>

                                {/* Action Buttons (Full Width) */}
                                <div className="w-full">
                                    {!isCorrect && !isExam && (
                                        <button
                                            onClick={() => { setIsChecked(false); setBuildSentence([]); setSelectedOption(null); }}
                                            className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-[0_4px_0_0_rgba(225,29,72,1)] hover:bg-rose-700 hover:shadow-[0_2px_0_0_rgba(225,29,72,1)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] transition-all"
                                        >
                                            Retry
                                        </button>
                                    )}
                                    {(isCorrect || isExam) && (
                                        <button
                                            onClick={() => onCorrect(isCorrect)}
                                            disabled={isGenerating}
                                            className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest shadow-[0_4px_0_0_rgba(0,0,0,0.2)] hover:shadow-[0_2px_0_0_rgba(0,0,0,0.2)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] transition-all flex items-center justify-center gap-2
                                                ${isCorrect
                                                    ? 'bg-green-600 text-white hover:bg-green-700 shadow-[0_4px_0_0_rgba(22,163,74,1)] hover:shadow-[0_2px_0_0_rgba(22,163,74,1)]'
                                                    : 'bg-slate-800 text-white hover:bg-slate-900'
                                                }`}
                                        >
                                            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <>{isLast ? 'Finish' : 'Next'} <ArrowRight className="w-5 h-5" /></>}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={checkAnswer}
                                disabled={(!selectedOption && buildSentence.length === 0) || isGenerating}
                                className="w-full py-4 bg-green-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-[0_4px_0_0_rgba(21,128,61,1)] hover:shadow-[0_2px_0_0_rgba(21,128,61,1)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] disabled:opacity-50 disabled:shadow-none disabled:translate-y-0 transition-all text-lg"
                            >
                                Check Answer
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- MAIN RUNNER ---

export default function LessonRunner({ lesson, onComplete, isGenerating = false, isExam = false }: { lesson: any, onComplete: (score?: number) => void, isGenerating?: boolean, isExam?: boolean }) {
    const modules = lesson.modules || [];
    const language = lesson.language || 'English';
    const [currentIndex, setCurrentIndex] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    // Real-time tracking for Exam Mode
    const [currentStepCorrect, setCurrentStepCorrect] = useState(false);

    const currentModule = modules[currentIndex];
    const isLast = currentIndex === modules.length - 1;

    const handleNext = (isCorrect: boolean = true) => {
        // Track Score
        let newCorrectCount = correctCount;
        if (isCorrect) {
            setCorrectCount(prev => prev + 1);
            newCorrectCount += 1;
        }

        // Reset real-time tracker
        setCurrentStepCorrect(false);

        if (isLast) {
            // Calculate Score %
            const score = Math.round((newCorrectCount / modules.length) * 100);
            onComplete(score);
        } else {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handleAnswer = (isCorrect: boolean) => {
        // Only track in Exam mode to update header real-time
        if (isExam) {
            setCurrentStepCorrect(isCorrect);
        }
    };

    // Calculate Progress
    const progress = ((currentIndex + (isExam && currentStepCorrect ? 1 : 0)) / modules.length) * 100;

    return (
        <div className="w-full max-w-4xl mx-auto px-4 pb-32">

            {/* Progress Bar */}
            {/* Header / Progress */}
            <div className="mb-8">
                {isExam ? (
                    // EXAM HEADER
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col gap-4 shadow-xl shadow-black/20 relative overflow-hidden">
                        {/* Background Glow */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                        <div className="flex justify-between items-center text-slate-100 relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl text-amber-500 border border-amber-500/20">
                                    <Award className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="font-black text-sm uppercase tracking-widest text-amber-500 flex items-center gap-2">
                                        Unit Exam
                                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold">LIVE</span>
                                    </h2>
                                    <p className="text-xs text-slate-400 font-medium mt-0.5">Prove your mastery</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="text-right hidden sm:block">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Current Score</p>
                                    <div className="flex items-baseline justify-end gap-1">
                                        <span className="font-mono text-xl font-black text-white">
                                            {correctCount + (currentStepCorrect ? 1 : 0)}
                                        </span>
                                        <span className="text-slate-600 text-sm font-bold">/ {modules.length}</span>
                                    </div>
                                </div>
                                <div className="text-right pl-6 border-l border-slate-800">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-0.5">Progress</p>
                                    <p className="font-mono text-xl font-black text-white">{Math.round(((currentIndex) / modules.length) * 100)}%</p>
                                </div>
                            </div>
                        </div>

                        {/* Exam Progress Bar */}
                        <div className="relative h-2.5 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 z-10">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400 shadow-[0_0_15px_rgba(251,191,36,0.3)] relative"
                                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                            >
                                <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
                            </motion.div>
                        </div>
                    </div>
                ) : (
                    // STANDARD LESSON HEADER
                    <>
                        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-indigo-500"
                            />
                        </div>
                        <div className="flex justify-between text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">
                            <span>Step {currentIndex + 1} of {modules.length}</span>
                            <span>{currentModule?.type?.replace('_', ' ')}</span>
                        </div>
                    </>
                )}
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
                    {currentModule?.type === 'concept' && <ConceptView data={currentModule.data || currentModule} />}
                    {currentModule?.type === 'vocabulary' && <VocabularyView data={currentModule.data || currentModule} language={language} />}
                    {currentModule?.type === 'dialogue' && <DialogueView data={currentModule.data || currentModule} language={language} />}

                    {/* New Pedagogy 4.0 Modules - Safe Data Access */}
                    {(() => {
                        const moduleData = currentModule.data || currentModule;
                        // Helper for Structure Focus (which doesn't usually have right/wrong, just 'Got it')
                        const handleSimpleNext = () => handleNext(true);

                        return (
                            <>
                                {currentModule?.type === 'recognition_exercise' && <RecognitionView data={moduleData} onCorrect={handleNext} onAnswer={handleAnswer} isGenerating={isGenerating} isExam={isExam} />}
                                {currentModule?.type === 'structure_focus' && <StructureFocusView data={moduleData} onCorrect={handleSimpleNext} isGenerating={isGenerating} isExam={isExam} />}
                                {currentModule?.type === 'error_detection' && <ErrorDetectionView data={moduleData} onCorrect={handleNext} onAnswer={handleAnswer} isGenerating={isGenerating} isExam={isExam} />}
                                {currentModule?.type === 'mini_comprehension' && <MiniComprehensionView data={moduleData} onCorrect={handleNext} onAnswer={handleAnswer} isGenerating={isGenerating} language={language} isExam={isExam} />}

                                {/* Re-routed Exercises */}
                                {currentModule?.type === 'sentence_builder' && <ExerciseView key={currentIndex} data={{ ...moduleData, type: 'sentence_builder' }} onCorrect={handleNext} onAnswer={handleAnswer} language={language} isLast={isLast} isGenerating={isGenerating} isExam={isExam} onBack={() => setCurrentIndex(p => Math.max(0, p - 1))} />}
                                {currentModule?.type === 'fill_in_blank' && <ExerciseView key={currentIndex} data={{ ...moduleData, type: 'fill_in_blank' }} onCorrect={handleNext} onAnswer={handleAnswer} language={language} isLast={isLast} isGenerating={isGenerating} isExam={isExam} onBack={() => setCurrentIndex(p => Math.max(0, p - 1))} />}
                            </>
                        );
                    })()}

                    {/* Legacy/Fallback */}
                    {currentModule?.type === 'exercise' && <ExerciseView key={currentIndex} data={currentModule.data || currentModule} onCorrect={handleNext} onAnswer={handleAnswer} language={language} isLast={isLast} isGenerating={isGenerating} isExam={isExam} onBack={() => setCurrentIndex(p => Math.max(0, p - 1))} />}
                </motion.div>
            </AnimatePresence>

            {/* Navigation Footer - Visible for Logic Modules AND Interactive Modules (Back Button support) */}
            {/* We HIDE it for ExerciseView types because they have their own fixed footer that now includes Back/Feedback */}
            {!['exercise', 'sentence_builder', 'fill_in_blank', 'recognition_exercise', 'error_detection', 'mini_comprehension', 'structure_focus'].includes(currentModule?.type) && (
                <div className="fixed bottom-0 left-0 right-0 z-50 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 transition-all p-4">
                    <div className="max-w-4xl mx-auto flex flex-col gap-4">
                        {/* Top Row: Feedback & Navigation */}
                        <div className="flex items-center gap-3 w-full">
                            <FeedbackWidget context={{
                                lessonId: lesson._id || 'unknown',
                                language: language,
                                moduleType: currentModule?.type,
                                moduleData: currentModule?.type === 'exercise' ? currentModule.data : null
                            }} />
                            <div className="flex-1" /> {/* Spacer */}

                            <button
                                onClick={() => setCurrentIndex(p => Math.max(0, p - 1))}
                                disabled={currentIndex === 0}
                                className="p-3 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl disabled:opacity-30 border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all shrink-0"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Bottom Row: Main Action */}
                        {!['recognition_exercise', 'error_detection', 'mini_comprehension', 'structure_focus'].includes(currentModule?.type) && (
                            <button
                                onClick={() => handleNext(true)}
                                disabled={isGenerating}
                                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-[0_4px_0_0_rgba(79,70,229,1)] hover:bg-indigo-700 hover:shadow-[0_2px_0_0_rgba(79,70,229,1)] hover:translate-y-[2px] active:shadow-none active:translate-y-[4px] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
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
                        )}
                    </div>
                </div>
            )}

        </div >
    );
}
