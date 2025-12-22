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
            // Standard approach to block AI scrapers via User-Agent (No custom directives)
            {
                userAgent: ['GPTBot', 'Google-Extended', 'CCBot', 'FacebookBot', 'anthropic-ai'],
                disallow: ['/']
            }
        ],
        sitemap: 'https://langos.top/sitemap.xml',
    };
}
