'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect, useCallback } from 'react';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth, useUser } from '@clerk/nextjs';
import { useUserStats } from './useUserStats';
import { useUpgradeModal } from '@/context/UpgradeModalContext';
import { toast } from 'sonner';

export interface Message {
    role: 'user' | 'system' | 'assistant';
    content: string;
    mode?: 'LEARN' | 'PRACTICE' | 'CHAT';
}

export interface ConversationSummary {
    language: string;
    nativeLanguage?: string;
    mode?: 'LEARN' | 'PRACTICE' | 'CHAT'; // Added mode
    lastMessage: string;
    updatedAt: string;
}

export const useChat = () => {
    const { getToken } = useAuth();
    const { user, isLoaded } = useUser();
    const { refetch: refreshStats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversations, setConversations] = useState<ConversationSummary[]>([]);
    const [activeLanguage, setActiveLanguage] = useState<string>('');
    const [activeNativeLanguage, setActiveNativeLanguage] = useState<string>('');
    // Track the mode arriving from the database to sync the UI
    const [fetchedMode, setFetchedMode] = useState<string | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isSwitching, setIsSwitching] = useState(false);

    // 0. Sync default language and Restore Session
    useEffect(() => {
        if (isLoaded && user && conversations.length > 0 && !activeLanguage) {
            const storedLang = typeof window !== 'undefined' ? localStorage.getItem('last_active_lang') : null;
            const storedNative = typeof window !== 'undefined' ? localStorage.getItem('last_active_native') : null;

            if (storedLang) {
                // Restore last active session
                setActiveLanguage(storedLang);
                setActiveNativeLanguage(storedNative || user.publicMetadata?.nativeLanguage as string || 'English');
            } else {
                // Fallback: Default to the first conversation if no session is stored
                const firstChat = conversations[0];
                setActiveLanguage(firstChat.language);
                setActiveNativeLanguage(firstChat.nativeLanguage || 'English');
            }
        }
    }, [isLoaded, user, conversations, activeLanguage]);

    // 1. Fetch List of Conversations
    const fetchConversations = useCallback(async () => {
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/chat`, {
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            if (res.ok) {
                const data = await res.json();
                setConversations(data);
            }
        } catch (e) {
            console.error(e);
        }
    }, [getToken]);

    // 2. Fetch History when activeLanguage changes
    useEffect(() => {
        const fetchHistory = async () => {
            if (!activeLanguage) return;
            try {
                setIsSwitching(true);
                const token = await getToken();
                const res = await fetch(`${API_URL}/api/chat/history?language=${activeLanguage}&nativeLanguage=${activeNativeLanguage}`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (res.ok) {
                    const data = await res.json(); // Now returns { messages, mode }
                    // Handle legacy array response just in case
                    if (Array.isArray(data)) {
                        setMessages(data);
                    } else {
                        setMessages(data.messages || []);
                        if (data.mode) setFetchedMode(data.mode); // Expose mode for UI sync
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsSwitching(false);
            }
        };
        fetchHistory();
        fetchConversations();
    }, [activeLanguage, activeNativeLanguage, getToken, fetchConversations]);

    const sendMessage = async (content: string, mode?: string) => { // Added mode param
        if (!content.trim()) return;

        const currentMode = (mode as 'LEARN' | 'PRACTICE' | 'CHAT') || 'PRACTICE';

        // Optimistic update
        const userMsg: Message = { role: 'user', content, mode: currentMode };
        setMessages((prev) => [...prev, userMsg]);
        setIsLoading(true);

        try {
            const token = await getToken();
            const response = await fetch(`${API_URL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    message: content,
                    language: activeLanguage, // Send context
                    nativeLanguage: activeNativeLanguage, // Send source context
                    mode: currentMode // Send manual mode
                }),
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                if (response.status === 402 || errData.message?.includes('Insufficient tokens') || errData.error?.includes('Insufficient tokens')) {
                    setMessages((prev) => [...prev, { role: 'system', content: 'You have reached your AI conversation limit for this period. Upgrade to Pro for unlimited interactive practice!' }]);
                    openUpgradeModal();
                    return; // Stop here, message added.
                }
                throw new Error('Failed to send message');
            }

            const data = await response.json();

            if (data.reply) {
                const aiMsg: Message = { role: 'assistant', content: data.reply, mode: currentMode };
                setMessages((prev) => [...prev, aiMsg]);
                fetchConversations(); // Refresh list to show latest msg
                refreshStats(); // Update tokens/stats

                // Low balance notification only (avoids spamming every message)
                if (data.remaining !== undefined && data.remaining <= 5 && data.remaining > 0) {
                    toast.info(`${Math.floor(data.remaining)} AI credits remaining this period.`, {
                        duration: 3000,
                        position: 'top-center'
                    });
                }
            }
        } catch (error) {
            console.error(error);
            // Only add generic error if we didn't just handle the limit error
            setMessages((prev) => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg?.content?.includes('conversation limit')) return prev;
                return [...prev, { role: 'system', content: 'Oops! Something went wrong. Try again?' }];
            });
        } finally {
            setIsLoading(false);
        }
    };

    const startNewChat = (language: string, nativeLanguage?: string) => {
        if (language === activeLanguage && (!nativeLanguage || nativeLanguage === activeNativeLanguage)) return;

        setActiveLanguage(language);
        if (nativeLanguage) setActiveNativeLanguage(nativeLanguage);

        // Persist
        if (typeof window !== 'undefined') {
            localStorage.setItem('last_active_lang', language);
            if (nativeLanguage) localStorage.setItem('last_active_native', nativeLanguage);
        }

        setMessages([]); // Clear view while loading
    };

    const deleteChat = async (language: string, nativeLanguage?: string) => {
        try {
            const token = await getToken();
            // Use undefined check to ensure we match backend logic for nativeLanguage
            const nativeParam = nativeLanguage || 'English';

            const res = await fetch(`${API_URL}/api/chat?language=${language}&nativeLanguage=${nativeParam}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });

            if (res.ok) {
                // Remove from local state immediately
                setConversations(prev => prev.filter(c =>
                    !(c.language === language && (c.nativeLanguage || 'English') === nativeParam)
                ));
                // If the deleted chat was active, clear messages
                if (activeLanguage === language && (activeNativeLanguage || 'English') === nativeParam) {
                    setActiveLanguage('');
                    setActiveNativeLanguage('');
                    setMessages([]);
                    // Clear persistence
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('last_active_lang');
                        localStorage.removeItem('last_active_native');
                    }
                }
            }
        } catch (e) {
            console.error("Failed to delete chat", e);
        }
    };

    return {
        messages,
        sendMessage,
        isLoading: isLoading || isSwitching,
        activeLanguage,
        activeNativeLanguage,
        fetchedMode, // Expose for UI sync
        conversations,
        startNewChat,
        deleteChat
    };
};
