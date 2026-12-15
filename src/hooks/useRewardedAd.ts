/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { API_URL, API_KEY, UNITY_GAME_ID } from '@/lib/config';
import { useAuth } from '@clerk/nextjs';

// If you use Monetag/Adsterra/etc, put your Direct Link/Vast URL here:
const AD_DIRECT_LINK = process.env.NEXT_PUBLIC_AD_DIRECT_LINK || '';

export const useRewardedAd = (onReward?: () => void) => {
    const { getToken } = useAuth();
    const [isAdLoading, setIsAdLoading] = useState(false);
    const [isAdReady, setIsAdReady] = useState(true);

    const showAd = async () => {
        setIsAdLoading(true);
        let adWindow: Window | null = null;

        try {
            // 1. Mobile Wrapper (Capacitor/Unity Integration)
            // @ts-ignore
            if (typeof window !== 'undefined' && window.UnityAds) {
                console.log("Showing Native Unity Ad...");
                // window.UnityAds.show(...) implementation here
            }
            // 2. Web Direct Link (Monetag/Adsterra)
            else if (AD_DIRECT_LINK && false) { // Disabled: Monetag links are redirected to spam (Telegram)
                console.log("Opening Ad Link:", AD_DIRECT_LINK);
                adWindow = window.open(AD_DIRECT_LINK, '_blank');
                toast.info("Watch the ad in the new tab to claim your reward!");

                // Wait for "watch time" (e.g. 10 seconds)
                await new Promise(resolve => setTimeout(resolve, 8000));
            }
            // 3. Fallback Mock Ad (Development Mode)
            else {
                console.log("Simulating Mock Ad...");
                await new Promise(resolve => setTimeout(resolve, 3000));
            }

            // 4. Grant Reward
            const token = await getToken();
            const res = await fetch(`${API_URL}/api/user/ad-reward`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'x-api-key': API_KEY }
            });
            const data = await res.json();

            if (res.ok) {
                toast.success(data.message);
                if (onReward) onReward();
            } else {
                toast.error(data.error);
            }

        } catch (error) {
            console.error("Ad Error:", error);
            toast.error("Failed to load ad.");
        } finally {
            setIsAdLoading(false);
            if (adWindow) {
                // Focus back on our window if possible, or just let user close tab
            }
        }
    };

    return { showAd, isAdLoading, isAdReady };
};
