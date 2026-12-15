'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, CheckCircle2, Award, ArrowRight, RotateCcw } from 'lucide-react';

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
}

interface QuizProps {
    questions: Question[];
    onComplete: (score: number) => void;
    isCompleted: boolean;
}

export default function QuizComponent({ questions, onComplete, isCompleted }: QuizProps) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isChecked, setIsChecked] = useState(false);
    const [score, setScore] = useState(0);
    const [quizFinished, setQuizFinished] = useState(isCompleted);

    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return <div className="p-8 text-center text-slate-400">Quiz Unavailable</div>;

    const handleCheck = () => {
        if (!selectedOption) return;

        const correct = selectedOption === currentQuestion.correctAnswer;
        if (correct) setScore(s => s + 1);

        setIsChecked(true);
    };

    const handleNext = () => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(i => i + 1);
            setSelectedOption(null);
            setIsChecked(false);
        } else {
            setQuizFinished(true);
            const finalScore = score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0);
            const percentage = Math.round((finalScore / questions.length) * 100);
            onComplete(percentage);
        }
    };

    const handleRestart = () => {
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setIsChecked(false);
        setScore(0);
        setQuizFinished(false);
    };

    if (quizFinished) {
        const percentage = Math.round((score / questions.length) * 100);
        const passed = percentage >= 70;

        return (
            <div className="max-w-2xl mx-auto text-center p-8 sm:p-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
                    passed
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                }`}>
                    <Award className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {passed ? 'Assessment Passed!' : 'Quiz Complete'}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        {passed
                            ? "Great job! You demonstrated mastery of this module."
                            : "Review the lesson materials and try again to improve your score."}
                    </p>
                </div>

                <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 max-w-xs mx-auto">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Final Score</span>
                    <div className="text-5xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {percentage}%
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1 block">
                        {score} of {questions.length} correct
                    </span>
                </div>

                <button
                    onClick={handleRestart}
                    className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2"
                >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Try Again</span>
                </button>
            </div>
        );
    }

    const isCurrentCorrect = selectedOption === currentQuestion.correctAnswer;

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex justify-between items-center text-slate-400 text-xs font-bold uppercase tracking-wider">
                <span className="font-mono">Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span className="font-mono">Score: {score}</span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                    className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
                    style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                />
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {currentQuestion.question}
            </h3>

            <div className="grid gap-3">
                {currentQuestion.options.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    let optionStyle = 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500';

                    if (isChecked) {
                        if (option === currentQuestion.correctAnswer) {
                            optionStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200';
                        } else if (isSelected && !isCurrentCorrect) {
                            optionStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200';
                        } else {
                            optionStyle = 'border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 text-slate-400 opacity-60';
                        }
                    } else if (isSelected) {
                        optionStyle = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-500/50';
                    }

                    return (
                        <motion.button
                            key={option}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => !isChecked && setSelectedOption(option)}
                            disabled={isChecked}
                            className={`w-full p-4 rounded-2xl border-2 text-left font-medium transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                        >
                            <div className="flex items-center gap-3">
                                <span className="w-7 h-7 rounded-lg bg-slate-200/60 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                                    {String.fromCharCode(65 + idx)}
                                </span>
                                <span className="text-sm sm:text-base">{option}</span>
                            </div>

                            {isChecked && option === currentQuestion.correctAnswer && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            )}
                            {isChecked && isSelected && !isCurrentCorrect && (
                                <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {isChecked && currentQuestion.explanation && (
                <div className={`p-4 rounded-2xl text-xs sm:text-sm border ${
                    isCurrentCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}>
                    <span className="font-bold block mb-1">
                        {isCurrentCorrect ? 'Correct!' : 'Explanation:'}
                    </span>
                    <p className="leading-relaxed">{currentQuestion.explanation}</p>
                </div>
            )}

            <button
                onClick={isChecked ? handleNext : handleCheck}
                disabled={!selectedOption}
                className={`w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs ${
                    !selectedOption
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                        : isChecked
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900'
                }`}
            >
                <span>{isChecked ? (currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz') : 'Check Answer'}</span>
                <ArrowRight className="w-4 h-4" />
            </button>
        </div>
    );
}
