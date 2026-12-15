/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import type { MetadataRoute } from 'next';
import { APP_URL } from '@/lib/config';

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
                    '/search/',
                ],
            },
            {
                userAgent: [
                    'GPTBot',
                    'Google-Extended',
                    'CCBot',
                    'FacebookBot',
                    'anthropic-ai',
                ],
                disallow: '/',
            },
        ],
        sitemap: `${APP_URL}/sitemap.xml`,
    };
}
