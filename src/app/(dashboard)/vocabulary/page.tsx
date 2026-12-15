'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import TTSButton from '@/components/common/TTSButton';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { getLanguageConfig } from '@/config/languages';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import {
    Search,
    BookOpen,
    Volume2,
    RotateCcw,
    Sparkles,
    Copy,
    Check,
    Layers,
    ArrowUpDown,
    CheckCircle2
} from 'lucide-react';
import ReviewSession from '@/components/srs/ReviewSession';
import { toast } from 'sonner';

export default function VocabularyPage() {
    const { getToken } = useAuth();
    const { stats, refreshStats } = useUserStatsContext();
    const [selectedLanguage, setSelectedLanguage] = useState<string>(() => {
        if (typeof window !== 'undefined') {
            const cached = localStorage.getItem('preferredLanguage');
            if (cached) return cached;
        }
        return stats?.targetLanguage || 'Spanish';
    });
    const [vocabList, setVocabList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
    const [showReview, setShowReview] = useState(false);
    const [copiedWordId, setCopiedWordId] = useState<string | null>(null);

    // Sync with stats when it loads
    useEffect(() => {
        if (stats?.targetLanguage) {
            setSelectedLanguage(stats.targetLanguage);
            if (typeof window !== 'undefined') {
                localStorage.setItem('preferredLanguage', stats.targetLanguage);
            }
        }
    }, [stats?.targetLanguage]);

    const langConfig = getLanguageConfig(selectedLanguage);
    const isRTL = langConfig.direction === 'rtl';
    const fontClass = langConfig.fontClass || '';

    const fetchVocab = useCallback(async (lang: string) => {
        setLoading(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/vocabulary?language=${lang}`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setVocabList(Array.isArray(data) ? data : []);
            } else {
                setVocabList([]);
            }
        } catch (error) {
            console.error('Failed to fetch vocab:', error);
            setVocabList([]);
        } finally {
            setLoading(false);
        }
    }, [getToken]);

    useEffect(() => {
        fetchVocab(selectedLanguage);
    }, [selectedLanguage, fetchVocab]);

    const handleLanguageChange = async (newLang: string) => {
        setSelectedLanguage(newLang);
        if (typeof window !== 'undefined') {
            localStorage.setItem('preferredLanguage', newLang);
        }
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

    const handleCopyWord = (id: string, text: string) => {
        navigator.clipboard.writeText(text);
        setCopiedWordId(id);
        toast.success(`Copied "${text}" to clipboard`);
        setTimeout(() => setCopiedWordId(null), 2000);
    };

    const filteredVocab = vocabList.filter(v => {
        const matchesQuery =
            (v.word || '').toLowerCase().includes(filter.toLowerCase()) ||
            (v.translation || '').toLowerCase().includes(filter.toLowerCase());
        const matchesDiff =
            difficultyFilter === 'all' || (v.difficulty || 'beginner').toLowerCase() === difficultyFilter;
        return matchesQuery && matchesDiff;
    });

    const beginnerCount = vocabList.filter(v => (v.difficulty || 'beginner') === 'beginner').length;
    const intermediateCount = vocabList.filter(v => v.difficulty === 'intermediate').length;
    const advancedCount = vocabList.filter(v => v.difficulty === 'advanced').length;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8 pb-32">
            <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
                {/* Header Banner */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xs">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-200 dark:border-indigo-800/60">
                                    Spaced Repetition System
                                </span>
                                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                                    {vocabList.length} Total Words
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                                {selectedLanguage} Vocabulary Bank
                            </h1>

                            <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
                                Review words right before memory fades. Native neural pronunciation and active recall reinforce long-term memory into your active vocabulary.
                            </p>
                        </div>

                        {/* Top Action Controls: Language Switcher & Review Button */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                            <div className="w-full sm:w-56">
                                <LanguageDropdown selectedCode={selectedLanguage} onSelect={handleLanguageChange} />
                            </div>

                            <button
                                onClick={() => setShowReview(true)}
                                className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-md shadow-indigo-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                            >
                                <RotateCcw className="w-4 h-4" />
                                <span>Start Flashcard Review</span>
                            </button>
                        </div>
                    </div>

                    {/* Stats Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Total Words</span>
                            <div className="text-xl font-black text-slate-900 dark:text-white">{vocabList.length}</div>
                            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Recorded Deck</span>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Foundational</span>
                            <div className="text-xl font-black text-slate-900 dark:text-white">{beginnerCount}</div>
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">A1 Level</span>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Intermediate</span>
                            <div className="text-xl font-black text-slate-900 dark:text-white">{intermediateCount}</div>
                            <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">A2/B1 Level</span>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Advanced</span>
                            <div className="text-xl font-black text-slate-900 dark:text-white">{advancedCount}</div>
                            <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">B2+ Fluency</span>
                        </div>
                    </div>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by word or definition..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all shadow-xs"
                        />
                    </div>

                    {/* Difficulty Pill Filter */}
                    <div className="inline-flex bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-300/60 dark:border-slate-700/60 self-start sm:self-auto shrink-0">
                        {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((diff) => (
                            <button
                                key={diff}
                                onClick={() => setDifficultyFilter(diff)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                                    difficultyFilter === diff
                                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                {diff}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Word Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-32 bg-slate-200/70 dark:bg-slate-800/50 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : filteredVocab.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8 space-y-4">
                        <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/60 rounded-2xl flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
                            <BookOpen className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                {filter ? "No Words Matched Your Search" : `No ${selectedLanguage} Vocabulary Recorded Yet`}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                                {filter
                                    ? "Try adjusting your search query or difficulty filter."
                                    : `Practice conversations with the AI tutor or complete lessons in ${selectedLanguage} to automatically record words here.`}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredVocab.map((vocab) => {
                            const rawWord = vocab.word || '';
                            const mainWord = rawWord.replace(/\s*[\(\[].*?[\)\]]/g, '').trim();
                            const pronunciationMatch = rawWord.match(/[\(\[](.*?)[\)\]]/);
                            const pronunciation = pronunciationMatch ? pronunciationMatch[1] : '';

                            return (
                                <div
                                    key={vocab._id}
                                    className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
                                >
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="min-w-0 flex-1">
                                                <h3
                                                    className={`font-bold text-slate-900 dark:text-white truncate ${
                                                        isRTL ? 'text-2xl leading-relaxed text-right' : 'text-lg'
                                                    } ${fontClass}`}
                                                    dir={isRTL ? 'rtl' : 'ltr'}
                                                >
                                                    {mainWord}
                                                </h3>
                                                {pronunciation && (
                                                    <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                                                        /{pronunciation}/
                                                    </span>
                                                )}
                                            </div>

                                            <span
                                                className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                                    vocab.difficulty === 'beginner'
                                                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50'
                                                        : vocab.difficulty === 'advanced'
                                                        ? 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-800/50'
                                                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800/50'
                                                }`}
                                            >
                                                {vocab.difficulty || 'A1'}
                                            </span>
                                        </div>

                                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                            {vocab.translation}
                                        </p>

                                        {vocab.exampleSentence && (
                                            <div
                                                className="pt-2 border-t border-slate-100 dark:border-slate-800/80"
                                                dir={isRTL ? 'rtl' : 'ltr'}
                                            >
                                                <p
                                                    className={`text-xs text-slate-500 dark:text-slate-400 italic line-clamp-2 ${fontClass} ${
                                                        isRTL ? 'text-right leading-relaxed' : ''
                                                    }`}
                                                >
                                                    "{vocab.exampleSentence}"
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                            <TTSButton
                                                text={mainWord}
                                                language={selectedLanguage}
                                                className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors"
                                            />
                                            <span className="text-[11px]">Pronounce</span>
                                        </div>

                                        <button
                                            onClick={() => handleCopyWord(vocab._id, mainWord)}
                                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                                            title="Copy word"
                                        >
                                            {copiedWordId === vocab._id ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            ) : (
                                                <Copy className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Spaced Repetition Review Session Modal */}
            {showReview && (
                <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
                    <ReviewSession onClose={() => setShowReview(false)} />
                </div>
            )}
        </div>
    );
}
