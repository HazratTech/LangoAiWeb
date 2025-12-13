'use client';

import { Plus, MessageSquare } from 'lucide-react';
import { ConversationSummary } from '@/hooks/useChat';

interface ChatSidebarProps {
    conversations: ConversationSummary[];
    activeLanguage: string;
    onSelectLanguage: (lang: string, nativeLang?: string) => void;
    onNewChat: () => void;
    nativeLanguage?: string;
}

export default function ChatSidebar({ conversations, activeLanguage, onSelectLanguage, onNewChat, nativeLanguage }: ChatSidebarProps) {
    return (
        <div className="flex flex-col h-full bg-white">
            <div className="p-4 border-b border-gray-100">
                <button
                    onClick={onNewChat}
                    className="w-full bg-indigo-600 text-white rounded-xl py-3 font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition"
                >
                    <Plus className="w-5 h-5" /> New Chat
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                <div className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 py-2">My Chats</div>
                {conversations.map((chat) => (
                    <button
                        key={chat.language}
                        onClick={() => onSelectLanguage(chat.language, chat.nativeLanguage)}
                        className={`w-full text-left p-3 rounded-xl transition-all border flex items-center gap-3
                            ${chat.language === activeLanguage
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                                : 'bg-white border-transparent hover:bg-gray-50 text-gray-600'
                            }`}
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
                    </button>
                ))}

                {conversations.length === 0 && (
                    <div className="text-center p-4 text-gray-400 text-sm">
                        No chats yet. Start one!
                    </div>
                )}
            </div>
        </div>
    );
}

const getFlag = (lang: string) => {
    const map: Record<string, string> = {
        'Spanish': '🇪🇸',
        'French': '🇫🇷',
        'Japanese': '🇯🇵',
        'German': '🇩🇪',
        'Italian': '🇮🇹',
        'General': '🌍',
        'English': '🇺🇸'
    };
    return map[lang] || '💬';
};
