'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { SignOutButton, UserButton } from '@clerk/nextjs';
import { Home, BookOpen, User, Settings, LogOut, Crown, Zap, MessageSquare, Menu, X, Globe, Trophy, Info, Type, Sparkles, Flame, Sun, Moon } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';
import { useTheme } from '@/context/ThemeContext';
import MoreMenu from './MoreMenu';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Alphabet', href: '/alphabet', icon: Type },
    { name: 'Vocabulary', href: '/vocabulary', icon: Globe }, // New Global Dictionary
    { name: 'AI Tutor', href: '/chat', icon: MessageSquare }, // Chat is basically practice
    { name: 'Lessons', href: '/lessons', icon: BookOpen },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Profile', href: '/profile', icon: User },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Desktop Sidebar - hidden on mobile, fixed on desktop */}
            {/* Desktop Sidebar - hidden on mobile, fixed on desktop */}
            {/* Desktop Sidebar - hidden on mobile, fixed on desktop */}
            <div className="hidden md:flex w-72 h-screen bg-slate-950 text-white flex-col fixed left-0 top-0 z-50 border-r border-slate-800/60 shadow-2xl transition-colors duration-300">
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 pointer-events-none" />
                <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
                <SidebarContent pathname={pathname} />
            </div>

            {/* Mobile Sidebar - fixed overlay */}
            <div className={`
                fixed inset-0 z-[100] md:hidden bg-slate-950/80 backdrop-blur-sm transition-all duration-300 ease-in-out
                ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
            `}>
                <div onClick={onClose} className="absolute inset-0" /> {/* Click outside to close */}

                <div className={`
                    absolute left-0 top-0 bottom-0 w-full max-w-[340px] bg-slate-950 border-r border-slate-800 p-0 shadow-2xl transition-transform duration-300 flex flex-col pb-[env(safe-area-inset-bottom)]
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}>
                    <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />

                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 bg-white/5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors z-20"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <SidebarContent pathname={pathname} onNavClick={onClose} isMobile={true} />
                </div>
            </div>
        </>
    );
}

function SidebarContent({ pathname, onNavClick, isMobile = false }: { pathname: string, onNavClick?: () => void, isMobile?: boolean }) {
    const { stats } = useUserStats();
    const { theme, toggleTheme } = useTheme();

    // Check if user is premium (Tier1, Tier2, Tier3, etc.)
    const isPremium = stats?.tier && stats.tier !== 'Free';

    return (
        <div className={`relative z-10 flex flex-col h-full ${isMobile ? 'pt-[env(safe-area-inset-top)]' : ''}`}>
            <div className={`mb-4 md:mb-8 flex flex-col px-6 md:px-2 pt-8 md:pt-6`}>
                <div className="flex items-center gap-3 mb-6">
                    <div className="relative group cursor-pointer">
                        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-200" />
                        <div className="relative w-10 h-10 md:w-10 md:h-10 bg-slate-900 rounded-xl flex items-center justify-center border border-white/10 overflow-hidden shadow-sm">
                            <Image src="/logo.png" alt="Lango" fill className="object-cover" sizes="40px" />
                        </div>
                    </div>
                    <div>
                        <div>
                            <span className="text-xl md:text-xl font-bold text-white tracking-tight block leading-none">
                                Langos
                            </span>
                            <span className="text-[10px] font-medium text-indigo-300 uppercase tracking-widest">
                                AI Learning Hub
                            </span>
                        </div>
                    </div>
                </div>

                {/* AI Status Badge */}
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2 w-full border border-white/5 backdrop-blur-sm">
                    <div className={`w-2 h-2 rounded-full ${stats?.tier === 'Tier2' || stats?.tier === 'Tier3' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]'} animate-pulse`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        System Online: <span className="text-white">
                            {stats?.tier === 'Tier2' || stats?.tier === 'Tier3' ? 'GPT-4o' : 'Standard'}
                        </span>
                    </span>
                </div>
            </div>

            <nav className={`flex-1 overflow-y-auto min-h-0 py-2 scrollbar-hide px-4 md:px-0 ${isMobile ? 'space-y-2' : 'space-y-1'}`}>
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavClick}
                            className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm relative overflow-hidden ${isActive
                                ? 'text-white shadow-lg shadow-indigo-500/10'
                                : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            {isActive && (
                                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 rounded-xl" />
                            )}
                            <Icon className={`w-5 h-5 relative z-10 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-300'}`} />
                            <span className="relative z-10">{item.name}</span>

                            {isActive && <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />}
                        </Link>
                    );
                })}
            </nav>

            <div className={`mt-auto pt-4 flex-shrink-0 space-y-4 pb-6 ${isMobile ? 'px-6' : 'px-2'}`}>
                {/* Fixed More Menu */}
                <MoreMenu onNavClick={onNavClick} />

                {/* Streak Card */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-0.5 border border-slate-700/50 shadow-none">
                    <div className="bg-slate-950/50 rounded-[10px] p-3 backdrop-blur-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Streak Status</span>
                            <Flame className="w-3 h-3 text-orange-500" />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-black text-white">{stats?.currentStreak || 0}</span>
                            <span className="text-xs text-slate-400 font-medium">Day Streak</span>
                        </div>
                        {/* Mini Progress Bar */}
                        <div className="w-full h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
                            <div className="h-full bg-orange-500 w-full" />
                        </div>
                    </div>
                </div>

                {/* Gems Card */}
                <Link href="/pricing" className="block group">
                    <div className={`
                        rounded-xl p-0.5 border cursor-pointer transition-all duration-300 shadow-sm dark:shadow-none
                        ${(stats?.tokens || 0) < 50
                            ? 'bg-gradient-to-br from-red-900/50 to-red-800/20 border-red-500/30 hover:border-red-400/50'
                            : 'bg-gradient-to-br from-indigo-600 to-purple-600 border-indigo-400/30 hover:shadow-lg hover:shadow-indigo-500/20'}
                    `}>
                        <div className={`rounded-[10px] p-3 h-full ${(stats?.tokens || 0) < 50 ? 'bg-slate-950/50' : 'bg-transparent'
                            }`}>
                            <div className="flex justify-between items-center mb-1">
                                <p className={`
                                    text-[10px] font-bold uppercase tracking-wider
                                    ${(stats?.tokens || 0) < 50 ? 'text-red-200' : 'text-indigo-100'}
                                `}>
                                    {(stats?.tokens || 0) < 50 ? 'Critical Balance' : 'Gem Balance'}
                                </p>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Sparkles className={`w-4 h-4 ${(stats?.tokens || 0) < 50 ? 'text-red-400' : 'text-white'}`} />
                                    <span className={`font-bold text-lg text-white`}>{stats ? Number(stats.tokens).toFixed(2) : '...'}</span>
                                </div>
                                <div className={`px-2 py-1 rounded text-[10px] font-bold transition-colors ${(stats?.tokens || 0) < 50 ? 'bg-red-500/20 text-red-200' : 'bg-white/20 text-white'}`}>
                                    + ADD
                                </div>
                            </div>
                        </div>
                    </div>
                </Link>

                <div className="border-t border-white/5 pt-4 space-y-2">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-400 hover:bg-white/5 transition-colors group"
                    >
                        <div className="p-1.5 rounded-md bg-slate-800 text-indigo-400 group-hover:scale-110 transition-transform">
                            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                        </div>
                        <span className="text-sm font-bold group-hover:text-white transition-colors">
                            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                        </span>
                    </button>

                    <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
                        <span className="[&_*]:!text-white w-full">
                            <UserButton afterSignOutUrl="/" appearance={{
                                elements: {
                                    userButtonBox: "flex flex-row-reverse w-full justify-between gap-3",
                                    userButtonOuterIdentifier: "text-sm font-bold !text-white group-hover:text-indigo-200 transition-colors",
                                    userButtonTrigger: "w-full focus:shadow-none flex items-center justify-between p-1",
                                    avatarBox: "w-8 h-8 rounded-lg ring-2 ring-indigo-500/20 group-hover:ring-indigo-500/50 transition-all ml-0"
                                }
                            }} showName />
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
