import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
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
        sitemap: 'https://langos.top/sitemap.xml',
    };
}
