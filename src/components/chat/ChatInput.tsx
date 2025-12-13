'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading: boolean;
}

export default function ChatInput({ onSend, isLoading }: ChatInputProps) {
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
        <form onSubmit={handleSubmit} className="p-4 bg-white/50 border-t border-indigo-50">
            <div className="relative flex items-end gap-2">
                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message here... (Shift+Enter for new line)"
                    disabled={isLoading}
                    rows={1}
                    className="w-full p-4 pl-6 pr-14 rounded-3xl border-2 border-indigo-100 bg-white focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all text-gray-700 placeholder-gray-400 text-lg shadow-inner resize-none min-h-[60px] max-h-[200px]"
                />
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="absolute right-2 bottom-2 p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full text-white shadow-lg disabled:opacity-50 disabled:shadow-none hover:shadow-blue-300/50 transition-all mb-1"
                >
                    {isLoading ? (
                        <Sparkles className="w-6 h-6 animate-spin" />
                    ) : (
                        <Send className="w-6 h-6" />
                    )}
                </motion.button>
            </div>
        </form>
    );
}
