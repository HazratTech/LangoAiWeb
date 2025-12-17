'use client';

import { useRef } from 'react';
import { toast } from 'sonner';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth } from '@clerk/nextjs';
import { useUserStats } from '@/hooks/useUserStats';

interface TTSButtonProps {
    text: string;
    language: string;
    children?: React.ReactNode;
    className?: string;
}

// Global Cache (In-Memory for session)
// Using a global variable outside component ensures cache persists across component unmounts/remounts
const globalAudioCache = new Map<string, string>();

export default function TTSButton({ text, language, children, className }: TTSButtonProps) {
    const { getToken } = useAuth();
    const { stats } = useUserStats();

    // Logic Variables
    const hasProAudio = stats?.tier === 'Tier2'; // Pro Power only
    // We now attempt to use the API for ALL languages because:
    // 1. Pro users want ElevenLabs for everything (French, Spanish, etc.)
    // 2. Free users should benefit from Shared Cache (if a Pro user generated it)
    // The Server handles the fallback (returns 404 if not found & not Pro), which triggers playBrowserTTS()
    const shouldUseAPI = true;

    const handleClick = async (e: React.MouseEvent) => {
        e.stopPropagation();

        // Function to play Browser TTS (Fallback/Default)
        const playBrowserTTS = () => {
            const u = new SpeechSynthesisUtterance(text);
            // Simple mapping for browser TTS
            if (language === 'Spanish') u.lang = 'es-ES';
            else if (language === 'French') u.lang = 'fr-FR';
            else if (language === 'German') u.lang = 'de-DE';
            else if (language === 'Japanese') u.lang = 'ja-JP';
            else if (language === 'Korean') u.lang = 'ko-KR';
            else if (language === 'Chinese') u.lang = 'zh-CN';
            else if (language === 'Arabic') u.lang = 'ar-SA';
            else if (language === 'Urdu') u.lang = 'ur-PK';
            else if (language === 'Bengali') u.lang = 'bn-BD';
            else if (language === 'Hindi') u.lang = 'hi-IN';
            else if (language === 'Farsi') u.lang = 'fa-IR';
            else if (language === 'Russian') u.lang = 'ru-RU';
            else if (language === 'Italian') u.lang = 'it-IT';
            else if (language === 'Portuguese') u.lang = 'pt-BR';
            else if (language === 'Indonesian') u.lang = 'id-ID';
            else if (language === 'Turkish') u.lang = 'tr-TR';
            else u.lang = 'en-US'; // Default to English if unknown

            // Smart Voice Selection
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v =>
                v.lang === u.lang && (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Premium'))
            );
            if (preferredVoice) u.voice = preferredVoice;

            u.rate = 0.6; // Slower for clarity (matched to Lesson TTS)
            u.pitch = 1.0;
            window.speechSynthesis.speak(u);
            toast.success(`🔊 Pronouncing...`, { duration: 1000, position: 'bottom-center' });
        };

        // API TTS Logic
        if (shouldUseAPI) {
            // 1. Check Cache
            if (globalAudioCache.has(text)) {
                const audioUrl = globalAudioCache.get(text);
                if (audioUrl) {
                    new Audio(audioUrl).play();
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

                    new Audio(audioUrl).play();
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
                        return 'HD Failed, playing Standard';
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
