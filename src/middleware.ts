import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtectedRoute = createRouteMatcher([
    '/dashboard(.*)',
    '/chat(.*)',
    '/profile(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
    // 1. Force non-www redirect (Canonicalization)
    const host = req.headers.get('host');
    if (host && host.includes('www.')) {
        const newUrl = new URL(req.url);
        newUrl.host = 'langos.top';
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
