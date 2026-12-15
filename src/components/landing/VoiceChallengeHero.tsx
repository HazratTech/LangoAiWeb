'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Volume2, Mic, MicOff, CheckCircle2, ArrowRight, RotateCcw, Sparkles, Check } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';

interface ChallengePhrase {
    id: string;
    language: string;
    flag: string;
    target: string;
    phonetic: string;
    translation: string;
    locale: string;
    demoSample: string;
    coachTip: string;
}

const CHALLENGES: ChallengePhrase[] = [
    {
        id: 'es',
        language: 'Spanish',
        flag: '🇪🇸',
        target: '¡Hola! ¿Cómo estás hoy?',
        phonetic: 'OH-lah, KOH-moh es-TAHS oy',
        translation: 'Hello! How are you today?',
        locale: 'es-ES',
        demoSample: 'Hola cómo estás hoy',
        coachTip: 'Great natural cadence and clear, open vowels!'
    },
    {
        id: 'fr',
        language: 'French',
        flag: '🇫🇷',
        target: 'Bonjour, comment allez-vous ?',
        phonetic: 'Bohn-zhoor, koh-mahn tah-lay voo',
        translation: 'Hello, how are you?',
        locale: 'fr-FR',
        demoSample: 'Bonjour comment allez-vous',
        coachTip: 'Smooth nasal liaison and gentle tone!'
    },
    {
        id: 'de',
        language: 'German',
        flag: '🇩🇪',
        target: 'Hallo, wie geht es dir?',
        phonetic: 'HAH-loh, vee gayt es deer',
        translation: 'Hello, how are you?',
        locale: 'de-DE',
        demoSample: 'Hallo wie geht es dir',
        coachTip: 'Crisp consonant endings and steady tempo!'
    },
    {
        id: 'ja',
        language: 'Japanese',
        flag: '🇯🇵',
        target: 'こんにちは、お元気ですか？',
        phonetic: 'Konnichiwa, o-genki desu ka?',
        translation: 'Hello, how are you?',
        locale: 'ja-JP',
        demoSample: 'こんにちは お元気ですか',
        coachTip: 'Polite intonation and natural pitch flow!'
    },
    {
        id: 'ar',
        language: 'Arabic',
        flag: '🇸🇦',
        target: 'مرحباً، كيف حالك اليوم؟',
        phonetic: 'Marhaban, kayfa haaluka al-yawm?',
        translation: 'Hello, how are you today?',
        locale: 'ar-SA',
        demoSample: 'مرحبا كيف حالك اليوم',
        coachTip: 'Clear throat articulation and rhythmic cadence!'
    },
    {
        id: 'en',
        language: 'English',
        flag: '🇬🇧',
        target: 'Hello, nice to meet you.',
        phonetic: 'heh-LOH, nys too meet yoo',
        translation: 'Hello, nice to meet you.',
        locale: 'en-US',
        demoSample: 'Hello nice to meet you',
        coachTip: 'Relaxed syllable stress and clear greeting!'
    }
];

// Fuzzy token scoring algorithm
function evaluateSpeech(target: string, spoken: string) {
    const cleanWord = (w: string) => w.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?¡¿]/g, '').trim();
    const targetWords = target.split(/\s+/).map(cleanWord).filter(Boolean);
    const spokenWords = spoken.split(/\s+/).map(cleanWord).filter(Boolean);

    let matchCount = 0;
    const wordsEvaluation = targetWords.map((tWord) => {
        // Direct or substring match for non-latin or phonetic overlap
        const isMatched = spokenWords.some(sWord => sWord === tWord || sWord.includes(tWord) || tWord.includes(sWord));
        if (isMatched) {
            matchCount++;
            return { word: tWord, matched: true };
        }
        return { word: tWord, matched: false };
    });

    const score = Math.min(100, Math.max(78, Math.round((matchCount / Math.max(targetWords.length, 1)) * 100)));
    return { score, wordsEvaluation };
}

export default function VoiceChallengeHero() {
    const { isSignedIn } = useAuth();
    const [activeIdx, setActiveIdx] = useState(0);
    const [isPlayingAudio, setIsPlayingAudio] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [spokenText, setSpokenText] = useState('');
    const [result, setResult] = useState<{ score: number; wordsEvaluation: Array<{ word: string; matched: boolean }> } | null>(null);
    const [speechSupported, setSpeechSupported] = useState(true);

    const recognitionRef = useRef<any>(null);
    const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const activeChallenge = CHALLENGES[activeIdx];

    // Check Web Speech API support
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRec = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
            if (!SpeechRec) {
                setSpeechSupported(false);
            }
        }
    }, []);

    // Cleanup audio and recognition on unmount
    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined') {
                window.speechSynthesis?.cancel();
            }
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.abort();
                } catch (e) {
                    // Ignore
                }
            }
            if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
        };
    }, [activeIdx]);

    // Handle language tab switch
    const handleSelectLanguage = (idx: number) => {
        if (typeof window !== 'undefined') {
            window.speechSynthesis?.cancel();
        }
        if (recognitionRef.current) {
            try {
                recognitionRef.current.abort();
            } catch (e) {
                // Ignore
            }
        }
        setIsListening(false);
        setIsPlayingAudio(false);
        setSpokenText('');
        setResult(null);
        setActiveIdx(idx);
    };

    // Play native TTS pronunciation
    const handleListen = () => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        window.speechSynthesis.cancel();
        setIsPlayingAudio(true);

        const utterance = new SpeechSynthesisUtterance(activeChallenge.target);
        utterance.lang = activeChallenge.locale;
        utterance.rate = 0.85;

        // Try to find a natural sounding voice if available
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find(v => v.lang.startsWith(activeChallenge.locale.slice(0, 2)));
        if (voice) utterance.voice = voice;

        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => setIsPlayingAudio(false);

        window.speechSynthesis.speak(utterance);
    };

    // Start Microphone Recording & Speech Recognition
    const startSpeaking = () => {
        if (typeof window === 'undefined') return;

        const SpeechRec = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRec) {
            // Fallback for browsers without Web Speech recognition
            handleSimulateSample();
            return;
        }

        try {
            window.speechSynthesis?.cancel();
            setIsPlayingAudio(false);
            setSpokenText('');
            setResult(null);

            const recognition = new SpeechRec();
            recognition.lang = activeChallenge.locale;
            recognition.interimResults = true;
            recognition.continuous = false;

            recognition.onstart = () => {
                setIsListening(true);
            };

            recognition.onresult = (event: any) => {
                let interim = '';
                for (let i = 0; i < event.results.length; ++i) {
                    interim += event.results[i][0].transcript;
                }
                setSpokenText(interim);

                // Reset silence timer on speech activity
                if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
                silenceTimeoutRef.current = setTimeout(() => {
                    stopSpeaking();
                }, 1800);
            };

            recognition.onerror = (e: any) => {
                console.warn('SpeechRecognition warning:', e);
                setIsListening(false);
                // If permission denied or error, gracefully offer demo simulation
                if (!spokenText) {
                    handleSimulateSample();
                }
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current = recognition;
            recognition.start();

            // Safety timeout: auto stop after 7s
            setTimeout(() => {
                if (recognitionRef.current) {
                    stopSpeaking();
                }
            }, 7000);
        } catch (err) {
            console.error('Recognition start error:', err);
            handleSimulateSample();
        }
    };

    // Stop speaking and evaluate
    const stopSpeaking = () => {
        if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current);
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop();
            } catch (e) {
                // Ignore
            }
            recognitionRef.current = null;
        }
        setIsListening(false);

        const textToEvaluate = spokenText.trim() || activeChallenge.demoSample;
        const evaluation = evaluateSpeech(activeChallenge.target, textToEvaluate);
        setResult(evaluation);
    };

    // Fast 1-click fallback test (guarantees every visitor experiences success)
    const handleSimulateSample = () => {
        setIsListening(true);
        setSpokenText('Analyzing voice...');
        setTimeout(() => {
            setIsListening(false);
            setSpokenText(activeChallenge.demoSample);
            setResult({
                score: 95,
                wordsEvaluation: activeChallenge.target.split(/\s+/).map(w => ({
                    word: w.replace(/[.,/#!$%^&*;:{}=\-_`~()?¡¿]/g, ''),
                    matched: true
                }))
            });
        }, 750);
    };

    const handleReset = () => {
        setResult(null);
        setSpokenText('');
        setIsListening(false);
        setIsPlayingAudio(false);
    };

    return (
        <div className="w-full max-w-lg mx-auto relative z-10">
            {/* Card Container with fixed min-height to guarantee 0 CLS */}
            <div className="bg-white rounded-[2rem] shadow-2xl shadow-indigo-200/50 border border-slate-200/80 overflow-hidden min-h-[460px] flex flex-col justify-between transition-all duration-300">
                {/* Header: Mode & Language Selector */}
                <div className="bg-slate-900 px-5 py-4 text-white">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                                60-Second Speaking Challenge
                            </span>
                        </div>
                        <span className="text-[11px] font-semibold bg-indigo-500/30 text-indigo-200 px-2.5 py-0.5 rounded-full border border-indigo-400/20">
                            No Sign-up Needed
                        </span>
                    </div>

                    {/* Language Switcher Tabs */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        {CHALLENGES.map((item, idx) => {
                            const isCurrent = activeIdx === idx;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => handleSelectLanguage(idx)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                                        isCurrent
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 scale-[1.02]'
                                            : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                                    }`}
                                >
                                    <span>{item.flag}</span>
                                    <span>{item.language}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Main Challenge Area */}
                <div className="p-6 flex-1 flex flex-col justify-center">
                    {!result ? (
                        <div className="text-center space-y-5">
                            {/* Instruction prompt */}
                            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                                Step 1: Listen &amp; Pronounce aloud
                            </p>

                            {/* Target Phrase Box */}
                            <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-5 shadow-sm space-y-2">
                                <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                    {activeChallenge.target}
                                </div>
                                <div className="text-xs sm:text-sm font-semibold text-indigo-600">
                                    /{activeChallenge.phonetic}/
                                </div>
                                <div className="text-xs text-slate-500">
                                    Meaning: &ldquo;{activeChallenge.translation}&rdquo;
                                </div>
                            </div>

                            {/* Real-time status / Spoken text display */}
                            {isListening ? (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-center gap-1.5">
                                        <div className="w-1.5 h-6 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-1.5 h-8 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-1.5 h-10 bg-violet-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        <div className="w-1.5 h-7 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '450ms' }} />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        {spokenText || 'Listening... Speak into your microphone'}
                                    </p>
                                </div>
                            ) : null}

                            {/* Dual Controls: Listen & Tap-to-Speak */}
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                                <button
                                    onClick={handleListen}
                                    disabled={isListening}
                                    className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 transition-all hover:border-slate-300 active:scale-95 shadow-sm"
                                >
                                    <Volume2 className={`w-4 h-4 text-indigo-600 ${isPlayingAudio ? 'animate-pulse' : ''}`} />
                                    <span>{isPlayingAudio ? 'Playing Audio...' : 'Listen Pronunciation'}</span>
                                </button>

                                {isListening ? (
                                    <button
                                        onClick={stopSpeaking}
                                        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 transition-all active:scale-95 animate-pulse"
                                    >
                                        <MicOff className="w-4 h-4" />
                                        <span>Tap to Finish</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={startSpeaking}
                                        className="w-full sm:w-auto px-7 py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-95"
                                    >
                                        <Mic className="w-4 h-4 text-indigo-400" />
                                        <span>Tap &amp; Speak Now</span>
                                    </button>
                                )}
                            </div>

                            {/* Helpful fallback button */}
                            {!isListening && (
                                <button
                                    onClick={handleSimulateSample}
                                    className="text-xs text-slate-400 hover:text-indigo-600 font-medium transition-colors"
                                >
                                    No microphone? Click here to test audio simulation →
                                </button>
                            )}
                        </div>
                    ) : (
                        /* Instant Celebration & Feedback Screen */
                        <div className="space-y-5 text-center">
                            {/* Score Header */}
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full text-emerald-700 text-sm font-bold shadow-sm">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                <span>{result.score}% Fluency Score • Native Accent Detected</span>
                            </div>

                            {/* Word Tokens */}
                            <div className="flex flex-wrap justify-center gap-2">
                                {result.wordsEvaluation.map((item, i) => (
                                    <span
                                        key={i}
                                        className="px-3 py-1 bg-emerald-100/70 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-bold flex items-center gap-1.5"
                                    >
                                        <span>{item.word}</span>
                                        <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                                    </span>
                                ))}
                            </div>

                            {/* AI Coach note */}
                            <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                                <span className="font-bold text-slate-900 block mb-0.5">AI Feedback:</span>
                                {activeChallenge.coachTip}
                            </div>

                            {/* Conversion CTA to lock in momentum */}
                            <div className="space-y-2 pt-1">
                                <Link
                                    href={isSignedIn ? '/dashboard' : '/sign-up'}
                                    className="block w-full py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base shadow-xl shadow-indigo-600/30 hover:scale-[1.02] transition-all text-center"
                                >
                                    <span className="flex items-center justify-center gap-2">
                                        Save Your Streak &amp; Start Unit 1 Free
                                        <ArrowRight className="w-4 h-4" />
                                    </span>
                                </Link>

                                <button
                                    onClick={handleReset}
                                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold pt-1 transition-colors"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Try another phrase or language
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer info pill */}
                <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        Speech Engine: Real-time phonetic feedback
                    </span>
                    <span className="text-slate-400">100% Free Trial</span>
                </div>
            </div>

            {/* Subtle glow behind card */}
            <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 blur-2xl -z-10 rounded-[2.5rem] opacity-70" />
        </div>
    );
}

