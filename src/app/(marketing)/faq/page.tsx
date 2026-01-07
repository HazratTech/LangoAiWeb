'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, HelpCircle, ArrowLeft, MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'FAQ | Langos AI - Frequently Asked Questions',
    description: 'Find answers to common questions about Langos AI. Learn about pricing, gems, subscriptions, supported languages, and how our AI language tutor works.',
    keywords: ['Langos FAQ', 'AI Language Learning Questions', 'Langos Pricing', 'How Langos Works', 'Gems Explained'],
    openGraph: {
        title: 'Langos AI - Frequently Asked Questions',
        description: 'Get answers to all your questions about AI-powered language learning.',
        type: 'website',
    }
};


// FAQ Data
const FAQS = [
    {
        category: "Getting Started",
        questions: [
            {
                q: "What is Langos AI?",
                a: "Langos AI is your personalized AI language tutor. It simulates real-world conversations, corrects your grammar instantly, and helps you achieve fluency faster than traditional methods."
            },
            {
                q: "How do I start learning?",
                a: "Simply create a free account, choose the language you want to learn, and start chatting! Our AI will assess your level and adapt accordingly."
            },
            {
                q: "Is it free to use?",
                a: "Yes! We offer a generous free tier ('Novice Wizard') that gives you **25 Gems** every month for AI conversations. For unlimited power and **1,500 Gems**, you can upgrade to Pro."
            }
        ]
    },
    {
        category: "Pricing & Billing",
        questions: [
            {
                q: "How does the subscription work?",
                a: "Our subscriptions are simple **monthly plans**. We use **Razorpay** for Indian users and **PayPal** for international learners to ensure secure processing."
            },
            {
                q: "Can I get a refund?",
                a: "We offer a 7-day money-back guarantee if you're not satisfied with the Pro features. Just contact our support team."
            },
            {
                q: "What are Gems?",
                a: "Gems are our in-app currency used for advanced AI interactions. Pro users get a large monthly allowance (**1,500 Gems**), which resets automatically every billing cycle."
            }
        ]
    },
    {
        category: "The Technology",
        questions: [
            {
                q: "Which AI model do you use?",
                a: "We use a hybrid of GPT-4o for advanced reasoning and specialized fine-tuned models for language nuances. This ensures both accuracy and natural-sounding conversations."
            },
            {
                q: "Can I use voice chat?",
                a: "Absolutely! Pro users get access to our high-fidelity Voice Mode, which allows for near-instant, realistic spoken conversations."
            },
            {
                q: "How accurate are the corrections?",
                a: "Our AI is trained specifically on linguistic data. It catches subtle errors in grammar, tone, and pronunciation with >98% accuracy."
            },
            {
                q: "Why do some words sound better than others?",
                a: "We use a unique **Shared Audio Cache**. Pro members generate 'Ultra-Realistic' AI audio for every word they click. Free members normally use standard device voices, but if a Pro member has already listened to a word, you get to hear the **Premium Audio** for free! 🎁"
            }
        ]
    }
];

export default function FAQPage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [openIndex, setOpenIndex] = useState<string | null>(null);

    // Filter FAQs based on search
    const filteredFAQs = FAQS.map(category => ({
        ...category,
        questions: category.questions.filter(
            item =>
                item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.a.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(category => category.questions.length > 0);

    const toggleFAQ = (id: string) => {
        setOpenIndex(openIndex === id ? null : id);
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white relative overflow-hidden pb-20">
            {/* Background Gradients */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-r from-indigo-100 via-purple-100 to-cyan-50 rounded-[100%] opacity-60 blur-3xl -z-10 pointer-events-none" />

            {/* Navbar */}
            <nav className="fixed w-full z-50 top-0 left-0 p-6 flex justify-between items-center pointer-events-none">
                <div className="pointer-events-auto cursor-pointer flex items-center gap-3 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200 hover:border-indigo-200 transition-colors shadow-sm" onClick={() => router.push('/')}>
                    <Image src="/logo.png" alt="Logo" width={24} height={24} className="rounded-md" />
                    <span className="font-bold text-slate-900">Langos</span>
                </div>

                <button
                    onClick={() => router.push('/')}
                    className="pointer-events-auto bg-white/80 backdrop-blur-md px-5 py-2.5 rounded-full border border-slate-200 font-bold text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-all flex items-center gap-2 shadow-sm group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Home
                </button>
            </nav>

            {/* Hero Section */}
            <main className="max-w-4xl mx-auto px-6 pt-32 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full mb-6">
                        <HelpCircle className="w-4 h-4 text-indigo-600" />
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">Knowledge Base</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight">
                        Curious minds want to <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500">know.</span>
                    </h1>
                    <p className="text-xl text-slate-500 max-w-xl mx-auto mb-10">
                        Everything you need to know about the product and billing.
                    </p>

                    {/* Search Bar */}
                    <div className="relative max-w-xl mx-auto group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl leading-5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-xl shadow-slate-200/50 transition-all font-medium text-lg"
                            placeholder="Search for answers (e.g. 'refund', 'voice')"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </motion.div>

                {/* FAQ List */}
                <div className="space-y-12">
                    {filteredFAQs.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-slate-500 text-lg">No answers found for "{searchQuery}".</p>
                            <button onClick={() => setSearchQuery('')} className="text-indigo-600 font-bold mt-2 hover:underline">Clear search</button>
                        </div>
                    ) : (
                        filteredFAQs.map((section, sectionIdx) => (
                            <motion.div
                                key={sectionIdx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: sectionIdx * 0.1 }}
                            >
                                <h2 className="text-xl font-bold text-slate-900 mb-6 px-2">{section.category}</h2>
                                <div className="space-y-4">
                                    {section.questions.map((faq, idx) => {
                                        const id = `${sectionIdx}-${idx}`;
                                        const isOpen = openIndex === id;

                                        return (
                                            <div
                                                key={idx}
                                                className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${isOpen ? 'border-indigo-200 shadow-lg shadow-indigo-500/10' : 'border-slate-200 shadow-sm hover:border-indigo-200/50 hover:shadow-md'}`}
                                            >
                                                <button
                                                    onClick={() => toggleFAQ(id)}
                                                    className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                                                >
                                                    <span className={`font-bold text-lg transition-colors ${isOpen ? 'text-indigo-600' : 'text-slate-700'}`}>
                                                        {faq.q}
                                                    </span>
                                                    <span className={`ml-6 flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                                                        <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-indigo-600' : 'text-slate-400'}`} />
                                                    </span>
                                                </button>
                                                <AnimatePresence>
                                                    {isOpen && (
                                                        <motion.div
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: "auto", opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ duration: 0.3, ease: "easeInOut" }}
                                                        >
                                                            <div className="px-6 pb-6 text-slate-500 leading-relaxed border-t border-slate-100 pt-4">
                                                                {faq.a}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Still Need Help? */}
                <div className="mt-20 text-center bg-white border border-slate-200 rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full blur-3xl opacity-10 translate-x-1/2 -translate-y-1/2 pointer-events-none" />

                    <div className="relative z-10">
                        <h3 className="text-2xl font-bold text-slate-900 mb-4">Still have questions?</h3>
                        <p className="text-slate-500 mb-8 max-w-lg mx-auto">
                            Can't find the answer you're looking for? Please chat to our friendly team.
                        </p>
                        <Link href="/contact" className="inline-flex items-center gap-2 bg-slate-900 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-black hover:scale-105 transition-all shadow-lg active:scale-95">
                            <MessageCircle className="w-5 h-5" />
                            Contact Support
                        </Link>
                    </div>
                </div>

            </main>
        </div>
    );
}
