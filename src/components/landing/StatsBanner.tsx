'use client';

import Image from 'next/image';
import { Globe, Clock, Smartphone, Brain } from 'lucide-react';
import { LANGUAGES } from '@/config/languages';

const STATS = [
    { icon: Globe, label: `${LANGUAGES.length}+ Languages`, sub: "From Spanish to Japanese" },
    { icon: Brain, label: "Advanced AI", sub: "Real-time Grammar Engine" },
    { icon: Clock, label: "24/7 Tutor", sub: "Practice anytime, anywhere" },
    { icon: Smartphone, label: "Mobile First", sub: "Learn on the go" },
];

export default function StatsBanner() {
    return (
        <section className="py-10 bg-white border-y border-slate-100 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {STATS.map((stat, idx) => (
                        <div key={idx} className="flex flex-col items-center text-center group cursor-default">
                            <div className="w-12 h-12 mb-3 bg-indigo-50 rounded-2xl flex items-center justify-center group-hover:bg-indigo-100 group-hover:scale-110 transition-all duration-300">
                                <stat.icon className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div className="font-bold text-slate-900 text-lg">{stat.label}</div>
                            <div className="text-sm text-slate-500 font-medium">{stat.sub}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Scrolling Language Marquee - Pure GPU-accelerated CSS marquee (0 JS reflows, 0 CPU) */}
            <div className="relative w-full py-6 bg-slate-50 border-t border-slate-100 overflow-hidden group">
                {/* Gradient Fades */}
                <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

                <div className="flex w-max gap-6 items-center animate-marquee hover:[animation-play-state:paused]">
                    {/* Double the list for seamless continuous loop */}
                    {[...LANGUAGES, ...LANGUAGES].map((lang, i) => (
                        <div key={`${lang.code}-${i}`} className="flex-shrink-0 flex items-center gap-2.5 px-4 py-2 bg-white rounded-full border border-slate-200/80 shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all cursor-default select-none whitespace-nowrap">
                            <div className="relative w-6 h-6 overflow-hidden rounded-full border border-slate-100/50 flex-shrink-0">
                                <Image
                                    src={lang.flag}
                                    alt={lang.label}
                                    width={24}
                                    height={24}
                                    className="object-cover w-full h-full"
                                    loading="lazy"
                                />
                            </div>
                            <span className="text-sm font-bold text-slate-700">{lang.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
                @keyframes marquee {
                    0% {
                        transform: translate3d(0, 0, 0);
                    }
                    100% {
                        transform: translate3d(-50%, 0, 0);
                    }
                }
                .animate-marquee {
                    animation: marquee 35s linear infinite;
                    will-change: transform;
                }
            `}</style>
        </section>
    );
}
