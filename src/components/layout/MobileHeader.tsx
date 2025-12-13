'use client';

import { Menu } from 'lucide-react';

export default function MobileHeader({ onOpen }: { onOpen: () => void }) {
    return (
        <div className="md:hidden flex items-center justify-between p-4 bg-indigo-900 text-white sticky top-0 z-40 border-b border-indigo-800">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-lg flex items-center justify-center overflow-hidden">
                    <img src="/logo.png" alt="Lango" className="w-full h-full object-cover" />
                </div>
                <span className="text-lg font-black text-gray-800">Langos</span>
            </div>
            <button
                onClick={onOpen}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
                <Menu className="w-6 h-6" />
            </button>
        </div>
    );
}
