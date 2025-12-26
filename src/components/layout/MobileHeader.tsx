import Link from 'next/link';
import Image from 'next/image';
import { Menu, Zap } from 'lucide-react';
import { useUserStats } from '@/hooks/useUserStats';

export default function MobileHeader({ onOpen }: { onOpen: () => void }) {
    const { stats } = useUserStats();

    return (
        <div className="md:hidden flex items-center justify-between p-4 bg-slate-950 text-white sticky top-0 z-40 border-b border-slate-800 shadow-md">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center overflow-hidden border border-white/10">
                    <Image src="/logo.png" alt="Lango" width={32} height={32} className="object-cover" />
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-black text-white leading-none">Langos</span>
                    <span className="text-[9px] font-medium text-slate-400">AI Hub</span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {/* AI Flex Badge */}
                <div className="hidden sm:flex items-center gap-1.5 bg-white/5 rounded-full px-2.5 py-1 border border-white/5">
                    <Zap className={`w-3 h-3 ${stats?.tier && stats?.tier !== 'Free' ? 'text-cyan-400' : 'text-green-400'}`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        {stats?.tier === 'Tier2' || stats?.tier === 'Tier3' ? 'GPT-4o' : 'GPT-3.5'}
                    </span>
                </div>

                <Link href="/pricing">
                    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/10 rounded-full border border-indigo-500/20 active:scale-95 transition-transform">
                        <span className="text-xs">💎</span>
                        <span className="font-bold text-xs tracking-wide text-indigo-200">{Number(stats?.tokens || 0).toFixed(2)}</span>
                    </div>
                </Link>
                <button
                    onClick={onOpen}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white"
                >
                    <Menu className="w-5 h-5" />
                </button>
            </div>
        </div >
    );
}
