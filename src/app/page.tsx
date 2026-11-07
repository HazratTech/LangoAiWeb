'use client';

import Image from "next/image";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from 'next/dynamic';
import Hero from "@/components/landing/Hero";

// Lazy Load Below-the-fold components
const StatsBanner = dynamic(() => import("@/components/landing/StatsBanner"), { ssr: true });
const Features = dynamic(() => import("@/components/landing/Features"), { ssr: true });
const AppFeatures = dynamic(() => import("@/components/landing/AppFeatures"), { ssr: true });
const PricingPreview = dynamic(() => import("@/components/landing/PricingPreview"), { ssr: true });
const RoadmapTeaser = dynamic(() => import("@/components/landing/RoadmapTeaser"), { ssr: true });
const ComparisonTable = dynamic(() => import("@/components/landing/ComparisonTable"), { ssr: true });

export default function Home() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // Only redirect if signed in AND we haven't redirected in this session yet
    const hasRedirected = sessionStorage.getItem('has_visit_redirect');

    if (isLoaded && isSignedIn && !hasRedirected) {
      sessionStorage.setItem('has_visit_redirect', 'true');
      router.push('/dashboard');
    }
  }, [isLoaded, isSignedIn, router]);

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);
    console.log(`Trying to scroll to: ${id}`);
    const element = document.getElementById(id);
    if (element) {
      console.log('Element found, scrolling...');
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      console.error(`Element with id ${id} not found!`);
      // Fallback: waiting a tick in case of hydration mismatches
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Navbar */}
      <nav className="fixed w-full z-50 transition-all duration-300 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
              <Image src="/logo.png" alt="Lango AI Language Tutor" fill className="object-cover rounded-xl" sizes="40px" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">Langos</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('features-section')} className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Features</button>
            <button onClick={() => scrollToSection('method-section')} className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Method</button>
            <Link href="/pricing" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Pricing</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href={isSignedIn ? "/dashboard" : "/sign-in"} className="hidden md:block">
              <span className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all hover:scale-105 shadow-xl shadow-slate-900/20 active:scale-95 cursor-pointer text-center">
                {isSignedIn ? 'Open App' : 'Log In'}
              </span>
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl md:hidden pt-24 px-6 animate-fade-in-down">
          <div className="flex flex-col gap-6 text-center">
            <button onClick={() => scrollToSection('features-section')} className="text-2xl font-bold text-slate-800 hover:text-indigo-600">Features</button>
            <button onClick={() => scrollToSection('method-section')} className="text-2xl font-bold text-slate-800 hover:text-indigo-600">Method</button>
            <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="text-2xl font-bold text-slate-800 hover:text-indigo-600">Pricing</Link>
            <hr className="border-slate-100 my-4" />
            <Link href={isSignedIn ? "/dashboard" : "/sign-in"} onClick={() => setIsMenuOpen(false)}>
              <span className="block w-full px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/20 cursor-pointer">
                {isSignedIn ? 'Go to Dashboard' : 'Log In / Sign Up'}
              </span>
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <Hero />

      {/* Trust Stats - No Fake Reviews */}
      <StatsBanner />

      <div id="method-section" className="scroll-mt-24">
        <Features />
      </div>

      <div id="features-section" className="scroll-mt-24">
        <AppFeatures />
      </div>

      {/* Comparison Table - Why Langos is Different */}
      <ComparisonTable />

      {/* Product Roadmap - The Future */}
      <RoadmapTeaser />

      {/* Pricing Preview - Mobile Discoverability */}
      <PricingPreview />

      {/* Final CTA */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 mb-8 tracking-tight">Stop guessing. Start speaking confidently — for free.</h2>
          <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto">Join thousands of learners who finally broke through and started having real conversations.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto">
              <span className="block w-full px-12 py-5 bg-indigo-600 text-white rounded-2xl font-bold text-xl hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 cursor-pointer text-center">
                Start Chatting with AI — No Credit Card Needed
              </span>
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-500">No credit card needed. Start speaking today.</p>
        </div>

        {/* Decorative Background Elements */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-cyan-100 rounded-full blur-3xl opacity-50 -z-10" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-64 bg-purple-100 rounded-full blur-3xl opacity-50 -z-10" />
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-8 h-8 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center">
                  <Image src="/logo.png" alt="Lango AI Logo" fill className="object-cover rounded-lg" sizes="32px" />
                </div>
                <span className="text-xl font-bold text-slate-900">Langos</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">The future of language learning is here. AI-powered, personalized, and effective.</p>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="#features" className="hover:text-indigo-600">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-indigo-600">Pricing</Link></li>
                <li><Link href="/dashboard" className="hover:text-indigo-600">Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-4">Support</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="/contact" className="hover:text-indigo-600">Contact</Link></li>
                <li><Link href="/faq" className="hover:text-indigo-600">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><Link href="/legal/privacy-policy" className="hover:text-indigo-600">Privacy</Link></li>
                <li><Link href="/legal/terms-of-service" className="hover:text-indigo-600">Terms</Link></li>
                <li><Link href="/legal/refund-policy" className="hover:text-indigo-600">Refund Policy</Link></li>
                <li><Link href="/legal/cookie-policy" className="hover:text-indigo-600">Cookie Policy</Link></li>
                <li><Link href="/legal/disclaimer" className="hover:text-indigo-600">Disclaimer</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 text-center md:text-left flex flex-col md:flex-row justify-between items-center text-sm text-slate-400">
            <p>© 2025 Langos AI. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              {/* Social icons could go here */}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
