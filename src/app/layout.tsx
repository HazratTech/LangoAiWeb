import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import CookieBanner from "@/components/ui/CookieBanner";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Langos AI - Master Any Language with AI",
  description: "The world's most advanced AI tutor. Personalized conversations, real-time corrections, and a curated curriculum. Start learning for free today.",
  keywords: ["AI Language Learning", "Learn Spanish AI", "English Tutor", "Language App", "GPT-4 Tutor"],
  openGraph: {
    title: "Langos AI - Master Any Language",
    description: "Personalized AI conversational tutor for fluency.",
    url: "https://langos.top",
    siteName: "Langos AI",
    images: [
      {
        url: "/logo.png",
        width: 800,
        height: 600,
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          {/* Google Analytics */}
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-KSL8EVRGXS"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());

              gtag('config', 'G-KSL8EVRGXS');
            `}
          </Script>
        </head>
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          {children}
          <CookieBanner />
        </body>
      </html>
    </ClerkProvider>
  );
}
