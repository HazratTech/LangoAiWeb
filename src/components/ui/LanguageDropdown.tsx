'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search } from 'lucide-react';
import Image from 'next/image';
import { LANGUAGES } from '@/config/languages';

interface LanguageDropdownProps {
    selectedCode: string;
    onSelect: (code: string) => void;
    className?: string;
    align?: 'left' | 'right';
}

export default function LanguageDropdown({ selectedCode, onSelect, className = '', align = 'right' }: LanguageDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedLang = LANGUAGES.find(l => l.code === selectedCode || l.label === selectedCode) || LANGUAGES[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen) setSearch('');
    }, [isOpen]);

    const filteredLanguages = LANGUAGES.filter(lang =>
        lang.label.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) => a.label.localeCompare(b.label));

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full flex items-center justify-between gap-2.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer
                    ${isOpen
                        ? 'border-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                    }
                `}
            >
                <div className="flex items-center gap-2 min-w-0">
                    <div className="w-4 h-3 relative rounded-xs overflow-hidden shrink-0 shadow-xs">
                        <Image
                            src={selectedLang.flag || ''}
                            alt={selectedLang.label}
                            fill
                            className="object-cover"
                        />
                    </div>
                    <span className="truncate">{selectedLang.label}</span>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.12 }}
                        className={`absolute ${align === 'left' ? 'left-0' : 'right-0'} top-full mt-1.5 w-60 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 flex flex-col overflow-hidden max-h-80`}
                    >
                        {/* Search Input */}
                        <div className="p-2.5 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800">
                            <div className="relative">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search languages..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    // eslint-disable-next-line jsx-a11y/no-autofocus
                                    autoFocus
                                    className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-all placeholder:text-slate-400"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        </div>

                        <div className="p-1.5 space-y-0.5 overflow-y-auto max-h-60 [scrollbar-width:thin] [scrollbar-color:#334155_transparent] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-slate-300 dark:[&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-track]:bg-transparent">
                            {filteredLanguages.length > 0 ? (
                                filteredLanguages.map((lang) => {
                                    const isSelected = selectedCode === lang.code || selectedCode === lang.label;
                                    return (
                                        <button
                                            key={lang.code}
                                            type="button"
                                            onClick={() => {
                                                onSelect(lang.code);
                                                setIsOpen(false);
                                            }}
                                            className={`
                                                w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer text-left
                                                ${isSelected
                                                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold'
                                                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                                                }
                                            `}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div className="w-4 h-3 relative rounded-xs overflow-hidden shrink-0 shadow-xs">
                                                    <Image
                                                        src={lang.flag || ''}
                                                        alt={lang.label}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <span className="truncate">{lang.label}</span>
                                            </div>
                                            {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                                        </button>
                                    );
                                })
                            ) : (
                                <div className="text-center py-6 text-slate-400 text-xs">
                                    No language found
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
