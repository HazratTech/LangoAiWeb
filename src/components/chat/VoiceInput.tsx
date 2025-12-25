import { useState, useRef, useEffect } from 'react';
import { Mic, Square } from 'lucide-react';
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
    isDisabled?: boolean;
    activeLanguage: string;
    // Legacy props for compatibility strings (kept so we don't break call sites if they are passing excess)
    userTier?: string;
    onUpgradeNeeded?: any;
    onTranscribed?: any; // To prevent TS error if parent still passes it during refactor
}

export default function VoiceInput({ onInputUpdate, onListeningStateChange, isDisabled, activeLanguage }: VoiceInputProps) {
    const [isRecording, setIsRecording] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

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
            // Enable continuous to prevent auto-stop on short pauses
            recognition.continuous = true;
            recognition.interimResults = true;

            const config = getLanguageConfig(activeLanguage);
            recognition.lang = config.locale || 'en-US';

            recognition.onstart = () => {
                setIsRecording(true);
                if (onListeningStateChange) onListeningStateChange(true);
                // Start generic silence timer
                resetSilenceTimer();
            };

            recognition.onend = () => {
                setIsRecording(false);
                if (onListeningStateChange) onListeningStateChange(false);
                clearSilenceTimer();
            };

            const resetSilenceTimer = () => {
                clearSilenceTimer();
                // 5 seconds of silence = stop
                silenceTimer.current = setTimeout(() => {
                    recognition.stop();
                    toast("Mic off (Silence detected)", { duration: 2000 });
                }, 5000);
            };

            const clearSilenceTimer = () => {
                if (silenceTimer.current) clearTimeout(silenceTimer.current);
            };

            recognition.onresult = (event: any) => {
                if (isDisabled) return; // Prevent phantom text after send
                resetSilenceTimer(); // Reset timer on every word

                // Accumulate full transcript from all results
                let fullTranscript = '';
                let isFinal = false;

                for (let i = 0; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        fullTranscript += event.results[i][0].transcript;
                    } else {
                        fullTranscript += event.results[i][0].transcript;
                    }
                    if (i === event.results.length - 1) {
                        isFinal = event.results[i].isFinal;
                    }
                }

                if (fullTranscript) {
                    if (onInputUpdate) onInputUpdate(fullTranscript, isFinal);
                }
            };

            recognition.onerror = (event: any) => {
                console.error("Browser Speech Error:", event.error);
                // Don't stop immediately on 'no-speech', just let silence timer handle it
                if (event.error !== 'no-speech') {
                    setIsRecording(false);
                    if (onListeningStateChange) onListeningStateChange(false);
                    clearSilenceTimer();
                }

                if (event.error === 'not-allowed') {
                    toast.error("Microphone blocked. Please allow access.");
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
            setIsRecording(false);
            if (onListeningStateChange) onListeningStateChange(false);
        }
    };

    const handleToggle = () => {
        if (isRecording) {
            stopListening();
        } else {
            startListening();
        }
    };

    // Auto-stop when disabled (e.g. sending message)
    useEffect(() => {
        if (isDisabled && isRecording) {
            stopListening();
        }
    }, [isDisabled, isRecording]);

    return (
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
            title="Speak now (Browser Native)"
        >
            {isRecording ? (
                <Square className="w-5 h-5 fill-current" />
            ) : (
                <Mic className="w-5 h-5" />
            )}
        </button>
    );
}
