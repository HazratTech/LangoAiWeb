'use client';

import { useState, useEffect, useCallback } from 'react';
import { API_URL, API_KEY } from '@/lib/config';
import { useAuth, useUser } from '@clerk/nextjs';

export interface Message {
    role: 'user' | 'system' | 'assistant';
    content: string;
}

export interface ConversationSummary {
    language: string;
    lastMessage: string;
    updatedAt: string;
}

export const useChat = () => {
    const { getToken } = useAuth();
    const { user, isLoaded } = useUser();
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversations, setConversations] = useState<ConversationSummary[]>([]);
    const [activeLanguage, setActiveLanguage] = useState<string>(''); // Default empty, wait for user
    const [isLoading, setIsLoading] = useState(false);
    const [isSwitching, setIsSwitching] = useState(false);

    // 0. Sync default language from user profile
    useEffect(() => {
        if (isLoaded && user) {
            const target = user.publicMetadata?.targetLanguage as string;
            // If we have a target language, use it. Otherwise 'General'.
            // Only set if activeLanguage is empty (initial load)
            if (!activeLanguage) {
                setActiveLanguage(target || 'General');
            }
        }
    }, [isLoaded, user, activeLanguage]);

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
                // If we have history but no active language set (or default), maybe set to most recent?
                // keeping it simple for now, sticking to user's target language or default.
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
                const res = await fetch(`${API_URL}/api/chat/history?language=${activeLanguage}`, {
                    headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
                });
                if (res.ok) {
                    const history = await res.json();
                    setMessages(history);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsSwitching(false);
            }
        };
        fetchHistory();
        fetchConversations(); // Also refresh list
    }, [activeLanguage, getToken, fetchConversations]);

    const sendMessage = async (content: string) => {
        if (!content.trim()) return;

        // Optimistic update
        const userMsg: Message = { role: 'user', content };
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
                    language: activeLanguage // Send context
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            const data = await response.json();

            if (data.reply) {
                const aiMsg: Message = { role: 'assistant', content: data.reply };
                setMessages((prev) => [...prev, aiMsg]);
                fetchConversations(); // Refund list to show latest msg
            }
        } catch (error) {
            console.error(error);
            setMessages((prev) => [...prev, { role: 'system', content: 'Oops! Something went wrong. Try again?' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const startNewChat = (language: string) => {
        if (language === activeLanguage) return;
        setActiveLanguage(language);
        setMessages([]); // Clear view while loading
    };

    return {
        messages,
        sendMessage,
        isLoading: isLoading || isSwitching,
        activeLanguage,
        conversations,
        startNewChat
    };
};
