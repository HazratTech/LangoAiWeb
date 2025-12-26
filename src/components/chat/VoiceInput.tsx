import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Zap, ZapOff } from 'lucide-react';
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
    // Legacy props
    userTier?: string;
    onUpgradeNeeded?: any;
    onTranscribed?: any;
}

export default function VoiceInput({ onInputUpdate, onListeningStateChange, onAutoSend, isDisabled, activeLanguage }: VoiceInputProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [autoSendEnabled, setAutoSendEnabled] = useState(false); // Default off
    const recognitionRef = useRef<SpeechRecognition | null>(null);
    // Fix: Use ref to access the latest callback inside the silence timer closure
    const onAutoSendRef = useRef(onAutoSend);

    useEffect(() => {
        onAutoSendRef.current = onAutoSend;
    }, [onAutoSend]);

    // ----------------------------------------------------------------------
    // Browser Native Speech Logic (Universal)
    // ----------------------------------------------------------------------
    const silenceTimer = useRef<NodeJS.Timeout | null>(null);

    const startListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error("Browser not supported.", {
                description: "Voice input requires Chrome, Edge, or Safari."
            });
            return;
        }

        try {
            const recognition = new SpeechRecognition();
            // Continuous is required for dictation, but we handle the "final" logic ourselves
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
                // If it ends naturally, we update state. 
                // Note: 'continuous' usage means it rarely ends unless we stop it or error.
                setIsRecording(false);
                if (onListeningStateChange) onListeningStateChange(false);
                clearSilenceTimer();
            };

            const resetSilenceTimer = () => {
                clearSilenceTimer();
                // 3 seconds of silence for Auto-Send, 5 secs for just stop
                const timeoutMs = autoSendEnabled ? 2500 : 5000;

                silenceTimer.current = setTimeout(() => {
                    stopListening();

                    if (autoSendEnabled && onAutoSendRef.current) {
                        toast.success("Sending...", { duration: 1000 });
                        // Slight delay to allow final transcript processing
                        setTimeout(() => {
                            if (onAutoSendRef.current) onAutoSendRef.current();
                        }, 200);
                    } else {
                        toast("Mic off (Silence)", { duration: 2000 });
                    }
                }, timeoutMs);
            };

            const clearSilenceTimer = () => {
                if (silenceTimer.current) clearTimeout(silenceTimer.current);
            };

            recognition.onresult = (event: any) => {
                if (isDisabled) return;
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

                // We only send the newly processed text to avoid "fixing" history if parent manages it correctly.
                // Actually, the parent appends. So we should send stable results.
                // To support "Raw" stream better, we pass what we have.
                // The key fix for "fixing words" is often relying LESS on interim if possible, or handling changes.
                // Browsers will auto-correct previous words in 'interim'. 
                // We send both.

                const text = finalTranscript || interimTranscript;
                if (text) {
                    // Pass only the NEWEST bit if we could, but the API gives full buffer usually if continuous=false.
                    // With continuous=true, resultIndex helps.
                    // Ideally we pass everything and let parent handle, BUT parent is appending?
                    // Let's check parent logic again.
                    // Parent uses: setInput((prev) => prefix + text)
                    // If we send partials, parent appends partials? That would duplicate.
                    // We need to send only the "current utterance".

                    // SIMPLIFIED STRATEGY: 
                    // Just pass the current recognized segment. The parent seems to try to append it to a "voiceStartIndex".
                    // This means `onInputUpdate` is expected to provide the *delta* or *current session text*.
                    // Actually, looking at ChatInput: 
                    // `const prefix = prev.substring(0, voiceStartIndex.current);`
                    // `return prefix + spacer + text;`
                    // So `text` here should be the TOTAL text of the CURRENT voice session.

                    // So we must accumulate locally?
                    // Web Speech API `event.results` accumulates for the session!
                    // So we just need to iterate 0 to length.

                    let fullSessionTranscript = '';
                    for (let i = 0; i < event.results.length; ++i) {
                        fullSessionTranscript += event.results[i][0].transcript;
                    }

                    if (onInputUpdate) onInputUpdate(fullSessionTranscript, event.results[event.results.length - 1].isFinal);
                }
            };

            recognition.onerror = (event: any) => {
                console.error("Browser Speech Error:", event.error);
                if (event.error !== 'no-speech') {
                    setIsRecording(false);
                    if (onListeningStateChange) onListeningStateChange(false);
                    clearSilenceTimer();
                }
                if (event.error === 'not-allowed') {
                    toast.error("Microphone blocked.");
                }
            };

            recognitionRef.current = recognition;
            recognition.start();

        } catch (e) {
            console.error(e);
            toast.error("Failed to start voice input.");
        }
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            // We don't nullify ref immediately as events might still fire
        }
    };

    const handleToggle = () => {
        if (isRecording) {
            stopListening();
        } else {
            startListening();
        }
    };

    // Auto-stop when disabled
    useEffect(() => {
        if (isDisabled && isRecording) {
            stopListening();
        }
    }, [isDisabled, isRecording]);

    return (
        <div className="flex items-center gap-2">
            {/* Auto-Send Toggle */}
            {!isRecording && (
                <button
                    type="button"
                    onClick={() => {
                        const newState = !autoSendEnabled;
                        setAutoSendEnabled(newState);
                        toast(newState ? "Auto-Send Enabled" : "Auto-Send Disabled", {
                            icon: newState ? <Zap className="w-4 h-4 text-amber-400" /> : <ZapOff className="w-4 h-4" />
                        });
                    }}
                    className={`p-1.5 rounded-full transition-colors ${autoSendEnabled ? 'bg-amber-100 text-amber-600' : 'text-slate-300 hover:text-slate-400'}`}
                    title={autoSendEnabled ? "Auto-Send: ON" : "Auto-Send: OFF"}
                >
                    <Zap className="w-4 h-4 fill-current" />
                </button>
            )}

            <button
                type="button"
                onClick={handleToggle}
                disabled={isDisabled}
                className={`
                    p-2 rounded-full transition-all duration-300 flex items-center justify-center shadow-lg relative overflow-hidden group
                    ${isRecording
                        ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                        : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200 ring-2 ring-indigo-200 hover:shadow-indigo-500/20'} 
                `}
                title="Speak now"
            >
                {isRecording ? (
                    <Square className="w-5 h-5 fill-current" />
                ) : (
                    <Mic className="w-5 h-5" />
                )}
            </button>
        </div>
    );
}
