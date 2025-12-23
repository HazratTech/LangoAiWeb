'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Wand2 } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';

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
            <div className="absolute top-0 left-1/4 w-[1000px] h-[800px] bg-indigo-200/30 rounded-full blur-3xl -z-10 animate-pulse-slow" />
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

                {/* Right Content: The "Live Demo" Animation */}
                {/* This visualizes the core value: Grammar Correction */}
                <div className="flex-1 w-full max-w-md lg:max-w-full relative z-10 animate-in fade-in zoom-in-95 duration-1000 delay-300">
                    <div className="relative bg-white rounded-3xl shadow-2xl shadow-indigo-200/50 border border-slate-100 p-6 overflow-hidden">
                        {/* Header of the fake phone/card */}
                        <div className="flex items-center justify-between mb-8 border-b border-slate-50 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center relative overflow-hidden">
                                    <Image src="/logo.png" alt="Lango" fill className="object-cover p-1" />
                                </div>
                                <div>
                                    <div className="font-bold text-slate-900">Lango AI</div>
                                    <div className="text-xs text-green-500 font-bold flex items-center gap-1">
                                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                        Online
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Chat Bubbles */}
                        <div className="space-y-6 font-medium">
                            {/* AI Message - Always Visible */}
                            <div className="flex gap-3 animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <div className="w-8 h-8 rounded-full bg-indigo-50 min-w-[2rem] flex items-center justify-center relative overflow-hidden border border-indigo-100">
                                    <Image src="/logo.png" alt="Lango Icon" fill className="object-cover p-1" sizes="32px" />
                                </div>
                                <div className="bg-slate-100 text-slate-700 rounded-2xl rounded-tl-none p-4 max-w-[85%]">
                                    Hola! How are you feeling today?
                                </div>
                            </div>

                            {/* User Interaction Area - Stacked Grid for perfect alignment */}
                            <div className="grid grid-cols-1 justify-items-end">
                                {/* Layer 1: Listening State (Fades Out) */}
                                <div className="row-start-1 col-start-1 flex gap-3 flex-row-reverse animate-[record-fade_12s_infinite]">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 min-w-[2rem] flex items-center justify-center text-xs">You</div>
                                    <div className="bg-white border-2 border-indigo-100 text-slate-500 rounded-2xl rounded-tr-none p-4 shadow-sm flex items-center gap-2">
                                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                        Listening...
                                    </div>
                                </div>

                                {/* Layer 2: User Message (Fades In) */}
                                <div className="row-start-1 col-start-1 flex gap-3 flex-row-reverse animate-[message-appear_12s_infinite]">
                                    {/* Invisible spacer to match layout of avatar */}
                                    <div className="w-8 h-8 rounded-full bg-slate-200 min-w-[2rem] flex items-center justify-center text-xs opacity-0">You</div>
                                    <div className="relative max-w-[85%]">
                                        {/* The Initial Wrong Message */}
                                        <div className="bg-white border-2 border-indigo-100 text-slate-800 rounded-2xl rounded-tr-none p-4 shadow-sm animate-[mistake-fade_12s_infinite]">
                                            I <span className="text-red-500 line-through decoration-2">is</span> very happy!
                                        </div>

                                        {/* The Correction appearing over it */}
                                        <div className="absolute inset-0 bg-indigo-600 text-white rounded-2xl rounded-tr-none p-4 shadow-lg animate-[correction-slide_12s_infinite] flex items-center">
                                            I <span className="font-bold mx-1 bg-white/20 px-1 rounded">am</span> very happy!
                                            <Wand2 className="w-4 h-4 ml-2 animate-bounce" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* AI Response to correction */}
                            <div className="flex gap-3 animate-[ai-reply-fade_12s_infinite]">
                                <div className="w-8 h-8 rounded-full bg-indigo-50 min-w-[2rem] flex items-center justify-center relative overflow-hidden border border-indigo-100">
                                    <Image src="/logo.png" alt="Lango Icon" fill className="object-cover p-1" sizes="32px" />
                                </div>
                                <div className="bg-slate-100 text-slate-700 rounded-2xl rounded-tl-none p-4 max-w-[85%]">
                                    Perfecto! &quot;I <strong>am</strong>&quot; is correct. 🌟
                                </div>
                            </div>
                        </div>

                        {/* Input Area Visual */}
                        <div className="mt-8 pt-4 border-t border-slate-50 flex gap-3 opacity-50">
                            <div className="h-10 bg-slate-100 rounded-full flex-1"></div>
                            <div className="h-10 w-10 bg-indigo-600 rounded-full"></div>
                        </div>
                    </div>

                    {/* Decorative floating elements - Fixed Flags with SVG */}
                    <div className="absolute -right-8 top-1/2 bg-white p-3 rounded-2xl shadow-xl animate-bounce-slow flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-400">ES</span>
                        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-100 shadow-sm">
                            <Image src="/flags/es.svg" alt="Spanish" fill className="object-cover" sizes="32px" />
                        </div>
                    </div>

                    <div className="absolute -left-4 bottom-1/4 bg-white p-3 rounded-2xl shadow-xl animate-bounce-delayed flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-400">EN</span>
                        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-100 shadow-sm">
                            <Image src="/flags/us.svg" alt="English" fill className="object-cover" sizes="32px" />
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes record-fade {
                    0%, 25% { opacity: 0; pointer-events: none; } 
                    30%, 45% { opacity: 1; pointer-events: auto; } /* Show "Listening..." */
                    50%, 100% { opacity: 0; pointer-events: none; } /* Hide */
                }
                @keyframes message-appear {
                    0%, 45% { opacity: 0; pointer-events: none; }
                    50%, 95% { opacity: 1; pointer-events: auto; } /* Message Visible */
                    100% { opacity: 0; pointer-events: none; }
                }
                @keyframes mistake-fade {
                    0%, 65% { opacity: 1; } 
                    70%, 90% { opacity: 0; }
                    95%, 100% { opacity: 1; }
                }
                @keyframes correction-slide {
                    0%, 65% { opacity: 0; transform: translateY(10px); }
                    70%, 90% { opacity: 1; transform: translateY(0); }
                    95%, 100% { opacity: 0; transform: translateY(-10px); }
                }
                 @keyframes ai-reply-fade {
                    0%, 75% { opacity: 0; }
                    80%, 95% { opacity: 1; }
                    100% { opacity: 0; }
                }
                .animate-pulse-slow { animation: pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
                .animate-bounce-slow { animation: bounce 3s infinite; }
                .animate-bounce-delayed { animation: bounce 3s infinite 1.5s; }
            `}</style>
        </section>
    );
}
