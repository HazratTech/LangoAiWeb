'use client';

import { MessageSquareText, Mic, BrainCircuit, Trophy, Languages, Wand2 } from 'lucide-react';
import { LANGUAGES } from '@/config/languages';

const features = [
    {
        icon: <MessageSquareText className="w-6 h-6" />,
        title: "Natural Conversations",
        description: "Practice in real-world contexts. Order coffee, book hotels, or chat about life—just like a local.",
        color: "blue"
    },
    {
        icon: <Mic className="w-6 h-6" />,
        title: "Voice Feedback",
        description: "Get instant pronunciation scoring. We'll tell you if your 'R's need rolling or your tones need tweaking.",
        color: "indigo"
    },
    {
        icon: <BrainCircuit className="w-6 h-6" />,
        title: "Smart Review",
        description: "Our AI tracks every mistake. Spaced repetition ensures you master the tricky stuff before moving on.",
        color: "violet"
    },
    {
        icon: <Trophy className="w-6 h-6" />,
        title: "Progress Tracking",
        description: "Visualize your fluency journey. Earn XP, level up, and maintain your streak to build a daily habit.",
        color: "amber"
    },
    {
        icon: <Languages className="w-6 h-6" />,
        title: `${LANGUAGES.length}+ Languages`,
        description: "From Spanish to Korean. Access a vast library of languages with native-level audio and cultural nuances.",
        color: "emerald"
    },
    {
        icon: <Wand2 className="w-6 h-6" />,
        title: "Instant Corrections",
        description: "Stuck? Get grammar explanations and cultural tips in real-time without breaking the flow.",
        color: "rose"
    }
];

export default function AppFeatures() {
    return (
        <section className="py-24 bg-white relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                        Everything you need to <span className="text-indigo-600">get fluent</span>
                    </h2>
                    <p className="text-xl text-slate-500 leading-relaxed">
                        Powerful tools built for serious learners. No gimmicks, just science-backed language acquisition.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div key={index} className="p-8 rounded-3xl bg-slate-50 hover:bg-white border border-slate-100 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 group">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 bg-${feature.color}-50 text-${feature.color}-600 group-hover:scale-110 transition-transform`}>
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                            <p className="text-slate-500 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
