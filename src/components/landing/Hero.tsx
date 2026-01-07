import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Sparkles } from 'lucide-react';
import HeroActions from './HeroActions';

// Lazy load the heavy interactive demo component
const InteractiveHeroDemo = dynamic(() => import('./InteractiveHeroDemo'), {
    ssr: false,
    loading: () => (
        <div className="w-full max-w-md mx-auto h-[400px] bg-slate-100 rounded-[2.5rem] animate-pulse flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
    ),
});

export default function Hero() {
    return (
        <section className="relative pt-32 pb-20 overflow-hidden bg-slate-50 min-h-[90vh] flex items-center">
            {/* Dynamic Background */}
            <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
                {/* Primary Blob */}
                <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] min-w-[500px] min-h-[500px] bg-indigo-300/20 rounded-full blur-[100px] animate-blob mix-blend-multiply" />

                {/* Secondary Blob */}
                <div className="absolute top-[10%] right-[-10%] w-[45vw] h-[45vw] min-w-[400px] min-h-[400px] bg-purple-300/20 rounded-full blur-[100px] animate-blob animation-delay-2000 mix-blend-multiply" />

                {/* Accent Blob */}
                <div className="absolute bottom-[-10%] left-[20%] w-[50vw] h-[50vw] min-w-[500px] min-h-[500px] bg-pink-300/20 rounded-full blur-[100px] animate-blob animation-delay-4000 mix-blend-multiply" />

                {/* Grid Pattern Overlay */}
                <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-16 relative z-10">

                {/* Left Content: Value Prop */}
                <div className="flex-1 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur-md border border-indigo-100 rounded-full mb-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700 hover:scale-105 transition-transform cursor-default">
                        <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-bold text-slate-700">AI-Powered Fluency Engine 2.0</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 leading-[1.1] tracking-tight animate-in fade-in slide-in-from-bottom-6 duration-1000">
                        Struggling to speak confidently? <br className="hidden lg:block" />
                        <span className="relative inline-block">
                            <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 animate-gradient-x">
                                Let AI train your fluency.
                            </span>
                            <span className="absolute -bottom-2 left-0 right-0 h-3 bg-indigo-200/50 -rotate-2 -z-0 rounded-full blur-sm" />
                        </span>
                    </h1>

                    <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                        Built for beginners, job seekers, students, and travelers — Langos AI listens and corrects <span className="font-semibold text-slate-900">while</span> you speak, just like a private tutor.
                    </p>

                    <HeroActions />

                    <div className="mt-10 flex items-center justify-center lg:justify-start gap-6 text-sm text-slate-500 font-medium animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 relative overflow-hidden">
                                    <Image src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 13}`} alt="User" fill unoptimized />
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col">
                            <div className="flex text-amber-500">★★★★★</div>
                            <span>Trusted by so many early learners</span>
                        </div>
                    </div>
                </div>

                {/* Right Content: The Interactive Demo */}
                <div className="flex-1 w-full max-w-md lg:max-w-full relative z-10 animate-in fade-in zoom-in-95 duration-1000 delay-300">
                    <InteractiveHeroDemo />
                </div>
            </div>
        </section>
    );
}
