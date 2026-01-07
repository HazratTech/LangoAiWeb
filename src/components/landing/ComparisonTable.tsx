'use client';

import { Check, X } from 'lucide-react';

const FEATURES = [
    { feature: 'Real-time Grammar Correction', langos: true, others: false },
    { feature: 'Speak-first Engine', langos: true, others: false },
    { feature: 'AI Adapts to Your Level', langos: true, others: false },
    { feature: 'Free Daily Tokens', langos: true, others: false },
    { feature: 'Native-like AI Voices', langos: true, others: false },
];

export default function ComparisonTable() {
    return (
        <section className="py-20 bg-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight">
                        Why Langos AI is Different
                    </h2>
                    <p className="text-lg text-slate-500">See how we stack up against traditional apps.</p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="border-b-2 border-slate-100">
                                <th className="text-left py-4 px-4 text-slate-500 font-bold text-sm uppercase tracking-wide">Feature</th>
                                <th className="text-center py-4 px-4 text-indigo-600 font-black text-lg">Langos AI</th>
                                <th className="text-center py-4 px-4 text-slate-400 font-bold">Others</th>
                            </tr>
                        </thead>
                        <tbody>
                            {FEATURES.map((row, i) => (
                                <tr key={i} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                    <td className="py-4 px-4 text-slate-700 font-medium">{row.feature}</td>
                                    <td className="py-4 px-4 text-center">
                                        {row.langos ? (
                                            <div className="inline-flex items-center justify-center w-8 h-8 bg-green-50 rounded-full">
                                                <Check className="w-5 h-5 text-green-600" />
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center justify-center w-8 h-8 bg-slate-100 rounded-full">
                                                <X className="w-5 h-5 text-slate-400" />
                                            </div>
                                        )}
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        {row.others ? (
                                            <div className="inline-flex items-center justify-center w-8 h-8 bg-green-50 rounded-full">
                                                <Check className="w-5 h-5 text-green-600" />
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center justify-center w-8 h-8 bg-slate-100 rounded-full">
                                                <X className="w-5 h-5 text-slate-400" />
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
