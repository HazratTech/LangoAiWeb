'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Star, Trash2, CheckCircle2, Lock, GraduationCap, ChevronRight, Globe, Zap } from 'lucide-react';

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

export default function LessonCard({ id, title, topic, difficulty, language, isCompleted, type, onDeleteClick }: LessonCardProps) {

    // Language Color Maps (Deep, futuristic gradients)
    const getGradient = (lang: string = 'General') => {
        const map: Record<string, string> = {
            'Spanish': 'from-orange-500/20 to-red-600/20 border-orange-500/30 hover:border-orange-500/50',
            'French': 'from-blue-500/20 to-indigo-600/20 border-blue-500/30 hover:border-blue-500/50',
            'Japanese': 'from-pink-500/20 to-rose-600/20 border-pink-500/30 hover:border-pink-500/50',
            'German': 'from-yellow-500/20 to-amber-600/20 border-yellow-500/30 hover:border-yellow-500/50',
            'Italian': 'from-green-500/20 to-emerald-600/20 border-green-500/30 hover:border-green-500/50',
            'General': 'from-violet-500/20 to-purple-600/20 border-violet-500/30 hover:border-violet-500/50',
        };
        return map[lang] || map['General'];
    };

    const gradientClass = getGradient(language);
    const isExam = type === 'exam' || type === 'quiz';

    const handleDelete = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (onDeleteClick) onDeleteClick(id, title);
    };

    return (
        <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            className="group relative"
        >
            <Link href={`/lessons/${id}`} className="block h-full cursor-pointer">
                <div className={`
                    relative h-full bg-white dark:bg-slate-900 rounded-2xl p-5 
                    border transition-all duration-300 overflow-hidden shadow-lg 
                    ${isCompleted
                        ? 'border-gray-200 dark:border-slate-800 opacity-80 hover:opacity-100 grayscale hover:grayscale-0'
                        : `bg-gradient-to-br ${gradientClass} shadow-xl hover:shadow-2xl`
                    }
                `}>
                    {/* Background Grid Pattern */}
                    <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03] dark:opacity-[0.07]" />

                    {/* Glowing corner accent */}
                    {!isCompleted && (
                        <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/20 dark:bg-white/5 blur-2xl rounded-full pointer-events-none group-hover:bg-white/30 transition-colors" />
                    )}

                    {/* Header: Topic Badge & Action */}
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className={`
                            px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 border
                            ${isExam
                                ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30'
                                : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}
                        `}>
                            {isExam ? <GraduationCap className="w-3 h-3" /> : (language ? <Globe className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />)}
                            {isExam ? 'FINAL EXAM' : language || 'General'}
                        </div>

                        {/* Delete Button (Only visible on hover) */}
                        {onDeleteClick && (
                            <button
                                onClick={handleDelete}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    {/* Title Area */}
                    <div className="mb-6 relative z-10">
                        <h3 className={`font-bold text-lg mb-1 leading-tight line-clamp-2 min-h-[3rem] ${isCompleted ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-white'}`}>
                            {title}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 top-0">
                            Topic: <span className="text-slate-700 dark:text-slate-300">{topic}</span>
                        </p>
                    </div>

                    {/* Footer: Progress & Difficulty */}
                    <div className="flex items-end justify-between mt-auto relative z-10">
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                Difficulty Level
                            </span>
                            <div className="flex gap-1">
                                <div className={`w-2 h-1.5 rounded-sm ${difficulty === 'beginner' || difficulty === 'intermediate' || difficulty === 'advanced' ? 'bg-green-500 dark:bg-green-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
                                <div className={`w-2 h-1.5 rounded-sm ${difficulty === 'intermediate' || difficulty === 'advanced' ? 'bg-yellow-500 dark:bg-yellow-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
                                <div className={`w-2 h-1.5 rounded-sm ${difficulty === 'advanced' ? 'bg-red-500 dark:bg-red-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
                            </div>
                        </div>

                        {/* Status Icon */}
                        {isCompleted ? (
                            <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400 font-bold text-xs bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg border border-green-100 dark:border-green-800/30">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Done</span>
                            </div>
                        ) : (
                            <div className={`
                                w-8 h-8 rounded-full flex items-center justify-center transition-all
                                ${isCompleted
                                    ? 'bg-slate-100 text-slate-400'
                                    : 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 group-hover:scale-110 group-hover:rotate-[-10deg]'}
                            `}>
                                <Zap className="w-4 h-4 fill-current" />
                            </div>
                        )}
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
