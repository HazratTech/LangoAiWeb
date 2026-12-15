/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { indoPak, notoNastaliq } from "@/lib/fonts";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import CookieBanner from "@/components/ui/CookieBanner";
import Script from "next/script";

import { UserStatsProvider } from "@/context/UserStatsContext";
import { UpgradeModalProvider } from "@/context/UpgradeModalContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Toaster } from "sonner";
import { ADSENSE_CLIENT_ID, APP_URL, GA_MEASUREMENT_ID, SUPPORT_EMAIL } from "@/lib/config";
import { PostHogProvider } from "@/components/providers/PostHogProvider";
import PWAProvider from "@/components/pwa/PWAProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  authors: [{ name: "Hazrat Ummar Shaikh", url: "https://github.com/ihazratummar" }],
  creator: "Hazrat Ummar Shaikh",
  publisher: "Hazrat Ummar Shaikh",
  alternates: {
    canonical: "/",
  },
  title: "Langos AI - Master Any Language with AI",
  description: "Experience the world's most advanced AI language tutor. Master new languages with personalized conversations, real-time pronunciation corrections, and a curated curriculum. Start your free fluency journey today.",
  keywords: [
    // Brand
    "Langos", "Langos AI", "Langos AI Tutor", "Ai Tutor", "Ai Language Learning Website", "Ai Language Teacher", "Ai Teacher",
    // English General
    "language learning english", "language learning apps", "best language learning apps", "top language learning apps", "english language learning podcasts",
    "korean language learning", "spanish language learning for beginners", "language learning online", "language learning tips", "language learning courses", "language learning software",
    // English Commercial
    "free apps for language learning", "best language learning apps free", "online language learning platforms",
    // New Additions
    "japanese language learning app", "chinese language learning apps", "italian language learning apps", "french language learning apps",
    "russian language learning app", "learn italian language app", "best japanese language learning software", "free french language learning apps",
    "best french language learning app", "free italian language learning apps", "french language learning software", "greek language learning apps",
    "where to learn latin language", "best italian language learning software", "german language learning apps", "japanese language learning software", "polish language learning apps",
    // Hindi
    "भाषा सीखने की ऐप", "एआई भाषा सीखने ऐप", "अंग्रेजी बोलने का अभ्यास", "शब्दावली सीखने ऐप", "AI से भाषा सीखें",
    "मुफ्त भाषा सीखने की ऐप", "भाषा सीखें मुफ्त",

    // Language Pairs (Learn X from Y)
    "learn English from Spanish", "learn Spanish from English", "learn French from English", "learn English from French",
    "learn German from English", "learn English from German", "learn Italian from English", "learn English from Italian",
    "learn Japanese from English", "learn English from Japanese", "learn Chinese from English", "learn English from Chinese",
    "learn Russian from English", "learn English from Russian", "learn Portuguese from English", "learn English from Portuguese",
    "learn Hindi from English", "learn English from Hindi", "learn Arabic from English", "learn English from Arabic",
    "learn Bengali from English", "learn English from Bengali", "learn Turkish from English", "learn English from Turkish",
    "learn Urdu from English", "learn English from Urdu", "learn Tamil from English", "learn English from Tamil",
    "learn Telugu from English", "learn English from Telugu",

    // X to Y Learning
    "English to Spanish learning", "Spanish to English learning", "English to French learning", "French to English learning",
    "English to German learning", "German to English learning", "English to Italian learning", "Italian to English learning",
    "English to Hindi learning", "Hindi to English learning", "English to Chinese learning", "Chinese to English learning",
    "English to Japanese learning", "Japanese to English learning", "English to Arabic learning", "Arabic to English learning",

    // Regional/Indian Pairs
    "learn English from Tamil", "Tamil to English learning", "learn English from Telugu", "Telugu to English learning",
    "learn English from Bengali", "Bengali to English learning", "learn English from Urdu", "Urdu to English learning"
  ],
  openGraph: {
    title: "Langos AI - Master Any Language",
    description: "Experience the world's most advanced AI language tutor. Master new languages with personalized conversations, real-time pronunciation corrections, and a curated curriculum. Start your free fluency journey today.",
    url: APP_URL,
    siteName: "Langos AI",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Langos AI - Master Any Language with AI",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Langos AI - Master Any Language",
    description: "Personalized AI conversational tutor for fluency. Start learning for free today!",
    images: ["/og-image.png"],
  },

  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Langos AI",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
    other: {
      rel: "apple-touch-icon-precomposed",
      url: "/apple-touch-icon.png",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  try {
                    var localTheme = localStorage.getItem('theme');
                    var supportDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    if (localTheme === 'dark' || (!localTheme && supportDarkMode)) {
                      document.documentElement.classList.add('dark');
                    } else {
                      document.documentElement.classList.remove('dark');
                    }
                  } catch (e) {}
                })();
              `,
            }}
          />
          <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
          <link rel="icon" href="/favicon-32x32.png?v=2" type="image/png" sizes="32x32" />
          <link rel="icon" href="/favicon-16x16.png?v=2" type="image/png" sizes="16x16" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
          <link rel="manifest" href="/site.webmanifest" />
          {/* Google Analytics (Only loaded if configured in environment) */}
          {GA_MEASUREMENT_ID && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                strategy="lazyOnload"
              />
              <Script id="google-analytics" strategy="lazyOnload">
                {`
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GA_MEASUREMENT_ID}');
                `}
              </Script>
            </>
          )}

          {/* Google AdSense (Only loaded if configured in environment) */}
          {ADSENSE_CLIENT_ID && (
            <Script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
              crossOrigin="anonymous"
              strategy="lazyOnload"
            />
          )}
        </head>
        <body
          className={`${geistSans.variable} ${geistMono.variable} ${indoPak.variable} antialiased`}
        >
          <PostHogProvider>
            <UserStatsProvider>
              <ThemeProvider>
                <UpgradeModalProvider>
                  {children}
                </UpgradeModalProvider>
              </ThemeProvider>
              <CookieBanner />
              <PWAProvider />
              <Toaster position="top-center" richColors />
            </UserStatsProvider>
          </PostHogProvider>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "WebSite",
                    "name": "Langos AI - Master Any Language",
                    "url": APP_URL,
                    "potentialAction": {
                      "@type": "SearchAction",
                      "target": `${APP_URL}/search?q={search_term_string}`,
                      "query-input": "required name=search_term_string"
                    }
                  },
                  {
                    "@type": "SoftwareApplication",
                    "name": "Langos AI",
                    "applicationCategory": "EducationalApplication",
                    "operatingSystem": "Web Browser",
                    "offers": {
                      "@type": "Offer",
                      "price": "0",
                      "priceCurrency": "USD",
                      "category": "Free Tier"
                    },
                    "description": "Experience the world's most advanced AI language tutor. Master new languages with personalized conversations."
                  },
                  {
                    "@type": "Organization",
                    "name": "Langos AI",
                    "url": APP_URL,
                    "logo": `${APP_URL}/logo.png`,
                    "contactPoint": {
                      "@type": "ContactPoint",
                      "email": SUPPORT_EMAIL,
                      "contactType": "customer support"
                    }
                  }
                ]
              })
            }}
          />
        </body>
      </html>
    </ClerkProvider >
  );
}
