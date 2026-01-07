'use client';

import { notFound, useParams } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import { legalContent } from '@/lib/legalContent';
import Link from 'next/link';
import { ArrowLeft, Shield, Scale, FileText, Cookie, CreditCard } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Metadata } from 'next';

// Generate dynamic metadata for each legal page
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    const data = legalContent[params.slug];
    if (!data) {
        return {
            title: 'Legal | Langos AI',
            description: 'Langos AI legal documentation.',
        };
    }
    return {
        title: `${data.title} | Langos AI`,
        description: `Read the ${data.title} for Langos AI. Last updated: ${data.lastUpdated}.`,
        openGraph: {
            title: `${data.title} - Langos AI`,
            description: `Official ${data.title} for Langos AI language learning platform.`,
            type: 'article',
        }
    };
}


export default function LegalPage() {
    // Determine the slug from params or URL path
    const params = useParams();
    const slug = params?.slug as string;

    const data = legalContent[slug];

    if (!data) {
        return notFound();
    }

    // Map slugs to icons for a bit of flair
    const getIcon = (slug: string) => {
        switch (slug) {
            case 'privacy-policy': return <Shield className="w-8 h-8 text-green-500" />;
            case 'terms-of-service': return <FileText className="w-8 h-8 text-blue-500" />;
            case 'refund-policy': return <CreditCard className="w-8 h-8 text-yellow-500" />;
            case 'disclaimer': return <Scale className="w-8 h-8 text-red-500" />;
            case 'cookie-policy': return <Cookie className="w-8 h-8 text-orange-500" />;
            default: return <FileText className="w-8 h-8 text-gray-500" />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans antialiased text-gray-900 pb-24">
            {/* Header / Nav */}
            <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
                <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 font-bold transition-all hover:-translate-x-1">
                        <ArrowLeft className="w-5 h-5" /> Back to Home
                    </Link>
                    <span className="font-bold text-gray-400 text-sm uppercase tracking-widest hidden sm:block">Langos Legal Center</span>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 pt-32 animate-fade-in-up">
                <div className="bg-white rounded-[2.5rem] p-8 md:p-16 shadow-xl shadow-indigo-500/5 border border-gray-100 relative overflow-hidden">
                    {/* Decorative Top Accent */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600"></div>

                    {/* Header Section */}
                    <div className="text-center mb-16 relative z-10">
                        <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100"
                        >
                            {getIcon(slug)}
                        </motion.div>
                        <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">{data.title}</h1>
                        <p className="text-gray-400 font-medium uppercase tracking-wider text-sm">Last Updated: {data.lastUpdated}</p>
                    </div>

                    {/* Sidebar / Links for Desktop (Floating) - Optional, simpler to just have content here */}

                    {/* Markdown Content */}
                    <article className="prose prose-lg md:prose-xl prose-indigo mx-auto prose-headings:font-black prose-headings:tracking-tight prose-p:text-gray-600 prose-p:leading-relaxed prose-li:text-gray-600 prose-strong:text-gray-900 prose-strong:font-bold prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline prose-img:rounded-2xl">
                        <ReactMarkdown>{data.content}</ReactMarkdown>
                    </article>

                    {/* Footer / Contact Helper */}
                    <div className="mt-16 pt-8 border-t border-gray-100 text-center">
                        <p className="text-gray-500">Need more help? Contact us at <a href="mailto:support@langos.top" className="text-indigo-600 font-bold hover:underline">support@langos.top</a></p>
                    </div>
                </div>

                {/* Quick Nav Links Footer */}
                <div className="max-w-4xl mx-auto mt-12 flex flex-wrap justify-center gap-4 text-sm font-bold text-gray-500">
                    <Link href="/legal/privacy-policy" className={`hover:text-indigo-600 transition-colors ${slug === 'privacy-policy' ? 'text-indigo-600' : ''}`}>Privacy</Link>
                    •
                    <Link href="/legal/terms-of-service" className={`hover:text-indigo-600 transition-colors ${slug === 'terms-of-service' ? 'text-indigo-600' : ''}`}>Terms</Link>
                    •
                    <Link href="/legal/refund-policy" className={`hover:text-indigo-600 transition-colors ${slug === 'refund-policy' ? 'text-indigo-600' : ''}`}>Refunds</Link>
                    •
                    <Link href="/legal/cookie-policy" className={`hover:text-indigo-600 transition-colors ${slug === 'cookie-policy' ? 'text-indigo-600' : ''}`}>Cookies</Link>
                    •
                    <Link href="/legal/disclaimer" className={`hover:text-indigo-600 transition-colors ${slug === 'disclaimer' ? 'text-indigo-600' : ''}`}>Disclaimer</Link>
                </div>
            </main>
        </div>
    );
}
