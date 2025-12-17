'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import TTSButton from '@/components/common/TTSButton';
import { useUserStats } from '@/hooks/useUserStats';
import { Search } from 'lucide-react';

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

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
            <div className="max-w-5xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Global Dictionary 🌍</h1>
                    <p className="text-slate-600 dark:text-slate-400">Master every word you've encountered in {language}.</p>

                    <div className="mt-6 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search words..."
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="w-full md:w-96 pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                        />
                    </div>
                </header>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredVocab.map((vocab) => (
                            <div key={vocab._id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col gap-2">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{vocab.word}</h3>
                                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${vocab.difficulty === 'beginner' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {vocab.difficulty}
                                    </span>
                                </div>
                                <p className="text-slate-500 dark:text-slate-400 font-medium">{vocab.translation}</p>

                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <TTSButton text={vocab.word} language={language} />
                                        <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Listen</span>
                                    </div>

                                    {vocab.exampleSentence && (
                                        <div className="text-xs text-slate-400 italic max-w-[150px] truncate" title={vocab.exampleSentence}>
                                            "{vocab.exampleSentence}"
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
