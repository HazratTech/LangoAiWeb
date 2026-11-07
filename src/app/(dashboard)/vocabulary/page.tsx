'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import TTSButton from '@/components/common/TTSButton';
import { useUserStats } from '@/hooks/useUserStats';
import { Search, Sparkles, BookOpen } from 'lucide-react';
import ReviewSession from '@/components/srs/ReviewSession';

export default function VocabularyPage() {
    const { getToken } = useAuth();
    const { stats } = useUserStats();
    const [vocabList, setVocabList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    const language = stats?.targetLanguage || 'Spanish';

    useEffect(() => {
        const fetchVocab = async () => {
            try {
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/vocabulary?language=${language}`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (res.ok) {
                    const data = await res.json();
                    setVocabList(data);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchVocab();
    }, [language, getToken]);

    const filteredVocab = vocabList.filter(v =>
        v.word.toLowerCase().includes(filter.toLowerCase()) ||
        v.translation.toLowerCase().includes(filter.toLowerCase())
    );

    const [showReview, setShowReview] = useState(false);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
            <div className="max-w-5xl mx-auto">
                <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Your Vocabulary Deck</h1>
                        <p className="text-slate-600 dark:text-slate-400">Master every word you've encountered in {language}.</p>
                    </div>

                    <button
                        onClick={() => setShowReview(true)}
                        className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all flex items-center gap-2 self-start md:self-auto cursor-pointer"
                    >
                        <BookOpen className="w-4 h-4" />
                        <span>Start Daily Review</span>
                    </button>
                </header>

                <div className="mb-8 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search words..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-full md:w-96 pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                    />
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredVocab.map((vocab) => {
                            // Extract main word and pronunciation (if any)
                            const mainWord = vocab.word.replace(/\s*[\(\[].*?[\)\]]/g, '').trim();
                            const pronunciationMatch = vocab.word.match(/[\(\[](.*?)[\)\]]/);
                            const pronunciation = pronunciationMatch ? pronunciationMatch[1] : '';

                            return (
                                <div key={vocab._id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{mainWord}</h3>
                                            {pronunciation && (
                                                <span className="text-xs font-mono text-slate-400 block">{pronunciation}</span>
                                            )}
                                        </div>
                                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${vocab.difficulty === 'beginner' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                            {vocab.difficulty}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 dark:text-slate-400 font-medium">{vocab.translation}</p>

                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            {/* Pass original vocab.word to TTS so it can strip/handle as needed (AudioCache uses full string if not sanitized? No we verified audioController sanitizes) */}
                                            {/* Actually, if we pass sanitized word, we might miss cache hit if cache stored full string? */}
                                            {/* Verification showed AudioCache uses sanitized text? No wait. */}
                                            {/* Re-reading audioController.ts Step 8524: */}
                                            {/* const originalText = text; text = sanitizeForTTS(text, language); ... AudioCache.findOne({ text ... }) */}
                                            {/* So AudioCache stores the CLEAN text. */}
                                            {/* So whether we pass "Salam (S)" or "Salam", audioController sanitizes it to "Salam". */}
                                            {/* Ideally pass "mainWord" to save server CPU? But let's pass mainWord to be safe. */}
                                            <TTSButton text={mainWord} language={language} />
                                            <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Listen</span>
                                        </div>

                                        {vocab.exampleSentence && (
                                            <div className="text-xs text-slate-400 italic max-w-[150px] truncate" title={vocab.exampleSentence}>
                                                "{vocab.exampleSentence}"
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* REVIEW SESSION MODAL */}
            {showReview && (
                <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="relative w-full max-w-2xl bg-transparent">
                        <button
                            onClick={() => setShowReview(false)}
                            className="absolute -top-12 right-0 text-slate-400 hover:text-white transition-colors"
                        >
                            Close [Esc]
                        </button>
                        <ReviewSession onClose={() => setShowReview(false)} />
                    </div>
                </div>
            )}
        </div>
    );
}
