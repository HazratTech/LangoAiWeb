import { useState, useEffect, useRef } from 'react';
import { useReactMediaRecorder } from 'react-media-recorder';
import { Mic, Square, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@clerk/nextjs';
import { API_URL } from '@/lib/config';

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

    const { status, startRecording, stopRecording, mediaBlobUrl, clearBlobUrl, previewStream } = useReactMediaRecorder({
        audio: true,
        blobPropertyBag: { type: "audio/webm" } // Important for Whisper compatibility
    });

    // VAD State
    const lastSpokeAt = useRef(Date.now());
    const silenceTimerRef = useRef<number | undefined>(undefined);

    // Handle Mic Click
    const handleToggle = () => {
        // Strict Gate: Prevent Free users from even starting
        if (!isPremium) {
            toast.error("Voice Mode is available on Pro Plans.");
            onUpgradeNeeded({
                title: "Unlock Voice Mode 🎙️",
                subtitle: "Practice speaking with real-time AI correction."
            });
            return;
        }

        if (status === 'recording') {
            stopRecording();
        } else {
            lastSpokeAt.current = Date.now(); // Reset silence timer on start
            startRecording();
        }
    };

    // VAD Logic: Auto-Stop on 5s Silence
    useEffect(() => {
        if (status !== 'recording' || !previewStream) return;

        // CRITICAL FIX: Ensure audio track exists before creating Source
        const audioTracks = previewStream.getAudioTracks();
        if (audioTracks.length === 0) {
            console.warn("VAD: No audio track found in preview stream.");
            return;
        }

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
                // Safety check inside loop
                if (audioContext.state === 'closed') return;

                analyser.getByteFrequencyData(dataArray);

                // Calculate average volume
                let sum = 0;
                for (let i = 0; i < bufferLength; i++) {
                    sum += dataArray[i];
                }
                const average = sum / bufferLength;

                // Threshold: 10/255 is a safe "hum" noise floor. Normal speech is 30-100.
                if (average > 15) {
                    lastSpokeAt.current = Date.now();
                }

                // Check silence duration
                const silenceDuration = Date.now() - lastSpokeAt.current;
                if (silenceDuration > 5000) { // 5 Seconds
                    stopRecording();
                    toast.info("Mic stopped (5s silence)");
                    return; // Stop checking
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
    }, [status, previewStream, stopRecording]);

    // Auto-Upload when recording stops and blob exists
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
            if (activeLanguage) {
                formData.append('language', activeLanguage);
            }

            const token = await getToken();
            // Using v2 to verify fresh code execution
            const res = await fetch(`${API_URL}/api/voice/transcribe-v2`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (res.status === 403) {
                const errData = await res.json();
                console.warn("Voice Verify Failed:", errData);
                const debugInfo = errData.debug || errData.message || "Unknown reason";
                toast.error(`Access Denied: ${debugInfo}`);
                onUpgradeNeeded();
                setIsProcessing(false);
                return;
            }

            if (res.status === 401) {
                toast.error("Authentication failed. Please login again.");
                setIsProcessing(false);
                return;
            }

            if (res.status === 400) {
                const data = await res.json();
                if (data.code === 'SILENCE') {
                    toast.warning("I couldn't hear anything.");
                    setIsProcessing(false);
                    return;
                }
            }

            if (!res.ok) throw new Error('Transcription failed');

            const data = await res.json();
            onTranscribed(data.text);
            clearBlobUrl(); // Cleanup

        } catch (error) {
            console.error(error);
            // Ignore generic fetch errors if they match Silence expectations, explicitly handled above via status codes usually
            // but here we catch network errors.
            toast.error("Failed to hear you. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    const isRecording = status === 'recording';
    const normalizedTier = userTier?.replace(/\s+/g, '') || 'Free';
    const isPremium = normalizedTier !== 'Free';

    useEffect(() => {
        console.log(`🎤 VoiceInput - Current Tier: '${userTier}' (Normalized: '${normalizedTier}') | Premium: ${isPremium}`);
    }, [userTier, normalizedTier, isPremium]);

    return (
        <button
            type="button"
            onClick={handleToggle}
            disabled={isDisabled || isProcessing}
            className={`
                p-3 rounded-full transition-all duration-300 flex items-center justify-center shadow-lg relative overflow-hidden group
                ${isRecording
                    ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                    : isPremium
                        ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 text-white hover:shadow-emerald-500/40 hover:-translate-y-0.5'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'}
                ${isProcessing ? 'opacity-70 cursor-wait' : ''}
            `}
            title={isPremium ? "Hold to Speak" : `Upgrade to Voice Mode (Current: ${userTier})`}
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
                <Mic className={`w-5 h-5 ${!isPremium && 'opacity-70'}`} />
            )}
        </button>
    );
}
