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
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`flex items-end gap-3 mb-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
        >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg ${isUser
                ? 'bg-indigo-600 text-indigo-100 ring-2 ring-indigo-500/50'
                : 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 ring-2 ring-cyan-500/10 dark:ring-cyan-500/20 shadow-cyan-900/5 dark:shadow-cyan-900/20'
                }`}>
                {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            <div
                className={`max-w-[85%] md:max-w-[75%] p-4 md:p-5 rounded-[2rem] shadow-lg text-sm md:text-base leading-relaxed backdrop-blur-sm ${isUser
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-indigo-900/10 dark:shadow-indigo-900/30'
                    : 'bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-slate-200/50 dark:shadow-slate-900/50'
                    }`}
            >
                <div className={`prose max-w-none ${isUser ? 'prose-invert prose-p:text-white' : 'dark:prose-invert prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-strong:text-slate-900 dark:prose-strong:text-white prose-a:text-cyan-600 dark:prose-a:text-cyan-400'}`}>
                    <ReactMarkdown>{content}</ReactMarkdown>
                </div>
            </div>
        </motion.div>
    );
}
