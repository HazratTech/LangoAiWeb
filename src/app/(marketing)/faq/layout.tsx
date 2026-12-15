/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'FAQ | Langos AI - Frequently Asked Questions',
    description: 'Find answers to common questions about Langos AI. Learn about pricing, plans, subscriptions, supported languages, and how our AI language tutor works.',
    keywords: ['Langos FAQ', 'AI Language Learning Questions', 'Langos Pricing', 'How Langos Works', 'AI Credits Explained'],
    openGraph: {
        title: 'Langos AI - Frequently Asked Questions',
        description: 'Get answers to all your questions about AI-powered language learning.',
        type: 'website',
    }
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
