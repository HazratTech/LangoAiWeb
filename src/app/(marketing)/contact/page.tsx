'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Mail, MapPin, Phone, MessageSquare, Loader2, ArrowLeft, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Contact Us | Langos AI Support',
    description: 'Get in touch with the Langos AI team. Have questions about our AI language tutor? Need support or want to provide feedback? We respond within 2 hours.',
    keywords: ['Contact Langos', 'AI Tutor Support', 'Language Learning Help', 'Langos Customer Service'],
    openGraph: {
        title: 'Contact Langos AI',
        description: 'Reach out to our team for support, partnership inquiries, or feedback.',
        type: 'website',
    }
};


export default function ContactPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: 'General Inquiry',
        message: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            toast.success("Message sent successfully! We'll get back to you soon.");
            setFormData({ name: '', email: '', subject: 'General Inquiry', message: '' });
        } catch (error) {
            toast.error("Failed to send message. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white relative overflow-hidden">
            {/* Background Gradients */}
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-r from-indigo-100 via-purple-100 to-cyan-50 rounded-[100%] opacity-60 blur-3xl -z-10 pointer-events-none" />

            {/* Navbar with Back Button */}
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

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-32 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">

                    {/* Left Column: Info & Vibe */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-100 rounded-full mb-8">
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">We're here to help</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                            Let's start a <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500">conversation.</span>
                        </h1>

                        <p className="text-xl text-slate-500 mb-12 max-w-lg leading-relaxed">
                            Have questions about our AI tutor? Found a bug? Or just want to say hi? We're all ears.
                        </p>

                        <div className="grid sm:grid-cols-2 gap-6">
                            <a href="mailto:support@langos.top" className="group">
                                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:border-indigo-500/30 hover:shadow-indigo-500/10 transition-all cursor-pointer h-full">
                                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                        <Mail className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">Email Support</h3>
                                    <p className="text-slate-500 text-sm mb-4">Typical response time: 2 hours</p>
                                    <span className="text-indigo-600 font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                                        Send Email <ArrowLeft className="w-4 h-4 rotate-180" />
                                    </span>
                                </div>
                            </a>

                            <a href="https://discord.gg/gESHtdb4tW" target="_blank" rel="noopener noreferrer" className="group">
                                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 hover:border-purple-500/30 hover:shadow-purple-500/10 transition-all cursor-pointer h-full">
                                    <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                        <MessageSquare className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">Live Chat</h3>
                                    <p className="text-slate-500 text-sm mb-4">Join our community Discord</p>
                                    <span className="text-purple-600 font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                                        Join Server <ArrowLeft className="w-4 h-4 rotate-180" />
                                    </span>
                                </div>
                            </a>
                        </div>
                    </motion.div>

                    {/* Right Column: The Form */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="relative"
                    >
                        {/* Decorative Glow behind form */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-cyan-500 rounded-[2.5rem] blur-2xl opacity-20 -z-10 transform rotate-3 scale-105" />

                        <div className="bg-white/80 backdrop-blur-xl border border-white/40 p-8 md:p-10 rounded-[2.5rem] shadow-2xl relative">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2 col-span-2 sm:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Name</label>
                                        <div className="relative group">
                                            <input
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2 col-span-2 sm:col-span-1">
                                        <label className="text-sm font-bold text-slate-700 ml-1">Email</label>
                                        <div className="relative group">
                                            <input
                                                type="email"
                                                required
                                                value={formData.email}
                                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Topic</label>
                                    <div className="relative">
                                        <select
                                            value={formData.subject}
                                            onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all appearance-none cursor-pointer font-medium"
                                        >
                                            <option>General Inquiry</option>
                                            <option>Support & Billing</option>
                                            <option>Partnership</option>
                                            <option>Bug Report</option>
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Message</label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={formData.message}
                                        onChange={e => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none font-medium"
                                        placeholder="How can we help you?"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-slate-900 text-white font-bold text-lg py-4 rounded-xl hover:bg-black hover:shadow-xl hover:shadow-slate-900/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            Send Message <Send className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </div>

                {/* FAQ Link */}
                <div className="mt-20 text-center">
                    <p className="text-slate-500">
                        Need answers fast? Check out our <a href="/faq" className="text-indigo-600 font-bold hover:underline">FAQ section</a> before writing.
                    </p>
                </div>
            </div>
        </div>
    );
}
