import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/dashboard/',
                    '/api/',
                    '/chat/',
                    '/profile/',
                    '/lessons/',
                    '/onboarding/',
                    '/search/'
                ],
            },
            // Block AI Scrapers / Training Bots explicitly (Valid Replacement for 'ai-train=no')
            {
                userAgent: ['GPTBot', 'Google-Extended', 'CCBot', 'FacebookBot', 'anthropic-ai'],
                disallow: ['/']
            }
        ],
        sitemap: 'https://langos.top/sitemap.xml',
    };
}
