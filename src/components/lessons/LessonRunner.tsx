'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronRight,
    ArrowRight,
    CheckCircle2,
    ChevronLeft,
    Volume2,
    Loader2,
    Award,
    X,
    BookOpen,
    Sparkles,
    Check,
    RotateCcw,
    Play,
    Flame,
    Trophy,
    Eye,
    EyeOff,
    HelpCircle
} from 'lucide-react';
import TTSButton from '@/components/common/TTSButton';
import FeedbackWidget from '@/components/common/FeedbackWidget';
import confetti from 'canvas-confetti';
import { getLanguageConfig } from '@/config/languages';
import Link from 'next/link';

// --- SUB COMPONENTS ---

const ConceptView = ({ data }: { data: any }) => (
    <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                    Core Concept
                </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                {data.title}
            </h2>

            <div className="prose prose-slate dark:prose-invert leading-relaxed text-slate-700 dark:text-slate-300 text-base sm:text-lg">
                <p>{data.explanation}</p>
            </div>

            {data.keyPoints && data.keyPoints.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                        Key Takeaways
                    </span>
                    <ul className="space-y-2.5">
                        {data.keyPoints.map((point: string, i: number) => (
                            <li
                                key={i}
                                className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 font-medium text-sm leading-relaxed"
                            >
                                <div className="w-5 h-5 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono">
                                    {i + 1}
                                </div>
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    </div>
);

const VocabularyView = ({ data, language }: { data: any; language: string }) => {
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
            <div className="text-center p-12 text-slate-400 dark:text-slate-500 italic">
                No vocabulary words found for this lesson.
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center space-y-1">
                <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60 inline-block">
                    Target Vocabulary
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    Listen & Memorize
                </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map((item: any, i: number) => {
                    const textToSpeak = getTargetText(item);
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between"
                        >
                            <div className="space-y-2">
                                <div className="flex justify-between items-start gap-2">
                                    <h4
                                        className={`text-xl sm:text-2xl font-black text-slate-900 dark:text-white ${config.fontClass || ''}`}
                                    >
                                        {item.word}
                                    </h4>
                                    <TTSButton
                                        text={textToSpeak}
                                        language={language}
                                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-indigo-600 transition-colors shrink-0"
                                    />
                                </div>

                                {item.pronunciation && (
                                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono text-xs">
                                        {item.pronunciation}
                                    </span>
                                )}

                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 pt-1">
                                    {item.translation}
                                </p>
                            </div>

                            {item.example && (
                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                                        "{item.example}"
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

const DialogueView = ({ data, language }: { data: any; language: string }) => {
    const config = getLanguageConfig(language);
    const [showTranslations, setShowTranslations] = useState(true);

    const playFullDialogue = () => {
        if (!data.lines || data.lines.length === 0) return;
        const fullText = data.lines.map((l: any) => l.text).join('. ');
        const utterance = new SpeechSynthesisUtterance(fullText);
        utterance.lang = config.locale || 'es-ES';
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                    Conversational Dialogue
                </span>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowTranslations(!showTranslations)}
                        className="px-3 py-1 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                        title={showTranslations ? "Hide English translations" : "Show English translations"}
                    >
                        {showTranslations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{showTranslations ? 'Hide Subtitles' : 'Show Subtitles'}</span>
                    </button>

                    <button
                        onClick={playFullDialogue}
                        className="px-3 py-1 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors flex items-center gap-1.5 cursor-pointer border border-indigo-200 dark:border-indigo-800/60"
                        title="Listen to complete dialogue"
                    >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play All</span>
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {data.lines.map((line: any, i: number) => {
                    const isEven = i % 2 === 0;
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`flex flex-col ${isEven ? 'items-start' : 'items-end'}`}
                        >
                            <div
                                className={`p-4 sm:p-5 rounded-2xl max-w-[85%] border shadow-xs ${
                                    isEven
                                        ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 rounded-tl-xs text-slate-900 dark:text-white'
                                        : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-800 dark:border-slate-700 rounded-tr-xs'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-3 mb-1.5 opacity-70 text-[10px] font-bold uppercase tracking-wider">
                                    <span>{line.speaker || (isEven ? 'Speaker A' : 'Speaker B')}</span>
                                    <TTSButton
                                        text={line.text}
                                        language={language}
                                        className={isEven ? 'text-slate-400 hover:text-indigo-600' : 'text-slate-300 hover:text-white'}
                                    />
                                </div>

                                <p className={`text-base sm:text-lg font-bold leading-relaxed ${config.fontClass || ''}`}>
                                    {line.text}
                                </p>

                                {line.pronunciation && (
                                    <p className="text-xs font-mono text-slate-400 mt-0.5">
                                        {line.pronunciation}
                                    </p>
                                )}

                                {showTranslations && line.translation && (
                                    <p
                                        className={`text-xs sm:text-sm mt-2 pt-2 border-t leading-relaxed ${
                                            isEven
                                                ? 'border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                                                : 'border-slate-700/80 text-slate-300'
                                        }`}
                                    >
                                        {line.translation}
                                    </p>
                                )}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

const RecognitionView = ({
    data,
    onCorrect,
    onAnswer,
    isGenerating,
    isExam = false
}: {
    data: any;
    onCorrect: (isCorrect: boolean) => void;
    onAnswer?: (isCorrect: boolean) => void;
    isGenerating: boolean;
    isExam?: boolean;
}) => {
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
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                    {data.goal || "Vocabulary Check"}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {data.question}
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {data.options.map((opt: string, i: number) => {
                    const isSelected = selected === opt;
                    let style = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-500/60";

                    if (isSelected) {
                        if (isCorrect) {
                            style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500";
                        } else {
                            style = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 ring-1 ring-rose-500";
                        }
                    }

                    return (
                        <button
                            key={i}
                            onClick={() => {
                                if (!isCorrect && selected !== opt) handleCheck(opt);
                            }}
                            disabled={selected !== null && !isExam && selected !== opt}
                            className={`p-4 sm:p-5 rounded-2xl border-2 font-bold text-base sm:text-lg transition-all text-left flex justify-between items-center cursor-pointer shadow-xs ${style}`}
                        >
                            <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                    {String.fromCharCode(65 + i)}
                                </span>
                                <span>{opt}</span>
                            </div>

                            {isSelected && (
                                <span className="shrink-0">
                                    {isCorrect ? (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                    ) : (
                                        <X className="w-5 h-5 text-rose-500" />
                                    )}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Bottom Feedback Bar */}
            {selected !== null && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 animate-in slide-in-from-bottom-3 shadow-xl">
                    <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5">
                            <span className={`text-sm font-bold flex items-center gap-1.5 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                <span>{isCorrect ? 'Great job! That is correct.' : 'Almost! Recommended solution:'}</span>
                            </span>
                            {!isCorrect && data.correctAnswer && (
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    {data.correctAnswer}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-2.5 shrink-0">
                            {!isCorrect && !isExam && (
                                <button
                                    onClick={handleRetry}
                                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                >
                                    Try Again
                                </button>
                            )}

                            {(isCorrect || isExam) && (
                                <button
                                    onClick={handleContinue}
                                    disabled={isGenerating}
                                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                                >
                                    {isGenerating ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <>
                                            <span>Continue</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const StructureFocusView = ({
    data,
    onCorrect,
    isGenerating
}: {
    data: any;
    onCorrect: (isCorrect: boolean) => void;
    isGenerating?: boolean;
}) => {
    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-6">
                <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                        Grammar Focus
                    </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    Sentence Structure
                </h2>

                <p className="text-slate-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed">
                    {data.explanation}
                </p>

                {data.example && (
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono block">
                            Example Pattern
                        </span>
                        <p className="text-xl sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                            {data.example.sentence}
                        </p>
                        {data.example.pronunciation && (
                            <p className="text-xs font-mono text-slate-400">
                                {data.example.pronunciation}
                            </p>
                        )}
                        <p className="text-sm text-slate-600 dark:text-slate-300 pt-1">
                            {data.example.translation}
                        </p>
                    </div>
                )}
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50">
                <div className="max-w-2xl mx-auto flex justify-end">
                    <button
                        onClick={() => onCorrect(true)}
                        disabled={isGenerating}
                        className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-2 cursor-pointer"
                    >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Understood</span> <ArrowRight className="w-4 h-4" /></>}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ErrorDetectionView = ({
    data,
    onCorrect,
    onAnswer,
    isGenerating,
    isExam = false
}: {
    data: any;
    onCorrect: (isCorrect: boolean) => void;
    onAnswer?: (isCorrect: boolean) => void;
    isGenerating: boolean;
    isExam?: boolean;
}) => {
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
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-wider border border-rose-200 dark:border-rose-800/60">
                    {data.goal || "Find the Mistake"}
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {data.question}
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {data.options.map((opt: string, i: number) => {
                    const isSelected = selected === opt;
                    let style = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-500/60";

                    if (isSelected) {
                        if (isCorrect) {
                            style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500";
                        } else {
                            style = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 ring-1 ring-rose-500";
                        }
                    }

                    return (
                        <button
                            key={i}
                            onClick={() => {
                                if (!isCorrect && selected !== opt) handleCheck(opt);
                            }}
                            disabled={selected !== null && !isExam && selected !== opt}
                            className={`p-4 sm:p-5 rounded-2xl border-2 font-bold text-base sm:text-lg transition-all text-left flex justify-between items-center cursor-pointer shadow-xs ${style}`}
                        >
                            <span>{opt}</span>
                            {isSelected && (
                                <span className="shrink-0">
                                    {isCorrect ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <X className="w-5 h-5 text-rose-500" />}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {selected !== null && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 animate-in slide-in-from-bottom-3 shadow-xl">
                    <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5">
                            <span className={`text-sm font-bold flex items-center gap-1.5 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                <span>{isCorrect ? 'Correct! You spotted the error.' : 'Correction:'}</span>
                            </span>
                            {!isCorrect && data.correctAnswer && (
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    {data.correctAnswer}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-2.5 shrink-0">
                            {!isCorrect && !isExam && (
                                <button
                                    onClick={handleRetry}
                                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                >
                                    Try Again
                                </button>
                            )}

                            {(isCorrect || isExam) && (
                                <button
                                    onClick={handleContinue}
                                    disabled={isGenerating}
                                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                                >
                                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Continue</span> <ArrowRight className="w-3.5 h-3.5" /></>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const MiniComprehensionView = ({
    data,
    onCorrect,
    onAnswer,
    isGenerating,
    language,
    isExam = false
}: {
    data: any;
    onCorrect: (isCorrect: boolean) => void;
    onAnswer?: (isCorrect: boolean) => void;
    isGenerating: boolean;
    language: string;
    isExam?: boolean;
}) => {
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
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-5">
                <div className="flex justify-between items-center">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                        Reading & Comprehension
                    </span>
                    <TTSButton text={data.text?.sentence || ''} language={language} />
                </div>

                <div className="space-y-1">
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-relaxed">
                        {data.text?.sentence}
                    </h3>
                    {data.text?.pronunciation && (
                        <p className="text-xs font-mono text-slate-400">
                            {data.text?.pronunciation}
                        </p>
                    )}
                    {data.text?.translation && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 italic pt-1">
                            "{data.text?.translation}"
                        </p>
                    )}
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {data.question}
                    </h4>

                    <div className="grid grid-cols-1 gap-2.5">
                        {data.options.map((opt: string, i: number) => {
                            const isSelected = selected === opt;
                            let style = "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-500/60";

                            if (isSelected) {
                                if (isCorrect) {
                                    style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500";
                                } else {
                                    style = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 ring-1 ring-rose-500";
                                }
                            }

                            return (
                                <button
                                    key={i}
                                    onClick={() => {
                                        if (!isCorrect && selected !== opt) handleCheck(opt);
                                    }}
                                    disabled={selected !== null && !isExam && selected !== opt}
                                    className={`p-4 rounded-xl border-2 font-medium text-left flex justify-between items-center transition-all cursor-pointer ${style}`}
                                >
                                    <span>{opt}</span>
                                    {isSelected && (
                                        <span className="shrink-0">
                                            {isCorrect ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <X className="w-5 h-5 text-rose-500" />}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {selected !== null && (
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 animate-in slide-in-from-bottom-3 shadow-xl">
                    <div className="max-w-2xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-0.5">
                            <span className={`text-sm font-bold flex items-center gap-1.5 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                <span>{isCorrect ? 'Correct interpretation!' : 'Solution:'}</span>
                            </span>
                            {!isCorrect && data.correctAnswer && (
                                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    {data.correctAnswer}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-2.5 shrink-0">
                            {!isCorrect && !isExam && (
                                <button
                                    onClick={handleRetry}
                                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                >
                                    Try Again
                                </button>
                            )}

                            {(isCorrect || isExam) && (
                                <button
                                    onClick={handleContinue}
                                    disabled={isGenerating}
                                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                                >
                                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <><span>Continue</span> <ArrowRight className="w-3.5 h-3.5" /></>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const ExerciseView = ({
    data,
    onCorrect,
    onAnswer,
    language,
    isLast,
    isGenerating,
    isExam = false,
    onBack
}: {
    data: any;
    onCorrect: (isCorrect: boolean) => void;
    onAnswer?: (isCorrect: boolean) => void;
    language: string;
    isLast: boolean;
    isGenerating: boolean;
    isExam?: boolean;
    onBack: () => void;
}) => {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isChecked, setIsChecked] = useState(false);
    const [isCorrect, setIsCorrect] = useState(false);
    const [buildSentence, setBuildSentence] = useState<string[]>([]);
    const [usedWordIndices, setUsedWordIndices] = useState<number[]>([]);

    const config = getLanguageConfig(language);
    const isRTL = config.direction === 'rtl';

    const checkAnswer = () => {
        setIsChecked(true);
        let correct = false;

        const normalize = (str: string, isSentenceBuilder: boolean = false) => {
            if (!str) return "";
            let s = str.trim().normalize("NFC");
            s = s.replace(/[\u064B-\u065F\u0640]/g, "");
            s = s.replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627");

            if (isSentenceBuilder) {
                s = s.replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim();
            }
            return s.toLowerCase();
        };

        if (data.type === 'sentence_builder') {
            const separator = config.hasSpaces ? ' ' : '';
            const userAns = buildSentence.join(separator);
            correct = normalize(userAns, true) === normalize(data.correctAnswer, true);
        } else {
            correct = normalize(selectedOption || "") === normalize(data.correctAnswer);
            if (!correct && !isNaN(Number(data.correctAnswer))) {
                const idx = Number(data.correctAnswer);
                if (data.options[idx] === selectedOption) correct = true;
            }
        }

        setIsCorrect(correct);
        if (onAnswer) onAnswer(correct);

        if (correct) {
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
        }
    };

    const handleWordSelect = (word: string, index: number) => {
        if (isChecked) return;
        setBuildSentence(prev => [...prev, word]);
        setUsedWordIndices(prev => [...prev, index]);
    };

    const handleWordRemove = (removeIndex: number) => {
        if (isChecked) return;
        const wordIndexToRemove = usedWordIndices[removeIndex];
        setBuildSentence(prev => prev.filter((_, i) => i !== removeIndex));
        setUsedWordIndices(prev => prev.filter((_, i) => i !== removeIndex));
    };

    const handleResetBuilder = () => {
        if (isChecked) return;
        setBuildSentence([]);
        setUsedWordIndices([]);
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                    {data.type === 'sentence_builder' ? 'Sentence Builder' : 'Fill in the Blank'}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {data.question}
                </h3>
            </div>

            {/* --- SENTENCE BUILDER --- */}
            {data.type === 'sentence_builder' && (
                <div className="space-y-6">
                    {/* Target Workspace Slot */}
                    <div
                        className={`min-h-[96px] p-4 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-wrap gap-2 items-center justify-center relative transition-all`}
                        dir={isRTL ? 'rtl' : 'ltr'}
                    >
                        {buildSentence.length === 0 ? (
                            <span className="text-xs text-slate-400 font-medium">
                                Tap word tiles below to form the sentence
                            </span>
                        ) : (
                            buildSentence.map((word, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleWordRemove(i)}
                                    className={`px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-xs transition-all cursor-pointer ${config.fontClass || ''}`}
                                    title="Tap to remove"
                                >
                                    {word}
                                </button>
                            ))
                        )}

                        {buildSentence.length > 0 && !isChecked && (
                            <button
                                onClick={handleResetBuilder}
                                className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs rounded-lg transition-colors cursor-pointer"
                                title="Reset words"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Word Bank */}
                    <div className="flex flex-wrap gap-2.5 justify-center" dir={isRTL ? 'rtl' : 'ltr'}>
                        {data.options.map((word: string, i: number) => {
                            const isUsed = usedWordIndices.includes(i);
                            return (
                                <button
                                    key={i}
                                    onClick={() => !isUsed && handleWordSelect(word, i)}
                                    disabled={isUsed || isChecked}
                                    className={`px-4 py-2.5 rounded-xl font-bold text-sm border-2 transition-all cursor-pointer shadow-xs ${
                                        isUsed
                                            ? 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 opacity-40 cursor-not-allowed'
                                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500'
                                    } ${config.fontClass || ''}`}
                                >
                                    {word}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* --- FILL IN THE BLANK / MULTIPLE CHOICE --- */}
            {data.type !== 'sentence_builder' && data.options && (
                <div className="grid grid-cols-1 gap-2.5" dir={isRTL ? 'rtl' : 'ltr'}>
                    {data.options.map((opt: string, i: number) => {
                        const isSelected = selectedOption === opt;
                        let style = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-500/60";

                        if (isChecked) {
                            if (opt === data.correctAnswer) {
                                style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200";
                            } else if (isSelected && !isCorrect) {
                                style = "border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200";
                            } else {
                                style = "border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 text-slate-400 opacity-50";
                            }
                        } else if (isSelected) {
                            style = "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-500";
                        }

                        return (
                            <button
                                key={i}
                                onClick={() => !isChecked && setSelectedOption(opt)}
                                disabled={isChecked}
                                className={`p-4 rounded-xl border-2 font-bold transition-all text-left flex justify-between items-center cursor-pointer shadow-xs ${style} ${config.fontClass || ''}`}
                            >
                                <span>{opt}</span>
                                {isChecked && opt === data.correctAnswer && (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                )}
                                {isChecked && isSelected && !isCorrect && (
                                    <X className="w-5 h-5 text-rose-500 shrink-0" />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Bottom Action Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-50 animate-in slide-in-from-bottom-2 shadow-xl">
                <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                    {isChecked ? (
                        <>
                            <div className="space-y-0.5">
                                <span className={`text-sm font-bold flex items-center gap-1.5 ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                    {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <X className="w-4 h-4" />}
                                    <span>{isCorrect ? 'Excellent!' : 'Correct Solution:'}</span>
                                </span>
                                {!isCorrect && (
                                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        {data.correctAnswer}
                                    </p>
                                )}
                            </div>

                            <div className="flex gap-2.5 shrink-0">
                                {!isCorrect && !isExam && (
                                    <button
                                        onClick={() => {
                                            setIsChecked(false);
                                            setBuildSentence([]);
                                            setUsedWordIndices([]);
                                            setSelectedOption(null);
                                        }}
                                        className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                    >
                                        Retry
                                    </button>
                                )}

                                {(isCorrect || isExam) && (
                                    <button
                                        onClick={() => onCorrect(isCorrect)}
                                        disabled={isGenerating}
                                        className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                                    >
                                        {isGenerating ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <>
                                                <span>{isLast ? 'Complete Lesson' : 'Next Step'}</span>
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <FeedbackWidget context={{ language, moduleType: data.type }} />

                            <button
                                onClick={checkAnswer}
                                disabled={(!selectedOption && buildSentence.length === 0) || isGenerating}
                                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Check Answer
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- LESSON COMPLETED SUMMARY VIEW ---

const LessonCompletedView = ({
    lesson,
    score,
    language,
    onContinue,
    isGenerating
}: {
    lesson: any;
    score: number;
    language: string;
    onContinue: () => void;
    isGenerating: boolean;
}) => {
    const modules = lesson.modules || [];
    const vocabModule = modules.find((m: any) => m.type === 'vocabulary');
    const vocabItems = vocabModule?.data?.items || vocabModule?.items || lesson.vocabulary || [];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto py-8 px-4 space-y-8"
        >
            {/* Header Celebration Card */}
            <div className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-md text-center space-y-6 relative overflow-hidden">
                <div className="w-20 h-20 mx-auto rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-xs">
                    <Trophy className="w-10 h-10" />
                </div>

                <div className="space-y-2">
                    <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-200 dark:border-emerald-800/50 inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Lesson Mastered</span>
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                        {lesson.title || 'Module Completed'}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md mx-auto">
                        You have successfully completed this interactive module in {language}.
                    </p>
                </div>

                {/* Score & Rewards Strip */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                        <Award className="w-4 h-4 text-indigo-500 mx-auto mb-1" />
                        <span className="text-2xl font-black text-slate-900 dark:text-white block tabular-nums">
                            {score}%
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Accuracy
                        </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                        <Sparkles className="w-4 h-4 text-amber-500 mx-auto mb-1" />
                        <span className="text-2xl font-black text-slate-900 dark:text-white block">
                            +50 XP
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Reward
                        </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                        <Flame className="w-4 h-4 text-rose-500 mx-auto mb-1" />
                        <span className="text-2xl font-black text-slate-900 dark:text-white block">
                            Active
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Streak
                        </span>
                    </div>
                </div>

                {/* Vocabulary Review Carousel / Section */}
                {vocabItems.length > 0 && (
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 text-left space-y-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block text-center">
                            Practiced Vocabulary ({vocabItems.length} Terms)
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto custom-scrollbar p-1">
                            {vocabItems.map((item: any, idx: number) => (
                                <div
                                    key={idx}
                                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/50 flex items-center justify-between gap-2"
                                >
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                            {item.word}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                            {item.translation}
                                        </p>
                                    </div>
                                    <TTSButton
                                        text={item.word}
                                        language={language}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Primary Action Button */}
                <div className="pt-4 flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={onContinue}
                        disabled={isGenerating}
                        className="flex-1 py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Preparing Next Step...</span>
                            </>
                        ) : (
                            <>
                                <span>Continue to Next Lesson</span>
                                <ArrowRight className="w-4 h-4" />
                            </>
                        )}
                    </button>

                    <Link
                        href="/lessons"
                        className="py-3.5 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-colors text-center"
                    >
                        Syllabus
                    </Link>
                </div>
            </div>
        </motion.div>
    );
};

// --- MAIN RUNNER ---

export default function LessonRunner({
    lesson,
    onComplete,
    isGenerating = false,
    isExam = false
}: {
    lesson: any;
    onComplete: (score?: number) => void;
    isGenerating?: boolean;
    isExam?: boolean;
}) {
    const modules = lesson.modules || [];
    const language = lesson.language || 'English';
    const [currentIndex, setCurrentIndex] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [currentStepCorrect, setCurrentStepCorrect] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [completionScore, setCompletionScore] = useState(100);

    const currentModule = modules[currentIndex];
    const isLast = currentIndex === modules.length - 1;

    const handleNext = (isCorrect: boolean = true) => {
        let newCorrectCount = correctCount;
        if (isCorrect) {
            setCorrectCount(prev => prev + 1);
            newCorrectCount += 1;
        }

        setCurrentStepCorrect(false);

        if (isLast) {
            const calculatedScore = modules.length > 0 ? Math.round((newCorrectCount / modules.length) * 100) : 100;
            setCompletionScore(calculatedScore);
            setIsFinished(true);
            confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
        } else {
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handleAnswer = (isCorrect: boolean) => {
        if (isExam) {
            setCurrentStepCorrect(isCorrect);
        }
    };

    if (isFinished) {
        return (
            <LessonCompletedView
                lesson={lesson}
                score={completionScore}
                language={language}
                onContinue={() => onComplete(completionScore)}
                isGenerating={isGenerating}
            />
        );
    }

    const progress = ((currentIndex + (isExam && currentStepCorrect ? 1 : 0)) / modules.length) * 100;

    return (
        <div className="w-full max-w-4xl mx-auto px-4 pb-32">
            {/* Header / Progress Bar */}
            <div className="mb-8 space-y-3">
                {isExam ? (
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col gap-4 shadow-xl shadow-black/20 relative overflow-hidden">
                        <div className="flex justify-between items-center text-slate-100 relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-500 border border-amber-500/20">
                                    <Award className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="font-black text-sm uppercase tracking-widest text-amber-500 flex items-center gap-2">
                                        Unit Assessment
                                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold">LIVE</span>
                                    </h2>
                                    <p className="text-xs text-slate-400 font-medium">Verify your mastery</p>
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

                        <div className="relative h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 z-10">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full"
                                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                            <span>Step {currentIndex + 1} of {modules.length}</span>
                            <span>{currentModule?.type?.replace('_', ' ')}</span>
                        </div>
                        <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full"
                                transition={{ duration: 0.3 }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Content Area */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                >
                    {currentModule?.type === 'concept' && <ConceptView data={currentModule.data || currentModule} />}
                    {currentModule?.type === 'vocabulary' && <VocabularyView data={currentModule.data || currentModule} language={language} />}
                    {currentModule?.type === 'dialogue' && <DialogueView data={currentModule.data || currentModule} language={language} />}

                    {(() => {
                        const moduleData = currentModule.data || currentModule;
                        const handleSimpleNext = () => handleNext(true);

                        return (
                            <>
                                {currentModule?.type === 'recognition_exercise' && (
                                    <RecognitionView
                                        data={moduleData}
                                        onCorrect={handleNext}
                                        onAnswer={handleAnswer}
                                        isGenerating={isGenerating}
                                        isExam={isExam}
                                    />
                                )}
                                {currentModule?.type === 'structure_focus' && (
                                    <StructureFocusView
                                        data={moduleData}
                                        onCorrect={handleSimpleNext}
                                        isGenerating={isGenerating}
                                    />
                                )}
                                {currentModule?.type === 'error_detection' && (
                                    <ErrorDetectionView
                                        data={moduleData}
                                        onCorrect={handleNext}
                                        onAnswer={handleAnswer}
                                        isGenerating={isGenerating}
                                        isExam={isExam}
                                    />
                                )}
                                {currentModule?.type === 'mini_comprehension' && (
                                    <MiniComprehensionView
                                        data={moduleData}
                                        onCorrect={handleNext}
                                        onAnswer={handleAnswer}
                                        isGenerating={isGenerating}
                                        language={language}
                                        isExam={isExam}
                                    />
                                )}
                                {currentModule?.type === 'sentence_builder' && (
                                    <ExerciseView
                                        key={currentIndex}
                                        data={{ ...moduleData, type: 'sentence_builder' }}
                                        onCorrect={handleNext}
                                        onAnswer={handleAnswer}
                                        language={language}
                                        isLast={isLast}
                                        isGenerating={isGenerating}
                                        isExam={isExam}
                                        onBack={() => setCurrentIndex(p => Math.max(0, p - 1))}
                                    />
                                )}
                                {currentModule?.type === 'fill_in_blank' && (
                                    <ExerciseView
                                        key={currentIndex}
                                        data={{ ...moduleData, type: 'fill_in_blank' }}
                                        onCorrect={handleNext}
                                        onAnswer={handleAnswer}
                                        language={language}
                                        isLast={isLast}
                                        isGenerating={isGenerating}
                                        isExam={isExam}
                                        onBack={() => setCurrentIndex(p => Math.max(0, p - 1))}
                                    />
                                )}
                            </>
                        );
                    })()}

                    {currentModule?.type === 'exercise' && (
                        <ExerciseView
                            key={currentIndex}
                            data={currentModule.data || currentModule}
                            onCorrect={handleNext}
                            onAnswer={handleAnswer}
                            language={language}
                            isLast={isLast}
                            isGenerating={isGenerating}
                            isExam={isExam}
                            onBack={() => setCurrentIndex(p => Math.max(0, p - 1))}
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Standard Module Bottom Navigation Bar */}
            {!['exercise', 'sentence_builder', 'fill_in_blank', 'recognition_exercise', 'error_detection', 'mini_comprehension', 'structure_focus'].includes(currentModule?.type) && (
                <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800">
                    <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                        <button
                            onClick={() => setCurrentIndex(p => Math.max(0, p - 1))}
                            disabled={currentIndex === 0}
                            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white disabled:opacity-30 transition-colors cursor-pointer"
                            title="Previous step"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                            onClick={() => handleNext(true)}
                            disabled={isGenerating}
                            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                            {isGenerating ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    <span>{isLast ? 'Complete Lesson' : 'Continue'}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
