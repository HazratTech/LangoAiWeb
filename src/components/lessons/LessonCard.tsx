'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Trash2, CheckCircle2, GraduationCap, Globe, ArrowRight, Play } from 'lucide-react';

interface LessonCardProps {
    id: string;
    title: string;
    topic: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    language?: string;
    isCompleted?: boolean;
    type?: string;
    onDeleteClick?: (id: string, title: string) => void;
}

export default function LessonCard({
    id,
    title,
    topic,
    difficulty,
    language,
    isCompleted,
    type,
    onDeleteClick
}: LessonCardProps) {
    const isExam = type === 'exam' || type === 'quiz';

    const handleDelete = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (onDeleteClick) onDeleteClick(id, title);
    };

    return (
        <motion.div
            whileHover={{ y: -2 }}
            className="group relative h-full"
        >
            <Link href={`/lessons/${id}`} className="block h-full cursor-pointer">
                <div
                    className={`relative h-full flex flex-col justify-between rounded-2xl p-5 border transition-all duration-200 shadow-xs hover:shadow-md ${
                        isCompleted
                            ? 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40'
                    }`}
                >
                    {/* Header: Tag & Actions */}
                    <div className="flex justify-between items-start gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border ${
                                    isExam
                                        ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/40'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                }`}
                            >
                                {isExam ? (
                                    <GraduationCap className="w-3 h-3" />
                                ) : language ? (
                                    <Globe className="w-3 h-3" />
                                ) : (
                                    <BookOpen className="w-3 h-3" />
                                )}
                                <span>{isExam ? 'Assessment' : language || 'General'}</span>
                            </span>

                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 capitalize">
                                {difficulty}
                            </span>
                        </div>

                        {onDeleteClick && (
                            <button
                                onClick={handleDelete}
                                title="Delete module"
                                className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Content: Title & Topic */}
                    <div className="space-y-1 mb-5">
                        <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-2 leading-snug">
                            {title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {topic || 'Conversational Module'}
                        </p>
                    </div>

                    {/* Footer: Status Badge & Launch Button */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                        {isCompleted ? (
                            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Completed</span>
                            </div>
                        ) : (
                            <div className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                <Play className="w-3.5 h-3.5 fill-indigo-600 dark:fill-indigo-400" />
                                <span>Ready to Start</span>
                            </div>
                        )}

                        <span className="text-xs font-bold text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-1">
                            <span>Open</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
