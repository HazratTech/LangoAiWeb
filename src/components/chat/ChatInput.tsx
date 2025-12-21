'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import VoiceInput from './VoiceInput';

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading: boolean;
    userTier: string;
    onUpgradeNeeded: (props?: { title?: string; subtitle?: string }) => void;
    activeLanguage: string;
}

export default function ChatInput({ onSend, isLoading, userTier, onUpgradeNeeded, activeLanguage }: ChatInputProps) {
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-focus on mount and when loading finishes
    useEffect(() => {
        if (!isLoading) {
            setTimeout(() => {
                textareaRef.current?.focus();
            }, 10);
        }
    }, [isLoading]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
        // Auto-resize
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSend(input);
            setInput('');
            // Reset height
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-0"> {/* Padding managed by footer container */}
            <div className="relative flex items-end gap-3 max-w-4xl mx-auto">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    placeholder="Message AI Tutor..."
                    disabled={isLoading}
                    rows={1}
                    className="w-full py-2.5 pl-4 pr-24 rounded-[1.25rem] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 text-[15px] shadow-xl shadow-slate-200/50 dark:shadow-none resize-none min-h-[44px] max-h-[140px] backdrop-blur-md leading-relaxed"
                />
                <div className="absolute right-[52px] bottom-[5px] z-10">
                    <VoiceInput
                        onTranscribed={(text) => onSend(text)}
                        userTier={userTier}
                        onUpgradeNeeded={onUpgradeNeeded}
                        isDisabled={isLoading}
                        activeLanguage={activeLanguage}
                    />
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 bottom-[5px] p-2 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full text-white shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:shadow-none hover:shadow-indigo-500/40 transition-all"
                >
                    {isLoading ? (
                        <Sparkles className="w-4 h-4 animate-spin" />
                    ) : (
                        <Send className="w-4 h-4" />
                    )}
                </motion.button>
            </div>
            <div className="text-center mt-2 pb-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">AI may produce inaccurate information about people, places, or facts.</span>
            </div>
        </form>
    );
}
