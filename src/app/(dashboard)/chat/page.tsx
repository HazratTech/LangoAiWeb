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
import NewChatModal from '@/components/chat/NewChatModal';



import { useUpgradeModal } from '@/context/UpgradeModalContext';

export default function ChatPage() {
    const { messages, sendMessage, isLoading, activeLanguage, activeNativeLanguage, conversations, startNewChat, deleteChat } = useChat();
    const { stats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal(); // Use Context
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const handleNewChat = (lang: string, native?: string) => {
        startNewChat(lang, native || stats?.nativeLanguage);
        setIsModalOpen(false);
        setIsSidebarOpen(false);
    };

    return (
        <div className="h-full flex flex-col">
            <ChatLayout
                isOpen={isSidebarOpen}
                onToggle={setIsSidebarOpen}
                sidebar={
                    <ChatSidebar
                        conversations={conversations}
                        activeLanguage={activeLanguage}
                        onSelectLanguage={(lang, native) => startNewChat(lang, native)}
                        onNewChat={() => setIsModalOpen(true)}
                        nativeLanguage={activeNativeLanguage}
                        onDelete={deleteChat}
                        onClose={() => setIsSidebarOpen(false)}
                    />
                }
                footer={<ChatInput
                    onSend={sendMessage}
                    isLoading={isLoading}
                    userTier={stats?.tier || 'Free'}
                    onUpgradeNeeded={openUpgradeModal}
                    activeLanguage={activeLanguage}
                />}
            >
                <div className="relative">
                    <MessageList
                        messages={messages}
                        isLoading={isLoading}
                        activeLanguage={activeLanguage}
                    />
                </div>

                {/* New Chat Modal */}
                <AnimatePresence>
                    {isModalOpen && (
                        <NewChatModal
                            isOpen={isModalOpen}
                            onClose={() => setIsModalOpen(false)}
                            onStartChat={handleNewChat}
                            existingConversations={conversations}
                            defaultNativeLanguage={stats?.nativeLanguage || 'English'}
                        />
                    )}
                </AnimatePresence>
            </ChatLayout>
        </div>
    );
}
