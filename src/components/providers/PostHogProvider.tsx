'use client';

/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth, useUser } from '@clerk/nextjs';


// Removed global init to prevent main-thread blocking


export function PostHogProvider({ children }: { children: React.ReactNode }) {
    return (
        <PHProvider client={posthog}>
            <Suspense fallback={null}>
                <PostHogPageView />
            </Suspense>
            {children}
        </PHProvider>
    );
}

function PostHogPageView() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const { isSignedIn, userId } = useAuth();
    const { user } = useUser();

    // Track Pageviews
    // Track Pageviews - Lazy Load
    useEffect(() => {
        const initPostHog = async () => {
            if (pathname && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
                const ph = (await import('posthog-js')).default;

                // Initialize if not already done
                if (!ph.__loaded) {
                    ph.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
                        api_host: `${window.location.origin}/ingest`,
                        person_profiles: 'identified_only',
                        capture_pageview: false,
                        loaded: (p) => {
                            p.capture('$pageview', { '$current_url': window.location.href });
                        }
                    });
                } else {
                    ph.capture('$pageview', { '$current_url': window.location.href });
                }
            }
        };

        // Small delay to prioritize Hydration
        const timer = setTimeout(initPostHog, 2000); // 2s delay
        return () => clearTimeout(timer);
    }, [pathname, searchParams]);

    // Identify User
    useEffect(() => {
        if (isSignedIn && userId && user) {
            posthog.identify(userId, {
                email: user.primaryEmailAddress?.emailAddress,
                username: user.fullName
            });
        } else if (!isSignedIn) {
            posthog.reset();
        }
    }, [isSignedIn, userId, user]);

    return null;
}
