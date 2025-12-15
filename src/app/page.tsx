'use client';

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight, Sparkles, Brain, Globe, Zap, MessageCircle, Target, Menu, X, Star, Check, Play, Shield, Users } from "lucide-react";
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
    <div className="min-h-screen bg-slate-50 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      {/* Navbar */}
      <nav className="fixed w-full z-50 transition-all duration-300 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
              <img src="/logo.png" alt="Lango" className="w-full h-full object-cover rounded-xl" />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">Langos</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollToSection('features')} className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Features</button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Method</button>
            <Link href="/pricing" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Pricing</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href={isSignedIn ? "/dashboard" : "/sign-in"}>
              <button className="hidden md:block px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all hover:scale-105 shadow-xl shadow-slate-900/20 active:scale-95">
                {isSignedIn ? 'Open App' : 'Log In'}
              </button>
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
            <button onClick={() => scrollToSection('features')} className="text-2xl font-bold text-slate-800 hover:text-indigo-600">Features</button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-2xl font-bold text-slate-800 hover:text-indigo-600">Method</button>
            <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="text-2xl font-bold text-slate-800 hover:text-indigo-600">Pricing</Link>
            <hr className="border-slate-100 my-4" />
            <Link href={isSignedIn ? "/dashboard" : "/sign-in"} onClick={() => setIsMenuOpen(false)}>
              <button className="w-full px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/20">
                {isSignedIn ? 'Go to Dashboard' : 'Log In / Sign Up'}
              </button>
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-r from-indigo-200 via-purple-200 to-cyan-100 rounded-[100%] opacity-40 blur-3xl animate-blob-pulse pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-gradient-to-tr from-cyan-100 to-blue-100 rounded-full opacity-30 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 border border-indigo-100/50 rounded-full mb-8 shadow-sm backdrop-blur-sm animate-fade-in-up">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600"></span>
              </span>
              <span className="text-xs font-bold text-indigo-900 tracking-wide uppercase">AI-Powered Fluency Engine 2.0</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 mb-8 leading-[1.1] tracking-tight animate-fade-in-up delay-100">
              Speak any language. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500">
                Fluently.
              </span>
            </h1>

            <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up delay-200">
              The world's most advanced AI tutor. Real conversations, instant corrections, and a curriculum that adapts to <em>you</em>—not the other way around.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-300">
              <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto">
                <button className="w-full h-14 px-8 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-black hover:scale-105 transition-all shadow-2xl shadow-slate-900/30 flex items-center justify-center gap-3 group">
                  Start Learning Free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <button onClick={() => scrollToSection('how-it-works')} className="w-full sm:w-auto h-14 px-8 bg-white text-slate-900 border border-slate-200 rounded-2xl font-bold text-lg hover:border-indigo-300 hover:bg-indigo-50/50 transition-all flex items-center justify-center gap-3">
                <Play className="w-4 h-4 fill-current" />
                How It Works
              </button>
            </div>

            {/* Social Proof */}
            <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-center gap-8 animate-fade-in-up delay-500">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center overflow-hidden">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i * 123}`} alt="User" />
                  </div>
                ))}
                <div className="w-10 h-10 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-xs font-bold text-indigo-600">
                  +10k
                </div>
              </div>
              <div className="flex flex-col items-center md:items-start">
                <div className="flex text-yellow-500 mb-1">
                  {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-sm font-semibold text-slate-600">Loved by 10,000+ language learners</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Features */}
      <section id="features" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-6">Everything you need to <span className="text-indigo-600">become fluent.</span></h2>
            <p className="text-xl text-slate-500">Traditional apps teach you words. Langos teaches you to speak.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 h-auto md:h-[600px]">
            {/* Main Feature - Large */}
            <div className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl p-8 relative overflow-hidden group text-white flex flex-col justify-end shadow-2xl shadow-indigo-900/20">
              <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-transparent to-indigo-900/50 z-10" />
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-purple-500 rounded-full opacity-30 blur-3xl group-hover:opacity-40 transition-opacity" />

              <div className="relative z-20 mb-auto mt-4">
                <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold mb-4 border border-white/10">AI Conversations</span>
                <h3 className="text-3xl font-bold mb-3">Your Personal AI Tutor.</h3>
                <p className="text-indigo-200 leading-relaxed max-w-sm">Chat about anything. Get instant corrections on grammar, pronunciation, and tone. It's like having a native speaker in your pocket 24/7.</p>
              </div>

              {/* Chat Simulator Visual */}
              <div className="relative z-20 bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/10 mt-8 translate-y-4 group-hover:translate-y-2 transition-transform">
                <div className="flex gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center"><Brain className="w-4 h-4" /></div>
                  <div className="bg-white/20 rounded-2xl rounded-tl-none p-3 text-sm">Hola! ¿Cómo estás hoy?</div>
                </div>
                <div className="flex gap-3 flex-row-reverse">
                  <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-xs">You</div>
                  <div className="bg-indigo-500 rounded-2xl rounded-tr-none p-3 text-sm">Muy bien, gracias! Y tu?</div>
                </div>
              </div>
            </div>

            {/* Feature 2 - Medium */}
            <div className="md:col-span-2 bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:border-indigo-100 transition-colors relative overflow-hidden group">
              <div className="absolute top-4 right-4 bg-white p-2 rounded-xl shadow-sm">
                <Globe className="w-6 h-6 text-cyan-500" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2 mt-8">16+ Languages</h3>
              <p className="text-slate-500 mb-6">From Spanish to Japanese, verify your mastery across the globe.</p>
              <div className="flex flex-wrap gap-2 transition-all">
                {LANGUAGES.slice(0, 6).map(l => (
                  <span key={l.code} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-bold text-slate-900 shadow-sm">{l.label}</span>
                ))}
                <span className="px-2 py-1 bg-white border border-slate-200 rounded-md text-xs font-bold text-slate-900 shadow-sm">+10 more</span>
              </div>
            </div>

            {/* Feature 3 - Small */}
            <div className="bg-blue-50/50 rounded-3xl p-8 border border-blue-100 hover:shadow-lg transition-all relative group overflow-hidden">
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all" />
              <Target className="w-8 h-8 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-1">Gamified</h3>
              <p className="text-slate-500 text-sm">Earn XP, maintain streaks, and climb leaderboards.</p>
            </div>

            {/* Feature 4 - Small */}
            <div className="bg-green-50/50 rounded-3xl p-8 border border-green-100 hover:shadow-lg transition-all relative group overflow-hidden">
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-green-500/10 rounded-full blur-xl group-hover:bg-green-500/20 transition-all" />
              <Zap className="w-8 h-8 text-green-600 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-1">Instant Speed</h3>
              <p className="text-slate-500 text-sm">Fastest AI response times for fluid conversation.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-slate-50 border-t border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block px-4 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-bold text-indigo-600 uppercase tracking-wider mb-6">
            Simple Process
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-16">Start speaking in minutes.</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-slate-200 via-indigo-200 to-slate-200 z-0"></div>

            {[
              { title: "Pick a Language", desc: "Choose from our supported languages.", icon: Globe, color: "text-indigo-600" },
              { title: "Start Chatting", desc: "Talk to your AI tutor about any topic.", icon: MessageCircle, color: "text-purple-600" },
              { title: "Get Fluent", desc: "Track progress and master nuances.", icon: Star, color: "text-amber-500" }
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center">
                <div className="w-24 h-24 bg-white rounded-3xl shadow-xl shadow-slate-200/50 flex items-center justify-center mb-8 border border-slate-100 group hover:scale-110 transition-transform duration-300">
                  <step.icon className={`w-10 h-10 ${step.color}`} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-500 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
                <div className="mt-6 w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-sm border border-slate-200">
                  {i + 1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust/Testimonial Strip */}
      <section className="py-20 bg-slate-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-12 flex items-center justify-center gap-3">
            <Shield className="w-6 h-6 text-green-400" /> Trusted by language enthusiasts everywhere.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {[
              { quote: "Finally an app that actually lets me SPEAK. The AI is uncannily realistic.", author: "Sarah M.", role: "Spanish Learner" },
              { quote: "I learned more Japanese in 2 weeks with Langos than 6 months of classes.", author: "James T.", role: "Japanese Learner" },
              { quote: "The instant corrections are a game changer. It's addicting!", author: "Elena R.", role: "French Learner" },
            ].map((t, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-colors">
                <div className="flex text-yellow-500 mb-4 gap-1">
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-5 h-5 fill-current" />)}
                </div>
                <p className="text-lg font-medium text-slate-200 mb-6">"{t.quote}"</p>
                <div>
                  <div className="font-bold">{t.author}</div>
                  <div className="text-sm text-slate-500">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-black text-slate-900 mb-8 tracking-tight">Ready to start your journey?</h2>
          <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto">Join thousands of others who are mastering new languages with the power of AI.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href={isSignedIn ? "/dashboard" : "/sign-up"} className="w-full sm:w-auto">
              <button className="w-full px-12 py-5 bg-indigo-600 text-white rounded-2xl font-bold text-xl hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30">
                Get Started Now
              </button>
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-400">No credit card required for free tier.</p>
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
                <div className="w-8 h-8 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center">
                  <img src="/logo.png" alt="Lango" className="w-full h-full object-cover rounded-lg" />
                </div>
                <span className="text-xl font-bold text-slate-900">Langos</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">The future of language learning is here. AI-powered, personalized, and effective.</p>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link href="#features" className="hover:text-indigo-600">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-indigo-600">Pricing</Link></li>
                <li><Link href="/dashboard" className="hover:text-indigo-600">Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><Link href="/contact" className="hover:text-indigo-600">Contact</Link></li>
                <li><Link href="/faq" className="hover:text-indigo-600">FAQ</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-500">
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
    </div>
  );
}
