/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { MetadataRoute } from 'next';
import { legalContent } from '@/lib/legalContent';
import { APP_URL } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = APP_URL;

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
        {
            url: `${baseUrl}/roadmap`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${baseUrl}/faq`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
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
