/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

/**
 * Checks if the text contains characters from RTL scripts (Arabic, Hebrew, Urdu, Farsi, etc.)
 * Uses Unicode ranges for known RTL scripts.
 */
export const isRtl = (text: string): boolean => {
    if (!text) return false;

    // Regex for RTL Characters:
    // \u0591-\u07FF : Hebrew, Arabic, Syriac, Thaana, N'Ko
    // \uFB1D-\uFDFD : Hebrew/Arabic Presentation Forms
    // \uFE70-\uFEFC : Arabic Presentation Forms B
    const rtlRegex = /[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/;

    return rtlRegex.test(text);
};

/**
 * Returns 'rtl' or 'ltr' based on content.
 * Defaults to 'ltr' if no strong RTL signal is found.
 */
export const getTextDirection = (text: string): 'rtl' | 'ltr' => {
    return isRtl(text) ? 'rtl' : 'ltr';
};
