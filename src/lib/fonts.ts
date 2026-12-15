/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import localFont from 'next/font/local';
import { Noto_Nastaliq_Urdu } from 'next/font/google';

export const indoPak = localFont({
    src: './IndoPak.ttf',
    variable: '--font-indopak',
    display: 'swap',
});

export const notoNastaliq = Noto_Nastaliq_Urdu({
    subsets: ['arabic'],
    weight: ['400', '700'],
    variable: '--font-noto-nastaliq',
    display: 'swap',
});
