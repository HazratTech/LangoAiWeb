'use client';

import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { User, Sparkles } from 'lucide-react';

interface MessageBubbleProps {
    role: 'user' | 'system' | 'assistant';
    content: string;
}

export default function MessageBubble({ role, content }: MessageBubbleProps) {
    const isUser = role === 'user';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`flex items-end gap-3 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
        >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${isUser ? 'bg-indigo-100 text-indigo-600' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'}`}>
                {isUser ? <User className="w-5 h-5" /> : <Sparkles className="w-4 h-4" />}
            </div>

            <div
                className={`max-w-[80%] p-4 rounded-3xl shadow-sm text-sm md:text-base leading-relaxed ${isUser
                    ? 'bg-indigo-600 text-white rounded-br-none'
                    : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
                    }`}
            >
                <ReactMarkdown>{content}</ReactMarkdown>
            </div>
        </motion.div>
    );
}
