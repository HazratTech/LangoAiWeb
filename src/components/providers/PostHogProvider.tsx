'use client';
import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth, useUser } from '@clerk/nextjs';

if (typeof window !== 'undefined') {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY || '', {
        api_host: `${window.location.origin}/ingest`, // Use local proxy to bypass adblockers
        person_profiles: 'identified_only',
        capture_pageview: false // Managed manually
    });
}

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
    useEffect(() => {
        if (pathname && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
            const url = window.location.href; // More robust than manual construction
            posthog.capture('$pageview', {
                '$current_url': url,
            });
            console.log(`[PostHog] Pageview captured: ${url}`);
        }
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
