'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Pencil, ArrowRight, Loader2, Cpu, Database, Play, LayoutGrid, List } from 'lucide-react';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import TracingCanvas from '@/components/alphabet/TracingCanvas';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface Alphabet {
    char: string;
    type?: string;
    sound?: string;
}

export default function AlphabetPage() {
    const { stats } = useUserStatsContext();
    const { getToken } = useAuth();
    const [selectedChar, setSelectedChar] = useState<Alphabet | null>(null);
    const [isTracing, setIsTracing] = useState(false);
    const [aiData, setAiData] = useState<any>(null);
    const [isLoadingAI, setIsLoadingAI] = useState(false);
    // Initialize viewMode from localStorage (client-side only)
    const [viewMode, setViewMode] = useState<'default' | 'grouped'>('grouped');

    useEffect(() => {
        const savedMode = localStorage.getItem('alphabetViewMode');
        if (savedMode === 'default' || savedMode === 'grouped') {
            setViewMode(savedMode);
        }
    }, []);

    const handleViewModeChange = (mode: 'default' | 'grouped') => {
        setViewMode(mode);
        localStorage.setItem('alphabetViewMode', mode);
    };

    // Dynamic List State
    const [alphabetList, setAlphabetList] = useState<Alphabet[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(true);

    const currentLang = stats?.targetLanguage || 'English';
    const nativeLang = stats?.nativeLanguage || 'English';

    // Fetch Alphabet List on Mount/Change
    useEffect(() => {
        const fetchList = async () => {
            setIsLoadingList(true);
            try {
                const token = await getToken();
                const response = await fetch(`${API_URL}/api/alphabet/list`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'x-api-key': API_KEY
                    },
                    body: JSON.stringify({
                        language: currentLang,
                        nativeLanguage: nativeLang
                    })
                });
                if (response.ok) {
                    const data = await response.json();
                    setAlphabetList(data);
                } else {
                    console.error("Failed to fetch alphabet list:", response.status);
                    toast.error("Could not load alphabet. Please try again.");
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoadingList(false);
            }
        };

        if (currentLang) fetchList();
    }, [currentLang, getToken]);




    const handleCharClick = async (char: Alphabet) => {
        setSelectedChar(char);
        setIsTracing(false);
        setAiData(null);
        setIsLoadingAI(true);
        // Audio functionality removed per user request (Manual System planned)

        // Fetch AI Details
        try {
            const token = await getToken();
            const response = await fetch(`${API_URL}/api/alphabet/details`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    char: char.char,
                    targetLanguage: currentLang,
                    nativeLanguage: nativeLang
                })
            });

            if (response.ok) {
                const data = await response.json();
                setAiData(data);
                setAiData(data);
                // Audio auto-play removed
                // if (!char.sound && data.sound) { ... }
            } else {
                console.error("AI Fetch Failed");
                toast.error("Could not load details");
            }
        } catch (error) {
            console.error(error);
            toast.error("Connection failed");
        } finally {
            setIsLoadingAI(false);
        }
    };

    const handleTracingComplete = (score: number) => {
        toast.success("Great job!");
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
        setTimeout(() => setIsTracing(false), 1500);
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.03
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.8, y: 10 },
        show: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
                type: "spring" as const,
                stiffness: 400,
                damping: 25
            }
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 min-h-screen pb-32">

            {/* Mission Header */}
            <div className="relative rounded-3xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white p-6 md:p-10 shadow-2xl shadow-indigo-500/10 overflow-hidden transition-colors duration-300">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10 pointer-events-none" />
                <div className="absolute -top-10 -right-10 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
                            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                            Linguistics Lab
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2 text-slate-900 dark:text-white">
                            Character Mastery
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 max-w-xl text-lg">
                            Decrypt the <span className="text-slate-900 dark:text-white font-bold">{currentLang}</span> script. Tap a data chip to analyze character properties and sync neural paths.
                        </p>
                    </div>

                    {/* View Toggle */}
                    <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center shadow-inner">
                        <button
                            onClick={() => handleViewModeChange('grouped')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'grouped' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                        >
                            <List className="w-4 h-4" />
                            Grouped
                        </button>
                        <button
                            onClick={() => handleViewModeChange('default')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'default' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                            All
                        </button>
                    </div>
                </div>
            </div>

            {/* Grid */}
            {isLoadingList ? (
                <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
                    <p className="font-medium animate-pulse">Initializing language matrix...</p>
                </div>
            ) : (() => {
                const vowels = alphabetList.filter(item => item.type?.toLowerCase().includes('vowel'));
                const consonants = alphabetList.filter(item => item.type?.toLowerCase().includes('consonant'));
                const others = alphabetList.filter(item =>
                    !item.type?.toLowerCase().includes('vowel') &&
                    !item.type?.toLowerCase().includes('consonant')
                );

                // If only a few items (< 50), show large cards. If many (like Chinese), show compact.
                const isCompact = alphabetList.length > 50;

                const renderSection = (title: string, items: Alphabet[], icon: any) => (
                    <section className="space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                                {icon}
                            </div>
                            <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest">{title}</h2>
                            <div className="h-px bg-slate-200 flex-1" />
                            <span className="text-xs font-mono text-slate-400">{items.length} UNITS</span>
                        </div>

                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                            className={`grid ${isCompact ? 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12' : 'grid-cols-3 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8'} gap-2 sm:gap-3`}
                        >
                            {items.map((item, i) => (
                                <motion.button
                                    key={i}
                                    variants={itemVariants}
                                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleCharClick(item)}
                                    className={`
                                        group relative aspect-square rounded-2xl flex flex-col items-center justify-center
                                        bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm
                                        hover:border-indigo-400 hover:shadow-indigo-500/20 hover:shadow-lg transition-all
                                        overflow-hidden
                                    `}
                                >
                                    {/* Tech Lines */}
                                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <span className={`${isCompact ? 'text-2xl' : 'text-4xl'} font-black text-slate-800 dark:text-white group-hover:text-indigo-600 transition-colors`}>
                                        {item.char}
                                    </span>
                                    {item.sound && !isCompact && (
                                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-2 uppercase tracking-wide group-hover:text-indigo-400">
                                            {item.sound}
                                        </span>
                                    )}
                                </motion.button>
                            ))}
                        </motion.div>
                    </section>
                );

                // Default View: Show all in one grid
                if (viewMode === 'default') {
                    return renderSection("All Characters", alphabetList, <LayoutGrid className="w-5 h-5" />);
                }

                // Grouped View: Vowels/Consonants
                if (vowels.length > 0) {
                    return (
                        <div className="space-y-12">
                            {renderSection("Vowels / Core", vowels, <Cpu className="w-5 h-5" />)}
                            {(consonants.length > 0 || others.length > 0) && renderSection("Consonants / Modifiers", [...consonants, ...others], <Database className="w-5 h-5" />)}
                        </div>
                    );
                }

                // Fallback for languages without clear types
                return renderSection("Character Set", alphabetList, <Database className="w-5 h-5" />);

            })()}

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedChar && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-md z-[100] flex items-center justify-center p-4"
                        onClick={() => setSelectedChar(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20, opacity: 0 }}
                            className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden relative border border-slate-200 dark:border-slate-800"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 pointer-events-none" />

                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedChar(null)}
                                className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-all z-50"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="p-8 md:p-12 flex flex-col items-center text-center relative z-10">
                                {!isTracing ? (
                                    <>
                                        {/* Large Letter & Audio */}
                                        <div className="mb-10 relative group">
                                            <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-2xl group-hover:bg-indigo-500/30 transition-all" />
                                            <div className="text-[8rem] md:text-[10rem] font-black text-slate-900 dark:text-white relative leading-none select-none">
                                                {selectedChar.char}
                                            </div>



                                            {selectedChar.sound && (
                                                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-slate-800 border border-slate-700 text-indigo-300 px-4 py-1 rounded-full text-sm font-bold font-mono">
                                                    /{selectedChar.sound}/
                                                </div>
                                            )}
                                        </div>

                                        {/* AI Content Area */}
                                        <div className="w-full bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 border border-slate-200 dark:border-slate-700/50 min-h-[140px] flex flex-col justify-center mb-8">
                                            {isLoadingAI ? (
                                                <div className="flex flex-col items-center gap-3">
                                                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                                                    <p className="text-sm text-indigo-300 font-mono animate-pulse">ANALYZING CHARACTER DATA...</p>
                                                </div>
                                            ) : aiData ? (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="space-y-3 relative"
                                                >
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Example Usage</span>
                                                        <div className="flex items-center justify-center gap-3">
                                                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{aiData.exampleWord}</h3>
                                                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{aiData.exampleWord}</h3>
                                                            {/* Play Word Audio REMOVED */}
                                                        </div>
                                                        <p className="text-slate-500 dark:text-slate-400">{aiData.exampleMeaning}</p>
                                                    </div>

                                                    <div className="pt-3 border-t border-white/5">
                                                        <p className="text-sm text-indigo-300 italic">" {aiData.pronunciationTip} "</p>
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <p className="text-slate-500 font-mono text-sm">Waiting for selection...</p>
                                            )}
                                        </div>

                                        <button
                                            onClick={() => setIsTracing(true)}
                                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-indigo-900/50 flex items-center justify-center gap-2 group"
                                        >
                                            <Pencil className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                            Start Tracing
                                        </button>
                                    </>
                                ) : (
                                    <div className="w-full">
                                        <div className="flex items-center justify-between mb-8">
                                            <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                                                <span className="text-indigo-500">Trace:</span>
                                                {selectedChar.char}
                                            </h3>
                                            <button
                                                onClick={() => setIsTracing(false)}
                                                className="text-sm text-slate-400 hover:text-white"
                                            >
                                                Back
                                            </button>
                                        </div>
                                        <div className="bg-white rounded-3xl overflow-hidden border-4 border-indigo-500/30">
                                            <TracingCanvas char={selectedChar.char} onComplete={handleTracingComplete} />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
