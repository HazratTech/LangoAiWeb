/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtectedRoute = createRouteMatcher([
    '/dashboard(.*)',
    '/chat(.*)',
    '/profile(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
    // 1. Force non-www redirect (Canonicalization) when configured
    const host = req.headers.get('host');
    if (host && host.startsWith('www.')) {
        const newUrl = new URL(req.url);
        if (process.env.NEXT_PUBLIC_APP_URL) {
            try {
                newUrl.host = new URL(process.env.NEXT_PUBLIC_APP_URL).host;
            } catch {
                newUrl.host = host.replace(/^www\./, '');
            }
        } else {
            newUrl.host = host.replace(/^www\./, '');
        }
        return Response.redirect(newUrl, 301);
    }

    if (isProtectedRoute(req)) await auth.protect();
});

export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)',
    ],
};
