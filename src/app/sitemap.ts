import { MetadataRoute } from 'next';
import { legalContent } from '@/lib/legalContent';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://langos.top';

    // Static Routes
    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        {
            url: `${baseUrl}/pricing`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        },
    ];

    // Dynamic Legal Routes
    const legalRoutes: MetadataRoute.Sitemap = Object.keys(legalContent).map((slug) => ({
        url: `${baseUrl}/legal/${slug}`,
        lastModified: new Date(), // Ideally, this would come from a "lastUpdated" field in the content if available
        changeFrequency: 'monthly',
        priority: 0.5,
    }));

    return [...staticRoutes, ...legalRoutes];
}
