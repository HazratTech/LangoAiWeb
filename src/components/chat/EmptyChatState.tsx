'use client';

import { motion } from 'framer-motion';
import { Sparkles, MessageCircle, Globe } from 'lucide-react';

interface EmptyChatStateProps {
    onStartNewChat?: () => void;
    activeLanguage?: string;
}

export default function EmptyChatState({ onStartNewChat, activeLanguage }: EmptyChatStateProps) {
    const isChatActive = !!activeLanguage;

    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center p-8 relative overflow-hidden">
            {/* Ambient Background Elements */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-[100px] animate-pulse delay-1000" />
            </div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10"
            >
                {/* Main Floating Icon */}
                <motion.div
                    animate={{ y: [0, -15, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="relative w-32 h-32 mx-auto mb-8 cursor-default group"
                >
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-cyan-500 rounded-3xl opacity-20 blur-xl group-hover:opacity-30 transition-opacity duration-500" />
                    <div className="relative w-full h-full bg-slate-900/5 backdrop-blur-sm border border-slate-200 dark:border-white/10 rounded-3xl flex items-center justify-center shadow-2xl">
                        {isChatActive ? (
                            <MessageCircle className="w-16 h-16 text-emerald-500 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-500" />
                        ) : (
                            <Globe className="w-16 h-16 text-indigo-500 dark:text-indigo-400 group-hover:rotate-12 transition-transform duration-500" />
                        )}
                    </div>
                </motion.div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
                    {isChatActive ? `Start Speaking ${activeLanguage}!` : "Start Your Language Journey"}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-8 text-lg leading-relaxed">
                    {isChatActive
                        ? "The stage is set. Type a message or use voice to say hello."
                        : "Select a conversation from the sidebar or start a new chat to begin your immersion."
                    }
                </p>

                {(!isChatActive && onStartNewChat) && (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onStartNewChat}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-full shadow-lg shadow-indigo-600/25 flex items-center gap-2 mx-auto transition-colors"
                    >
                        <MessageCircle className="w-5 h-5" />
                        Start New Chat
                    </motion.button>
                )}
            </motion.div>
        </div>
    );
}
