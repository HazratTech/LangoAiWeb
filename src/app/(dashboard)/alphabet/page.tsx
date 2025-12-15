'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, X, Pencil, ArrowRight, Loader2 } from 'lucide-react';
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
                // Reverting to direct API_URL connection as proxy is unreliable in current env
                console.log("Fetching alphabet list from:", `${API_URL}/api/alphabet/list`);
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

    const getBestVoice = (langCode: string) => {
        const voices = window.speechSynthesis.getVoices();
        // Priority keywords for better quality voices
        const priorityKeywords = ['Google', 'Microsoft', 'Natural', 'Enhanced', 'Siri'];

        // Filter for language
        const langVoices = voices.filter(v => v.lang.startsWith(langCode.split('-')[0])); // Match 'en' from 'en-US'

        if (langVoices.length === 0) return null;

        // Try to find a high-quality voice
        for (const keyword of priorityKeywords) {
            const best = langVoices.find(v => v.name.includes(keyword));
            if (best) return best;
        }

        // Fallback to first available for language
        return langVoices[0];
    };

    const playSound = (text: string, fallbackText?: string) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();

            // 1. Language Mapping
            const langMap: Record<string, string> = {
                'English': 'en-US',
                'Spanish': 'es-ES',
                'French': 'fr-FR',
                'German': 'de-DE',
                'Italian': 'it-IT',
                'Hindi': 'hi-IN',
                'Russian': 'ru-RU',
                'Arabic': 'ar-SA',
                'Telugu': 'te-IN',
                'Bengali': 'bn-IN',
                'Urdu': 'ur-PK',
                'Turkish': 'tr-TR',
                'Chinese': 'zh-CN',
                'Japanese': 'ja-JP',
                'Korean': 'ko-KR',
                'Vietnamese': 'vi-VN',
                'Tamil': 'ta-IN',
                'Marathi': 'mr-IN',
                'Gujarati': 'gu-IN',
                'Kannada': 'kn-IN',
                'Malayalam': 'ml-IN',
                'Thai': 'th-TH',
                'Indonesian': 'id-ID',
                'Portuguese': 'pt-BR',
                'Dutch': 'nl-NL',
                'Polish': 'pl-PL',
                'Swedish': 'sv-SE',
                'Danish': 'da-DK',
                'Finnish': 'fi-FI',
                'Norwegian': 'nb-NO',
                'Hungarian': 'hu-HU',
                'Czech': 'cs-CZ',
                'Greek': 'el-GR',
                'Romanian': 'ro-RO',
                'Slovak': 'sk-SK',
                'Ukrainian': 'uk-UA',
            };

            const targetLangCode = langMap[currentLang] || 'en-US';

            // 2. Check for Native Voice
            const voices = window.speechSynthesis.getVoices();
            const nativeVoice = voices.find(v => v.lang.startsWith(targetLangCode.split('-')[0]));

            let utterance: SpeechSynthesisUtterance;

            if (nativeVoice) {
                // Scenario A: Native Voice Exists (Ideal)
                utterance = new SpeechSynthesisUtterance(text);
                utterance.voice = nativeVoice;
                utterance.lang = targetLangCode;
                utterance.rate = 0.6; // Slow for clarity
                utterance.pitch = 1.0;
                // Debug Toast
                toast.success(`Playing Native (${nativeVoice.lang}): ${text}`, { duration: 1000 });
            } else {
                // Scenario B: No Native Voice -> Fallback to Romanization via English
                // If we don't have a Bengali voice, reading "অ" in English is useless.
                // Instead, we read the fallback sound (e.g., "aw") in English.
                const textToSpeak = fallbackText || text;
                utterance = new SpeechSynthesisUtterance(textToSpeak);
                utterance.lang = 'en-US'; // Fallback to English engine
                utterance.rate = 0.8; // Normal speed for fallback
                utterance.pitch = 1.0;

                // Debug Toast
                toast.warning(`Using Fallback (English): "${textToSpeak}"`, { duration: 2000 });
                // Inform user only if it's a fallback situation
                if (text !== textToSpeak) {
                    console.log(`TTS Fallback: No voice for ${targetLangCode}. Speaking "${textToSpeak}" in English.`);
                }
            }

            window.speechSynthesis.speak(utterance);
        }
    };

    // Load voices on mount for Chrome/Safari compatibility
    useEffect(() => {
        const loadVoices = () => {
            window.speechSynthesis.getVoices();
        };
        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, []);

    const handleCharClick = async (char: Alphabet) => {
        setSelectedChar(char);
        setIsTracing(false);
        setAiData(null);
        setIsLoadingAI(true);

        // Immediate sound playback of the letter name (simple)
        // playSound(char.char, char.sound); // Disabled per user request

        // Fetch AI Details
        try {
            const token = await getToken();
            setIsLoadingAI(true);
            setAiData(null);
            console.log("Fetching AI Details...", { currentLang, nativeLang, url: `${API_URL}/api/alphabet/details` });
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
        // Simple completion without grading or confetti
        toast.success("Great job!");
        setTimeout(() => setIsTracing(false), 1000);
    };

    // Color Palette for Grid
    const CARD_COLORS = [
        'bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300',
        'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100 hover:border-orange-300',
        'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300',
        'bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100 hover:border-yellow-300',
        'bg-lime-50 border-lime-200 text-lime-700 hover:bg-lime-100 hover:border-lime-300',
        'bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300',
        'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300',
        'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100 hover:border-teal-300',
        'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100 hover:border-cyan-300',
        'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100 hover:border-sky-300',
        'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300',
        'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300',
        'bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100 hover:border-violet-300',
        'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100 hover:border-purple-300',
        'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700 hover:bg-fuchsia-100 hover:border-fuchsia-300',
        'bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100 hover:border-pink-300',
        'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 hover:border-rose-300',
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.5, y: 20 },
        show: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: {
                type: "spring" as const,
                stiffness: 300,
                damping: 20
            }
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 min-h-screen bg-slate-50/50">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-2 tracking-tight">
                        Alphabet & Script
                    </h1>
                    <p className="text-gray-500 text-xl font-medium">
                        Master the building blocks of <span className="text-indigo-600 font-extrabold px-2 py-1 bg-indigo-50 rounded-lg">{currentLang}</span>
                    </p>
                </div>
            </header>

            {/* Grid */}
            {isLoadingList ? (
                <div className="flex flex-col items-center justify-center p-20 text-gray-400 gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-indigo-500" />
                    <p className="font-medium animate-pulse">Generating alphabet for {currentLang}...</p>
                </div>
            ) : (() => {
                // Categorize
                const vowels = alphabetList.filter(item => item.type?.toLowerCase().includes('vowel'));
                const consonants = alphabetList.filter(item => item.type?.toLowerCase().includes('consonant'));
                const others = alphabetList.filter(item =>
                    !item.type?.toLowerCase().includes('vowel') &&
                    !item.type?.toLowerCase().includes('consonant')
                );

                // Check if we have differentiation
                const hasCategories = vowels.length > 0;

                // Color Palettes
                const VOWEL_COLORS = [
                    'bg-red-50 border-red-200 text-red-700 hover:bg-red-100',
                    'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100',
                    'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100',
                    'bg-pink-50 border-pink-200 text-pink-700 hover:bg-pink-100',
                    'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100',
                ];

                const CONSONANT_COLORS = [
                    'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100',
                    'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100',
                    'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100',
                    'bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100',
                    'bg-teal-50 border-teal-200 text-teal-700 hover:bg-teal-100',
                    'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100',
                    'bg-cyan-50 border-cyan-200 text-cyan-700 hover:bg-cyan-100',
                ];

                const renderCard = (item: Alphabet, index: number, palette: string[]) => {
                    const colorClass = palette[index % palette.length];
                    return (
                        <motion.button
                            key={index}
                            variants={itemVariants}
                            whileHover={{ scale: 1.1, rotate: Math.random() * 4 - 2, transition: { type: "spring", stiffness: 400 } }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleCharClick(item)}
                            className={`
                                aspect-[4/5] rounded-[2rem] flex flex-col items-center justify-center p-2 shadow-sm border-b-4 transition-all
                                ${colorClass} group
                            `}
                        >
                            <span className="text-4xl md:text-5xl font-black mb-2 filter drop-shadow-sm group-hover:scale-110 transition-transform">{item.char}</span>
                            {item.sound && (
                                <span className={`text-xs md:text-sm font-bold opacity-70 bg-white/60 px-3 py-1 rounded-full truncate max-w-full`}>
                                    {item.sound}
                                </span>
                            )}
                        </motion.button>
                    );
                };

                // Render Sections
                if (hasCategories) {
                    return (
                        <div className="space-y-12">
                            {/* Vowles */}
                            {vowels.length > 0 && (
                                <section>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="h-px bg-red-200 flex-1"></div>
                                        <h2 className="text-2xl font-black text-red-400 uppercase tracking-widest flex items-center gap-2">
                                            <span className="bg-red-100 p-2 rounded-lg">☀️</span> Vowels
                                        </h2>
                                        <div className="h-px bg-red-200 flex-1"></div>
                                    </div>
                                    <motion.div
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="show"
                                        className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 lg:gap-6"
                                    >
                                        {vowels.map((item, i) => renderCard(item, i, VOWEL_COLORS))}
                                    </motion.div>
                                </section>
                            )}

                            {/* Consonants */}
                            {(consonants.length > 0 || others.length > 0) && (
                                <section>
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="h-px bg-indigo-200 flex-1"></div>
                                        <h2 className="text-2xl font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                                            <span className="bg-indigo-100 p-2 rounded-lg">🌙</span> Consonants
                                        </h2>
                                        <div className="h-px bg-indigo-200 flex-1"></div>
                                    </div>
                                    <motion.div
                                        variants={containerVariants}
                                        initial="hidden"
                                        animate="show"
                                        className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 lg:gap-6"
                                    >
                                        {[...consonants, ...others].map((item, i) => renderCard(item, i, CONSONANT_COLORS))}
                                    </motion.div>
                                </section>
                            )}
                        </div>
                    );
                }

                // Fallback: Default Single Grid
                return (
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 lg:gap-6"
                    >
                        {alphabetList.map((item, index) => renderCard(item, index, CARD_COLORS))}
                    </motion.div>
                );
            })()}

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedChar && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
                        onClick={() => setSelectedChar(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.8, rotateX: 20 }}
                            animate={{ scale: 1, rotateX: 0 }}
                            exit={{ scale: 0.8, rotateX: 20, opacity: 0 }}
                            className="bg-white rounded-[3rem] shadow-2xl w-full max-w-2xl overflow-hidden relative border-8 border-white ring-4 ring-indigo-100"
                            onClick={e => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setSelectedChar(null)}
                                className="absolute top-6 right-6 p-3 bg-gray-100 rounded-full hover:bg-gray-200 hover:rotate-90 transition-all z-10"
                            >
                                <X className="w-8 h-8 text-gray-500" />
                            </button>

                            <div className="p-8 md:p-12 flex flex-col items-center text-center">
                                {!isTracing ? (
                                    <>
                                        {/* Large Letter */}
                                        <motion.div
                                            initial={{ scale: 0.5, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="mb-8 flex flex-col items-center gap-4 cursor-default"
                                        >
                                            <div className="text-[8rem] md:text-[14rem] font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 to-purple-600 leading-none select-none filter drop-shadow-lg">
                                                {selectedChar.char}
                                            </div>
                                        </motion.div>

                                        {/* AI Content Area */}
                                        <div className="space-y-4 mb-10 w-full min-h-[120px] bg-slate-50 rounded-3xl p-6 border-b-4 border-slate-100">
                                            {isLoadingAI ? (
                                                <div className="flex flex-col items-center gap-3 animate-pulse">
                                                    <div className="h-6 w-32 bg-slate-200 rounded-full"></div>
                                                    <div className="h-8 w-48 bg-slate-200 rounded-full"></div>
                                                    <p className="text-sm text-indigo-500 font-bold uppercase tracking-wider">Asking Langos AI...</p>
                                                </div>
                                            ) : aiData ? (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="space-y-4"
                                                >
                                                    <div>
                                                        <h3 className="text-4xl font-black text-gray-800 tracking-tight">{aiData.exampleWord}</h3>
                                                        <p className="text-xl text-gray-500 font-medium">{aiData.exampleMeaning}</p>
                                                    </div>

                                                    <div className="flex flex-col items-center gap-1">
                                                        <div className="text-2xl font-bold text-indigo-600 bg-indigo-50 px-4 py-1 rounded-xl">
                                                            "{aiData.sound}"
                                                        </div>
                                                        <p className="text-sm font-medium text-gray-400 italic">Let's try: {aiData.pronunciationTip}</p>
                                                    </div>
                                                </motion.div>
                                            ) : (
                                                <p className="text-gray-400 font-medium">Select a letter to learn more.</p>
                                            )}
                                        </div>

                                        <button
                                            onClick={() => setIsTracing(true)}
                                            className="w-full py-5 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-2xl font-black text-2xl hover:scale-105 transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95"
                                        >
                                            <Pencil className="w-8 h-8" /> Practice Writing
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <h3 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
                                            <span className="text-indigo-500">Trace:</span>
                                            {selectedChar.char}
                                        </h3>
                                        <TracingCanvas char={selectedChar.char} onComplete={handleTracingComplete} />
                                    </>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
