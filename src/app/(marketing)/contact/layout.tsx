/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Contact Us | Langos AI Support',
    description: 'Get in touch with the Langos AI team. Have questions about our AI language tutor? Need support or want to provide feedback? We respond within 2 hours.',
    keywords: ['Contact Langos', 'AI Tutor Support', 'Language Learning Help', 'Langos Customer Service'],
    openGraph: {
        title: 'Contact Langos AI',
        description: 'Reach out to our team for support, partnership inquiries, or feedback.',
        type: 'website',
    }
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
