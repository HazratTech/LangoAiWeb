'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Radio, RadioTower } from 'lucide-react';
import { toast } from 'sonner';
import { getLanguageConfig } from '@/config/languages';

// --- Type Definitions for Web Speech API ---
interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: (event: any) => void;
    onerror: (event: any) => void;
    onend: () => void;
}

declare global {
    interface Window {
        webkitSpeechRecognition: any;
        SpeechRecognition: any;
    }
}

interface VoiceInputProps {
    onInputUpdate: (text: string, isFinal: boolean) => void;
    onListeningStateChange: (isListening: boolean) => void;
    onAutoSend?: () => void;
    isDisabled?: boolean;
    activeLanguage: string;
    userTier?: string;
    onUpgradeNeeded?: any;
    onTranscribed?: any;
}

export default function VoiceInput({
    onInputUpdate,
    onListeningStateChange,
    onAutoSend,
    isDisabled,
    activeLanguage
}: VoiceInputProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [autoSendEnabled, setAutoSendEnabled] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const onAutoSendRef = useRef(onAutoSend);

    useEffect(() => {
        onAutoSendRef.current = onAutoSend;
    }, [onAutoSend]);

    const silenceTimer = useRef<NodeJS.Timeout | null>(null);

    const startListening = () => {
        const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognitionClass) {
            toast.error("Browser speech recognition not supported.", {
                description: "Voice input requires Chrome, Edge, or Safari."
            });
            return;
        }

        try {
            const recognition = new SpeechRecognitionClass();
            recognition.continuous = true;
            recognition.interimResults = true;

            const config = getLanguageConfig(activeLanguage);
            recognition.lang = config.locale || 'en-US';

            recognition.onstart = () => {
                setIsRecording(true);
                if (onListeningStateChange) onListeningStateChange(true);
                resetSilenceTimer();
            };

            recognition.onend = () => {
                setIsRecording(false);
                if (onListeningStateChange) onListeningStateChange(false);
                clearSilenceTimer();
            };

            const resetSilenceTimer = () => {
                clearSilenceTimer();
                const timeoutMs = autoSendEnabled ? 2500 : 5000;

                silenceTimer.current = setTimeout(() => {
                    stopListening();

                    if (autoSendEnabled && onAutoSendRef.current) {
                        toast.success("Sending message...", { duration: 1000 });
                        setTimeout(() => {
                            if (onAutoSendRef.current) onAutoSendRef.current();
                        }, 200);
                    } else {
                        toast("Microphone paused after silence", { duration: 2000 });
                    }
                }, timeoutMs);
            };

            const clearSilenceTimer = () => {
                if (silenceTimer.current) {
                    clearTimeout(silenceTimer.current);
                    silenceTimer.current = null;
                }
            };

            recognition.onresult = (event: any) => {
                resetSilenceTimer();

                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                if (finalTranscript) {
                    onInputUpdate(finalTranscript, true);
                } else if (interimTranscript) {
                    onInputUpdate(interimTranscript, false);
                }
            };

            recognition.onerror = (event: any) => {
                console.error("Speech Recognition Error:", event.error);
                if (event.error === 'not-allowed') {
                    toast.error("Microphone access denied.", {
                        description: "Please check your browser permissions to speak with the tutor."
                    });
                }
                stopListening();
            };

            recognition.start();
            recognitionRef.current = recognition;
        } catch (err) {
            console.error("Failed to start speech recognition:", err);
            setIsRecording(false);
            if (onListeningStateChange) onListeningStateChange(false);
        }
    };

    const stopListening = () => {
        if (silenceTimer.current) {
            clearTimeout(silenceTimer.current);
            silenceTimer.current = null;
        }
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            recognitionRef.current = null;
        }
        setIsRecording(false);
        if (onListeningStateChange) onListeningStateChange(false);
    };

    const handleToggle = () => {
        if (isRecording) {
            stopListening();
        } else {
            startListening();
        }
    };

    useEffect(() => {
        if (isDisabled && isRecording) {
            stopListening();
        }
    }, [isDisabled, isRecording]);

    return (
        <div className="flex items-center gap-1.5">
            {/* Active recording soundwave */}
            {isRecording && (
                <div className="flex items-center gap-0.5 px-2 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 mr-1">
                    <span className="w-0.5 h-3 bg-rose-500 rounded-full animate-[pulse_0.6s_ease-in-out_infinite]" />
                    <span className="w-0.5 h-4 bg-rose-500 rounded-full animate-[pulse_0.8s_ease-in-out_infinite_0.1s]" />
                    <span className="w-0.5 h-2 bg-rose-500 rounded-full animate-[pulse_0.5s_ease-in-out_infinite_0.2s]" />
                    <span className="w-0.5 h-4 bg-rose-500 rounded-full animate-[pulse_0.7s_ease-in-out_infinite_0.15s]" />
                    <span className="w-0.5 h-2.5 bg-rose-500 rounded-full animate-[pulse_0.6s_ease-in-out_infinite_0.25s]" />
                </div>
            )}

            {/* Hands-Free Auto-Send Toggle */}
            {!isRecording && (
                <button
                    type="button"
                    onClick={() => {
                        const newState = !autoSendEnabled;
                        setAutoSendEnabled(newState);
                        toast(newState ? "Hands-Free Mode: ON (auto-sends after pause)" : "Hands-Free Mode: OFF");
                    }}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 ${
                        autoSendEnabled
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    title={autoSendEnabled ? "Hands-Free Mode: ON" : "Hands-Free Mode: OFF"}
                >
                    <Radio className="w-3 h-3" />
                    <span className="hidden sm:inline">Hands-Free</span>
                </button>
            )}

            {/* Microphone Button */}
            <button
                type="button"
                onClick={handleToggle}
                disabled={isDisabled}
                className={`p-2 rounded-xl transition-all duration-150 flex items-center justify-center cursor-pointer ${
                    isRecording
                        ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/20 shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title={isRecording ? "Stop recording (tap to stop)" : "Speak to tutor"}
            >
                {isRecording ? (
                    <Square className="w-4 h-4 fill-current" />
                ) : (
                    <Mic className="w-4 h-4" />
                )}
            </button>
        </div>
    );
}
