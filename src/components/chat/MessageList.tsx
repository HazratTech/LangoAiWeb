'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import EmptyChatState from './EmptyChatState';
import { useChatMode } from '@/context/ChatModeContext';

interface Message {
    role: 'user' | 'system' | 'assistant';
    content: string;
    mode?: 'LEARN' | 'PRACTICE' | 'CHAT';
}

interface MessageListProps {
    messages: Message[];
    isLoading: boolean;
    activeLanguage: string;
    onStartNewChat?: () => void;
}

export default function MessageList({
    messages,
    isLoading,
    activeLanguage,
    onStartNewChat
}: MessageListProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { mode } = useChatMode();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    if (!isLoading && messages.length === 0) {
        return (
            <div className="p-4 sm:p-8">
                <EmptyChatState onStartNewChat={onStartNewChat} activeLanguage={activeLanguage} />
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6 pb-20">
            {/* Session Indicator */}
            {messages.length > 0 && (
                <div className="flex items-center justify-center my-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800">
                        Conversation with {activeLanguage || 'Tutor'}
                    </span>
                </div>
            )}

            {messages.map((msg, index) => (
                <MessageBubble
                    key={index}
                    role={msg.role}
                    content={msg.content}
                    language={activeLanguage}
                    mode={msg.mode || mode}
                />
            ))}

            {isLoading && (
                <div className="flex justify-start">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl rounded-tl-xs px-4 py-3 shadow-xs flex items-center gap-2.5">
                        <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-bounce [animation-delay:0.15s]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400 animate-bounce [animation-delay:0.3s]" />
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            Tutor is replying...
                        </span>
                    </div>
                </div>
            )}

            <div ref={messagesEndRef} />
        </div>
    );
}
