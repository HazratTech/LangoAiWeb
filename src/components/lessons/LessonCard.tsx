'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Star, Trash2, CheckCircle, GraduationCap } from 'lucide-react';

interface LessonCardProps {
    id: string;
    title: string;
    topic: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    language?: string; // New prop for color theming
    isCompleted?: boolean; // New prop for status
    type?: string;
    onDeleteClick?: (id: string, title: string) => void;
}

export default function LessonCard({ id, title, topic, difficulty, language, isCompleted, type, onDeleteClick }: LessonCardProps) {

    // Language Color Maps (Gradients)
    const getGradient = (lang: string = 'General') => {
        const map: Record<string, string> = {
            'Spanish': 'from-orange-400 to-red-500',
            'French': 'from-blue-400 to-indigo-500',
            'Japanese': 'from-pink-400 to-rose-500',
            'German': 'from-yellow-400 to-orange-500',
            'Italian': 'from-green-400 to-emerald-600',
            'General': 'from-violet-400 to-purple-600',
        };
        return map[lang] || map['General'];
    };

    const gradient = getGradient(language);
    const isExam = type === 'exam' || type === 'quiz';

    const handleDelete = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (onDeleteClick) onDeleteClick(id, title);
    };

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="group relative bg-white rounded-3xl p-1 shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl -z-10" />

            {/* Action Buttons (Hover) */}
            {onDeleteClick && (
                <button
                    onClick={handleDelete}
                    className="absolute -top-3 -right-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 z-20 border border-gray-100"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
            )}

            <Link href={`/lessons/${id}`} className="block h-full cursor-pointer">
                <div className="bg-white rounded-[20px] p-5 h-full border border-gray-100 relative overflow-hidden">
                    {/* Decorative Blob */}
                    <div className={`absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 blur-2xl rounded-full`} />

                    {/* Header */}
                    <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1
                            ${isExam ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}
                        >
                            {isExam ? <GraduationCap className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                            {isExam ? 'UNIT EXAM' : topic}
                        </div>
                        {isCompleted && (
                            <CheckCircle className="w-5 h-5 text-green-500 fill-green-50" />
                        )}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-gray-800 mb-3 leading-snug line-clamp-2 min-h-[3rem]">
                        {title}
                    </h3>

                    {/* Footer / Meta */}
                    <div className="flex items-center gap-2 pt-4 border-t border-gray-50 mt-auto">
                        {language && (
                            <span className={`w-2 h-2 rounded-full bg-gradient-to-r ${gradient}`} />
                        )}
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                            {language || 'General'}
                        </span>

                        <div className="ml-auto flex items-center gap-1">
                            {/* Difficulty Dots */}
                            <div className="flex gap-0.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${difficulty === 'beginner' || difficulty === 'intermediate' || difficulty === 'advanced' ? 'bg-green-400' : 'bg-gray-200'}`} />
                                <div className={`w-1.5 h-1.5 rounded-full ${difficulty === 'intermediate' || difficulty === 'advanced' ? 'bg-yellow-400' : 'bg-gray-200'}`} />
                                <div className={`w-1.5 h-1.5 rounded-full ${difficulty === 'advanced' ? 'bg-red-400' : 'bg-gray-200'}`} />
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
