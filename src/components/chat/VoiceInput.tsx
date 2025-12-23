import { useState, useEffect, useRef } from 'react';
import { useReactMediaRecorder } from 'react-media-recorder';
import { Mic, Square, Loader2, Globe } from 'lucide-react'; // Added Globe icon for web speech
import { toast } from 'sonner';
import { useAuth } from '@clerk/nextjs';
import { API_URL } from '@/lib/config';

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
    onTranscribed: (text: string) => void;
    userTier: string; // 'Free' | 'Tier1' | 'Tier2'
    onUpgradeNeeded: (props?: { title?: string; subtitle?: string }) => void;
    isDisabled?: boolean;
    activeLanguage: string;
}

export default function VoiceInput({ onTranscribed, userTier, onUpgradeNeeded, isDisabled, activeLanguage }: VoiceInputProps) {
    const { getToken } = useAuth();
    const [isProcessing, setIsProcessing] = useState(false);

    // Server-Side Recording (Paid)
    const { status, startRecording, stopRecording, mediaBlobUrl, clearBlobUrl, previewStream } = useReactMediaRecorder({
        audio: true,
        blobPropertyBag: { type: "audio/webm" }
    });

    // Client-Side Recording (Free)
    const [isBrowserRecording, setIsBrowserRecording] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    // VAD State (Paid Only)
    const lastSpokeAt = useRef(Date.now());
    const silenceTimerRef = useRef<number | undefined>(undefined);

    const normalizedTier = userTier?.replace(/\s+/g, '') || 'Free';
    const isPremium = normalizedTier !== 'Free';

    // ----------------------------------------------------------------------
    // 1. Browser Native Speech Logic (Free Tier)
    // ----------------------------------------------------------------------
    const startBrowserListening = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            toast.error("Browser not supported.", {
                description: "Free Voice requires Chrome, Edge, or Safari. Upgrade to Pro for universal support."
            });
            return;
        }

        try {
            const recognition = new SpeechRecognition();
            recognition.continuous = false; // Stop after one sentence
            recognition.interimResults = false;

            // Map Language Names (e.g. 'Spanish') to Codes (e.g. 'es-ES')
            // This is a simple map, ideally shared with backend
            const LANG_CODE_MAP: Record<string, string> = {
                'English': 'en-US', 'Spanish': 'es-ES', 'French': 'fr-FR', 'German': 'de-DE',
                'Italian': 'it-IT', 'Portuguese': 'pt-PT', 'Russian': 'ru-RU', 'Japanese': 'ja-JP',
                'Chinese': 'zh-CN', 'Korean': 'ko-KR', 'Arabic': 'ar-SA', 'Hindi': 'hi-IN',
                'Turkish': 'tr-TR', 'Urdu': 'ur-PK', 'Bengali': 'bn-BD', 'Dutch': 'nl-NL',
                'Polish': 'pl-PL', 'Indonesian': 'id-ID'
            };

            recognition.lang = LANG_CODE_MAP[activeLanguage] || 'en-US';

            recognition.onstart = () => {
                setIsBrowserRecording(true);
            };

            recognition.onend = () => {
                setIsBrowserRecording(false);
            };

            recognition.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                if (transcript) {
                    onTranscribed(transcript);
                    toast.success("Heard you! (Browser Engine)");
                }
            };

            recognition.onerror = (event: any) => {
                console.error("Browser Speech Error:", event.error);
                setIsBrowserRecording(false);
                if (event.error === 'not-allowed') {
                    toast.error("Microphone blocked. Please allow access.");
                } else {
                    toast.error("Didn't catch that. Try again.");
                }
            };

            recognitionRef.current = recognition;
            recognition.start();

        } catch (e) {
            console.error(e);
            toast.error("Failed to start browser speech.");
        }
    };

    const stopBrowserListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsBrowserRecording(false);
        }
    };

    // ----------------------------------------------------------------------
    // 2. Main Logic
    // ----------------------------------------------------------------------

    const handleToggle = () => {
        // Log for debugging
        console.log(`🎤 Toggle Clicked. Premium: ${isPremium}, BrowserRec: ${isBrowserRecording}, ServerRec: ${status}`);

        // Stop if Recording
        if (isBrowserRecording) {
            stopBrowserListening();
            return;
        }
        if (status === 'recording') {
            stopRecording();
            return;
        }

        // Start Recording
        if (isPremium) {
            // Paid Path: Use High-Fidelity Server Model
            lastSpokeAt.current = Date.now();
            startRecording();
        } else {
            // Free Path: Use Browser Native
            startBrowserListening();
        }
    };

    // ----------------------------------------------------------------------
    // 3. VAD Logic (Server-Side Only)
    // ----------------------------------------------------------------------
    useEffect(() => {
        if (status !== 'recording' || !previewStream || !isPremium) return; // VAD only for Premium

        const audioTracks = previewStream.getAudioTracks();
        if (audioTracks.length === 0) return;

        let audioContext: AudioContext;
        let source: MediaStreamAudioSourceNode;
        let analyser: AnalyserNode;

        try {
            audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            analyser = audioContext.createAnalyser();
            source = audioContext.createMediaStreamSource(previewStream);

            analyser.fftSize = 256;
            source.connect(analyser);

            const bufferLength = analyser.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);

            const checkVolume = () => {
                if (audioContext.state === 'closed') return;
                analyser.getByteFrequencyData(dataArray);

                let sum = 0;
                for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
                const average = sum / bufferLength;

                if (average > 15) lastSpokeAt.current = Date.now();

                const silenceDuration = Date.now() - lastSpokeAt.current;
                if (silenceDuration > 5000) {
                    stopRecording();
                    toast.info("Mic stopped (5s silence)");
                    return;
                }
                silenceTimerRef.current = requestAnimationFrame(checkVolume);
            };

            checkVolume();

        } catch (err) {
            console.error("VAD Init Error:", err);
            return;
        }

        return () => {
            if (silenceTimerRef.current) cancelAnimationFrame(silenceTimerRef.current);
            if (audioContext && audioContext.state !== 'closed') audioContext.close();
        };
    }, [status, previewStream, stopRecording, isPremium]);

    // ----------------------------------------------------------------------
    // 4. Auto-Upload (Server-Side Only)
    // ----------------------------------------------------------------------
    useEffect(() => {
        if (status === 'stopped' && mediaBlobUrl) {
            uploadAudio();
        }
    }, [status, mediaBlobUrl]);

    const uploadAudio = async () => {
        if (!mediaBlobUrl) return;

        try {
            setIsProcessing(true);
            const blob = await fetch(mediaBlobUrl).then(r => r.blob());
            const file = new File([blob], 'recording.webm', { type: 'audio/webm' });

            const formData = new FormData();
            formData.append('audio', file);
            if (activeLanguage) formData.append('language', activeLanguage);

            const token = await getToken();
            const res = await fetch(`${API_URL}/api/voice/transcribe-v2`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (res.status === 403) {
                // Determine reason?
                onUpgradeNeeded();
                setIsProcessing(false);
                return;
            }
            if (res.status === 400) {
                const data = await res.json();
                if (data.code === 'SILENCE') toast.warning("I couldn't hear anything.");
                setIsProcessing(false);
                return;
            }

            if (!res.ok) throw new Error('Transcription failed');

            const data = await res.json();
            onTranscribed(data.text);
            clearBlobUrl();

        } catch (error) {
            console.error(error);
            toast.error("Failed to hear you. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    const isRecording = status === 'recording' || isBrowserRecording;

    return (
        <button
            type="button"
            onClick={handleToggle}
            disabled={isDisabled || isProcessing}
            className={`
                p-2 rounded-full transition-all duration-300 flex items-center justify-center shadow-lg relative overflow-hidden group
                ${isRecording
                    ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                    : isPremium
                        ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-white hover:shadow-emerald-500/40 hover:-translate-y-0.5'
                        : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200 ring-2 ring-indigo-200'} 
                ${isProcessing ? 'opacity-70 cursor-wait' : ''}
            `}
            title={isPremium ? "AI Voice Mode (Premium)" : "Browser Voice Mode (Free)"}
        >
            {/* Glow Effect for Premium */}
            {isPremium && !isRecording && (
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}

            {isProcessing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
            ) : isRecording ? (
                <Square className="w-5 h-5 fill-current" />
            ) : (
                // Show 'Globe' for Free/Browser vs 'Mic' for Paid/Server to distinguish visualization subtly
                isPremium ? <Mic className="w-5 h-5" /> : <Mic className="w-5 h-5" />
            )}
        </button>
    );
}
