import Link from 'next/link';
import { Menu } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';

export default function MobileHeader({ onOpen }: { onOpen: () => void }) {
    const { stats } = useUserStats();

    return (
        <div className="md:hidden flex items-center justify-between p-4 bg-indigo-900 text-white sticky top-0 z-40 border-b border-indigo-800 shadow-md">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-lg flex items-center justify-center overflow-hidden">
                    <img src="/logo.png" alt="Lango" className="w-full h-full object-cover" />
                </div>
                <span className="text-lg font-black text-white">Langos</span>
            </div>

            <div className="flex items-center gap-3">
                <Link href="/pricing">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-800/80 rounded-full border border-indigo-700/50 backdrop-blur-sm active:scale-95 transition-transform shadow-sm">
                        <span className="text-sm">💎</span>
                        <span className="font-bold text-sm tracking-wide">{stats?.tokens || 0}</span>
                        {(stats?.tokens || 0) < 50 && (
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse ml-0.5" />
                        )}
                    </div>
                </Link>
                <button
                    onClick={onOpen}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <Menu className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
}
