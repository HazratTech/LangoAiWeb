/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Pricing | Langos AI - Affordable AI Language Learning',
    description: 'Choose the perfect plan for your language learning journey. Start free with 25 AI Credits/month or go Pro with 1,500+ Credits. Regional pricing available. Cancel anytime.',
    keywords: ['Langos Pricing', 'AI Language Tutor Cost', 'Language Learning Subscription', 'Free Language App', 'Pro Plan'],
    openGraph: {
        title: 'Langos AI Pricing - Start Learning for Free',
        description: 'Flexible pricing for every learner. Free tier available. Upgrade to Pro for unlimited AI conversations.',
        type: 'website',
    }
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
