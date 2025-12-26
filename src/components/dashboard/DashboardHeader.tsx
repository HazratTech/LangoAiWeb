'use client';

import { motion } from 'framer-motion';
import { Sun, Moon, Sparkles, Gift, ArrowRight, Zap } from 'lucide-react';
import Image from 'next/image';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import { startTransition, useState, useEffect } from 'react';

interface DashboardHeaderProps {
    user: any;
    stats: any;
    selectedLanguage: string;
    onLanguageSelect: (code: string) => void;
    onClaim: () => void;
}

export default function DashboardHeader({ user, stats, selectedLanguage, onLanguageSelect, onClaim }: DashboardHeaderProps) {
    const [greeting, setGreeting] = useState('');
    const [Icon, setIcon] = useState<any>(Sun);

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) {
            setGreeting('Good Morning');
            setIcon(Sun);
        } else if (hour < 18) {
            setGreeting('Good Afternoon');
            setIcon(Sun);
        } else {
            setGreeting('Good Evening');
            setIcon(Moon);
        }
    }, []);

    const isClaimAvailable = !stats?.lastDailyClaim || new Date(stats.lastDailyClaim).toDateString() !== new Date().toDateString();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-30 rounded-[2.5rem] overflow-hidden bg-slate-900 border border-white/5 shadow-2xl shadow-indigo-500/10 group"
        >
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Dark Mesh Gradient */}
                <div className="absolute inset-0 bg-slate-900" />
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-indigo-500/20 via-purple-500/5 to-transparent rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-cyan-500/10 via-blue-500/5 to-transparent rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-[0.03]" />
            </div>

            <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center md:items-end justify-between gap-8 md:gap-12">

                {/* Left: Greeting & Status */}
                <div className="flex-1 w-full text-center md:text-left space-y-6">
                    {/* Top Bar: Status & Lang */}
                    <div className="flex items-center justify-center md:justify-start gap-4 mb-2">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-md">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">Mission Control</span>
                        </div>

                        {/* Mobile Language Selector (Hidden on desktop if needed, or adjust layout) */}
                        <div className="md:hidden block">
                            <LanguageDropdown selectedCode={selectedLanguage} onSelect={onLanguageSelect} />
                        </div>
                    </div>

                    <div>
                        <motion.h1
                            className="text-4xl md:text-6xl font-black tracking-tight text-white leading-[0.9]"
                        >
                            <span className="block text-2xl md:text-3xl font-medium text-slate-400 mb-2 flex items-center justify-center md:justify-start gap-3">
                                {greeting}
                                <Icon className={`w-6 h-6 md:w-8 md:h-8 ${greeting === 'Good Evening' ? 'text-indigo-300' : 'text-amber-400'} animate-pulse`} />
                            </span>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-indigo-400">
                                {user?.firstName || 'Cadet'}
                            </span>
                        </motion.h1>
                    </div>

                    <p className="text-slate-400 font-medium max-w-lg mx-auto md:mx-0 leading-relaxed text-sm md:text-base">
                        Ready to continue your <span className="text-indigo-400 font-bold">{selectedLanguage}</span> mastery?
                        Your stats are looking <span className="text-emerald-400 font-bold">sharp</span> today.
                    </p>

                    {/* Daily Reward Button (If Available) */}
                    {isClaimAvailable && (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="pt-4"
                        >
                            <button
                                onClick={onClaim}
                                className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 p-[1px] shadow-2xl shadow-orange-500/20 transition-all hover:shadow-orange-500/40 hover:scale-[1.02] active:scale-[0.98] w-full md:w-auto"
                            >
                                <div className="relative flex items-center gap-4 bg-slate-900/90 backdrop-blur-xl rounded-2xl px-6 py-4 md:pr-8 overflow-hidden">
                                    {/* Shine Effect */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700 ease-in-out" />

                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 flex items-center justify-center text-2xl border border-orange-500/30">
                                        🎁
                                    </div>
                                    <div className="text-left mr-8">
                                        <div className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-0.5 flex items-center gap-2">
                                            Daily Reward <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                        </div>
                                        <div className="font-bold text-white text-lg">Claim Tokens</div>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-amber-500 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </button>
                        </motion.div>
                    )}
                </div>

                {/* Right: Language Selector (Desktop) & Visuals */}
                <div className="relative shrink-0 hidden md:block">
                    <div className="relative z-50 mb-8 flex justify-end">
                        <LanguageDropdown selectedCode={selectedLanguage} onSelect={onLanguageSelect} />
                    </div>

                    {/* Decorative Elements */}
                    <div className="relative w-64 h-64 flex items-center justify-center">
                        <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
                        <div className="relative z-10 w-48 h-48 bg-gradient-to-b from-indigo-500/10 to-purple-500/10 rounded-full border border-white/10 backdrop-blur-sm flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                            <Sparkles className="w-24 h-24 text-indigo-400/50 -rotate-12 group-hover:rotate-12 transition-transform duration-700" />
                        </div>

                        {/* Floating Badges */}
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -top-4 -right-4 p-3 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl flex items-center gap-2"
                        >
                            <Zap className="w-4 h-4 text-yellow-400" />
                            <span className="text-xs font-bold text-white">Power Up</span>
                        </motion.div>

                        <motion.div
                            animate={{ y: [0, 10, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                            className="absolute -bottom-4 -left-4 p-3 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl flex items-center gap-2"
                        >
                            <Target className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-bold text-white">On Track</span>
                        </motion.div>

                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// Helper for "Target" icon since we imported it but need to pass it
function Target(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
        </svg>
    );
}
