'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import { motion } from 'framer-motion';
import { Lock, Check, Play, BookOpen, Star, Clock, ArrowRight, Loader2, Award, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface LessonNode {
    id: string;
    title: string;
    topic: string;
    context: string;
    status: 'locked' | 'active' | 'completed';
    type?: 'lesson' | 'exam';
    dbId?: string;
}

interface UnitNode {
    id: string;
    title: string;
    status: 'locked' | 'active' | 'completed';
    lessons: LessonNode[];
}

interface SyllabusResponse {
    language?: string;
    syllabus: UnitNode[];
    currentUnit: number;
    currentLesson: number;
}

export default function SyllabusTree({ language = 'Spanish' }: { language?: string }) {
    const { getToken } = useAuth();
    const router = useRouter();
    const [syllabus, setSyllabus] = useState<UnitNode[]>([]);
    const [loading, setLoading] = useState(true);
    const [generatingId, setGeneratingId] = useState<string | null>(null);

    const fetchSyllabus = async () => {
        setLoading(true);
        try {
            const token = await getToken();
            const langParam = language ? `?language=${encodeURIComponent(language)}` : '';
            const res = await fetch(`${API_URL}/api/syllabus${langParam}`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data: SyllabusResponse = await res.json();
                setSyllabus(data.syllabus);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load curriculum path");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSyllabus();
    }, [language]);

    const handleLessonClick = async (lesson: LessonNode) => {
        if (lesson.status === 'locked') {
            toast.info("Complete previous lessons to unlock this module.");
            return;
        }

        if (lesson.type === 'exam') {
            toast.info("Unit assessments unlock upon completing all lessons in this unit.");
            return;
        }

        // If lesson already exists in database, navigate directly
        if (lesson.dbId) {
            router.push(`/lessons/${lesson.dbId}`);
            return;
        }

        // If Active but not yet generated, generate on the fly
        if (lesson.status === 'active') {
            setGeneratingId(lesson.id);
            try {
                const token = await getToken();
                toast.loading("Preparing your lesson...", { id: 'gen-toast' });

                const res = await fetch(`${API_URL}/api/lessons/generate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                        'x-api-key': API_KEY
                    },
                    body: JSON.stringify({
                        topic: lesson.topic,
                        context: lesson.context,
                        title: lesson.title,
                        targetLanguage: language
                    })
                });

                if (!res.ok) throw new Error("Generation failed");

                const newLesson = await res.json();
                toast.dismiss('gen-toast');
                toast.success("Lesson ready!");
                router.push(`/lessons/${newLesson._id}`);
            } catch (error) {
                toast.dismiss('gen-toast');
                toast.error("Could not prepare lesson. Please try again.");
                setGeneratingId(null);
            }
        }
    };

    if (loading) {
        return (
            <div className="py-24 text-center">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-400 text-sm font-medium animate-pulse">Loading structured syllabus...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10 pb-20">
            {syllabus.map((unit, uIdx) => {
                const isUnitCompleted = unit.status === 'completed';
                const isUnitActive = unit.status === 'active';
                const completedCount = unit.lessons.filter(l => l.status === 'completed').length;
                const totalCount = unit.lessons.length;
                const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

                // CEFR level label heuristic
                const cefrLabel = uIdx === 0 ? 'CEFR A1 • Breakthrough' : uIdx === 1 ? 'CEFR A1 • Elementary' : uIdx === 2 ? 'CEFR A2 • Pre-Intermediate' : 'CEFR B1 • Intermediate';

                return (
                    <motion.div
                        key={unit.id || uIdx}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: uIdx * 0.08 }}
                        className={`rounded-3xl border transition-all overflow-hidden ${
                            isUnitActive
                                ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700/80 shadow-md'
                                : isUnitCompleted
                                ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-xs'
                                : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-80'
                        }`}
                    >
                        {/* Unit Header Banner */}
                        <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                        Unit {String(uIdx + 1).padStart(2, '0')}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/50">
                                        {cefrLabel}
                                    </span>
                                    {isUnitCompleted && (
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-1">
                                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 stroke-[3]" />
                                            Unit Mastered
                                        </span>
                                    )}
                                    {isUnitActive && (
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs">
                                            Current Focus
                                        </span>
                                    )}
                                </div>

                                <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                    {unit.title}
                                </h2>
                            </div>

                            {/* Progress Indicator */}
                            <div className="flex items-center gap-4 shrink-0">
                                <div className="text-right">
                                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono">
                                        {completedCount} of {totalCount} completed
                                    </div>
                                    <div className="w-32 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5 border border-slate-200/60 dark:border-slate-700/60">
                                        <div
                                            className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                                            style={{ width: `${progressPercent}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Lessons List in Unit */}
                        <div className="p-4 md:p-6 space-y-3 bg-slate-50/20 dark:bg-slate-950/30">
                            {unit.lessons.map((lesson, lIdx) => {
                                const isCompleted = lesson.status === 'completed';
                                const isActive = lesson.status === 'active';
                                const isLocked = lesson.status === 'locked';
                                const isGenerating = generatingId === lesson.id;

                                return (
                                    <div
                                        key={lesson.id || lIdx}
                                        onClick={() => !isLocked && !isGenerating && handleLessonClick(lesson)}
                                        className={`group p-4 md:p-5 rounded-2xl border transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                                            isActive
                                                ? 'bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-500/50 shadow-md shadow-indigo-500/5 dark:shadow-[0_0_25px_rgba(99,102,241,0.08)] hover:border-indigo-400 dark:hover:border-indigo-500/80 cursor-pointer ring-1 ring-indigo-500/10 dark:ring-indigo-500/20'
                                                : isCompleted
                                                ? 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer shadow-xs'
                                                : 'bg-slate-50/50 dark:bg-slate-950/40 border-slate-200/40 dark:border-slate-800/40 opacity-60 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                                            {/* Status Node */}
                                            <div
                                                className={`w-10 h-10 md:w-11 md:h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                                                    isCompleted
                                                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 shadow-xs'
                                                        : isActive
                                                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs'
                                                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700/60 text-slate-400'
                                                }`}
                                            >
                                                {isGenerating ? (
                                                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                                                ) : isCompleted ? (
                                                    <Check className="w-5 h-5 stroke-[2.5]" />
                                                ) : isActive ? (
                                                    <Play className="w-4 h-4 fill-white ml-0.5" />
                                                ) : (
                                                    <Lock className="w-4 h-4 text-slate-400" />
                                                )}
                                            </div>

                                            <div className="space-y-1 flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-[11px] font-bold text-slate-400 font-mono">
                                                        Lesson {uIdx + 1}.{lIdx + 1}
                                                    </span>
                                                    {lesson.type === 'exam' && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
                                                            Assessment
                                                        </span>
                                                    )}
                                                </div>

                                                <h3 className={`font-bold text-base line-clamp-1 ${
                                                    isActive ? 'text-slate-900 dark:text-white' : isCompleted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'
                                                }`}>
                                                    {lesson.title}
                                                </h3>

                                                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                                                    <span className="flex items-center gap-1 font-mono">
                                                        <Clock className="w-3 h-3" /> ~3-4 mins
                                                    </span>
                                                    {lesson.context && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="truncate">{lesson.context}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Button */}
                                        <div className="flex items-center justify-end shrink-0 pt-2 sm:pt-0">
                                            {isCompleted ? (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleLessonClick(lesson); }}
                                                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5"
                                                >
                                                    <span>Review</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </button>
                                            ) : isActive ? (
                                                <button
                                                    disabled={isGenerating}
                                                    onClick={(e) => { e.stopPropagation(); handleLessonClick(lesson); }}
                                                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 active:scale-95"
                                                >
                                                    {isGenerating ? (
                                                        <>
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                            <span>Opening...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span>{lesson.dbId ? 'Resume' : 'Start'}</span>
                                                            <ArrowRight className="w-3.5 h-3.5" />
                                                        </>
                                                    )}
                                                </button>
                                            ) : (
                                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 font-mono">
                                                    <Lock className="w-3.5 h-3.5" />
                                                    <span>Locked</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}
