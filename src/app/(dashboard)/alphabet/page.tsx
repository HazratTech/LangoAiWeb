'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Pencil,
    ChevronLeft,
    ChevronRight,
    Loader2,
    LayoutGrid,
    List,
    Sparkles,
    BookOpen,
    Volume2,
    Check,
    RotateCcw,
    Search,
    Globe,
    CheckCircle2,
    Play
} from 'lucide-react';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import TracingCanvas from '@/components/alphabet/TracingCanvas';
import TTSButton from '@/components/common/TTSButton';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface Alphabet {
    char: string;
    type?: string;
    sound?: string;
}

interface CharacterDetails {
    sound: string;
    pronunciationTip: string;
    exampleWord: string;
    exampleMeaning: string;
    romanization?: string;
}

export default function AlphabetPage() {
    const { stats, refreshStats } = useUserStatsContext();
    const { getToken } = useAuth();

    const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const cached = localStorage.getItem('preferredLanguage');
            if (cached) return cached;
        }
        return stats?.targetLanguage || 'Spanish';
    });
    const [alphabetList, setAlphabetList] = useState<Alphabet[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(true);

    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState<'all' | 'vowel' | 'consonant'>('all');
    const [viewMode, setViewMode] = useState<'grid' | 'compact'>('grid');

    // Active inspection / tracing
    const [selectedCharIndex, setSelectedCharIndex] = useState<number | null>(null);
    const [isTracing, setIsTracing] = useState(false);
    const [aiData, setAiData] = useState<CharacterDetails | null>(null);
    const [isLoadingAI, setIsLoadingAI] = useState(false);

    // Mastered characters set (stored in localStorage per language)
    const [masteredChars, setMasteredChars] = useState<string[]>([]);

    const nativeLang = stats?.nativeLanguage || 'English';

    // Sync selected language with stats
    useEffect(() => {
        if (stats?.targetLanguage) {
            setSelectedLanguage(stats.targetLanguage);
            if (typeof window !== 'undefined') {
                localStorage.setItem('preferredLanguage', stats.targetLanguage);
            }
        }
    }, [stats?.targetLanguage]);

    // Load mastered characters from local storage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(`langos_mastered_chars_${selectedLanguage}`);
            if (saved) {
                setMasteredChars(JSON.parse(saved));
            } else {
                setMasteredChars([]);
            }
        } catch {
            setMasteredChars([]);
        }
    }, [selectedLanguage]);

    const markCharMastered = useCallback((char: string) => {
        setMasteredChars(prev => {
            if (prev.includes(char)) return prev;
            const updated = [...prev, char];
            try {
                localStorage.setItem(`langos_mastered_chars_${selectedLanguage}`, JSON.stringify(updated));
            } catch {
                // Ignore storage errors
            }
            return updated;
        });
    }, [selectedLanguage]);

    // Fetch Alphabet list when language changes
    const fetchAlphabetList = useCallback(async (lang: string) => {
        setIsLoadingList(true);
        setSelectedCharIndex(null);
        setIsTracing(false);
        setAiData(null);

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
                    language: lang,
                    nativeLanguage: nativeLang
                })
            });

            if (response.ok) {
                const data = await response.json();
                setAlphabetList(Array.isArray(data) ? data : []);
            } else {
                toast.error("Could not load script for " + lang);
            }
        } catch (error) {
            console.error("Alphabet fetch error:", error);
            toast.error("Network error loading script.");
        } finally {
            setIsLoadingList(false);
        }
    }, [getToken, nativeLang]);

    useEffect(() => {
        if (selectedLanguage) {
            fetchAlphabetList(selectedLanguage);
        }
    }, [selectedLanguage, fetchAlphabetList]);

    // Filter characters
    const filteredList = useMemo(() => {
        return alphabetList.filter(item => {
            const matchesQuery =
                item.char.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (item.sound && item.sound.toLowerCase().includes(searchQuery.toLowerCase()));

            const typeLower = (item.type || '').toLowerCase();
            const matchesCategory =
                categoryFilter === 'all' ||
                (categoryFilter === 'vowel' && typeLower.includes('vowel')) ||
                (categoryFilter === 'consonant' && (typeLower.includes('consonant') || !typeLower.includes('vowel')));

            return matchesQuery && matchesCategory;
        });
    }, [alphabetList, searchQuery, categoryFilter]);

    // Active inspected character
    const currentChar = selectedCharIndex !== null ? alphabetList[selectedCharIndex] : null;

    // Fetch AI details for a character
    const loadCharDetails = useCallback(async (char: Alphabet) => {
        setIsLoadingAI(true);
        setAiData(null);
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
                    targetLanguage: selectedLanguage,
                    nativeLanguage: nativeLang
                })
            });

            if (response.ok) {
                const data = await response.json();
                setAiData(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoadingAI(false);
        }
    }, [getToken, selectedLanguage, nativeLang]);

    const handleOpenChar = (index: number) => {
        setSelectedCharIndex(index);
        setIsTracing(false);
        loadCharDetails(alphabetList[index]);
    };

    const handleNextChar = useCallback(() => {
        if (selectedCharIndex === null || alphabetList.length === 0) return;
        const nextIdx = (selectedCharIndex + 1) % alphabetList.length;
        setSelectedCharIndex(nextIdx);
        setIsTracing(false);
        loadCharDetails(alphabetList[nextIdx]);
    }, [selectedCharIndex, alphabetList, loadCharDetails]);

    const handlePrevChar = useCallback(() => {
        if (selectedCharIndex === null || alphabetList.length === 0) return;
        const prevIdx = (selectedCharIndex - 1 + alphabetList.length) % alphabetList.length;
        setSelectedCharIndex(prevIdx);
        setIsTracing(false);
        loadCharDetails(alphabetList[prevIdx]);
    }, [selectedCharIndex, alphabetList, loadCharDetails]);

    // Keyboard navigation (← / →) inside inspection modal
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (selectedCharIndex === null) return;
            if (e.key === 'ArrowRight') handleNextChar();
            if (e.key === 'ArrowLeft') handlePrevChar();
            if (e.key === 'Escape') setSelectedCharIndex(null);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedCharIndex, handleNextChar, handlePrevChar]);

    const handleTracingComplete = (score: number) => {
        if (currentChar) {
            markCharMastered(currentChar.char);
        }
        toast.success("Character mastered! Great handwriting!");
        confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 }
        });
    };

    const handleLanguageChange = async (newLang: string) => {
        setSelectedLanguage(newLang);
        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ targetLanguage: newLang })
            });
            refreshStats();
        } catch {
            // Ignore
        }
    };

    const masteredCount = alphabetList.filter(c => masteredChars.includes(c.char)).length;
    const progressPercent = alphabetList.length > 0 ? Math.round((masteredCount / alphabetList.length) * 100) : 0;

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 md:space-y-8 pb-32">
            {/* Top Writing System Console Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60">
                                Writing System &amp; Phonetics
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                {alphabetList.length} Characters
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                            {selectedLanguage} Script Studio
                        </h1>

                        <p className="text-slate-600 dark:text-slate-400 text-sm max-w-xl leading-relaxed">
                            Master native letter sounds, mouth articulation, and calligraphic stroke orders. Tap any character to inspect phonetics or practice handwriting.
                        </p>
                    </div>

                    {/* Language Switcher Dropdown */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 w-full lg:w-auto shrink-0">
                        <div className="w-full sm:w-auto">
                            <LanguageDropdown selectedCode={selectedLanguage} onSelect={handleLanguageChange} />
                        </div>

                        <span className="text-xs font-medium text-slate-400">
                            Native Phonetic Support: <strong className="text-slate-700 dark:text-slate-200">{nativeLang}</strong>
                        </span>
                    </div>
                </div>

                {/* Progress Strip */}
                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Script Mastery Progress
                            </span>
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                {masteredCount} of {alphabetList.length} Traced ({progressPercent}%)
                            </span>
                        </div>
                        <div className="w-full sm:w-72 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/60 dark:border-slate-700/60">
                            <div
                                className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                        <span>Mastered</span>
                        <span className="text-slate-300 dark:text-slate-700 mx-1">•</span>
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 inline-block" />
                        <span>Unexplored</span>
                    </div>
                </div>
            </div>

            {/* Filter, Search & View Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                {/* Search Bar */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by character or sound (e.g. 'a', 'b', 'sh')..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all shadow-xs"
                    />
                </div>

                {/* Category & View Switcher */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Category Filter */}
                    <div className="inline-flex bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-300/60 dark:border-slate-700/60">
                        <button
                            onClick={() => setCategoryFilter('all')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                categoryFilter === 'all'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                        >
                            All ({alphabetList.length})
                        </button>
                        <button
                            onClick={() => setCategoryFilter('vowel')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                categoryFilter === 'vowel'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                        >
                            Vowels &amp; Core
                        </button>
                        <button
                            onClick={() => setCategoryFilter('consonant')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                categoryFilter === 'consonant'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                        >
                            Consonants
                        </button>
                    </div>

                    {/* View Switcher */}
                    <div className="inline-flex bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-300/60 dark:border-slate-700/60">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                viewMode === 'grid'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                            title="Grid View"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('compact')}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                viewMode === 'compact'
                                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                            }`}
                            title="Compact Matrix"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Character Cards Grid */}
            {isLoadingList ? (
                <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                    <p className="font-medium text-xs animate-pulse">Loading {selectedLanguage} writing script...</p>
                </div>
            ) : filteredList.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
                    <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                        No Characters Match Your Filter
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                        Try clearing your search query or switching to All Characters.
                    </p>
                </div>
            ) : (
                <div
                    className={`grid ${
                        viewMode === 'compact'
                            ? 'grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2.5'
                            : 'grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4'
                    }`}
                >
                    {filteredList.map((item) => {
                        const originalIndex = alphabetList.findIndex(c => c.char === item.char);
                        const isMastered = masteredChars.includes(item.char);

                        return (
                            <div
                                key={item.char}
                                onClick={() => handleOpenChar(originalIndex)}
                                className={`group relative rounded-2xl border transition-all duration-200 flex flex-col items-center justify-between p-3.5 sm:p-4 cursor-pointer hover:-translate-y-1 hover:shadow-md ${
                                    isMastered
                                        ? 'bg-white dark:bg-slate-900 border-emerald-300 dark:border-emerald-500/40 shadow-xs'
                                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/50'
                                }`}
                            >
                                {/* Top Badges Row */}
                                <div className="w-full flex items-center justify-between">
                                    {isMastered ? (
                                        <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                                        </div>
                                    ) : (
                                        <span className="text-[10px] font-mono text-slate-400">
                                            {item.type?.toLowerCase().includes('vowel') ? 'Vowel' : ''}
                                        </span>
                                    )}

                                    {/* Direct Audio Pronunciation Trigger on Hover/Tap */}
                                    <div onClick={(e) => e.stopPropagation()}>
                                        <TTSButton
                                            text={item.char}
                                            language={selectedLanguage}
                                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-70 group-hover:opacity-100"
                                        />
                                    </div>
                                </div>

                                {/* Main Character Typography */}
                                <div className="my-2 select-none">
                                    <span className={`${viewMode === 'compact' ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl lg:text-5xl'} font-black text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors`}>
                                        {item.char}
                                    </span>
                                </div>

                                {/* Phonetic Name/Sound Pill */}
                                <div className="w-full text-center">
                                    {item.sound ? (
                                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 font-mono truncate block group-hover:text-indigo-600 dark:group-hover:text-indigo-300">
                                            /{item.sound}/
                                        </span>
                                    ) : (
                                        <span className="text-[10px] text-slate-300 dark:text-slate-600 block">
                                            Inspect
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Character Studio Modal (Inspection & Handwriting Tracing) */}
            <AnimatePresence>
                {currentChar && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-slate-950/75 backdrop-blur-md z-[100] flex items-center justify-center p-4"
                        onClick={() => setSelectedCharIndex(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 15 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 15, opacity: 0 }}
                            className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden relative border border-slate-200 dark:border-slate-800"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Studio Header Bar */}
                            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
                                {/* Prev / Next Character Navigation */}
                                <div className="flex items-center gap-1.5">
                                    <button
                                        onClick={handlePrevChar}
                                        className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                                        title="Previous Character (ArrowLeft)"
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <span className="text-xs font-bold text-slate-500 font-mono px-2">
                                        {(selectedCharIndex || 0) + 1} of {alphabetList.length}
                                    </span>
                                    <button
                                        onClick={handleNextChar}
                                        className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                                        title="Next Character (ArrowRight)"
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="flex items-center gap-2">
                                    {masteredChars.includes(currentChar.char) && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                                            <Check className="w-3 h-3 stroke-[2.5]" />
                                            <span>Mastered</span>
                                        </span>
                                    )}

                                    <button
                                        onClick={() => setSelectedCharIndex(null)}
                                        className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Studio Content Body */}
                            <div className="p-6 md:p-8 flex flex-col items-center text-center">
                                {!isTracing ? (
                                    <>
                                        {/* Character Hero Display */}
                                        <div className="my-4 relative">
                                            <div className="text-8xl sm:text-9xl font-black text-slate-900 dark:text-white leading-none select-none tracking-tight">
                                                {currentChar.char}
                                            </div>

                                            {currentChar.sound && (
                                                <div className="mt-3 inline-block bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 px-4 py-1 rounded-full text-xs font-bold font-mono">
                                                    /{currentChar.sound}/
                                                </div>
                                            )}
                                        </div>

                                        {/* Audio Pronunciation Trigger */}
                                        <div className="mb-6">
                                            <TTSButton
                                                text={currentChar.char}
                                                language={selectedLanguage}
                                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all shadow-xs"
                                            >
                                                <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                                                <span>Listen to Native Pronunciation</span>
                                            </TTSButton>
                                        </div>

                                        {/* AI Phonetics & Linguistic Breakdown Box */}
                                        <div className="w-full bg-slate-50 dark:bg-slate-950 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 min-h-[140px] flex flex-col justify-center mb-6 text-left">
                                            {isLoadingAI ? (
                                                <div className="flex flex-col items-center justify-center gap-2 py-4">
                                                    <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium animate-pulse">
                                                        Generating mouth &amp; phonetics guidance...
                                                    </p>
                                                </div>
                                            ) : aiData ? (
                                                <div className="space-y-3.5">
                                                    {/* Articulation Guidance */}
                                                    {aiData.pronunciationTip && (
                                                        <div className="space-y-1">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                                                                Articulation &amp; Tongue Position
                                                            </span>
                                                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                                                                {aiData.pronunciationTip}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {/* Example Vocabulary Context */}
                                                    {aiData.exampleWord && (
                                                        <div className="pt-2.5 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-3">
                                                            <div>
                                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                                                                    Example Vocabulary
                                                                </span>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                                                                        {aiData.exampleWord}
                                                                    </span>
                                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                        — {aiData.exampleMeaning}
                                                                    </span>
                                                                </div>
                                                            </div>

                                                            <TTSButton
                                                                text={aiData.exampleWord}
                                                                language={selectedLanguage}
                                                                className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-xs text-slate-400 text-center">
                                                    Tap sound button to practice pronunciation.
                                                </p>
                                            )}
                                        </div>

                                        {/* Action Bar */}
                                        <div className="w-full flex gap-3">
                                            <button
                                                onClick={() => setIsTracing(true)}
                                                className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <Pencil className="w-4 h-4" />
                                                <span>Practice Handwriting Tracing</span>
                                            </button>

                                            <button
                                                onClick={() => {
                                                    markCharMastered(currentChar.char);
                                                    toast.success("Marked as Mastered!");
                                                }}
                                                className="px-4 py-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                                                title="Mark as Mastered"
                                            >
                                                <Check className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    /* Handwriting Tracing Studio Mode */
                                    <div className="w-full space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="text-left">
                                                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                    <span>Stroke Order:</span>
                                                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{currentChar.char}</span>
                                                </h3>
                                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                    Follow the calligraphic dashed lines inside the practice frame.
                                                </p>
                                            </div>

                                            <button
                                                onClick={() => setIsTracing(false)}
                                                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                                            >
                                                ← Back to Details
                                            </button>
                                        </div>

                                        {/* Canvas Frame */}
                                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800">
                                            <TracingCanvas
                                                char={currentChar.char}
                                                onComplete={handleTracingComplete}
                                            />
                                        </div>

                                        <button
                                            onClick={() => {
                                                markCharMastered(currentChar.char);
                                                setIsTracing(false);
                                            }}
                                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            <span>Save &amp; Continue</span>
                                        </button>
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
