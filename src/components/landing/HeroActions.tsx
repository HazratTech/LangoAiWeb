'use client';

import Link from 'next/link';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';

export default function HeroActions() {
    const { isSignedIn } = useAuth();

    const scrollToFeatures = () => {
        const element = document.getElementById('method-section');
        if (element) {
            console.log('Hero: Scrolling to method-section');
            element.scrollIntoView({ behavior: 'smooth' });
        } else {
            console.error('Hero: Method section not found');
        }
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
            <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto group">
                <button className="relative w-full overflow-hidden h-14 px-8 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-slate-900/30 active:scale-95 transition-all flex items-center justify-center gap-2 group-hover:scale-[1.02] group-hover:bg-slate-800">
                    <span className="relative z-10 flex items-center gap-2">
                        Start Chatting with AI — No Credit Card Needed
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    {/* Button Shine Effect */}
                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent z-0" />
                </button>
            </Link>

            <button
                onClick={scrollToFeatures}
                className="w-full sm:w-auto h-14 px-8 bg-white/50 backdrop-blur-sm text-slate-700 border border-slate-200/60 rounded-2xl font-bold text-lg hover:border-indigo-200 hover:bg-white hover:shadow-lg hover:shadow-indigo-100/50 transition-all flex items-center justify-center gap-2"
            >
                <PlayCircle className="w-5 h-5 text-indigo-500" />
                See How It Works
            </button>
        </div>
    );
}
