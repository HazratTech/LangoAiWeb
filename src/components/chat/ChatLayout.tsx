'use client';

import { UserButton } from '@clerk/nextjs';
import { Menu } from 'lucide-react';
import { useState } from 'react';

export default function ChatLayout({
    children,
    footer,
    sidebar,
    isOpen,
    onToggle
}: {
    children: React.ReactNode,
    footer?: React.ReactNode,
    sidebar?: React.ReactNode,
    isOpen?: boolean,
    onToggle?: (isOpen: boolean) => void
}) {
    const [internalOpen, setInternalOpen] = useState(false);

    // Controlled vs Uncontrolled mode
    const showSidebar = isOpen !== undefined ? isOpen : internalOpen;
    const setShowSidebar = (val: boolean) => {
        if (onToggle) onToggle(val);
        else setInternalOpen(val);
    };

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden relative">
            {/* Sidebar (Desktop: Static, Mobile: Absolute/Drawer) */}
            {sidebar && (
                <>
                    {/* Mobile Backdrop */}
                    {showSidebar && (
                        <div
                            className="fixed inset-0 bg-black/50 z-40 md:hidden"
                            onClick={() => setShowSidebar(false)}
                        />
                    )}
                    <aside className={`
                        w-64 bg-white border-r border-gray-200 flex flex-col z-50
                        fixed inset-y-0 left-0 transform transition-transform duration-300 md:relative md:translate-x-0
                        ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
                    `}>
                        {sidebar}
                    </aside>
                </>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 relative">
                {/* Modern AI Vibe Background */}
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <div className="absolute -top-20 -left-20 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                    <div className="absolute top-20 right-20 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                </div>

                <header className="bg-white/70 backdrop-blur-lg border-b border-white/50 p-4 flex items-center justify-between relative z-10 shadow-sm shrink-0">
                    <div className="flex items-center gap-3">
                        {/* Mobile Toggle */}
                        {sidebar && (
                            <button onClick={() => setShowSidebar(!showSidebar)} className="md:hidden p-2 -ml-2 text-gray-600">
                                <Menu className="w-6 h-6" />
                            </button>
                        )}

                        <div className="relative">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg animate-pulse-slow">
                                AI
                            </div>
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
                        </div>
                        <div>
                            <h1 className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">WiseOwl Tutor</h1>
                            <p className="text-xs text-gray-500 font-medium">Always here to help!</p>
                        </div>
                    </div>

                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-6 relative z-10 scroll-smooth">
                    {children}
                </main>

                {footer && (
                    <div className="p-4 bg-white/50 backdrop-blur-md border-t border-white/50 relative z-20 shrink-0">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
