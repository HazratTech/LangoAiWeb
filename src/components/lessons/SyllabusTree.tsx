'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import { motion } from 'framer-motion';
import { Lock, Check, Play, BookOpen, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface LessonNode {
    id: string;
    title: string;
    topic: string;
    context: string;
    status: 'locked' | 'active' | 'completed';
    type?: 'lesson' | 'exam';
    dbId?: string; // If exists in DB
}

interface UnitNode {
    id: string;
    title: string;
    status: 'locked' | 'active' | 'completed';
    lessons: LessonNode[];
}

interface SyllabusResponse {
    syllabus: UnitNode[];
    currentUnit: number;
    currentLesson: number;
}

export default function SyllabusTree() {
    const { getToken } = useAuth();
    const router = useRouter();
    const [syllabus, setSyllabus] = useState<UnitNode[]>([]);
    const [loading, setLoading] = useState(true);
    const [generatingId, setGeneratingId] = useState<string | null>(null);

    const fetchSyllabus = async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/syllabus`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data: SyllabusResponse = await res.json();
                setSyllabus(data.syllabus);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to load map");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSyllabus();
    }, []);

    const handleLessonClick = async (lesson: LessonNode) => {
        if (lesson.status === 'locked') return;

        // 1. If Exam, different flow (future)
        if (lesson.type === 'exam') {
            toast.info("Exams coming soon!");
            return;
        }

        // 2. If it already exists in DB (dbId), go to it
        if (lesson.dbId) {
            router.push(`/lessons/${lesson.dbId}`);
            return;
        }

        // 3. If Active but NOT generated, we must generate it
        if (lesson.status === 'active') {
            setGeneratingId(lesson.id);
            try {
                const token = await getToken();
                toast.loading("Opening lesson...", { id: 'gen-toast' });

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
                        title: lesson.title // Pass title to force match
                    })
                });

                if (!res.ok) throw new Error("Generation failed");

                const newLesson = await res.json();
                toast.dismiss('gen-toast');
                toast.success("Lesson Ready!");
                router.push(`/lessons/${newLesson._id}`);

            } catch (error) {
                toast.dismiss('gen-toast');
                toast.error("Failed to generate lesson");
                setGeneratingId(null);
            }
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 animate-pulse font-medium">Loading learning path...</div>;

    return (
        <div className="max-w-3xl mx-auto pb-20">
            <div className="relative border-l-2 border-slate-700/50 ml-6 md:ml-10 space-y-12">
                {syllabus.map((unit, uIdx) => (
                    <div key={unit.id} className="relative pl-8 md:pl-12">
                        {/* Unit Header */}
                        <div className="absolute -left-[1.35rem] bg-slate-900 border-4 border-slate-800 rounded-full w-10 h-10 flex items-center justify-center z-10">
                            {unit.status === 'completed' ? (
                                <Check className="w-5 h-5 text-emerald-500" />
                            ) : unit.status === 'active' ? (
                                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                            ) : (
                                <Lock className="w-4 h-4 text-slate-600" />
                            )}
                        </div>

                        <div className="mb-6">
                            <h2 className={`text-2xl font-bold ${unit.status === 'locked' ? 'text-slate-400 dark:text-slate-600' : 'text-slate-900 dark:text-slate-100'}`}>
                                {unit.title}
                            </h2>
                            <p className="text-slate-500 text-sm">Module {uIdx + 1}</p>
                        </div>

                        {/* Lessons Grid */}
                        <div className="grid gap-4">
                            {unit.lessons.map((lesson, lIdx) => (
                                <motion.button
                                    key={lesson.id}
                                    whileHover={lesson.status !== 'locked' ? { scale: 1.02, x: 4 } : {}}
                                    whileTap={lesson.status !== 'locked' ? { scale: 0.98 } : {}}
                                    onClick={() => handleLessonClick(lesson)}
                                    disabled={lesson.status === 'locked' || !!generatingId}
                                    className={`relative group w-full text-left p-4 rounded-xl border transition-all duration-300 ${lesson.status === 'active'
                                        ? 'bg-white dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-500/50 shadow-lg shadow-indigo-100 dark:shadow-indigo-500/10 hover:border-indigo-300'
                                        : lesson.status === 'completed'
                                            ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/20'
                                            : 'bg-slate-100 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed'
                                        }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-2 ${lesson.status === 'active'
                                            ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/30'
                                            : lesson.status === 'completed'
                                                ? 'bg-emerald-500 dark:bg-emerald-600 border-emerald-300 dark:border-emerald-400 text-white'
                                                : 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-400'
                                            }`}>
                                            {generatingId === lesson.id ? (
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : lesson.status === 'completed' ? (
                                                <Check className="w-6 h-6" />
                                            ) : lesson.status === 'active' ? (
                                                <Play className="w-6 h-6 fill-current" />
                                            ) : (
                                                <Lock className="w-5 h-5" />
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <h3 className={`font-semibold mb-1 ${lesson.status === 'active' ? 'text-slate-900 dark:text-white' :
                                                lesson.status === 'completed' ? 'text-emerald-700 dark:text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                                                }`}>
                                                {lesson.title}
                                            </h3>
                                            <p className="text-xs text-slate-500 truncate">{lesson.context}</p>
                                        </div>

                                        {lesson.type === 'exam' && (
                                            <div className="px-2 py-1 bg-amber-500/10 text-amber-500 text-xs rounded border border-amber-500/20">
                                                Exam
                                            </div>
                                        )}
                                    </div>

                                    {/* Progress Connector Line (Visual only) */}
                                    {lIdx !== unit.lessons.length - 1 && (
                                        <div className={`absolute top-full left-10 w-0.5 h-4 -bottom-4 -z-10 ${lesson.status === 'completed' ? 'bg-emerald-500/30' : 'bg-slate-800'
                                            }`} />
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
