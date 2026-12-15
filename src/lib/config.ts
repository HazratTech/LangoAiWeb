/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

export const APP_URL = (
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')
).replace(/\/$/, '');

export const API_URL = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'
).replace(/\/$/, '');

export const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@example.com';
export const DISCORD_INVITE_URL = process.env.NEXT_PUBLIC_DISCORD_INVITE_URL || '';
export const UNITY_GAME_ID = process.env.NEXT_PUBLIC_UNITY_GAME_ID || '';
export const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
export const ADSENSE_SLOT_ID = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || '';
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || '';
