'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useRef, useEffect } from 'react';
import { ArrowUp, CornerDownLeft } from 'lucide-react';
import VoiceInput from './VoiceInput';
import { useChatMode } from '@/context/ChatModeContext';

interface ChatInputProps {
    onSend: (message: string, mode?: string) => void;
    isLoading: boolean;
    userTier: string;
    onUpgradeNeeded: (props?: { title?: string; subtitle?: string }) => void;
    activeLanguage: string;
}

export default function ChatInput({
    onSend,
    isLoading,
    userTier,
    onUpgradeNeeded,
    activeLanguage
}: ChatInputProps) {
    const { mode } = useChatMode();
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const voiceStartIndex = useRef<number>(0);

    useEffect(() => {
        if (!isLoading) {
            setTimeout(() => {
                textareaRef.current?.focus();
            }, 10);
        }
    }, [isLoading]);

    useEffect(() => {
        setInput('');
        voiceStartIndex.current = 0;
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }, [activeLanguage]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
        voiceStartIndex.current = e.target.value.length;

        e.target.style.height = 'auto';
        e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            const messageToSend = input;
            const currentMode = mode;

            setInput('');
            voiceStartIndex.current = 0;

            if (textareaRef.current) {
                textareaRef.current.value = '';
                textareaRef.current.style.height = 'auto';
            }

            setTimeout(() => {
                onSend(messageToSend, currentMode);
            }, 10);
        }
    };

    const placeholderText = activeLanguage
        ? `Message your ${activeLanguage} tutor (or ask for corrections)...`
        : "Select a conversation to begin...";

    return (
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto w-full">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all p-3 space-y-2">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholderText}
                    disabled={isLoading || !activeLanguage}
                    rows={1}
                    className="w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-sm md:text-[15px] resize-none min-h-[44px] max-h-[180px] leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
                />

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                            {mode} Mode
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <VoiceInput
                            onInputUpdate={(text, isFinal) => {
                                setInput((prev) => {
                                    const prefix = prev.substring(0, voiceStartIndex.current);
                                    const spacer =
                                        prefix.length > 0 && !prefix.endsWith(' ') && !prefix.endsWith('\n')
                                            ? ' '
                                            : '';
                                    return prefix + spacer + text;
                                });
                            }}
                            onListeningStateChange={(isListening) => {
                                if (isListening) {
                                    voiceStartIndex.current = input.length;
                                }
                            }}
                            onAutoSend={() => {
                                const event = { preventDefault: () => {} } as React.FormEvent;
                                handleSubmit(event);
                            }}
                            isDisabled={isLoading}
                            activeLanguage={activeLanguage}
                        />

                        <button
                            type="submit"
                            disabled={isLoading || !input.trim() || !activeLanguage}
                            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed shrink-0 shadow-xs active:scale-95"
                            title="Send message [Enter]"
                        >
                            <ArrowUp className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="text-center mt-2">
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    Press <kbd className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[10px] font-mono">Enter</kbd> to send, <kbd className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[10px] font-mono">Shift + Enter</kbd> for new line
                </span>
            </div>
        </form>
    );
}
