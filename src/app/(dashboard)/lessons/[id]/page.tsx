'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { API_URL, API_KEY } from '@/lib/config';

/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useRef } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';

import ReactMarkdown from 'react-markdown';
import Flashcard from '@/components/lessons/Flashcard';
import QuizComponent from '@/components/lessons/QuizComponent';
import TTSButton from '@/components/common/TTSButton';
// import LessonRunner from '@/components/lessons/LessonRunner'; // REMOVED STATIC IMPORT
import dynamic from 'next/dynamic';
const LessonRunner = dynamic(() => import('@/components/lessons/LessonRunner'), { ssr: false });

import { Book, LayoutGrid, ChevronLeft, ChevronRight, GraduationCap, Play, CheckCircle2, Award, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useUserStats } from '@/hooks/useUserStats';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import Link from 'next/link';

// ... interfaces ...
interface Vocabulary {
    word: string;
    translation: string;
    exampleSentence: string;
    difficulty: string;
}

interface Question {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation?: string;
}

interface LessonDetail {
    _id: string;
    title: string;
    content: string;
    type?: 'lesson' | 'quiz' | 'exam';
    vocabulary: Vocabulary[];
    questions?: Question[];
    isCompleted: boolean;
    language?: string;
    modules?: any[]; // NEW: Deep Learning Modules
}

export default function LessonDetailPage() {
    const router = useRouter();
    const { id } = useParams();
    const { getToken } = useAuth();
    const { stats, refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();
    const [lesson, setLesson] = useState<LessonDetail | null>(null);
    const audioCache = useRef<Map<string, string>>(new Map()); // Cache for TTS Blobs
    const [allLessons, setAllLessons] = useState<LessonDetail[]>([]);
    const [activeTab, setActiveTab] = useState<'content' | 'vocab'>('content');
    const [isGenerating, setIsGenerating] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchLessonAndList = async () => {
            try {
                const token = await getToken();
                // 1. Fetch current lesson
                const res = await fetch(`${API_URL}/api/lessons/${id}`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (!res.ok) throw new Error('Failed to fetch lesson');
                const data = await res.json();
                setLesson(data);

                // 2. Fetch all lessons for navigation
                const lang = data.language || 'Spanish';
                const listRes = await fetch(`${API_URL}/api/lessons?language=${lang}`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (listRes.ok) {
                    const listData = await listRes.json();
                    setAllLessons(listData);
                }

            } catch (error) {
                console.error(error);
            }
        };
        fetchLessonAndList();
    }, [id, getToken, router]);

    const handleComplete = async (score?: number) => {
        if (!lesson) return;
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/lessons/${lesson._id}/complete`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ score })
            });

            if (res.ok) {
                const result = await res.json();

                if (lesson.type === 'exam' && result.passed === false) {
                    toast.error(`Exam Failed. Score: ${result.score}%. You need 70% to pass.`);
                    return;
                }

                setLesson({ ...lesson, isCompleted: true });
                refreshStats();
                setShowConfetti(true); // Trigger animation

                // Celebration Confetti
                const duration = 3000;
                const end = Date.now() + duration;

                const frame = () => {
                    confetti({
                        particleCount: 5,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 },
                        colors: ['#6366f1', '#8b5cf6', '#d946ef'] // Brand colors
                    });
                    confetti({
                        particleCount: 5,
                        angle: 120,
                        spread: 55,
                        origin: { x: 1 },
                        colors: ['#6366f1', '#8b5cf6', '#d946ef']
                    });

                    if (Date.now() < end) requestAnimationFrame(frame);
                };
                frame();

                toast.success('Lesson completed! Great work!');

                // --- AUTO-GENERATE NEXT LESSON ---
                setIsGenerating(true);
                let nextLessonId = null;

                try {
                    const genRes = await fetch(`${API_URL}/api/lessons/generate`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                            'x-api-key': API_KEY
                        },
                        body: JSON.stringify({
                            topic: 'Create',
                            targetLanguage: lesson.language || 'Spanish'
                        })
                    });

                    if (genRes.status === 402) {
                        openUpgradeModal();
                    } else if (genRes.ok) {
                        const newLesson = await genRes.json();
                        setAllLessons(prev => [newLesson, ...prev]);
                        refreshStats();
                        nextLessonId = newLesson._id;
                    }
                } catch (genError) {
                    console.error("Auto-generation failed", genError);
                } finally {
                    setIsGenerating(false);
                    // NAVIGATION: Route to new lesson if available, else dashboard
                    if (nextLessonId) {
                        router.push(`/lessons/${nextLessonId}`);
                    } else {
                        setTimeout(() => {
                            router.push('/lessons');
                        }, 2000);
                    }
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Navigation Logic
    const currentIndex = allLessons.findIndex(l => l._id === lesson?._id);
    const prevId = currentIndex !== -1 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1]._id : null;
    const nextId = currentIndex > 0 ? allLessons[currentIndex - 1]._id : null;

    if (!lesson) return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
            <div className="flex flex-col items-center animate-pulse">
                <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-full mb-4"></div>
                <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
            </div>
        </div>
    );

    // === DEEP LEARNING MODE ===
    // If the lesson has the new 'modules' structure, use the new Runner
    if (lesson.modules && lesson.modules.length > 0) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
                {/* Simplified Header */}
                <div className="h-16 flex items-center px-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
                    <Link href="/lessons" className="mr-4 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white" />
                    </Link>
                    <div className="flex-1">
                        <h1 className="font-bold text-slate-700 dark:text-slate-200 text-lg line-clamp-1">{lesson.title}</h1>
                    </div>
                    <div className="flex items-center gap-4">
                        {lesson.isCompleted && (
                            <div className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-full flex items-center gap-1.5 border border-green-200 dark:border-green-800/50">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">COMPLETED</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 py-8">
                    <LessonRunner lesson={lesson} onComplete={(score) => handleComplete(score)} isGenerating={isGenerating} isExam={lesson.type === 'exam'} />
                </div>
            </div>
        );
    }

    // === LEGACY MODE ===
    const isQuiz = lesson.type === 'quiz' || lesson.type === 'exam';

    return (
        <div className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* --- IMMERSIVE HEADER --- */}
            <div className={`sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-all duration-300`}>
                <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/lessons" className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div className="hidden md:block w-px h-8 bg-slate-200 dark:bg-slate-800" />
                        <div>
                            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                                {isQuiz ? <Award className="w-3.5 h-3.5 text-purple-500" /> : <Book className="w-3.5 h-3.5 text-indigo-500" />}
                                {lesson.language || 'Language'} / {isQuiz ? 'ASSESSMENT' : 'PRACTICE MODULE'}
                            </div>
                            <h1 className="text-sm md:text-base font-bold text-slate-900 dark:text-white line-clamp-1">{lesson.title}</h1>
                        </div>
                    </div>

                    {/* Progress / Status */}
                    <div className="flex items-center gap-4">
                        {lesson.isCompleted ? (
                            <div className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-full flex items-center gap-1.5 border border-green-200 dark:border-green-800/50">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">COMPLETED</span>
                            </div>
                        ) : (
                            <div className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-full flex items-center gap-1.5">
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span className="hidden sm:inline">IN PROGRESS</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* --- CONTENT --- */}
            <div className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-8 pb-32 md:pb-32">

                {/* Tabs for standard lessons */}
                {!isQuiz && (
                    <div className="flex justify-center mb-8">
                        <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 inline-flex">
                            <button
                                onClick={() => setActiveTab('content')}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all font-bold text-sm ${activeTab === 'content' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`}
                            >
                                <Book className="w-4 h-4" /> Lesson Notes
                            </button>
                            <button
                                onClick={() => setActiveTab('vocab')}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all font-bold text-sm ${activeTab === 'vocab' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`}
                            >
                                <LayoutGrid className="w-4 h-4" /> Vocabulary Cards
                            </button>
                        </div>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {isQuiz && lesson.questions ? (
                            <QuizComponent
                                questions={lesson.questions}
                                isCompleted={lesson.isCompleted}
                                onComplete={(score) => handleComplete(score)}
                            />
                        ) : (
                            <>
                                {activeTab === 'content' ? (
                                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-sm border border-slate-200 dark:border-slate-800">
                                        <article className="prose prose-slate dark:prose-invert lg:prose-lg max-w-none">
                                            {/* Custom rendering for standard lesson content */}
                                            <div className="flex items-start gap-4 not-prose mb-8 p-4 bg-indigo-50 dark:bg-indigo-900/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20">
                                                <div className="min-w-[40px] h-[40px] rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                                    <GraduationCap className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-200 uppercase tracking-widest mb-1">Lesson Goals</h3>
                                                    <p className="text-sm text-indigo-700 dark:text-indigo-300">Master the core conversational patterns and vocabulary presented in this lesson.</p>
                                                </div>
                                            </div>

                                            <ReactMarkdown
                                                components={{
                                                    h1: ({ node, ...props }) => <h1 className="text-3xl font-black tracking-tight mb-6 text-slate-900 dark:text-white" {...props} />,
                                                    h2: ({ node, ...props }) => <h2 className="text-2xl font-bold tracking-tight mt-8 mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-2" {...props} />,
                                                    p: ({ node, ...props }) => <p className="mb-4 text-slate-600 dark:text-slate-300 leading-7 text-lg" {...props} />,
                                                    li: ({ node, ...props }) => <li className="text-slate-600 dark:text-slate-300 mb-2" {...props} />,
                                                    // INTERACTIVE WORD COMPONENT (Bold text)
                                                    strong: ({ node, ...props }) => {
                                                        const text = String(props.children);

                                                        // BUG FIX: Ignore Speaker names (usually end in :)
                                                        if (text.trim().endsWith(':')) {
                                                            return <strong className="font-bold text-slate-800 dark:text-slate-100">{text}</strong>;
                                                        }

                                                        return (
                                                            <span className="inline-flex items-center mx-1 gap-1 align-bottom">
                                                                <strong className="text-xl font-bold text-slate-900 dark:text-white leading-none">
                                                                    {text}
                                                                </strong>
                                                                <TTSButton
                                                                    text={text}
                                                                    language={lesson.language || 'English'}
                                                                    className="p-1 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-200 dark:hover:bg-indigo-500/30 transition-all cursor-pointer scale-90"
                                                                />
                                                            </span>
                                                        );
                                                    }
                                                }}
                                            >
                                                {lesson.content}
                                            </ReactMarkdown>
                                        </article>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {lesson.vocabulary.map((vocab, i) => (
                                            <Flashcard
                                                key={i}
                                                word={vocab.word}
                                                translation={vocab.translation}
                                                exampleSentence={vocab.exampleSentence}
                                                language={lesson.language || 'Spanish'}
                                            />
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* --- ACTION FOOTER --- */}
            <div className="fixed bottom-0 left-0 right-0 p-3 md:p-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 z-30 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] dark:shadow-none">
                <div className="w-full max-w-5xl mx-auto flex items-center justify-between gap-2 md:gap-4">
                    {/* Previous */}
                    <button
                        onClick={() => prevId && router.push(`/lessons/${prevId}`)}
                        disabled={!prevId}
                        className={`flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-xs transition-colors px-3 py-3 md:px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 min-w-[44px] ${prevId ? 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white' : 'text-slate-300/50 dark:text-slate-700 cursor-not-allowed'}`}
                    >
                        <ChevronLeft className="w-5 h-5 md:w-4 md:h-4" /> <span className="hidden sm:inline">Prev</span>
                    </button>

                    {/* Main Action */}
                    <div className="flex-1 min-w-0 flex justify-center">
                        {(!isQuiz || lesson.isCompleted) && (
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={lesson.isCompleted ? (nextId ? () => router.push(`/lessons/${nextId}`) : () => router.push('/dashboard')) : () => handleComplete()}
                                className={`
                                    relative overflow-hidden group w-full md:w-auto md:min-w-[240px] max-w-sm text-xs md:text-sm font-black py-3.5 md:py-4 px-4 rounded-xl uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg transition-all
                                    ${lesson.isCompleted
                                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-slate-500/20'
                                        : 'bg-indigo-600 text-white shadow-indigo-500/30'
                                    }
                                `}
                            >
                                {/* Gradient Shine Effect */}
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

                                <span className="truncate">
                                    {lesson.isCompleted ? (nextId ? 'Next Lesson' : 'Back to Lessons') : 'Complete Lesson'}
                                </span>
                                {isGenerating && <Loader2 className="w-4 h-4 ml-2 animate-spin inline" />}
                                {lesson.isCompleted && nextId && !isGenerating && <ChevronRight className="w-5 h-5 shrink-0" />}
                            </motion.button>
                        )}
                    </div>

                    {/* Next */}
                    <button
                        onClick={() => nextId && router.push(`/lessons/${nextId}`)}
                        disabled={!nextId}
                        className={`flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-xs transition-colors px-3 py-3 md:px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 min-w-[44px] ${nextId ? 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white' : 'text-slate-300/50 dark:text-slate-700 cursor-not-allowed'}`}
                    >
                        <span className="hidden sm:inline">Next</span> <ChevronRight className="w-5 h-5 md:w-4 md:h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
