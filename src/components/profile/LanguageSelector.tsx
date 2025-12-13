
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { motion } from 'framer-motion';
import { Check, Globe } from 'lucide-react';
import { LANGUAGES } from '@/constants/languages';
import { API_URL, API_KEY } from '@/lib/config';

interface LanguageSelectorProps {
    selected: string;
    onSelect: (lang: string) => void;
    label: string;
}

export default function LanguageSelector({ currentLang, field, onUpdate }: { currentLang: string, field: 'targetLanguage' | 'nativeLanguage', onUpdate: () => void }) {
    const { getToken } = useAuth();
    const [selected, setSelected] = useState(currentLang);
    const [isSaving, setIsSaving] = useState(false);

    // Sync local state when prop changes (e.g. initial load)
    useEffect(() => {
        setSelected(currentLang);
    }, [currentLang]);

    const handleSave = async (lang: string) => {
        setSelected(lang);
        setIsSaving(true);
        try {
            const token = await getToken();
            await fetch(`${API_URL}/api/user/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    'x-api-key': API_KEY
                },
                // We reuse the profile endpoint but we need to make sure handleProfile update handles other fields 
                // OR we create a specific language endpoint. 
                // Let's modify profile endpoint to accept targetLanguage first.
                body: JSON.stringify({ [field]: lang })
            });
            onUpdate();
        } catch (err) {
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {LANGUAGES.map((lang) => (
                <motion.button
                    key={lang.code}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSave(lang.code)}
                    className={`relative p-4 rounded-2xl border-2 flex flex-col items-center gap-3 transition-colors ${selected === lang.code
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                        : 'border-gray-200 bg-white hover:border-indigo-200 text-gray-900'
                        } `}
                >
                    <span className="text-4xl">{lang.flag}</span>
                    <span className="font-bold">{lang.label}</span>
                    {selected === lang.code && (
                        <div className="absolute top-2 right-2 p-1 bg-indigo-500 rounded-full text-white">
                            <Check className="w-3 h-3" />
                        </div>
                    )}
                </motion.button>
            ))}
        </div>
    );
}

