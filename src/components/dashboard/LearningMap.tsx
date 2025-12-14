import { useState, useEffect } from 'react';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Star, Lock, Check, Plus, X } from 'lucide-react';
import Link from 'next/link';
import UpgradeModal from '@/components/ui/UpgradeModal';
import { useUserStats } from '@/hooks/useUserStats';
import { useUpgradeModal } from '@/context/UpgradeModalContext';

interface Lesson {
    _id: string;
    title: string;
    topic: string;
    language?: string; // Optional for now
    isCompleted?: boolean;
}

interface LearningMapProps {
    lessons: Lesson[];
    currentLanguage?: string;
    onRefresh?: () => void;
    nextLessonTitle?: string;
}

export default function LearningMap({ lessons, currentLanguage = 'Spanish', onRefresh, nextLessonTitle }: LearningMapProps) {
    const { getToken } = useAuth(); // Need auth for delete
    const [localLessons, setLocalLessons] = useState(lessons);
    const [isCreating, setIsCreating] = useState(false);
    const { refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();

    useEffect(() => { setLocalLessons(lessons); }, [lessons]);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation(); // Stop link click
        if (!confirm('Start fresh? Delete this lesson?')) return;

        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/lessons/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            setLocalLessons(prev => prev.filter(l => l._id !== id));
            if (onRefresh) onRefresh();
        } catch (err) { console.error(err); }
    };

    const handleCreate = async (e: React.MouseEvent) => {
        e.preventDefault();
        if (isCreating) return;

        setIsCreating(true);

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
                    topic: 'Create', // Will trigger random topic in backend
                    difficulty: 'beginner',
                    targetLanguage: currentLanguage // Pass the selected language!
                })
            });

            if (res.status === 402) {
                openUpgradeModal();
                return;
            }

            if (res.ok) {
                if (onRefresh) onRefresh();
                refreshStats(); // Update Gems Count Immediately
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsCreating(false);
        }
    };

    // Add a "Create New" placeholder at the TOP (Start of the path)
    // Use the passed title or default
    const flow = [{
        _id: 'new',
        title: isCreating ? "Creating Lesson..." : (nextLessonTitle || `New ${currentLanguage} Lesson`),
        topic: 'Create',
        language: currentLanguage
    }, ...localLessons];

    return (
        <div className="relative py-10 flex flex-col items-center">
            {/* Path Line (SVG) - Dynamic Height */}
            <svg className="absolute top-0 left-1/2 -translate-x-1/2 h-full w-full pointer-events-none z-0" style={{ maxWidth: 400 }}>
                {/* Dashed line */}
                <line
                    x1="200" y1="50"
                    x2="200" y2="100%"
                    stroke="#e0e7ff"
                    strokeWidth="8"
                    strokeDasharray="16 16"
                />
            </svg>

            {flow.map((item, index) => {
                const isNew = item._id === 'new';
                // Alternating positions: left, center, right, center...
                const positions = ['center', 'left', 'center', 'right'];
                const position = positions[index % 4];

                let xOffset = 0;
                if (position === 'left') xOffset = -80;
                if (position === 'right') xOffset = 80;

                return (
                    <motion.div
                        key={item._id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="mb-24 relative z-10"
                        style={{ translateX: xOffset }}
                    >
                        <div className={`transition-transform duration-300 ${isNew ? 'hover:scale-105' : 'hover:scale-105'}`}>
                            {isNew ? (
                                <div
                                    onClick={handleCreate}
                                    className={`w-24 h-24 rounded-full flex flex-col items-center justify-center font-bold text-white shadow-[0_8px_0_rgba(0,0,0,0.2)] transition-all active:translate-y-2 active:shadow-none relative group cursor-pointer bg-gradient-to-b from-blue-400 to-blue-600 ${isCreating ? 'animate-pulse cursor-wait' : 'animate-pulse'}`}
                                >
                                    {isCreating ? (
                                        <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                                    ) : (
                                        <Plus className="w-10 h-10" />
                                    )}
                                </div>
                            ) : (
                                <Link href={`/lessons/${item._id}`}>
                                    <div className={`w-24 h-24 rounded-full flex flex-col items-center justify-center font-bold text-white shadow-[0_8px_0_rgba(0,0,0,0.2)] transition-all active:translate-y-2 active:shadow-none relative group cursor-pointer ${item.isCompleted ? 'bg-gradient-to-b from-green-400 to-green-600' : 'bg-gradient-to-b from-yellow-400 to-yellow-600 hover:brightness-110'}`}>
                                        {item.isCompleted ? <Check className="w-10 h-10 text-white" /> : <Star className="w-10 h-10 fill-white" />}
                                        <button
                                            onClick={(e) => handleDelete(item._id, e)}
                                            className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center shadow-md z-20 hover:scale-110 transition-transform opacity-0 group-hover:opacity-100"
                                        >
                                            <X className="w-4 h-4 text-white" />
                                        </button>
                                    </div>
                                </Link>
                            )}
                        </div>

                        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-center min-w-[200px] max-w-[220px] font-bold bg-white/90 px-3 py-1.5 rounded-xl text-sm backdrop-blur-sm border border-gray-100 shadow-sm flex flex-col items-center gap-1 z-20">
                            <span className={isNew ? "text-indigo-600 font-extrabold" : "text-gray-600"}>{item.title}</span>
                            {!isNew && (
                                <span className={`text-[10px] uppercase tracking-widest ${item.isCompleted ? 'text-green-500 font-bold' : 'text-gray-400'}`}>
                                    {item.isCompleted ? 'Completed' : (item.language || "Lesson")}
                                </span>
                            )}
                        </div>
                    </motion.div>
                );
            })}
        </div >
    );
}

// Add global style for shine animation if not present, or use standard utility if configured.
// Actually, let's just use standard pulse for now for the new button.
