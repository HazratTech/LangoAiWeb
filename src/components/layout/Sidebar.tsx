'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SignOutButton, UserButton } from '@clerk/nextjs';
import { Home, BookOpen, User, Settings, LogOut, Crown, Zap, MessageSquare, Menu, X, Globe, Trophy, Info, Type } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Practice', href: '/chat', icon: MessageSquare }, // Chat is basically practice
    { name: 'Alphabet', href: '/alphabet', icon: Type },
    { name: 'Lessons', href: '/lessons', icon: BookOpen },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Profile', href: '/profile', icon: User },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Desktop Sidebar - hidden on mobile, fixed on desktop */}
            <div className="hidden md:flex w-80 h-screen bg-indigo-900 text-white p-6 flex-col fixed left-0 top-0 z-50 border-r-4 border-indigo-800 shadow-2xl">
                <SidebarContent pathname={pathname} />
            </div>

            {/* Mobile Sidebar - fixed overlay */}
            <div className={`
                fixed inset-0 z-[100] md:hidden bg-indigo-900/60 backdrop-blur-sm transition-all duration-300 ease-in-out
                ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
            `}>
                <div onClick={onClose} className="absolute inset-0" /> {/* Click outside to close */}

                <div className={`
                    absolute left-0 top-0 bottom-0 w-72 bg-indigo-900/95 backdrop-blur-xl border-r border-white/10 p-6 shadow-2xl transition-transform duration-300
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}>
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 text-white"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <SidebarContent pathname={pathname} onNavClick={onClose} />
                </div>
            </div>
        </>
    );
}

function SidebarContent({ pathname, onNavClick }: { pathname: string, onNavClick?: () => void }) {
    const { stats } = useUserStats();

    // Check if user is premium (Tier1, Tier2, Tier3, etc.)
    const isPremium = stats?.tier && stats.tier !== 'Free';



    return (
        <>
            <div className="mb-8 flex flex-col px-2">
                <div className="flex items-center gap-3 mb-2">
                    <div className="relative">
                        <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 overflow-hidden">
                            <img src="/logo.png" alt="Lango" className="w-full h-full object-cover" />
                        </div>
                        {isPremium && (
                            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-sm border border-white">
                                PRO
                            </div>
                        )}
                    </div>
                    <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        Langos
                    </span>
                </div>

                {/* AI Flex Badge */}
                <div className="flex items-center gap-2 bg-white/5 rounded-lg px-2 py-1.5 w-full border border-white/5">
                    <Zap className={`w-3 h-3 ${stats?.tier === 'Tier2' || stats?.tier === 'Tier3' ? 'text-cyan-400' :
                        stats?.tier === 'Tier1' ? 'text-purple-400' : 'text-gray-400'
                        }`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                        AI Power: <span className="text-white">
                            {stats?.tier === 'Tier2' || stats?.tier === 'Tier3' ? 'GPT-4o' :
                                stats?.tier === 'Tier1' ? 'GPT-4 Turbo' : 'GPT-3.5'}
                        </span>
                    </span>
                </div>
            </div>

            <nav className="flex-1 space-y-2 overflow-y-auto min-h-0 py-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent hover:scrollbar-thumb-white/40 pr-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavClick}
                            scroll={false} // Prevent window scroll reset on navigation
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-base border-2 ${isActive
                                ? 'bg-white text-indigo-900 border-white shadow-lg translate-x-1'
                                : 'text-indigo-100/80 hover:bg-white/10 hover:text-white border-transparent hover:translate-x-1'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-indigo-300'}`} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto pt-6 flex-shrink-0 space-y-4">
                <div className="bg-gradient-to-br from-indigo-800/50 to-purple-900/50 rounded-2xl p-4 border border-white/10 backdrop-blur-md">
                    <p className="text-indigo-200 text-xs font-bold mb-1 uppercase tracking-wider">Daily Streak</p>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl">🔥</span>
                        <span className="text-white font-bold text-sm">Keep it up! {stats?.currentStreak || 0} days</span>
                    </div>
                </div>

                <Link href="/pricing" className="block transform transition-transform hover:scale-105 active:scale-95">
                    <div className={`
                        rounded-2xl p-4 border backdrop-blur-md cursor-pointer group transition-colors
                        ${(stats?.tokens || 0) < 50
                            ? 'bg-red-500/20 border-red-500/50 hover:bg-red-500/30'
                            : 'bg-gradient-to-br from-indigo-800/50 to-purple-900/50 border-white/10 hover:border-indigo-400/50'}
                    `}>
                        <div className="flex justify-between items-center mb-1">
                            <p className={`
                                text-xs font-bold uppercase tracking-wider transition-colors
                                ${(stats?.tokens || 0) < 50 ? 'text-red-200' : 'text-indigo-200'}
                            `}>
                                {(stats?.tokens || 0) < 50 ? 'Low Balance' : 'My Wallet'}
                            </p>
                            <span className="bg-white/10 px-2 py-0.5 rounded text-[10px] font-bold text-white hover:bg-white/20 transition-colors">
                                + BUY
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">💎</span>
                                <span className="text-white font-bold text-lg">{stats ? stats.tokens : '...'}</span>
                            </div>
                            {(stats?.tokens || 0) < 50 && (
                                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            )}
                        </div>
                    </div>
                </Link>

                <div className="flex items-center gap-2 px-1 py-2 rounded-xl hover:bg-white/5 transition-colors">
                    <UserButton afterSignOutUrl="/" showName appearance={{
                        elements: {
                            userButtonBox: "flex-row-reverse w-full justify-between",
                            userButtonOuterIdentifier: "!text-white font-bold text-sm",
                            userButtonTrigger: "w-full focus:shadow-none"
                        }
                    }} />
                </div>

                <SignOutButton>
                    <button className="flex items-center gap-3 text-indigo-200/70 hover:text-white transition-colors w-full px-4 py-2 text-sm font-bold hover:bg-white/10 rounded-xl">
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </SignOutButton>
            </div>
        </>
    );
}
