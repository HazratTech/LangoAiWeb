'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState } from 'react';
import { toast } from 'sonner';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth } from '@clerk/nextjs';
import { getLanguageConfig } from '@/config/languages';

interface TTSButtonProps {
    text: string;
    language: string;
    children?: React.ReactNode;
    className?: string;
    onPlayStateChange?: (isPlaying: boolean) => void;
}

// Global In-Memory Blob Cache (persists during active session across page navigation)
const globalAudioCache = new Map<string, string>();

export default function TTSButton({ text, language, children, className, onPlayStateChange }: TTSButtonProps) {
    const { getToken } = useAuth();
    const [isPlaying, setIsPlaying] = useState(false);
    const config = getLanguageConfig(language);

    const setPlayState = (playing: boolean) => {
        setIsPlaying(playing);
        onPlayStateChange?.(playing);
    };

    const handleClick = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isPlaying || !text?.trim()) return;

        const normalizedText = text.trim();
        const cacheKey = `${language || 'default'}:${normalizedText}`;

        // 1. Session Memory Cache Hit -> Instant Playback
        if (globalAudioCache.has(cacheKey)) {
            const cachedUrl = globalAudioCache.get(cacheKey)!;
            const audio = new Audio(cachedUrl);
            setPlayState(true);
            audio.onended = () => setPlayState(false);
            audio.onerror = () => setPlayState(false);
            audio.play().catch(() => setPlayState(false));
            return;
        }

        // 2. Browser Speech Synthesis Fallback (Used ONLY for Latin-alphabet languages if network is down)
        const playBrowserFallback = () => {
            if (typeof window === 'undefined' || !window.speechSynthesis) {
                setPlayState(false);
                return;
            }
            try {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(normalizedText);
                u.lang = config.locale || 'en-US';

                const voices = window.speechSynthesis.getVoices();
                const preferredVoice = voices.find(v =>
                    v.lang === u.lang && (v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Natural'))
                );
                if (preferredVoice) u.voice = preferredVoice;

                u.rate = 0.85;
                u.onstart = () => setPlayState(true);
                u.onend = () => setPlayState(false);
                u.onerror = () => setPlayState(false);
                window.speechSynthesis.speak(u);
            } catch {
                setPlayState(false);
            }
        };

        // 3. Request Studio-Grade Neural Pronunciation from Langos Server
        setPlayState(true);

        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/audio/speak`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ text: normalizedText, language })
            });

            if (!res.ok) {
                throw new Error(`TTS server responded with ${res.status}`);
            }

            const blob = await res.blob();
            const audioUrl = URL.createObjectURL(blob);
            globalAudioCache.set(cacheKey, audioUrl);

            const audio = new Audio(audioUrl);
            audio.onended = () => setPlayState(false);
            audio.onerror = () => setPlayState(false);
            await audio.play();
        } catch (err: any) {
            console.warn('[TTS] Neural synthesis fetch failed, evaluating fallback:', err?.message || err);

            // NEVER fallback to browser for Asian / Middle Eastern / non-Latin scripts (Arabic, Urdu, Bengali, Hindi, etc.)
            // Browser voices are absent on client devices and will speak non-Latin letters with American phonetics or drop to silence.
            if (!config.isNonLatin) {
                playBrowserFallback();
            } else {
                setPlayState(false);
                toast.error('Pronunciation audio temporarily unavailable. Please retry in a moment.', {
                    duration: 2500
                });
            }
        }
    };

    return (
        <button
            onClick={handleClick}
            disabled={isPlaying}
            className={className || "p-2 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 hover:scale-105 transition-all cursor-pointer group disabled:opacity-75"}
            title={isPlaying ? "Playing pronunciation..." : "Click to pronounce"}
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
                    className={`w-5 h-5 transition-transform ${isPlaying ? 'scale-110 text-indigo-500 animate-pulse' : ''}`}
                >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
            )}
        </button>
    );
}
