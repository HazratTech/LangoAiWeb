'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

type ChatMode = 'LEARN' | 'PRACTICE' | 'CHAT';

interface ChatModeContextType {
    mode: ChatMode;
    setMode: (mode: ChatMode) => void;
}

const ChatModeContext = createContext<ChatModeContextType | undefined>(undefined);

export function ChatModeProvider({ children }: { children: React.ReactNode }) {
    const [mode, setModeState] = useState<ChatMode>('PRACTICE');

    // Load from LocalStorage on mount
    useEffect(() => {
        const saved = localStorage.getItem('preferred_chat_mode');
        if (saved && ['LEARN', 'PRACTICE', 'CHAT'].includes(saved)) {
            setModeState(saved as ChatMode);
        }
    }, []);

    const setMode = (newMode: ChatMode) => {
        setModeState(newMode);
        localStorage.setItem('preferred_chat_mode', newMode);
    };

    return (
        <ChatModeContext.Provider value={{ mode, setMode }}>
            {children}
        </ChatModeContext.Provider>
    );
}

export function useChatMode() {
    const context = useContext(ChatModeContext);
    if (context === undefined) {
        throw new Error('useChatMode must be used within a ChatModeProvider');
    }
    return context;
}
