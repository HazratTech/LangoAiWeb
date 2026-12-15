'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Check, Play, Trash2, Loader2, Sparkles, Clock, BookOpen, ArrowRight, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useUserStats } from '@/hooks/useUserStats';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import { toast } from 'sonner';

interface Lesson {
    _id: string;
    title: string;
    topic: string;
    language?: string;
    isCompleted?: boolean;
    createdAt?: string;
}

interface LearningMapProps {
    lessons: Lesson[];
    currentLanguage?: string;
    onRefresh?: () => void;
    nextLessonTitle?: string;
}

export default function LearningMap({
    lessons,
    currentLanguage = 'Spanish',
    onRefresh,
    nextLessonTitle
}: LearningMapProps) {
    const { getToken } = useAuth();
    const [localLessons, setLocalLessons] = useState<Lesson[]>(lessons);
    const [isCreating, setIsCreating] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const { refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();

    useEffect(() => {
        setLocalLessons(lessons);
    }, [lessons]);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm('Remove this lesson from your active path?')) return;

        setDeletingId(id);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/lessons/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                setLocalLessons(prev => prev.filter(l => l._id !== id));
                toast.success('Lesson removed');
                if (onRefresh) onRefresh();
            } else {
                toast.error('Could not remove lesson');
            }
        } catch (err) {
            console.error(err);
            toast.error('Network error removing lesson');
        } finally {
            setDeletingId(null);
        }
    };

    const handleCreate = async (e: React.MouseEvent) => {
        e.preventDefault();
        if (isCreating) return;

        setIsCreating(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/lessons/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    topic: 'Create',
                    difficulty: 'beginner',
                    targetLanguage: currentLanguage
                })
            });

            if (res.status === 402) {
                openUpgradeModal();
                return;
            }

            if (res.ok) {
                toast.success('New lesson ready!');
                if (onRefresh) onRefresh();
                refreshStats();
            } else {
                toast.error('Could not generate lesson. Please try again.');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to create lesson');
        } finally {
            setIsCreating(false);
        }
    };

    // Calculate progression index: the first incomplete lesson is "in-progress"
    const firstIncompleteIdx = localLessons.findIndex(l => !l.isCompleted);

    return (
        <div className="space-y-6">
            {/* Quick Action & Milestone Track Summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        {currentLanguage} Curriculum Path
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {localLessons.filter(l => l.isCompleted).length} of {localLessons.length} modules completed
                    </p>
                </div>

                <button
                    onClick={handleCreate}
                    disabled={isCreating}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-indigo-600 dark:hover:bg-slate-200 transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                    {isCreating ? (
                        <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Creating Module...</span>
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>Add Next Module</span>
                        </>
                    )}
                </button>
            </div>

            {/* Empty State */}
            {localLessons.length === 0 ? (
                <div className="text-center py-16 px-4 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-7 h-7" />
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                        Begin Your {currentLanguage} Journey
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-6 leading-relaxed">
                        Generate your first structured lesson to start building conversational confidence with instant pronunciation feedback.
                    </p>
                    <button
                        onClick={handleCreate}
                        disabled={isCreating}
                        className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all inline-flex items-center gap-2 cursor-pointer"
                    >
                        {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
                        <span>{isCreating ? "Generating Module..." : "Start Lesson 1"}</span>
                    </button>
                </div>
            ) : (
                /* Structured Timeline List */
                <div className="relative pl-6 md:pl-8 space-y-4 before:absolute before:left-3 md:before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                    {localLessons.map((lesson, idx) => {
                        const isCompleted = !!lesson.isCompleted;
                        const isCurrent = idx === firstIncompleteIdx || (!isCompleted && firstIncompleteIdx === -1);
                        const isDeleting = deletingId === lesson._id;

                        // CEFR progression heuristic based on position
                        const cefrTag = idx < 3 ? 'A1 Breakthrough' : idx < 7 ? 'A1 Elementary' : 'A2 Upper-Beginner';

                        return (
                            <motion.div
                                key={lesson._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="relative group"
                            >
                                {/* Timeline Indicator Node */}
                                <div
                                    className={`absolute -left-6 md:-left-8 top-5 w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center border-2 transition-transform duration-200 ${
                                        isCompleted
                                            ? 'bg-emerald-500 border-emerald-400 text-white shadow-xs'
                                            : isCurrent
                                            ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-500/30 scale-110 ring-4 ring-indigo-500/20'
                                            : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check className="w-3.5 h-3.5 md:w-4 md:h-4 stroke-[3]" />
                                    ) : isCurrent ? (
                                        <Play className="w-3 h-3 md:w-3.5 md:h-3.5 fill-white ml-0.5" />
                                    ) : (
                                        <span className="text-[10px] md:text-xs font-bold">{idx + 1}</span>
                                    )}
                                </div>

                                {/* Milestone Card */}
                                <div
                                    className={`p-4 md:p-5 rounded-2xl border transition-all duration-200 ${
                                        isCurrent
                                            ? 'bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-500/50 shadow-md shadow-indigo-500/5 hover:-translate-y-0.5 ring-1 ring-indigo-500/20'
                                            : isCompleted
                                            ? 'bg-white/80 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:-translate-y-0.5 shadow-xs'
                                            : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/80 hover:-translate-y-0.5'
                                    }`}
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="space-y-1.5 flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 font-mono">
                                                    Module {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                                                    {cefrTag}
                                                </span>
                                                {isCompleted && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                                                        Mastered
                                                    </span>
                                                )}
                                                {isCurrent && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 animate-pulse">
                                                        Up Next
                                                    </span>
                                                )}
                                            </div>

                                            <h4 className="text-base font-bold text-slate-900 dark:text-white truncate">
                                                {lesson.title}
                                            </h4>

                                            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" /> ~3-4 mins
                                                </span>
                                                <span>•</span>
                                                <span className="truncate">{lesson.topic || 'Core Vocabulary & Speaking'}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                                            <button
                                                onClick={(e) => handleDelete(lesson._id, e)}
                                                disabled={isDeleting}
                                                title="Remove module"
                                                className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors opacity-60 group-hover:opacity-100 cursor-pointer"
                                            >
                                                {isDeleting ? (
                                                    <Loader2 className="w-4 h-4 animate-spin text-rose-500" />
                                                ) : (
                                                    <Trash2 className="w-4 h-4" />
                                                )}
                                            </button>

                                            <Link
                                                href={`/lessons/${lesson._id}`}
                                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                                                    isCurrent
                                                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/20 hover:scale-105 active:scale-95'
                                                        : isCompleted
                                                        ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                                                        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-indigo-600 dark:hover:bg-slate-200'
                                                }`}
                                            >
                                                {isCompleted ? (
                                                    <>
                                                        <RotateCcw className="w-3.5 h-3.5" />
                                                        <span>Review</span>
                                                    </>
                                                ) : isCurrent ? (
                                                    <>
                                                        <span>Continue</span>
                                                        <ArrowRight className="w-3.5 h-3.5" />
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>Start</span>
                                                        <ArrowRight className="w-3.5 h-3.5" />
                                                    </>
                                                )}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
