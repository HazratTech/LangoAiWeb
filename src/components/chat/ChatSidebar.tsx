'use client';

import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import { ConversationSummary } from '@/hooks/useChat';
import { useState } from 'react';
import Image from 'next/image';
import { LANGUAGES } from '@/constants/languages';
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

export default function ChatSidebar({ conversations, activeLanguage, onSelectLanguage, onNewChat, nativeLanguage, onDelete, onClose }: ChatSidebarProps) {
    const [chatToDelete, setChatToDelete] = useState<{ lang: string, native?: string } | null>(null);

    return (
        <>
            <div className="flex flex-col h-full bg-white">
                <div className="p-4 border-b border-gray-100">
                    <button
                        onClick={() => {
                            onNewChat();
                            onClose?.();
                        }}
                        className="w-full bg-indigo-600 text-white rounded-xl py-3 font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition"
                    >
                        <Plus className="w-5 h-5" /> New Chat
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 py-2">My Chats</div>
                    {conversations.map((chat) => (
                        <div
                            key={`${chat.language}-${chat.nativeLanguage}`}
                            className={`group w-full relative p-3 rounded-xl transition-all border flex items-center gap-3 cursor-pointer
                                ${chat.language === activeLanguage && chat.nativeLanguage === nativeLanguage
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                                    : 'bg-white border-transparent hover:bg-gray-50 text-gray-600'
                                }`}
                            onClick={() => {
                                onSelectLanguage(chat.language, chat.nativeLanguage);
                                onClose?.();
                            }}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-sm
                                 ${chat.language === activeLanguage ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                                {getFlag(chat.language)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="font-bold truncate">
                                    {chat.nativeLanguage ? `${chat.nativeLanguage} → ${chat.language}` : `${chat.language} Chat`}
                                </div>
                                <div className="text-xs text-gray-400 truncate">{chat.lastMessage}</div>
                            </div>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setChatToDelete({ lang: chat.language, native: chat.nativeLanguage });
                                }}
                                className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 transition-all rounded-lg hover:bg-red-50"
                                title="Delete Chat"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}

                    {conversations.length === 0 && (
                        <div className="text-center py-10 px-4 text-gray-400 text-sm">
                            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>No chats yet. Start one!</p>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmationModal
                isOpen={!!chatToDelete}
                onClose={() => setChatToDelete(null)}
                onConfirm={() => {
                    if (chatToDelete) onDelete?.(chatToDelete.lang, chatToDelete.native);
                    setChatToDelete(null); // Close modal after confirming
                }}
                title="Delete Conversation?"
                message={`Are you sure you want to delete your ${chatToDelete?.lang} chat? All message history will be permanently removed.`}
                confirmText="Delete Chat"
                isDangerous={true}
            />
        </>
    );
}

const getFlag = (lang: string) => {
    const found = LANGUAGES.find(l => l.label === lang);
    if (found?.imagePath) {
        return <Image src={found.imagePath} alt={lang} width={24} height={18} className="object-cover rounded-sm shadow-sm" />;
    }
    if (lang === 'General') return <span className="text-xl">🌍</span>;
    return <span className="text-xl">💬</span>;
};
