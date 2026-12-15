'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useUserStats } from '@/hooks/useUserStats';

import { useState, useEffect, useRef } from 'react';
import ChatLayout from '@/components/chat/ChatLayout';
import ChatInput from '@/components/chat/ChatInput';
import MessageList from '@/components/chat/MessageList';
import ChatSidebar from '@/components/chat/ChatSidebar';
import { useChat } from '@/hooks/useChat';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import NewChatModal from '@/components/chat/NewChatModal';



import { useUpgradeModal } from '@/context/UpgradeModalContext';
import { useChatMode, ChatModeProvider } from '@/context/ChatModeContext';

function ChatContent() {
    const { messages, sendMessage, isLoading, activeLanguage, activeNativeLanguage, conversations, startNewChat, deleteChat, fetchedMode } = useChat();
    const { mode, setMode } = useChatMode();
    const { stats } = useUserStats();
    const { openUpgradeModal } = useUpgradeModal();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const lastSyncedMode = useRef<string | null>(null);

    // Sync Mode from DB
    useEffect(() => {
        if (fetchedMode && fetchedMode !== lastSyncedMode.current) {
            setMode(fetchedMode as any);
            lastSyncedMode.current = fetchedMode;
        }
    }, [fetchedMode, setMode]);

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
                showHeaderControls={!!activeLanguage}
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
                footer={activeLanguage ? (
                    <ChatInput
                        onSend={sendMessage}
                        isLoading={isLoading}
                        userTier={stats?.tier || 'Free'}
                        onUpgradeNeeded={openUpgradeModal}
                        activeLanguage={activeLanguage}
                    />
                ) : null}
            >
                <div className="relative">
                    <MessageList
                        messages={messages}
                        isLoading={isLoading}
                        activeLanguage={activeLanguage}
                        onStartNewChat={() => setIsModalOpen(true)}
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

export default function ChatPage() {
    return (
        <ChatModeProvider>
            <ChatContent />
        </ChatModeProvider>
    );
}
