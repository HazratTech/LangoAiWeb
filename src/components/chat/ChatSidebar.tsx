'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { Plus, MessageSquare, Trash2, X, Globe } from 'lucide-react';
import { ConversationSummary } from '@/hooks/useChat';
import { useState } from 'react';
import Image from 'next/image';
import { LANGUAGES } from '@/config/languages';
import ConfirmationModal from '@/components/ui/ConfirmationModal';

interface ChatSidebarProps {
    conversations: ConversationSummary[];
    activeLanguage: string;
    onSelectLanguage: (lang: string, nativeLang?: string) => void;
    onNewChat: () => void;
    nativeLanguage?: string;
    onDelete?: (lang: string, nativeLang?: string) => void;
    onClose?: () => void;
}

const formatPreview = (text: string) => {
    if (!text) return 'No messages yet';
    return text
        .replace(/\[\[/g, '')
        .replace(/\]\]/g, '')
        .replace(/~~/g, '')
        .replace(/\*/g, '')
        .replace(/❌/g, '')
        .replace(/✅/g, '')
        .replace(/🔊/g, '')
        .replace(/💡/g, '')
        .replace(/\s+/g, ' ')
        .trim();
};

const getFlag = (lang: string) => {
    const found = LANGUAGES.find(l => l.label === lang || l.code === lang);
    if (found?.flag) {
        return (
            <div className="w-5 h-3.5 relative overflow-hidden rounded-xs shrink-0 shadow-xs">
                <Image src={found.flag} alt={lang} fill className="object-cover" />
            </div>
        );
    }
    if (lang === 'General') return <Globe className="w-4 h-4 text-slate-400 shrink-0" />;
    return <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />;
};

export default function ChatSidebar({
    conversations,
    activeLanguage,
    onSelectLanguage,
    onNewChat,
    nativeLanguage,
    onDelete,
    onClose
}: ChatSidebarProps) {
    const [chatToDelete, setChatToDelete] = useState<{ lang: string; native?: string } | null>(null);

    return (
        <>
            <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 select-none">
                {/* Header Action */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Conversations
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {conversations.length}
                            </span>
                        </div>

                        {onClose && (
                            <button
                                onClick={onClose}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 md:hidden"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <button
                        onClick={() => {
                            onNewChat();
                            onClose?.();
                        }}
                        className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl py-2.5 px-3 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-[0.98]"
                    >
                        <Plus className="w-4 h-4" />
                        <span>New Conversation</span>
                    </button>
                </div>

                {/* Conversation List */}
                <div className="flex-1 overflow-y-auto p-2.5 space-y-1 custom-scrollbar">
                    {conversations.map((chat) => {
                        const isActive =
                            chat.language === activeLanguage && chat.nativeLanguage === nativeLanguage;

                        return (
                            <div
                                key={`${chat.language}-${chat.nativeLanguage}`}
                                onClick={() => {
                                    onSelectLanguage(chat.language, chat.nativeLanguage);
                                    onClose?.();
                                }}
                                className={`group relative p-2.5 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer border ${
                                    isActive
                                        ? 'bg-white dark:bg-slate-900 border-indigo-300 dark:border-indigo-700 shadow-xs text-slate-900 dark:text-white'
                                        : 'bg-transparent border-transparent hover:bg-white/70 dark:hover:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                }`}
                            >
                                {getFlag(chat.language)}

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                        <span className={`text-xs font-bold truncate ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`}>
                                            {chat.language}
                                        </span>
                                        {chat.nativeLanguage && (
                                            <span className="text-[9px] uppercase font-mono text-slate-400 truncate">
                                                via {chat.nativeLanguage}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate group-hover:text-slate-600 dark:group-hover:text-slate-300 mt-0.5">
                                        {formatPreview(chat.lastMessage)}
                                    </p>
                                </div>

                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setChatToDelete({ lang: chat.language, native: chat.nativeLanguage });
                                    }}
                                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all cursor-pointer shrink-0"
                                    title="Delete Conversation"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        );
                    })}

                    {conversations.length === 0 && (
                        <div className="text-center py-12 px-4 text-slate-400 space-y-2">
                            <div className="w-10 h-10 rounded-xl bg-slate-200/60 dark:bg-slate-900 mx-auto flex items-center justify-center text-slate-400">
                                <MessageSquare className="w-5 h-5" />
                            </div>
                            <p className="text-xs font-medium">No conversations yet.</p>
                            <p className="text-[10px] text-slate-400">Tap above to start practicing with the AI tutor.</p>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmationModal
                isOpen={!!chatToDelete}
                onClose={() => setChatToDelete(null)}
                onConfirm={() => {
                    if (chatToDelete) onDelete?.(chatToDelete.lang, chatToDelete.native);
                    setChatToDelete(null);
                }}
                title="Delete Conversation?"
                message={`Are you sure you want to delete your ${chatToDelete?.lang} conversation? Your chat history will be permanently deleted.`}
                confirmText="Delete Chat"
                isDangerous={true}
            />
        </>
    );
}
