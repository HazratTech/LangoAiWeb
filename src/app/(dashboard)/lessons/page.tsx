'use client';

import { API_URL, API_KEY } from '@/lib/config';

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useUserStats } from '@/hooks/useUserStats';
import { Plus, Globe, Award, Sparkles, Zap, Target, ArrowRight, BookOpen } from 'lucide-react';
import LessonCard from '@/components/lessons/LessonCard';
import DeleteModal from '@/components/ui/DeleteModal';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import Link from 'next/link';
import SyllabusTree from '@/components/lessons/SyllabusTree';
import ReviewSession from '@/components/srs/ReviewSession';
import { Dumbbell } from 'lucide-react';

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
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    // State with Persistence
    const [viewMode, setViewMode] = useState<'path' | 'archives'>('path');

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

    // Find latest uncompleted lesson (Newest is usually first, but let's check)
    // Assuming API returns newest first.
    const activeLesson = lessons.find(l => !l.isCompleted);

    // Delete Modal State
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null; title: string }>({
        isOpen: false,
        id: null,
        title: ''
    });

    useEffect(() => {
        fetchLessons();
        fetchReviewCount();
    }, []);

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

    const fetchLessons = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/lessons`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            const data = await res.json();
            setLessons(data);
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
                    difficulty: 'beginner'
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

    // Grouping Logic - Only Active Languages
    const groupedLessons = lessons.reduce((acc, lesson) => {
        const lang = lesson.language || 'General';
        if (!acc[lang]) acc[lang] = [];
        acc[lang].push(lesson);
        return acc;
    }, {} as Record<string, Lesson[]>);

    return (
        <div className="min-h-full bg-slate-50 dark:bg-slate-950 pb-20">
            {/* --- HERO SECTION --- */}
            <div className="relative bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.05] pointer-events-none" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto px-6 py-10 md:py-12 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-500/30">
                                    Mission Control
                                </span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                                Knowledge Base
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 font-medium max-w-lg">
                                Review your active missions and generated learning modules. You have completed <span className="text-indigo-600 dark:text-indigo-400 font-bold">{completedLessons}</span> out of <span className="font-bold">{totalLessons}</span> missions.
                            </p>
                        </div>

                        {/* Stats Cards */}
                        <div className="flex gap-4">
                            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center min-w-[100px]">
                                <Target className="w-5 h-5 text-indigo-500 mb-1" />
                                <span className="text-2xl font-black text-slate-800 dark:text-white">{completionRate}%</span>
                                <span className="text-[10px] font-bold uppercase text-slate-400">Complete</span>
                            </div>
                            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col items-center min-w-[100px]">
                                <Award className="w-5 h-5 text-amber-500 mb-1" />
                                <span className="text-2xl font-black text-slate-800 dark:text-white">{stats?.xp || 0}</span>
                                <span className="text-[10px] font-bold uppercase text-slate-400">Total XP</span>
                            </div>

                            {/* Review Card */}
                            <div
                                onClick={() => reviewsDue > 0 && setShowReview(true)}
                                className={`p-4 rounded-xl border shadow-sm flex flex-col items-center min-w-[100px] cursor-pointer transition-all ${reviewsDue > 0
                                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 border-indigo-500 text-white animate-pulse-slow hover:scale-105'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-70'
                                    }`}
                            >
                                <Dumbbell className={`w-5 h-5 mb-1 ${reviewsDue > 0 ? 'text-white' : 'text-slate-400'}`} />
                                <span className={`text-2xl font-black ${reviewsDue > 0 ? 'text-white' : 'text-slate-800 dark:text-white'}`}>
                                    {reviewsDue}
                                </span>
                                <span className={`text-[10px] font-bold uppercase ${reviewsDue > 0 ? 'text-indigo-200' : 'text-slate-400'}`}>Reviews</span>
                            </div>
                        </div>
                    </div>

                    {/* Active Mission Banner */}
                    {activeLesson && (
                        <div className="mt-8 relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl opacity-75 blur group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
                            <div className="relative flex items-center justify-between p-4 md:p-6 bg-white dark:bg-slate-900 rounded-xl leading-none">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center">
                                        <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400 fill-current" />
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">Current Objective</div>
                                        <div className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
                                            {activeLesson.title}
                                        </div>
                                    </div>
                                </div>
                                <Link
                                    href={`/lessons/${activeLesson._id}`}
                                    className="px-6 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-bold text-sm hover:scale-105 transition-transform flex items-center gap-2"
                                >
                                    Engage <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <div className="max-w-7xl mx-auto px-6 py-10">
                {/* View Switcher */}
                <div className="flex justify-center mb-10">
                    <div className="bg-slate-200 dark:bg-slate-800 p-1 rounded-xl inline-flex">
                        <button
                            onClick={() => handleViewChange('path')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'path'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                }`}
                        >
                            Learning Path
                        </button>
                        <button
                            onClick={() => handleViewChange('archives')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'archives'
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                }`}
                        >
                            Archives & Free Play
                        </button>
                    </div>
                </div>

                {viewMode === 'path' ? (
                    <SyllabusTree />
                ) : (
                    <div className="animate-in fade-in slide-in-from-bottom-4">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <Globe className="w-5 h-5 text-indigo-500" />
                                Custom Missions
                            </h2>

                            {/* NEW GENERATE BUTTON */}
                            <button
                                onClick={handleGenerate}
                                disabled={isGenerating}
                                className="relative overflow-hidden group bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 mix-blend-overlay" />
                                <span className="relative flex items-center gap-2">
                                    {isGenerating ? <span className="animate-spin">⏳</span> : <Sparkles className="w-4 h-4" />}
                                    {isGenerating ? 'Fabricating...' : 'Generate Custom'}
                                </span>
                            </button>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800/50 rounded-2xl animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-12">
                                {Object.entries(groupedLessons).map(([lang, langLessons]) => (
                                    <div key={lang} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="flex items-center gap-3 mb-4 px-2">
                                            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                                            <span className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{lang} Sector</span>
                                            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                                    <div className="text-center py-20 bg-white dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
                                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                                            <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Missions Found</h3>
                                        <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm mx-auto">
                                            Your knowledge base is empty. Generate your first mission to begin your training.
                                        </p>
                                        <button
                                            onClick={handleGenerate}
                                            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-colors"
                                        >
                                            Initialize First Mission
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

            {/* REVIEW SESSION MODAL */}
            {showReview && (
                <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="relative w-full max-w-2xl bg-transparent">
                        <button
                            onClick={() => { setShowReview(false); fetchReviewCount(); }}
                            className="absolute -top-12 right-0 text-slate-400 hover:text-white transition-colors"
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
