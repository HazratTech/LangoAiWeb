"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, RotateCcw, ThumbsUp, Medal, Volume2, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@clerk/nextjs";
import TTSButton from "@/components/common/TTSButton";
import { API_URL, API_KEY } from "@/lib/config";

interface ReviewItem {
    _id: string;
    vocabularyId: {
        _id: string;
        word: string;
        translation: string;
        language: string;
        nativeLanguage: string;
        exampleSentence?: string;
    };
    interval: number;
    streak: number;
}

export default function ReviewSession({ onClose }: { onClose: () => void }) {
    const { getToken } = useAuth();
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false); // Lock for animation
    const [sessionComplete, setSessionComplete] = useState(false);

    // Fetch Reviews
    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/vocabulary/review`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (!res.ok) throw new Error("Failed to load reviews");
                const data = await res.json();
                // Filter out any items with missing/null vocabularyId references
                const validReviews = Array.isArray(data) ? data.filter((r: any) => r && r.vocabularyId && r.vocabularyId.word) : [];
                setReviews(validReviews);
            } catch (err) {
                console.error(err);
                toast.error("Could not load reviews");
            } finally {
                setLoading(false);
            }
        };
        fetchReviews();
    }, [getToken]);

    const handleRate = async (quality: 'again' | 'hard' | 'good' | 'easy') => {
        if (processing) return;

        const currentItem = reviews[currentIndex];
        if (!currentItem || !currentItem.vocabularyId) return;

        setProcessing(true);

        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/vocabulary/review`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    wordId: currentItem.vocabularyId._id,
                    quality
                })
            });

            if (!res.ok) throw new Error("Failed to submit");

            // Move next
            if (currentIndex < reviews.length - 1) {
                setIsFlipped(false);
                // Wait for animation to finish (400ms) before swapping content
                setTimeout(() => {
                    setCurrentIndex(prev => prev + 1);
                    setProcessing(false);
                }, 400);
            } else {
                setSessionComplete(true);
            }

        } catch (err) {
            toast.error("Failed to save progress");
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-indigo-400 font-medium">Loading your flashcards...</div>;

    if (reviews.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-10 space-y-4">
                <Medal className="w-16 h-16 text-amber-400" />
                <h2 className="text-2xl font-bold text-white">All Caught Up!</h2>
                <p className="text-slate-300">No reviews due right now. Keep practicing with new lessons!</p>
                <button onClick={onClose} className="px-6 py-2.5 bg-slate-800 rounded-xl text-white font-semibold hover:bg-slate-700 transition-colors">
                    Back to Vocabulary
                </button>
            </div>
        );
    }

    if (sessionComplete) {
        return (
            <div className="flex flex-col items-center justify-center p-10 space-y-4 animate-in fade-in zoom-in">
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center border border-emerald-500">
                    <Check className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-bold text-white">Review Complete!</h2>
                <p className="text-slate-300">You practiced {reviews.length} words today. Memory refreshed!</p>
                <button onClick={onClose} className="mt-4 px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all">
                    Continue Learning
                </button>
            </div>
        );
    }

    const item = reviews[currentIndex];
    const vocab = item?.vocabularyId;

    if (!item || !vocab) return null;

    return (
        <div className="flex flex-col items-center max-w-md w-full mx-auto p-4 perspective-1000">
            {/* Progress Bar */}
            <div className="w-full h-1 bg-slate-800 rounded-full mb-6 overflow-hidden">
                <motion.div
                    className="h-full bg-cyan-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIndex) / reviews.length) * 100}%` }}
                />
            </div>

            {/* Card */}
            <div className="relative w-full aspect-[4/5] cursor-pointer group" onClick={() => setIsFlipped(!isFlipped)}>
                <motion.div
                    className="w-full h-full relative preserve-3d"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    style={{ transformStyle: "preserve-3d" }}
                >
                    {/* FRONT */}
                    <div className="absolute inset-0 backface-hidden bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl flex flex-col items-center justify-center p-8">
                        <span className="text-slate-400 text-sm uppercase tracking-widest mb-4">Translate this</span>
                        <h2 className="text-3xl md:text-4xl font-bold text-white text-center">{vocab.translation}</h2>
                        <p className="mt-4 text-slate-500 text-sm italic">{vocab.nativeLanguage}</p>
                        <div className="absolute bottom-6 text-indigo-400 text-xs font-medium animate-pulse">Tap card to reveal answer</div>
                    </div>

                    {/* BACK */}
                    <div
                        className="absolute inset-0 backface-hidden bg-slate-800 border border-indigo-500/30 rounded-2xl shadow-2xl shadow-indigo-900/20 flex flex-col items-center justify-center p-8"
                        style={{ transform: "rotateY(180deg)" }}
                    >
                        <div className="absolute top-4 right-4 text-indigo-400">
                            <TTSButton
                                text={vocab.word}
                                language={vocab.language}
                                className="hover:text-white transition-colors text-indigo-400"
                            >
                                <Volume2 className="w-6 h-6" />
                            </TTSButton>
                        </div>

                        <span className="text-indigo-400 text-xs font-bold uppercase tracking-widest mb-2">{vocab.language || "Target Word"}</span>
                        <h2 className="text-4xl md:text-5xl font-bold text-white text-center mb-2">{vocab.word}</h2>
                        <span className="text-slate-400 text-sm mb-6">{vocab.language}</span>

                        {vocab.exampleSentence && (
                            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 w-full">
                                <p className="text-slate-300 text-center italic text-sm">"{vocab.exampleSentence}"</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Controls */}
            <AnimatePresence>
                {isFlipped && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="grid grid-cols-4 gap-3 w-full mt-8"
                    >
                        <div className="flex flex-col space-y-1">
                            <button disabled={processing} onClick={() => handleRate('again')} className="p-4 bg-red-500/20 border border-red-500/50 hover:bg-red-500 hover:text-white text-red-400 rounded-xl transition-all flex justify-center items-center disabled:opacity-50 disabled:cursor-wait">
                                <RotateCcw className="w-6 h-6" />
                            </button>
                            <span className="text-[10px] text-center text-slate-500 uppercase">Again</span>
                        </div>

                        <div className="flex flex-col space-y-1">
                            <button disabled={processing} onClick={() => handleRate('hard')} className="p-4 bg-orange-500/20 border border-orange-500/50 hover:bg-orange-500 hover:text-white text-orange-400 rounded-xl transition-all flex justify-center items-center disabled:opacity-50 disabled:cursor-wait">
                                <span className="font-bold">Hard</span>
                            </button>
                            <span className="text-[10px] text-center text-slate-500 uppercase">Hard</span>
                        </div>

                        <div className="flex flex-col space-y-1">
                            <button disabled={processing} onClick={() => handleRate('good')} className="p-4 bg-blue-500/20 border border-blue-500/50 hover:bg-blue-500 hover:text-white text-blue-400 rounded-xl transition-all flex justify-center items-center disabled:opacity-50 disabled:cursor-wait">
                                <ThumbsUp className="w-6 h-6" />
                            </button>
                            <span className="text-[10px] text-center text-slate-500 uppercase">Good</span>
                        </div>

                        <div className="flex flex-col space-y-1">
                            <button disabled={processing} onClick={() => handleRate('easy')} className="p-4 bg-green-500/20 border border-green-500/50 hover:bg-green-500 hover:text-white text-green-400 rounded-xl transition-all flex justify-center items-center disabled:opacity-50 disabled:cursor-wait">
                                <Check className="w-6 h-6" />
                            </button>
                            <span className="text-[10px] text-center text-slate-500 uppercase">Easy</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
