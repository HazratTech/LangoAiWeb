'use client';

import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { Sparkles } from 'lucide-react';

interface Message {
    role: 'user' | 'system' | 'assistant';
    content: string;
}

interface MessageListProps {
    messages: Message[];
    isLoading: boolean;
    activeLanguage: string;
}

export default function MessageList({ messages, isLoading, activeLanguage }: MessageListProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-[50vh] text-center text-slate-500 opacity-50">
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4 animate-pulse">
                        <Sparkles className="w-10 h-10 text-indigo-500" />
                    </div>
                    <p className="text-xl font-medium text-slate-400">Initializing Neural Link...</p>
                </div>
            )}

            {messages.map((msg, index) => (
                <MessageBubble
                    key={index}
                    role={msg.role}
                    content={msg.content}
                    language={activeLanguage}
                />
            ))}

            {isLoading && (
                <div className="flex justify-start mb-4 animate-pulse">
                    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce"></div>
                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-100"></div>
                        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce delay-200"></div>
                        <span className="text-xs text-cyan-500 font-mono ml-2 uppercase">Processing</span>
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>
    );
}
