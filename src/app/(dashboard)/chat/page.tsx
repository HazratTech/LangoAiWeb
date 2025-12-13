'use client';

import { useUserStats } from '@/hooks/useUserStats';

import { useState, useEffect } from 'react';
import ChatLayout from '@/components/chat/ChatLayout';
import ChatInput from '@/components/chat/ChatInput';
import MessageList from '@/components/chat/MessageList';
import ChatSidebar from '@/components/chat/ChatSidebar';
import { useChat } from '@/hooks/useChat';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { LANGUAGES as SUPPORTED_LANGUAGES } from '@/constants/languages';

const ModalPortal = ({ children }: { children: React.ReactNode }) => {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;
    return createPortal(children, document.body);
};

export default function ChatPage() {
    const { messages, sendMessage, isLoading, activeLanguage, conversations, startNewChat } = useChat();
    const { stats } = useUserStats();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleNewChat = (lang: string, native?: string) => {
        startNewChat(lang, native || stats?.nativeLanguage);
        setIsModalOpen(false);
    };

    return (
        <div className="h-full flex flex-col">
            <ChatLayout
                sidebar={
                    <ChatSidebar
                        conversations={conversations}
                        activeLanguage={activeLanguage}
                        onSelectLanguage={(lang, native) => startNewChat(lang, native)}
                        onNewChat={() => setIsModalOpen(true)}
                        nativeLanguage={stats?.nativeLanguage}
                    />
                }
                footer={<ChatInput onSend={sendMessage} isLoading={isLoading} />}
            >
                <div className="relative">
                    <MessageList messages={messages} isLoading={isLoading} />
                </div>

                {/* New Chat Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <ModalPortal>
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setIsModalOpen(false)}
                                className="fixed inset-0 bg-black/50 z-[100] backdrop-blur-sm"
                            />
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-3xl p-6 w-full max-w-md z-[101] shadow-2xl overflow-y-auto max-h-[80vh]"
                            >
                                <h2 className="text-2xl font-black text-gray-800 mb-4">Start New Chat</h2>
                                <p className="text-gray-500 mb-6">Which language would you like to practice today?</p>
                                <div className="grid grid-cols-2 gap-3">
                                    {SUPPORTED_LANGUAGES.map(lang => (
                                        <button
                                            key={lang.code}
                                            onClick={() => handleNewChat(lang.label, stats?.nativeLanguage)}
                                            disabled={conversations.some(c => c.language === lang.label)}
                                            className="p-4 rounded-xl border-2 border-gray-100 hover:border-indigo-500 hover:bg-indigo-50 font-bold text-gray-700 transition-all text-left relative flex items-center gap-2"
                                        >
                                            <span className="text-2xl">{lang.flag}</span>
                                            <span>{lang.label}</span>
                                            {conversations.some(c => c.language === lang.label) && <span className="absolute top-2 right-2 text-[10px] text-indigo-500 font-extrabold uppercase tracking-tighter">RESUME</span>}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="mt-6 w-full py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-xl">Cancel</button>
                            </motion.div>
                        </ModalPortal>
                    )}
                </AnimatePresence>
            </ChatLayout>
        </div>
    );
}
