'use client';

import { MessageCircle, CheckCircle2, TrendingUp, Mic, Layers, Trophy } from 'lucide-react';

export default function Features() {
    return (
        <section id="features" className="py-24 bg-slate-50 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-indigo-100/50 rounded-full blur-[100px] -z-10" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                        The <span className="text-indigo-600">Lango Method</span>
                    </h2>
                    <p className="text-xl text-slate-500 leading-relaxed">
                        Traditional apps make you click buttons. We make you build sentences.
                        Here&apos;s how you&apos;ll actually get fluent.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {/* Feature 1: Real Conversation */}
                    <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300 border border-slate-100 group">
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <Mic className="w-7 h-7" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">Speak, Don&apos;t Type.</h3>
                        <p className="text-slate-500 leading-relaxed mb-6">
                            Our Speak-First engine forces you to pronounce words correctly before moving on. It&apos;s like gym for your tongue.
                        </p>
                        {/* Abstract Visual: Audio Wave */}
                        <div className="bg-slate-50 rounded-xl p-4 h-24 flex items-center justify-center gap-1">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                                <div key={i} className="w-2 bg-blue-500 rounded-full animate-music-bar" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
                            ))}
                        </div>
                    </div>

                    {/* Feature 2: Instant Feedback */}
                    <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300 border border-slate-100 group">
                        <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <CheckCircle2 className="w-7 h-7" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">Mistakes are Gold.</h3>
                        <p className="text-slate-500 leading-relaxed mb-6">
                            We don&apos;t just say &quot;Wrong&quot;. We show you exactly <em>why</em>. Grammar, gender, and conjugations explained instantly.
                        </p>
                        {/* Abstract Visual: Diff Check */}
                        <div className="bg-slate-50 rounded-xl p-4 h-24 flex items-center justify-center flex-col text-sm font-medium">
                            <div className="text-slate-400 line-through decoration-red-400 decoration-2">J&apos;ai suis content</div>
                            <div className="text-emerald-600 font-bold flex items-center gap-2">
                                Je suis content <CheckCircle2 className="w-4 h-4" />
                            </div>
                        </div>
                    </div>

                    {/* Feature 3: Mastery Tracking */}
                    <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 hover:-translate-y-2 transition-transform duration-300 border border-slate-100 group">
                        <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-6 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <Trophy className="w-7 h-7" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">Gamified Progress.</h3>
                        <p className="text-slate-500 leading-relaxed mb-6">
                            Earn XP, unlock avatars, and climb the global leaderboard. Keeping a streak alive is the secret to fluency.
                        </p>
                        {/* Abstract Visual: Progress Bar */}
                        <div className="bg-slate-50 rounded-xl p-4 h-24 flex flex-col justify-center gap-3">
                            <div className="flex justify-between text-xs font-bold text-slate-600">
                                <span>Level 5</span>
                                <span>2400 XP</span>
                            </div>
                            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 w-[70%] rounded-full animate-width-grow" />
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <style jsx>{`
                @keyframes music-bar {
                    0%, 100% { height: 20%; opacity: 0.5; }
                    50% { height: 80%; opacity: 1; }
                }
                @keyframes width-grow {
                    0% { width: 0%; }
                    100% { width: 70%; }
                }
                .animate-music-bar { animation: music-bar 1s ease-in-out infinite alternate; }
                .animate-width-grow { animation: width-grow 2s ease-out forwards; }
            `}</style>
        </section>
    );
}
