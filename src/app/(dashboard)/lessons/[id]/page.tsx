'use client';

import { API_URL, API_KEY } from '@/lib/config';

/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';

import ReactMarkdown from 'react-markdown';
import Flashcard from '@/components/lessons/Flashcard';
import QuizComponent from '@/components/lessons/QuizComponent'; // New Import
import { Book, LayoutGrid, Check, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useUserStats } from '@/hooks/useUserStats';
import { useUpgradeModal } from '@/context/UpgradeModalContext';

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
    type?: 'lesson' | 'quiz' | 'exam'; // Added type
    vocabulary: Vocabulary[];
    questions?: Question[]; // Added questions
    isCompleted: boolean;
    language?: string;
}

export default function LessonDetailPage() {
    const router = useRouter();
    const { id } = useParams(); // Use hook for Client Component
    const { getToken } = useAuth();
    const { user } = useUser();
    const { refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();
    const [lesson, setLesson] = useState<LessonDetail | null>(null);
    const [allLessons, setAllLessons] = useState<LessonDetail[]>([]);
    const [activeTab, setActiveTab] = useState<'content' | 'vocab'>('content');
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (!id) return; // Wait for id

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
                // Don't redirect immediately on error during dev to see invalid requests
                // router.push('/dashboard'); 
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
                body: JSON.stringify({ score }) // Send score!
            });

            if (res.ok) {
                const result = await res.json();

                // If it's an exam and they failed
                if (lesson.type === 'exam' && result.passed === false) {
                    toast.error(`Exam Failed. Score: ${result.score}%. You need 70% to pass.`);
                    return; // Do not advance
                }

                setLesson({ ...lesson, isCompleted: true });
                refreshStats(); // Update XP/Tokens

                // --- AUTO-GENERATE NEXT LESSON ---
                setIsGenerating(true);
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
                        // We do NOT refresh stats here because generation failed (no deduction),
                        // but user did complete the previous lesson (so XP is gained).
                        // The first refreshStats logic is correct.
                    } else if (genRes.ok) {
                        const newLesson = await genRes.json();
                        setAllLessons(prev => [newLesson, ...prev]);
                        refreshStats(); // Generation success -> Deduct Gems
                    }
                } catch (genError) {
                    console.error("Auto-generation failed", genError);
                } finally {
                    setIsGenerating(false);
                }
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Navigation Logic
    // allLessons is Newest First (index 0).
    // Current Index:
    const currentIndex = allLessons.findIndex(l => l._id === lesson?._id);
    // Prev (Older) -> Index + 1
    const prevId = currentIndex !== -1 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1]._id : null;
    // Next (Newer) -> Index - 1
    const nextId = currentIndex > 0 ? allLessons[currentIndex - 1]._id : null;

    if (!lesson) return <div className="p-10 text-center">Loading...</div>;

    const isQuiz = lesson.type === 'quiz' || lesson.type === 'exam';

    return (
        <div className="h-full flex flex-col bg-gray-50 relative">
            {/* Header / Tabs - Hide tabs if Quiz */}
            <div className="p-4 bg-white border-b border-gray-200 flex justify-center sticky top-0 z-10">
                {!isQuiz ? (
                    <div className="flex bg-gray-100 p-1 rounded-2xl">
                        <button
                            onClick={() => setActiveTab('content')}
                            className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all font-bold ${activeTab === 'content' ? 'bg-white text-blue-500 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <Book className="w-5 h-5" /> LESSON
                        </button>
                        <button
                            onClick={() => setActiveTab('vocab')}
                            className={`flex items-center gap-2 px-6 py-2 rounded-xl transition-all font-bold ${activeTab === 'vocab' ? 'bg-white text-blue-500 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <LayoutGrid className="w-5 h-5" /> CARDS
                        </button>
                    </div>
                ) : (
                    <div className="font-black text-gray-500 tracking-widest uppercase">UNIT EXAM</div>
                )}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 max-w-5xl mx-auto w-full">
                <h1 className="text-2xl font-black text-gray-700 mb-6 text-center">{lesson!.title}</h1>

                {isQuiz && lesson!.questions ? (
                    <QuizComponent
                        questions={lesson!.questions}
                        isCompleted={lesson!.isCompleted}
                        onComplete={(score) => handleComplete(score)}
                    />
                ) : (
                    // Standard Lesson View
                    <>
                        {activeTab === 'content' ? (
                            <div className="bg-white p-6 md:p-10 rounded-3xl border-2 border-gray-100 shadow-sm text-gray-800 text-lg leading-relaxed mb-6">
                                <div className="flex gap-4 mb-4">
                                    <div className="min-w-[50px] h-[50px] rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-200">
                                        <GraduationCap className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="bg-blue-50 p-4 rounded-2xl rounded-tl-none text-gray-800 border-2 border-blue-100">
                                        <ReactMarkdown components={{
                                            p: ({ node, ...props }) => <p className="mb-4 last:mb-0" {...props} />
                                        }}>{lesson!.content}</ReactMarkdown>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 mb-6">
                                {lesson!.vocabulary.map((vocab, i) => (
                                    <Flashcard
                                        key={i}
                                        word={vocab.word}
                                        translation={vocab.translation}
                                        exampleSentence={vocab.exampleSentence}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Sticky Footer - Hide 'Complete' button if Quiz (Quiz component handles it) */}
            <div className="sticky bottom-0 left-0 right-0 p-4 md:p-6 bg-white border-t-2 border-gray-100 flex justify-between items-center z-20 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] gap-4">

                {/* Previous Button */}
                <button
                    onClick={() => prevId && router.push(`/lessons/${prevId}`)}
                    disabled={!prevId}
                    className={`flex items-center gap-2 font-bold uppercase tracking-widest text-sm transition-colors ${prevId ? 'text-gray-500 hover:text-gray-800' : 'text-gray-300 cursor-not-allowed'}`}
                >
                    <ChevronLeft className="w-5 h-5" /> Prev
                </button>

                {/* Only show main button if NOT a quiz or if completed */}
                {(!isQuiz || lesson!.isCompleted) && (
                    <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={lesson!.isCompleted ? (nextId ? () => router.push(`/lessons/${nextId}`) : () => router.push('/dashboard')) : () => handleComplete()}
                        className={`flex-1 md:flex-none md:min-w-[200px] text-lg font-bold py-4 px-8 rounded-2xl border-b-4 transition-all active:border-b-0 active:translate-y-1 uppercase tracking-widest flex items-center justify-center gap-3
                            ${lesson!.isCompleted
                                ? 'bg-indigo-500 text-white border-indigo-600 hover:bg-indigo-400'
                                : 'bg-green-500 text-white border-green-600 hover:bg-green-400'
                            }`}
                    >
                        {lesson!.isCompleted ? (nextId ? 'Next Lesson' : 'Library') : 'Complete'}
                        {isGenerating && <span className="ml-2 animate-spin">⏳</span>}
                        {lesson!.isCompleted && nextId && !isGenerating && <ChevronRight className="w-5 h-5" />}
                    </motion.button>
                )}

                {/* Next Button (Ghost) */}
                <button
                    onClick={() => nextId && router.push(`/lessons/${nextId}`)}
                    disabled={!nextId}
                    className={`flex items-center gap-2 font-bold uppercase tracking-widest text-sm transition-colors ${nextId ? 'text-gray-500 hover:text-gray-800' : 'text-gray-300 cursor-not-allowed'}`}
                >
                    Next <ChevronRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
