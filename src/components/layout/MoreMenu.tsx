'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { MoreHorizontal, Settings, HelpCircle, LogOut } from 'lucide-react';
import { useClerk } from '@clerk/nextjs';

export default function MoreMenu({ className, onNavClick }: { className?: string, onNavClick?: () => void }) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const { signOut } = useClerk();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleLinkClick = () => {
        setIsOpen(false);
        onNavClick?.();
    };

    return (
        <div className={`relative ${className}`} ref={menuRef}>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm w-full
                    ${isOpen ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}
                `}
            >
                <MoreHorizontal className={`w-5 h-5 transition-colors ${isOpen ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-300'}`} />
                <span>More</span>
            </button>

            {/* Popup Menu */}
            {isOpen && (
                <div className="absolute left-0 bottom-full mb-2 w-48 bg-slate-900 border border-slate-700/50 rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                    <div className="p-1.5 space-y-0.5">
                        <Link
                            href="/settings/profile"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                            onClick={handleLinkClick}
                        >
                            <Settings className="w-4 h-4 text-indigo-400" />
                            Settings
                        </Link>
                        <Link
                            href="/help"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                            onClick={handleLinkClick}
                        >
                            <HelpCircle className="w-4 h-4 text-emerald-400" />
                            Help
                        </Link>
                        <div className="h-px bg-slate-800 my-1 mx-2" />
                        <button
                            onClick={() => signOut()}
                            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/10 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            Log Out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
