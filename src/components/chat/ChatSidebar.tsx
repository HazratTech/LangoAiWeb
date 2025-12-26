'use client';

import { Plus, MessageSquare, Trash2 } from 'lucide-react';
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
    if (!text) return '';
    return text
        .replace(/\[\[/g, '')
        .replace(/\]\]/g, '')
        .replace(/~~/g, '')
        .replace(/\*/g, '')
        .replace(/❌/g, '')
        .replace(/✅/g, '')
        .replace(/🔊/g, '')
        .replace(/💡/g, '')
        .replace(/\s+/g, ' ') // Collapse multiple spaces
        .trim();
};

export default function ChatSidebar({ conversations, activeLanguage, onSelectLanguage, onNewChat, nativeLanguage, onDelete, onClose }: ChatSidebarProps) {
    const [chatToDelete, setChatToDelete] = useState<{ lang: string, native?: string } | null>(null);

    return (
        <>
            <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900/50 transition-colors duration-300">
                <div className="p-4 border-b border-slate-200 dark:border-white/5">
                    <button
                        onClick={() => {
                            onNewChat();
                            onClose?.();
                        }}
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl py-3 font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-900/20 active:scale-95 border border-transparent dark:border-white/10"
                    >
                        <Plus className="w-5 h-5" /> New Chat
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-3 py-2">My Chats</div>
                    {conversations.map((chat) => (
                        <div
                            key={`${chat.language}-${chat.nativeLanguage}`}
                            className={`group w-full relative p-3 rounded-xl transition-all border flex items-center gap-3 cursor-pointer
                                ${chat.language === activeLanguage && chat.nativeLanguage === nativeLanguage
                                    ? 'bg-indigo-600/10 dark:bg-indigo-600/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 shadow-lg shadow-indigo-900/5 dark:shadow-indigo-900/10'
                                    : 'bg-transparent border-transparent hover:bg-slate-200 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                }`}
                            onClick={() => {
                                onSelectLanguage(chat.language, chat.nativeLanguage);
                                onClose?.();
                            }}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-inner ring-1
                                 ${chat.language === activeLanguage ? 'bg-white dark:bg-slate-800 ring-indigo-500/50' : 'bg-slate-200 dark:bg-slate-800 ring-black/5 dark:ring-white/5'}`}>
                                {getFlag(chat.language)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className={`font-bold truncate ${chat.language === activeLanguage ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                                    {chat.nativeLanguage ? `${chat.nativeLanguage} → ${chat.language}` : `${chat.language} Chat`}
                                </div>
                                <div className="text-xs text-slate-500 truncate group-hover:text-slate-800 dark:group-hover:text-slate-400 transition-colors">
                                    {formatPreview(chat.lastMessage)}
                                </div>
                            </div>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setChatToDelete({ lang: chat.language, native: chat.nativeLanguage });
                                }}
                                className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-red-400 transition-all rounded-lg hover:bg-red-500/10"
                                title="Delete Chat"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    ))}

                    {conversations.length === 0 && (
                        <div className="text-center py-10 px-4 text-slate-600 dark:text-slate-600 text-sm">
                            <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800/50 mx-auto mb-4 flex items-center justify-center">
                                <MessageSquare className="w-6 h-6 opacity-50" />
                            </div>
                            <p>No active chats.</p>
                            <p className="text-xs mt-1 opacity-70">Start a new one above!</p>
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
                title="Delete Neural Link?"
                message={`Are you sure you want to delete your ${chatToDelete?.lang} chat? All message data will be purged from the archives.`}
                confirmText="Terminate Link"
                isDangerous={true}
            />
        </>
    );
}

const getFlag = (lang: string) => {
    const found = LANGUAGES.find(l => l.label === lang);
    if (found?.flag) {
        return <Image src={found.flag} alt={lang} width={24} height={18} className="object-cover rounded-sm shadow-sm" />;
    }
    if (lang === 'General') return <span className="text-xl grayscale opacity-80">🌍</span>;
    return <span className="text-xl grayscale opacity-80">💬</span>;
};
