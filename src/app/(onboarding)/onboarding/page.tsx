'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@clerk/nextjs';
import { ArrowRight, Check, Sparkles, Globe, User, Plane, Briefcase, Brain, Gamepad2 } from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { useUserStatsContext } from '@/context/UserStatsContext';
import { API_URL, API_KEY } from '@/lib/config';
import LanguageDropdown from '@/components/ui/LanguageDropdown';
import Image from 'next/image';

// Steps: 0=Welcome, 1=Name, 2=NativeLang, 3=TargetLang, 4=Motivation, 5=Age
const TOTAL_STEPS = 6;

export default function OnboardingPage() {
    const router = useRouter();
    const { getToken } = useAuth();
    const { user } = useUser();
    const { refreshStats } = useUserStatsContext();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);

    // Form State
    const [displayName, setDisplayName] = useState('');
    const [nativeLang, setNativeLang] = useState('English');
    const [targetLang, setTargetLang] = useState('Spanish');
    const [motivation, setMotivation] = useState('');
    const [ageGroup, setAgeGroup] = useState('');

    const handleSkip = async () => {
        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({ onboardingCompleted: true })
            });
            await refreshStats(); // Determine new state before redirect
            router.push('/dashboard');
        } catch (e) {
            console.error(e);
            router.push('/dashboard');
        }
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const handleComplete = async () => {
        setLoading(true);
        try {
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                body: JSON.stringify({
                    displayName,
                    nativeLanguage: nativeLang,
                    targetLanguage: targetLang,
                    onboardingCompleted: true,
                    learningGoal: motivation,
                    ageGroup: ageGroup
                })
            });

            if (res.ok) {
                // @ts-ignore
                const myCanvas = document.createElement('canvas');
                document.body.appendChild(myCanvas);
                myCanvas.style.position = 'fixed';
                myCanvas.style.top = '0';
                myCanvas.style.left = '0';
                myCanvas.style.width = '100vw';
                myCanvas.style.height = '100vh';
                myCanvas.style.pointerEvents = 'none';
                myCanvas.style.zIndex = '9999';

                // Trigger global confetti manually or via library if available globally
                // For now just redirect
                toast.success("Welcome aboard! Your 3-Day Pro Pass is active.");
                await refreshStats(); // VITAL: Update context so Dashboard doesn't redirect back
                router.push('/dashboard');
            } else {
                toast.error("Something went wrong.");
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to save profile.");
        } finally {
            setLoading(false);
        }
    };

    // Initialize display name from clerk once
    const [hasInitializedName, setHasInitializedName] = useState(false);

    useEffect(() => {
        if (user && !hasInitializedName) {
            const nameToUse = user.firstName || user.fullName || '';
            console.log("Onboarding: Found user data", { firstName: user.firstName, fullName: user.fullName });

            if (nameToUse) {
                setDisplayName(nameToUse);
                setHasInitializedName(true);
            }
        }
    }, [user, hasInitializedName]);


    const motivations = [
        { id: 'travel', label: 'Travel', desc: 'Explore new cultures', icon: Plane },
        { id: 'career', label: 'Career', desc: 'Boost job prospects', icon: Briefcase },
        { id: 'brain', label: 'Brain Training', desc: 'Keep mind sharp', icon: Brain },
        { id: 'fun', label: 'Just for Fun', desc: 'Enjoy learning', icon: Gamepad2 },
    ];

    return (
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-indigo-50 min-h-[600px] flex flex-col relative">
            {/* Skip Controller */}
            <div className="absolute top-6 right-6 z-50">
                <button
                    onClick={handleSkip}
                    className="text-gray-400 hover:text-gray-600 font-bold text-sm transition-colors"
                >
                    Skip
                </button>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 bg-gray-100 w-full">
                <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                />
            </div>

            <div className="flex-1 p-8 md:p-12 flex flex-col items-center justify-center text-center max-w-2xl mx-auto w-full">
                <AnimatePresence mode="wait">

                    {/* STEP 0: WELCOME */}
                    {step === 0 && (
                        <motion.div
                            key="step0"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-indigo-200 shadow-xl">
                                <Sparkles className="w-10 h-10" />
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight">
                                Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Langos AI</span>
                            </h1>
                            <p className="text-xl text-gray-500 font-medium max-w-md mx-auto">
                                The world's most intelligent language tutor. Let's personalize your experience in just 30 seconds.
                            </p>
                            <div className="pt-8">
                                <button onClick={nextStep} className="px-10 py-4 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-black hover:scale-105 transition-all shadow-xl shadow-gray-200 flex items-center gap-2 mx-auto">
                                    Let's Get Started <ArrowRight className="w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 1: NAME */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full space-y-8"
                        >
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-gray-900">What should we call you?</h2>
                                <p className="text-gray-500">Your AI tutor will use this name to address you.</p>
                            </div>

                            <div className="relative max-w-md mx-auto">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    placeholder="Your Name (e.g. Alex)"
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-lg font-bold outline-none focus:border-indigo-500 focus:bg-white transition-all text-center text-gray-900"
                                    autoFocus
                                />
                            </div>

                            <button
                                onClick={nextStep}
                                disabled={!displayName.trim()}
                                className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700 transition-colors"
                            >
                                Continue
                            </button>
                        </motion.div>
                    )}

                    {/* STEP 2: NATIVE LANG */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full space-y-8"
                        >
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-gray-900">What is your native language?</h2>
                                <p className="text-gray-500">We'll use this for explanations and translations.</p>
                            </div>

                            <div className="max-w-xs mx-auto text-left relative z-20">
                                <LanguageDropdown selectedCode={nativeLang} onSelect={setNativeLang} />
                            </div>

                            <div className="flex gap-4 justify-center pt-8">
                                <button onClick={prevStep} className="px-6 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl">Back</button>
                                <button onClick={nextStep} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700">Continue</button>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 3: TARGET LANG */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full space-y-8"
                        >
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-gray-900">What do you want to learn?</h2>
                                <p className="text-gray-500">Choose the language you want to master.</p>
                            </div>

                            <div className="max-w-xs mx-auto text-left relative z-20">
                                <LanguageDropdown selectedCode={targetLang} onSelect={setTargetLang} />
                            </div>

                            <div className="flex gap-4 justify-center pt-8">
                                <button onClick={prevStep} className="px-6 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl">Back</button>
                                <button onClick={nextStep} className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700">Continue</button>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 4: MOTIVATION */}
                    {step === 4 && (
                        <motion.div
                            key="step4"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full space-y-8"
                        >
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-gray-900">Why are you learning?</h2>
                                <p className="text-gray-500">This helps us tailor your lessons.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                                    {motivations.map(m => {
                                        const Icon = m.icon;
                                        return (
                                            <button
                                                key={m.id}
                                                onClick={() => setMotivation(m.id)}
                                                className={`p-6 rounded-2xl border-2 transition-all text-left flex flex-col gap-1
                                                    ${motivation === m.id
                                                        ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500'
                                                        : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50'
                                                    }
                                                `}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Icon className="w-5 h-5 text-indigo-600" />
                                                    <span className="text-lg font-bold text-gray-900">{m.label}</span>
                                                </div>
                                                <span className="text-sm text-gray-500">{m.desc}</span>
                                            </button>
                                        );
                                    })}
                            </div>

                            <div className="flex gap-4 justify-center pt-8">
                                <button onClick={prevStep} className="px-6 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl">Back</button>
                                <button
                                    onClick={nextStep}
                                    disabled={loading || !motivation}
                                    className="px-10 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    Continue
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 5: AGE GROUP */}
                    {step === 5 && (
                        <motion.div
                            key="step5"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="w-full space-y-8"
                        >
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-gray-900">How old are you?</h2>
                                <p className="text-gray-500">This helps us adjust the content difficulty.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                                {['14-18', '19-24', '25-34', '35+'].map(age => (
                                    <button
                                        key={age}
                                        onClick={() => setAgeGroup(age)}
                                        className={`p-6 rounded-2xl border-2 transition-all text-center
                                            ${ageGroup === age
                                                ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500'
                                                : 'border-gray-200 hover:border-indigo-200 hover:bg-gray-50'
                                            }
                                        `}
                                    >
                                        <span className="text-xl font-bold text-gray-900">{age}</span>
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-4 justify-center pt-8">
                                <button onClick={prevStep} className="px-6 py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl">Back</button>
                                <button
                                    onClick={handleComplete}
                                    disabled={loading || !ageGroup}
                                    className="px-10 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {loading ? 'Activating Pro Pass...' : 'Start Learning with Pro Pass'}
                                    {!loading && <Check className="w-5 h-5" />}
                                </button>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
}
