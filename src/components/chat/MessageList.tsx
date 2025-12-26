'use client';

import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import { Sparkles } from 'lucide-react';
import EmptyChatState from './EmptyChatState';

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

import { useChatMode } from '@/context/ChatModeContext';

export default function MessageList({ messages, isLoading, activeLanguage, onStartNewChat }: MessageListProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const { mode } = useChatMode();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {!isLoading && messages.length === 0 && (
                <EmptyChatState onStartNewChat={onStartNewChat} activeLanguage={activeLanguage} />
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
