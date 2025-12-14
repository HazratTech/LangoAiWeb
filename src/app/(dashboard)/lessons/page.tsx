'use client';

import { API_URL, API_KEY } from '@/lib/config';

import { useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useUserStats } from '@/hooks/useUserStats';
import { Plus, Globe } from 'lucide-react';
import LessonCard from '@/components/lessons/LessonCard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DeleteModal from '@/components/ui/DeleteModal';
import UpgradeModal from '@/components/ui/UpgradeModal';
import { useUpgradeModal } from '@/context/UpgradeModalContext';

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
    const { refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);

    // Delete Modal State
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; id: string | null; title: string }>({
        isOpen: false,
        id: null,
        title: ''
    });

    useEffect(() => {
        fetchLessons();
    }, []);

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
                refreshStats(); // Update stats immediately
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
        <div className="p-6 h-full overflow-y-auto bg-gray-50/50">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-3xl font-black text-gray-800 tracking-tight">Library</h2>
                        <p className="text-gray-500 font-medium">Your collection of AI-generated lessons.</p>
                    </div>
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 flex items-center gap-2 hover:bg-indigo-700 hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
                    >
                        <Plus className="w-5 h-5" />
                        {isGenerating ? 'Creating...' : 'New Lesson'}
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-50">
                        <div className="animate-spin text-4xl mb-4">⏳</div>
                        <div className="font-bold text-gray-400">Loading your knowledge...</div>
                    </div>
                ) : (
                    <div className="space-y-12">
                        {Object.entries(groupedLessons).map(([lang, langLessons]) => (
                            <div key={lang} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
                                        <Globe className="w-5 h-5 text-indigo-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-700">{lang}</h3>
                                    <span className="text-xs font-bold bg-gray-200 text-gray-500 px-2 py-1 rounded-md">{langLessons.length}</span>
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
                            <div className="text-center py-20">
                                <div className="text-6xl mb-4">📚</div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Your library is empty</h3>
                                <p className="text-gray-500">Create your first lesson to start learning!</p>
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
        </div>
    );
}
