/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { API_URL, API_KEY } from '@/lib/config';
import LanguageDropdown from '@/components/ui/LanguageDropdown';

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
        if (field === 'targetLanguage' && typeof window !== 'undefined') {
            localStorage.setItem('preferredLanguage', lang);
        }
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
        <div className="w-full relative z-30">
            <LanguageDropdown
                selectedCode={selected}
                onSelect={(code) => handleSave(code)}
            />
        </div>
    );
}

