import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search } from 'lucide-react';
import Image from 'next/image';
import { LANGUAGES } from '@/constants/languages';

interface LanguageDropdownProps {
    selectedCode: string; // The language CODE (e.g. 'Spanish')
    onSelect: (code: string) => void;
}

export default function LanguageDropdown({ selectedCode, onSelect }: LanguageDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedLang = LANGUAGES.find(l => l.code === selectedCode) || LANGUAGES[0];

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Reset search when opening
    useEffect(() => {
        if (isOpen) setSearch('');
    }, [isOpen]);

    const filteredLanguages = LANGUAGES.filter(lang =>
        lang.label.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) => a.label.localeCompare(b.label));

    return (
        <div className="relative w-full" ref={containerRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full flex items-center justify-between px-4 py-3 rounded-2xl border-2 transition-all
                    ${isOpen ? 'border-indigo-500 ring-2 ring-indigo-100 dark:ring-indigo-500/20' : 'border-gray-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-500/50'}
                    bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100
                `}
            >
                <div className="flex items-center gap-3">
                    <div className="w-6 h-4 relative shadow-sm rounded-sm overflow-hidden flex-shrink-0">
                        <Image
                            src={selectedLang.imagePath || ''}
                            alt={selectedLang.label}
                            fill
                            className="object-cover"
                        />
                    </div>
                    <span className="font-bold">{selectedLang.label}</span>
                </div>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-xl z-50 max-h-80 flex flex-col overflow-hidden"
                    >
                        {/* Search Input */}
                        <div className="p-3 bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 sticky top-0 z-10">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search language..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    // eslint-disable-next-line jsx-a11y/no-autofocus
                                    autoFocus
                                    className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium text-gray-900 dark:text-white outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 transition-all placeholder:text-gray-400 dark:placeholder:text-slate-500"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        </div>

                        <div className="p-2 space-y-1 overflow-y-auto custom-scrollbar">
                            {filteredLanguages.length > 0 ? (
                                filteredLanguages.map((lang) => (
                                    <button
                                        key={lang.code}
                                        onClick={() => {
                                            onSelect(lang.code);
                                            setIsOpen(false);
                                        }}
                                        className={`
                                        w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors
                                        ${selectedCode === lang.code ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300' : 'hover:bg-gray-50 dark:hover:bg-slate-700/50 text-gray-700 dark:text-gray-200'}
                                    `}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-4 relative shadow-sm rounded-sm overflow-hidden flex-shrink-0">
                                                <Image
                                                    src={lang.imagePath || ''}
                                                    alt={lang.label}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                            <span className="font-medium text-sm">{lang.label}</span>
                                        </div>
                                        {selectedCode === lang.code && <Check className="w-4 h-4 text-indigo-600" />}
                                    </button>
                                ))
                            ) : (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    No languages found
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
