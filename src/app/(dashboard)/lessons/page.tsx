'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { API_URL, API_KEY } from '@/lib/config';

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useUserStats } from '@/hooks/useUserStats';
import { Plus, Globe, Award, Sparkles, Target, ArrowRight, BookOpen, Dumbbell, Loader2 } from 'lucide-react';
import LessonCard from '@/components/lessons/LessonCard';
import DeleteModal from '@/components/ui/DeleteModal';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import Link from 'next/link';
import SyllabusTree from '@/components/lessons/SyllabusTree';
import ReviewSession from '@/components/srs/ReviewSession';
import LanguageDropdown from '@/components/ui/LanguageDropdown';

interface Lesson {
    _id: string;
    title: string;
    topic: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    language?: string;
    isCompleted?: boolean;
    type?: string;
}

export default function LessonsPage() {
    const { getToken } = useAuth();
    const { user } = useUser();
    const { stats, refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();
    const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const cached = localStorage.getItem('preferredLanguage');
            if (cached) return cached;
        }
        return stats?.targetLanguage || 'Spanish';
    });
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [viewMode, setViewMode] = useState<'path' | 'archives'>('path');

    useEffect(() => {
        if (stats?.targetLanguage) {
            setSelectedLanguage(stats.targetLanguage);
            if (typeof window !== 'undefined') {
                localStorage.setItem('preferredLanguage', stats.targetLanguage);
            }
        }
    }, [stats?.targetLanguage]);

    const handleLanguageChange = async (newLang: string) => {
        setSelectedLanguage(newLang);
        if (typeof window !== 'undefined') {
            localStorage.setItem('preferredLanguage', newLang);
        }
        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ targetLanguage: newLang })
            });
            refreshStats();
        } catch (err) {
            console.error('Failed to update language profile', err);
        }
    };

    useEffect(() => {
        const saved = localStorage.getItem('lessonViewMode');
        if (saved && (saved === 'path' || saved === 'archives')) {
            setViewMode(saved as 'path' | 'archives');
        }
    }, []);

    const handleViewChange = (mode: 'path' | 'archives') => {
        setViewMode(mode);
        localStorage.setItem('lessonViewMode', mode);
    };

    // SRS State
    const [reviewsDue, setReviewsDue] = useState(0);
    const [showReview, setShowReview] = useState(false);

    // Filter Stats
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(l => l.isCompleted).length;
    const completionRate = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const activeLesson = lessons.find(l => !l.isCompleted);

    // Delete Modal State
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null; title: string }>({
        isOpen: false,
        id: null,
        title: ''
    });

    useEffect(() => {
        fetchLessons(selectedLanguage);
        fetchReviewCount();
    }, [selectedLanguage]);

    const fetchReviewCount = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/vocabulary/review`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setReviewsDue(data.length);
            }
        } catch (err) {
            console.error("Failed to check reviews", err);
        }
    };

    const fetchLessons = async (lang?: string) => {
        setIsLoading(true);
        try {
            const token = await getToken();
            const target = lang || selectedLanguage;
            const res = await fetch(`${API_URL}/api/lessons?language=${encodeURIComponent(target)}`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            const data = await res.json();
            setLessons(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteModal.id) return;
        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/lessons/${deleteModal.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            setLessons(prev => prev.filter(l => l._id !== deleteModal.id));
            setDeleteModal({ ...deleteModal, isOpen: false });
        } catch (err) {
            console.error(err);
        }
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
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
                    targetLanguage: selectedLanguage
                })
            });

            if (res.status === 402) {
                openUpgradeModal();
                return;
            }

            if (res.ok) {
                await fetchLessons();
                refreshStats();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    // Grouping Logic
    const groupedLessons = lessons.reduce((acc, lesson) => {
        const lang = lesson.language || 'General';
        if (!acc[lang]) acc[lang] = [];
        acc[lang].push(lesson);
        return acc;
    }, {} as Record<string, Lesson[]>);

    return (
        <div className="min-h-full bg-slate-50 dark:bg-slate-950 pb-24">
            {/* --- HERO HEADER --- */}
            <div className="relative bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 relative z-10">
                    {/* Top Utility Bar: Badge & Language Selector */}
                    <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800/80">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/50">
                            <span>Curriculum & Syllabus</span>
                        </div>

                        {/* Top-Right Language Switcher */}
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono hidden sm:inline">
                                Target Language:
                            </span>
                            <div className="w-48 relative">
                                <LanguageDropdown
                                    selectedCode={selectedLanguage}
                                    onSelect={handleLanguageChange}
                                    align="right"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Main Hero: Title & Stats */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        {/* Title & Description */}
                        <div className="space-y-2">
                            <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                                Structured Learning Path
                            </h1>
                            <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
                                Master speaking confidence in <span className="font-bold text-slate-900 dark:text-white">{selectedLanguage}</span> through progressive CEFR units. You have completed <span className="text-indigo-600 dark:text-indigo-400 font-bold">{completedLessons}</span> of <span className="font-bold text-slate-900 dark:text-white">{totalLessons}</span> recorded modules.
                            </p>
                        </div>

                        {/* Top Stats Cards */}
                        <div className="grid grid-cols-3 gap-2.5 shrink-0">
                            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex flex-col items-center min-w-[80px] sm:min-w-[90px]">
                                <Target className="w-4 h-4 text-indigo-500 mb-1" />
                                <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">{completionRate}%</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Complete</span>
                            </div>
                            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex flex-col items-center min-w-[80px] sm:min-w-[90px]">
                                <Award className="w-4 h-4 text-emerald-500 mb-1" />
                                <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">{completedLessons}</span>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Mastered</span>
                            </div>

                            {/* Review Flashcards Pill */}
                            <div
                                onClick={() => reviewsDue > 0 && setShowReview(true)}
                                className={`p-3 sm:p-3.5 rounded-2xl border shadow-xs flex flex-col items-center min-w-[80px] sm:min-w-[90px] transition-all ${
                                    reviewsDue > 0
                                        ? 'bg-slate-50 dark:bg-slate-800/80 border-indigo-500/60 dark:border-indigo-500/50 hover:bg-slate-100 dark:hover:bg-slate-700/60 cursor-pointer text-indigo-600 dark:text-indigo-400'
                                        : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/80 opacity-60 cursor-default text-slate-400'
                                }`}
                                title={reviewsDue > 0 ? "Open Spaced Repetition Review" : "No reviews due"}
                            >
                                <Dumbbell className="w-4 h-4 mb-1" />
                                <span className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                                    {reviewsDue}
                                </span>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Reviews
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                {/* Segmented Control Switcher */}
                <div className="flex justify-center mb-8">
                    <div className="bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-2xl inline-flex border border-slate-300/60 dark:border-slate-700/60">
                        <button
                            onClick={() => handleViewChange('path')}
                            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                viewMode === 'path'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                        >
                            Structured Syllabus
                        </button>
                        <button
                            onClick={() => handleViewChange('archives')}
                            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                viewMode === 'archives'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                        >
                            Custom Modules
                        </button>
                    </div>
                </div>

                {viewMode === 'path' ? (
                    <SyllabusTree language={selectedLanguage} />
                ) : (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <Globe className="w-5 h-5 text-indigo-500" />
                                    Custom & Recorded Modules
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Independent conversational lessons and custom topics
                                </p>
                            </div>

                            <button
                                onClick={handleGenerate}
                                disabled={isGenerating}
                                className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-indigo-600 dark:hover:bg-slate-200 transition-all shadow-xs inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        <span>Preparing...</span>
                                    </>
                                ) : (
                                    <>
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Generate Custom Module</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-56 bg-slate-200/70 dark:bg-slate-800/50 rounded-2xl animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {Object.entries(groupedLessons).map(([lang, langLessons]) => (
                                    <div key={lang} className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                {lang} Modules
                                            </span>
                                            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                                            <span className="text-xs font-medium text-slate-400 font-mono">
                                                {langLessons.length} {langLessons.length === 1 ? 'module' : 'modules'}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                            {langLessons.map(lesson => (
                                                <LessonCard
                                                    key={lesson._id}
                                                    id={lesson._id}
                                                    title={lesson.title}
                                                    topic={lesson.topic}
                                                    difficulty={lesson.difficulty}
                                                    language={lesson.language}
                                                    isCompleted={lesson.isCompleted}
                                                    type={lesson.type}
                                                    onDeleteClick={(id, title) => setDeleteModal({ isOpen: true, id, title })}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                ))}

                                {lessons.length === 0 && (
                                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
                                        <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/60 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600 dark:text-indigo-400">
                                            <BookOpen className="w-8 h-8" />
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                                            No Custom Modules Yet
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto leading-relaxed">
                                            Create a topic-specific lesson or explore the structured CEFR syllabus to start learning.
                                        </p>
                                        <button
                                            onClick={handleGenerate}
                                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-2"
                                        >
                                            <Plus className="w-4 h-4" />
                                            <span>Start New Module</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <DeleteModal
                isOpen={deleteModal.isOpen}
                title={deleteModal.title}
                onClose={() => setDeleteModal({ ...deleteModal, isOpen: false })}
                onConfirm={confirmDelete}
            />

            {/* SRS Review Session Modal */}
            {showReview && (
                <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="relative w-full max-w-2xl bg-transparent">
                        <button
                            onClick={() => { setShowReview(false); fetchReviewCount(); }}
                            className="absolute -top-10 right-0 text-slate-400 hover:text-white transition-colors text-xs font-bold"
                        >
                            Close [Esc]
                        </button>
                        <ReviewSession onClose={() => { setShowReview(false); fetchReviewCount(); }} />
                    </div>
                </div>
            )}
        </div>
    );
}
