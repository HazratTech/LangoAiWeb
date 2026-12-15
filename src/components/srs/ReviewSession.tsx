"use client";

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, RotateCcw, ThumbsUp, Medal, Sparkles, Volume2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@clerk/nextjs";
import TTSButton from "@/components/common/TTSButton";
import { API_URL, API_KEY } from "@/lib/config";
import { getLanguageConfig } from "@/config/languages";

interface ReviewItem {
    _id: string;
    vocabularyId: {
        _id: string;
        word: string;
        translation: string;
        language: string;
        nativeLanguage: string;
        exampleSentence?: string;
    };
    interval: number;
    streak: number;
}

export default function ReviewSession({ onClose }: { onClose: () => void }) {
    const { getToken } = useAuth();
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [sessionComplete, setSessionComplete] = useState(false);

    // Fetch Reviews
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/vocabulary/review`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (!res.ok) throw new Error("Failed to load reviews");
                const data = await res.json();
                const validReviews = Array.isArray(data)
                    ? data.filter((r: any) => r && r.vocabularyId && r.vocabularyId.word)
                    : [];
                setReviews(validReviews);
            } catch (err) {
                console.error(err);
                toast.error("Could not load reviews");
            } finally {
                setLoading(false);
            }
        };
        fetchReviews();
    }, [getToken]);

    const handleRate = useCallback(async (quality: 'again' | 'hard' | 'good' | 'easy') => {
        if (processing) return;

        const currentItem = reviews[currentIndex];
        if (!currentItem || !currentItem.vocabularyId) return;

        setProcessing(true);

        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/vocabulary/review`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    wordId: currentItem.vocabularyId._id,
                    quality
                })
            });

            if (!res.ok) throw new Error("Failed to submit");

            if (currentIndex < reviews.length - 1) {
                setIsFlipped(false);
                setTimeout(() => {
                    setCurrentIndex(prev => prev + 1);
                    setProcessing(false);
                }, 350);
            } else {
                setSessionComplete(true);
                setProcessing(false);
            }
        } catch (err) {
            toast.error("Failed to save review");
            setProcessing(false);
        }
    }, [processing, reviews, currentIndex, getToken]);

    // Keyboard navigation (Space to flip, 1-4 to rate)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

            if (e.key === "Escape") {
                onClose();
            } else if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setIsFlipped(prev => !prev);
            } else if (isFlipped && !processing) {
                if (e.key === "1") handleRate("again");
                else if (e.key === "2") handleRate("hard");
                else if (e.key === "3") handleRate("good");
                else if (e.key === "4") handleRate("easy");
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isFlipped, processing, handleRate, onClose]);

    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center shadow-2xl max-w-lg mx-auto">
                <div className="w-12 h-12 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Loading Flashcard Deck...</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Preparing your spaced repetition review session</p>
            </div>
        );
    }

    if (reviews.length === 0) {
        return (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 md:p-10 text-center shadow-2xl max-w-lg mx-auto space-y-5">
                <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                    <Medal className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">All Caught Up!</h2>
                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                        No reviews due right now for this language. Keep practicing with lessons and new words will be added to your review schedule.
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                    Back to Vocabulary
                </button>
            </div>
        );
    }

    if (sessionComplete) {
        return (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 md:p-10 text-center shadow-2xl max-w-lg mx-auto space-y-5">
                <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                    <Check className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Review Complete!</h2>
                    <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                        You reviewed <span className="font-bold text-slate-900 dark:text-white">{reviews.length} words</span> today. Your spaced repetition intervals have been updated.
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                    Continue Learning
                </button>
            </div>
        );
    }

    const item = reviews[currentIndex];
    const vocab = item?.vocabularyId;
    if (!item || !vocab) return null;

    const langConfig = getLanguageConfig(vocab.language);
    const isRTL = langConfig.direction === 'rtl';
    const fontClass = langConfig.fontClass || '';
    const progressPercent = Math.round(((currentIndex + 1) / reviews.length) * 100);

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl max-w-xl w-full mx-auto space-y-6">
            {/* Header with Progress */}
            <div className="flex items-center justify-between gap-4">
                <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                        <span>Card {currentIndex + 1} of {reviews.length}</span>
                        <span>{progressPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>

                <button
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Close [Esc]"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Flip Card Container */}
            <div
                className="relative w-full aspect-[5/4] sm:aspect-[16/10] cursor-pointer select-none perspective-1000"
                onClick={() => setIsFlipped(!isFlipped)}
            >
                <motion.div
                    className="w-full h-full relative"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    style={{ transformStyle: "preserve-3d" }}
                >
                    {/* FRONT: Native Prompt (English / User Translation) */}
                    <div
                        className="absolute inset-0 backface-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 p-6 sm:p-8 flex flex-col justify-between items-center text-center shadow-xs"
                        style={{ backfaceVisibility: "hidden" }}
                    >
                        <div className="w-full flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            <span>How do you say:</span>
                            <span className="px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {vocab.language}
                            </span>
                        </div>

                        <div className="space-y-2 max-w-sm">
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                                {vocab.translation}
                            </h2>
                            <p className="text-xs text-slate-400 dark:text-slate-500">
                                Recall the word in {vocab.language}
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 rounded-full border border-indigo-200/60 dark:border-indigo-800/60">
                            <span>Tap or press [Space] to reveal</span>
                        </div>
                    </div>

                    {/* BACK: Target Language Word & Articulation */}
                    <div
                        className="absolute inset-0 backface-hidden rounded-2xl border border-indigo-200 dark:border-indigo-800/80 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between items-center text-center shadow-xs"
                        style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)"
                        }}
                    >
                        <div className="w-full flex justify-between items-center">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800/60">
                                {vocab.language}
                            </span>

                            <div onClick={(e) => e.stopPropagation()}>
                                <TTSButton
                                    text={vocab.word}
                                    language={vocab.language}
                                    className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 max-w-md w-full">
                            <h2
                                className={`text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white ${fontClass}`}
                                dir={isRTL ? "rtl" : "ltr"}
                            >
                                {vocab.word}
                            </h2>
                            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                                {vocab.translation}
                            </p>

                            {vocab.exampleSentence && (
                                <div
                                    className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800"
                                    dir={isRTL ? "rtl" : "ltr"}
                                >
                                    <p className={`text-xs sm:text-sm italic text-slate-600 dark:text-slate-300 ${fontClass}`}>
                                        "{vocab.exampleSentence}"
                                    </p>
                                </div>
                            )}
                        </div>

                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Rate your recall below
                        </span>
                    </div>
                </motion.div>
            </div>

            {/* SRS Active Recall Rating Buttons */}
            <div>
                {isFlipped ? (
                    <div className="space-y-2">
                        <div className="grid grid-cols-4 gap-2 sm:gap-3">
                            <button
                                disabled={processing}
                                onClick={() => handleRate('again')}
                                className="p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-all text-center cursor-pointer disabled:opacity-50"
                            >
                                <span className="block text-xs sm:text-sm font-black">Again</span>
                                <span className="block text-[10px] text-rose-500 font-mono mt-0.5">&lt;1m • [1]</span>
                            </button>

                            <button
                                disabled={processing}
                                onClick={() => handleRate('hard')}
                                className="p-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-all text-center cursor-pointer disabled:opacity-50"
                            >
                                <span className="block text-xs sm:text-sm font-black">Hard</span>
                                <span className="block text-[10px] text-amber-500 font-mono mt-0.5">12h • [2]</span>
                            </button>

                            <button
                                disabled={processing}
                                onClick={() => handleRate('good')}
                                className="p-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all text-center cursor-pointer disabled:opacity-50"
                            >
                                <span className="block text-xs sm:text-sm font-black">Good</span>
                                <span className="block text-[10px] text-blue-500 font-mono mt-0.5">1d • [3]</span>
                            </button>

                            <button
                                disabled={processing}
                                onClick={() => handleRate('easy')}
                                className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all text-center cursor-pointer disabled:opacity-50"
                            >
                                <span className="block text-xs sm:text-sm font-black">Easy</span>
                                <span className="block text-[10px] text-emerald-500 font-mono mt-0.5">4d • [4]</span>
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => setIsFlipped(true)}
                        className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <span>Reveal Answer [Space]</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
