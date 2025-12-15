'use client';

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Sparkles, Brain, Globe, Zap, MessageCircle, Target, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGES } from "@/constants/languages";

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
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-indigo-50 to-purple-50 overflow-hidden pb-20">
        {/* Background Blob */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[1200px] bg-gradient-to-r from-indigo-200 via-purple-200 to-cyan-200 rounded-full opacity-30 blur-3xl animate-blob-pulse"></div>

        {/* Navbar */}
        <nav className="relative z-50 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 overflow-hidden">
              <img src="/logo.png" alt="Lango" className="w-full h-full object-cover" />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tight">Langos</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('features')} className="text-sm font-bold text-gray-600 hover:text-indigo-600 transition-colors">Features</button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-sm font-bold text-gray-600 hover:text-indigo-600 transition-colors">Method</button>
            <Link href="/pricing" className="text-sm font-bold text-gray-600 hover:text-indigo-600 transition-colors">Pricing</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href={isSignedIn ? "/dashboard" : "/sign-in"}>
              <button className="hidden md:block px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all hover:scale-105 shadow-lg shadow-gray-900/20">
                {isSignedIn ? 'Go to App' : 'Log In'}
              </button>
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu Overlay */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl md:hidden pt-24 px-6 animate-fade-in-down">
            <div className="flex flex-col gap-6 text-center">
              <button onClick={() => scrollToSection('features')} className="text-2xl font-bold text-gray-800 hover:text-indigo-600">Features</button>
              <button onClick={() => scrollToSection('how-it-works')} className="text-2xl font-bold text-gray-800 hover:text-indigo-600">Method</button>
              <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="text-2xl font-bold text-gray-800 hover:text-indigo-600">Pricing</Link>
              <hr className="border-gray-100 my-4" />
              <Link href={isSignedIn ? "/dashboard" : "/sign-in"} onClick={() => setIsMenuOpen(false)}>
                <button className="w-full px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/20">
                  {isSignedIn ? 'Go to Dashboard' : 'Log In / Sign Up'}
                </button>
              </Link>
            </div>
          </div>
        )}

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center mt-20 pt-10 pb-20 px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full mb-8 animate-fade-in-up">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
            </span>
            <span className="text-sm font-bold text-indigo-900 tracking-wide uppercase">AI-Powered Fluency</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-8 leading-tight tracking-tight animate-fade-in-up delay-100">
            Master any language with <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500">Langos AI</span>
          </h1>

          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
            The world's most advanced AI tutor. Personalized conversations, real-time corrections, and a curriculum that adapts to <em>you</em>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
            <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto">
              <button className="w-full px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg hover:shadow-xl hover:shadow-indigo-500/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                Start Learning Free <Zap className="w-5 h-5" />
              </button>
            </Link>
            <button onClick={() => scrollToSection('how-it-works')} className="w-full sm:w-auto px-8 py-4 bg-white text-gray-900 border-2 border-gray-200 rounded-2xl font-bold text-lg hover:border-gray-900 hover:bg-gray-50 transition-all">
              See How It Works
            </button>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-gray-500 opacity-80 animate-fade-in-up delay-500 transition-all duration-500">
            <span className="text-lg sm:text-xl font-bold flex items-center gap-2"><Globe className="w-5 h-5 text-indigo-500" /> {LANGUAGES.length}+ Languages</span>
            <span className="text-lg sm:text-xl font-bold flex items-center gap-2"><Brain className="w-5 h-5 text-purple-500" /> GPT-4 Intelligence</span>
            <span className="text-lg sm:text-xl font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-pink-500" /> Instant Feedback</span>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white relative">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">Why Langos?</h2>
            <p className="text-xl text-gray-500">Traditional apps teach you words. Langos teaches you to speak.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <MessageCircle className="w-8 h-8 text-white" />,
                color: "bg-blue-500",
                title: "Real Conversations",
                desc: "Chat with an AI that understands context, slang, and nuance. It's like having a native speaker in your pocket."
              },
              {
                icon: <Brain className="w-8 h-8 text-white" />,
                color: "bg-purple-500",
                title: "Adaptive Curriculum",
                desc: "No static lessons. Langos generates a personalized syllabus based on your interests and progress."
              },
              {
                icon: <Target className="w-8 h-8 text-white" />,
                color: "bg-pink-500",
                title: "Instant Correction",
                desc: "Get gentle, real-time feedback on your grammar and pronunciation without the fear of judgment."
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-3xl bg-gray-50 hover:bg-white border border-gray-100 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 group">
                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-6 shadow-lg rotate-3 group-hover:rotate-6 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section (New ID) */}
      <section id="how-it-works" className="py-20 bg-gray-50 border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-8">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <span className="text-5xl font-black text-indigo-200 mb-4 block">1</span>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Pick a Language</h3>
              <p className="text-gray-600 text-sm">Choose from {LANGUAGES.length}+ supported languages including Native scripts.</p>
            </div>
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <span className="text-5xl font-black text-purple-200 mb-4 block">2</span>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Chat & Learn</h3>
              <p className="text-gray-600 text-sm">Engage in realistic conversations with our AI tutor tailored to your level.</p>
            </div>
            <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <span className="text-5xl font-black text-pink-200 mb-4 block">3</span>
              <h3 className="font-bold text-lg mb-2 text-gray-900">Master Fluency</h3>
              <p className="text-gray-600 text-sm">Track progress, earn gems, and gain confidence in real-world speaking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-lg flex items-center justify-center overflow-hidden">
              <img src="/logo.png" alt="Lango" className="w-full h-full object-cover" />
            </div>
            <span className="text-xl font-bold">Langos</span>
          </div>
          <div className="text-gray-400 text-sm">
            © 2025 Langos AI. All rights reserved.
          </div>
          <div className="flex flex-wrap gap-6 justify-center md:justify-end">
            <Link href="/legal/privacy-policy" className="text-gray-400 hover:text-white transition-colors">Privacy</Link>
            <Link href="/legal/terms-of-service" className="text-gray-400 hover:text-white transition-colors">Terms</Link>
            <Link href="/legal/refund-policy" className="text-gray-400 hover:text-white transition-colors">Refunds</Link>
            <Link href="/legal/cookie-policy" className="text-gray-400 hover:text-white transition-colors">Cookies</Link>
            <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link>
            <Link href="/legal/disclaimer" className="text-gray-400 hover:text-white transition-colors">Disclaimer</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
