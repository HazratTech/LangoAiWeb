'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import { Home, BookOpen, User, Settings, MessageSquare, X, Globe, Trophy, Type, Sparkles, Flame, Sun, Moon } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';
import { useTheme } from '@/context/ThemeContext';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Alphabet', href: '/alphabet', icon: Type },
    { name: 'Vocabulary', href: '/vocabulary', icon: Globe },
    { name: 'AI Tutor', href: '/chat', icon: MessageSquare },
    { name: 'Lessons', href: '/lessons', icon: BookOpen },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Profile', href: '/profile', icon: User },
    { name: 'Settings', href: '/settings/profile', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-72 h-screen bg-slate-950 text-white flex-col fixed left-0 top-0 z-50 border-r border-slate-800/60 shadow-2xl transition-colors duration-300">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 pointer-events-none" />
                <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
                <SidebarContent pathname={pathname} />
            </aside>

            {/* Mobile Sidebar Overlay */}
            <div className={`
                fixed inset-0 z-[100] md:hidden bg-slate-950/80 backdrop-blur-sm transition-all duration-300 ease-in-out
                ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
            `}>
                <div onClick={onClose} className="absolute inset-0" />
                <aside className={`
                    absolute left-0 top-0 bottom-0 w-full max-w-[320px] bg-slate-950 border-r border-slate-800 p-0 shadow-2xl transition-transform duration-300 flex flex-col pb-[env(safe-area-inset-bottom)]
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors z-20"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <SidebarContent pathname={pathname} onNavClick={onClose} isMobile={true} />
                </aside>
            </div>
        </>
    );
}

function SidebarContent({ pathname, onNavClick, isMobile = false }: { pathname: string, onNavClick?: () => void, isMobile?: boolean }) {
    const { stats } = useUserStats();
    const { theme, toggleTheme } = useTheme();

    const isPro = stats?.tier === 'Tier2' || stats?.tier === 'Tier3';

    return (
        <div className={`relative z-10 flex flex-col h-full ${isMobile ? 'pt-[env(safe-area-inset-top)]' : ''}`}>
            {/* Header */}
            <div className="px-5 pt-5 pb-3">
                <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                        <div className="relative group cursor-pointer">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-200" />
                            <div className="relative w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center border border-white/10 overflow-hidden shadow-sm">
                                <Image src="/logo.png" alt="Lango" fill className="object-cover" sizes="36px" />
                            </div>
                        </div>
                        <div>
                            <span className="text-lg font-bold text-white tracking-tight block leading-tight">
                                Langos
                            </span>
                            <span className="text-[10px] font-medium text-indigo-300 uppercase tracking-widest block">
                                AI Learning Hub
                            </span>
                        </div>
                    </div>
                </div>

                {/* AI Model / Subscription Badge */}
                <div className="inline-flex items-center gap-2 bg-white/5 rounded-full px-3 py-1 border border-white/10 text-xs">
                    <div className={`w-2 h-2 rounded-full ${isPro ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'} animate-pulse`} />
                    <span className="text-xs font-bold text-slate-300">
                        Account: <span className="text-white">{isPro ? 'Pro Member' : 'Free Tier'}</span>
                    </span>
                </div>
            </div>

            {/* Navigation List with Clean Scrollbar */}
            <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1 min-h-0 [scrollbar-width:thin] [scrollbar-color:rgba(51,65,85,0.5)_transparent]">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavClick}
                            className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 font-medium text-sm relative overflow-hidden ${isActive
                                ? 'text-white bg-indigo-600/20 border border-indigo-500/30 shadow-md shadow-indigo-500/10'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-300'}`} />
                            <span className="truncate">{item.name}</span>
                            {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Compact Bottom Widgets */}
            <div className="p-3 border-t border-slate-800/80 bg-slate-950/90 space-y-2.5 flex-shrink-0">
                {/* Stats Widget (Streak + Gems) */}
                <div className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-800 flex items-center justify-between gap-2 shadow-inner">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-400">
                            <Flame className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-xs font-black text-white block leading-tight">{stats?.currentStreak || 0}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight block">Streak</span>
                        </div>
                    </div>

                    <div className="h-6 w-px bg-slate-800" />

                    <Link href="/pricing" className="flex items-center gap-2 group" onClick={onNavClick}>
                        <div>
                            <div className="flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                <span className="text-xs font-black text-white leading-tight">{stats ? Number(stats.tokens).toFixed(0) : '0'}</span>
                            </div>
                            <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-tight block">Gems</span>
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold transition-colors">
                            + ADD
                        </span>
                    </Link>
                </div>

                {/* Footer Controls: Theme + User */}
                <div className="flex items-center justify-between pt-1">
                    <button
                        onClick={toggleTheme}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors text-xs font-bold"
                    >
                        {theme === 'light' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
                        <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                        <UserButton afterSignOutUrl="/" appearance={{
                            elements: {
                                avatarBox: "w-8 h-8 rounded-lg ring-2 ring-indigo-500/30"
                            }
                        }} />
                    </div>
                </div>
            </div>
        </div>
    );
}
