'use client';

import { useRef } from 'react';
import { toast } from 'sonner';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth } from '@clerk/nextjs';
import { useUserStats } from '@/hooks/useUserStats';
import { getLanguageConfig } from '@/config/languages';

interface TTSButtonProps {
    text: string;
    language: string;
    children?: React.ReactNode;
    className?: string;
    onPlayStateChange?: (isPlaying: boolean) => void;
}

// Global Cache (In-Memory for session)
// Using a global variable outside component ensures cache persists across component unmounts/remounts
const globalAudioCache = new Map<string, string>();

export default function TTSButton({ text, language, children, className, onPlayStateChange }: TTSButtonProps) {
    const { getToken } = useAuth();
    const { stats } = useUserStats();

    const hasProAudio = stats?.tier === 'Tier2'; // Pro Power only
    const config = getLanguageConfig(language);
    // Quality Override: If sentence is > 2 words, use API (OpenAI/ElevenLabs) for better flow
    const isLongText = text.trim().split(/\s+/).length > 2;

    // Switch Strategy:
    // 1. Pro Users -> ALWAYS use API (ElevenLabs Premium)
    // 2. Long Text -> Use API (OpenAI Bridge) for better quality
    // 3. Free + Short -> Use Browser, unless language requires API
    const shouldUseAPI = hasProAudio || config.ttsProvider === 'openai' || isLongText;

    const handleClick = async (e: React.MouseEvent) => {
        e.stopPropagation();

        // Function to play Browser TTS (Fallback/Default)
        const playBrowserTTS = () => {
            const u = new SpeechSynthesisUtterance(text);
            const config = getLanguageConfig(language);
            u.lang = config.locale;

            // Smart Voice Selection
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v =>
                v.lang === u.lang && (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Premium'))
            );
            if (preferredVoice) u.voice = preferredVoice;

            u.rate = 0.6; // Slower for clarity (matched to Lesson TTS)
            u.pitch = 1.0;

            u.onstart = () => onPlayStateChange?.(true);
            u.onend = () => onPlayStateChange?.(false);
            u.onerror = () => onPlayStateChange?.(false);

            window.speechSynthesis.speak(u);
            toast.success(`🔊 Pronouncing...`, { duration: 1000, position: 'bottom-center' });
        };

        // API TTS Logic
        if (shouldUseAPI) {
            // 1. Check Cache
            if (globalAudioCache.has(text)) {
                const audioUrl = globalAudioCache.get(text);
                if (audioUrl) {
                    const audio = new Audio(audioUrl);
                    audio.onplay = () => onPlayStateChange?.(true);
                    audio.onended = () => onPlayStateChange?.(false);
                    audio.play();
                    toast.success(`🔊 Pronouncing (HD)...`, { duration: 1000, position: 'bottom-center' });
                    return;
                }
            }

            // 2. Fetch API
            toast.promise(
                fetch(`${API_URL}/api/audio/speak`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${await getToken()}`,
                        'x-api-key': API_KEY
                    },
                    body: JSON.stringify({ text, language: language })
                }).then(async (res) => {
                    if (res.status === 403) throw new Error('UPGRADE_REQUIRED');
                    if (res.status === 404) throw new Error('FALLBACK'); // Clean fallback
                    if (!res.ok) throw new Error('TTS Failed');

                    const blob = await res.blob();
                    const audioUrl = URL.createObjectURL(blob);

                    // Save to Cache
                    globalAudioCache.set(text, audioUrl);

                    const audio = new Audio(audioUrl);
                    audio.onplay = () => onPlayStateChange?.(true);
                    audio.onended = () => onPlayStateChange?.(false);
                    audio.play();
                    return 'Playing HD...';
                }),
                {
                    loading: 'Loading Audio...',
                    success: '🔊 Playing HD...',
                    error: (err) => {
                        playBrowserTTS(); // Always fallback

                        // If it's just a 404 (Not Found in Cache & Not Pro), don't show scary error
                        if (err.message === 'FALLBACK') return 'Playing Standard Audio';

                        if (err.message === 'UPGRADE_REQUIRED') return 'HD Audio is for Premium Users';
                        return 'Falling back to Standard Audio';
                    }
                }
            );
        } else {
            // Default / Free User
            playBrowserTTS();
        }
    };

    return (
        <button
            onClick={handleClick}
            className={className || "p-2 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 hover:scale-105 transition-all cursor-pointer group"}
            title={!hasProAudio ? "Upgrade for HD Audio" : "Click to pronounce"}
            aria-label="Pronounce word"
        >
            {children || (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5"
                >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
            )}
        </button>
    );
}
