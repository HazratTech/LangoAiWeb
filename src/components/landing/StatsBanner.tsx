'use client';

import Image from 'next/image';
import { useRef, useEffect, useState } from 'react';
import { Globe, Zap, Clock, ShieldCheck, Smartphone, Brain } from 'lucide-react';
import { LANGUAGES } from '@/constants/languages';

const STATS = [
    { icon: Globe, label: `${LANGUAGES.length}+ Languages`, sub: "From Spanish to Japanese" },
    { icon: Brain, label: "Advanced AI", sub: "Real-time Grammar Engine" },
    { icon: Clock, label: "24/7 Tutor", sub: "Practice anytime, anywhere" },
    { icon: Smartphone, label: "Mobile First", sub: "Learn on the go" },
];

export default function StatsBanner() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const scrollContainer = scrollRef.current;
        if (!scrollContainer) return;

        let animationFrameId: number;

        const scroll = () => {
            if (!isPaused && scrollContainer) {
                // Determine the width of a single set of items
                // We have 4 sets, so we reset after 1 set is fully scrolled
                const totalWidth = scrollContainer.scrollWidth;
                const oneSetWidth = totalWidth / 4;

                // Seamless Reset: If we've scrolled past the first set, jump back
                if (scrollContainer.scrollLeft >= oneSetWidth) {
                    scrollContainer.scrollLeft -= oneSetWidth;
                } else {
                    scrollContainer.scrollLeft += 1; // Speed: 1px per frame (approx 60px/sec)
                }
            }
            animationFrameId = requestAnimationFrame(scroll);
        };

        animationFrameId = requestAnimationFrame(scroll);

        return () => cancelAnimationFrame(animationFrameId);
    }, [isPaused]);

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

            {/* Scrolling Language Marquee - Hybrid Manual/Auto */}
            <div className="relative w-full py-6 bg-slate-50 border-t border-slate-100 group">
                {/* Gradient Fades */}
                <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-slate-50 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-slate-50 to-transparent z-10 pointer-events-none" />

                <div
                    ref={scrollRef}
                    className="flex overflow-x-auto no-scrollbar gap-8 items-center px-4"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onTouchStart={() => setIsPaused(true)}
                    onTouchEnd={() => setIsPaused(false)}
                >
                    {/* Quadruple the list for seamless looping on wide screens */}
                    {[...LANGUAGES, ...LANGUAGES, ...LANGUAGES, ...LANGUAGES].map((lang, i) => (
                        <div key={i} className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-200 shadow-sm opacity-90 hover:opacity-100 hover:scale-105 transition-all cursor-default whitespace-nowrap">
                            <div className="relative w-6 h-6 overflow-hidden rounded-full border border-slate-100/50">
                                <Image
                                    src={lang.imagePath}
                                    alt={lang.label}
                                    fill
                                    className="object-cover"
                                    sizes="20px"
                                />
                            </div>
                            <span className="text-sm font-bold text-slate-700">{lang.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </section>
    );
}
