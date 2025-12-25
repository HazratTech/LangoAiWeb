'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Wand2 } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';
import InteractiveHeroDemo from './InteractiveHeroDemo';

export default function Hero() {
    const { isSignedIn } = useAuth();

    const scrollToFeatures = () => {
        const element = document.getElementById('features-section-anchor');
        if (element) {
            console.log('Hero: Scrolling to features-section');
            element.scrollIntoView({ behavior: 'smooth' });
        } else {
            console.error('Hero: Features section not found');
        }
    };

    return (
        <section className="relative pt-32 pb-20 overflow-hidden bg-slate-50">
            {/* Background Blobs - Softer, warmer colors */}
            <div className="absolute top-0 left-1/4 w-[1000px] h-[800px] bg-indigo-200/30 rounded-full blur-3xl -z-10" />
            <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-fuchsia-100/40 rounded-full blur-3xl -z-10" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-16">

                {/* Left Content: Value Prop */}
                <div className="flex-1 text-center lg:text-left z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-indigo-100 rounded-full mb-8 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-bold text-slate-700">AI-Powered Fluency Engine 2.0</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 leading-[1.1] tracking-tight animate-in fade-in slide-in-from-bottom-6 duration-1000">
                        Don&apos;t just memorize. <br className="hidden lg:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                            Speak.
                        </span>
                    </h1>

                    <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto lg:mx-0 leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-100">
                        The first AI tutor that corrects your grammar <em>while</em> you speak.
                        No boring flashcards, just real conversations that adapt to you.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
                        <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto">
                            <button className="w-full h-14 px-8 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-indigo-600 hover:scale-105 transition-all shadow-xl shadow-slate-900/20 active:scale-95 flex items-center justify-center gap-2 group">
                                Start Speaking Free
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </Link>
                        <button onClick={scrollToFeatures} className="w-full sm:w-auto h-14 px-8 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold text-lg hover:border-indigo-200 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                            View Features
                        </button>
                    </div>

                    <div className="mt-8 text-sm text-slate-500 font-medium">
                        ✨ No credit card required • Free tier forever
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
