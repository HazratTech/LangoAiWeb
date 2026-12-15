/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { APP_URL, SUPPORT_EMAIL } from '@/lib/config';

export const legalContent: Record<string, { title: string; content: string; lastUpdated: string }> = {
    "privacy-policy": {
        title: "Privacy Policy",
        lastUpdated: "December 2025",
        content: `# Privacy Policy

**Last updated:** December 2025  

Langos AI (“**Langos**”, “**we**”, “**our**”, or “**us**”) operates the website **${APP_URL}** (the “Service”).  
This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Service.

By accessing or using Langos AI, you agree to the collection and use of information in accordance with this Privacy Policy.

---

## 1. Information We Collect

We collect the following categories of personal and non-personal data:

### 1.1 Personal Information You Provide
- **Identity Data**
  - Name
  - Email address
  - Profile picture (via Google or Clerk authentication)

- **Learning & Usage Data**
  - Target language and native language
  - XP, level, streaks, and lesson progress
  - Chat history with AI features

- **Transaction Data**
  - Subscription status
  - Payment history  
  *(Payments are processed securely via Razorpay; we do not store card or banking details)*

### 1.2 Automatically Collected Data
- IP address
- Device and browser information
- Usage logs
- Cookies and similar tracking technologies

---

## 2. How We Use Your Information

We use collected data for the following purposes:

- **Personalization**
  - Tailoring AI lessons and responses based on your learning level and preferences

- **Authentication & Security**
  - Account creation, login, and fraud prevention

- **Gamification & Progress Tracking**
  - Maintaining streaks, XP, leaderboards, and learning progress

- **Billing & Subscriptions**
  - Processing payments
  - Managing premium features and subscription status

- **Communication**
  - Sending essential service-related emails (account updates, billing notices)

- **Analytics & Performance**
  - Improving service quality, stability, and user experience

---

## 3. Third-Party Services

We use trusted third-party services to operate Langos AI efficiently:

| Purpose | Service |
|------|-------|
| Authentication | Clerk |
| AI Processing | OpenAI (GPT-4 / Grok-2) |
| Database | MongoDB |
| Payments | Razorpay |
| Analytics & Ads | Google Analytics, Google Ads (future) |
| Infrastructure & Security | Docker, Cloudflare |

These third parties process data in accordance with their own privacy policies and applicable laws.

---

## 4. Cookies and Tracking Technologies

We use cookies and similar technologies to:
- Maintain login sessions
- Analyze traffic and usage patterns
- Improve performance and security

You can control or disable cookies through your browser settings.  
Note that disabling cookies may affect certain features of the Service.

---

## 5. Data Storage & Hosting

Our infrastructure is containerized using **Docker** and hosted on a **local private machine**, with global traffic routing, security, and protection managed through **Cloudflare**.

We implement reasonable technical and organizational measures to protect your data from unauthorized access, loss, or misuse.

---

## 6. Data Sharing & Disclosure

We **do not sell** your personal data.

We may share information only:
- With service providers necessary to operate Langos AI
- To comply with legal obligations
- To protect the rights, safety, and security of users and the Service

---

## 7. Data Retention

We retain personal data only for as long as necessary to:
- Provide the Service
- Comply with legal and accounting requirements
- Resolve disputes and enforce agreements

You may request deletion of your account and associated data at any time.

---

## 8. Your Privacy Rights

### 8.1 GDPR Rights (EU Users)
You have the right to:
- Access your personal data
- Correct inaccurate data
- Request data deletion
- Restrict or object to processing
- Data portability
- Withdraw consent at any time

### 8.2 CCPA Rights (California Users)
You have the right to:
- Know what personal data we collect
- Request deletion of your data
- Opt out of data sale (we do not sell data)
- Non-discrimination for exercising your rights

To exercise your rights, contact us at **${SUPPORT_EMAIL}**.

---

## 9. Children’s Privacy

Langos AI is **not intended for children under the age of 13**.  
We do not knowingly collect personal data from children. If you believe a child has provided us with personal data, please contact us immediately.

---

## 10. Third-Party Links

Our Service may contain links to third-party websites.  
We are not responsible for the privacy practices or content of those sites.

---

## 11. Changes to This Privacy Policy

We may update this Privacy Policy from time to time.  
Any changes will be posted on this page with an updated “Last updated” date.

---

## 12. Contact Us

If you have any questions, concerns, or requests regarding this Privacy Policy or your personal data, please contact us:

**Email:** ${SUPPORT_EMAIL}  
**Website:** ${APP_URL}`
    },
    "terms-of-service": {
        title: "Terms of Service",
        lastUpdated: "December 2025",
        content: `# Terms of Service

**Last updated:** December 2025  

Welcome to **Langos AI** (“**Langos**”, “**we**”, “**our**”, or “**us**”), accessible at **${APP_URL}**.  
These Terms of Service (“**Terms**”) govern your access to and use of our AI-powered language learning platform.

By accessing or using Langos AI, you agree to be bound by these Terms. If you do not agree, you must not use the Service.

---

## 1. Description of the Service

Langos AI is an **AI-powered language learning SaaS platform** that provides:
- Interactive language lessons  
- Real-time AI conversation tutoring  
- Gamified learning features (XP, streaks, leaderboards)  
- Vocabulary tools and flashcards  

Some features may require a paid subscription.

---

## 2. Account Registration

- Users **must register an account** to access the Service and save learning progress.
- Registration may be completed via **Google login or email**.
- You are responsible for maintaining the confidentiality of your account credentials.
- You are responsible for all activities that occur under your account.

---

## 3. Eligibility & Age Requirements

- The Service is intended for users **13 years of age or older**.
- By using Langos AI, you confirm that you meet this age requirement.
- If you are under 18, you represent that you have parental or legal guardian consent.

---

## 4. User Responsibilities & Acceptable Use

By using Langos AI, you agree that you will:

- Use the Service only for **personal, non-commercial learning purposes**
- Maintain the security of your account credentials
- Provide accurate and up-to-date information

You agree **not to**:
- Misuse the AI to generate hate speech, abusive, harmful, or illegal content
- Use the Service for unlawful activities
- Cheat, exploit bugs, or manipulate XP, streaks, or leaderboards
- Scrape, copy, or redistribute platform content without permission
- Reverse-engineer, abuse, or attempt to bypass system protections

---

## 5. AI-Generated Content Disclaimer

- AI-generated responses are provided for **educational purposes only**.
- Langos AI does not guarantee the accuracy, completeness, or correctness of AI outputs.
- You are solely responsible for how you interpret and use AI-generated content.

---

## 6. Subscriptions, Payments & Refunds

- Langos AI offers **paid Premium subscriptions**, processed securely via **Razorpay**.
- Pricing, billing cycles, and features are displayed on the platform at the time of purchase.
- Refunds are governed by our **[Refund Policy](/legal/refund-policy)**.
- By purchasing a subscription, you agree to the applicable payment terms.

---

## 7. Intellectual Property

- All content, software, branding, AI systems, and platform features are the **exclusive property of Langos AI**.
- You are granted a limited, non-exclusive, non-transferable license to use the Service for personal learning.
- No part of the Service may be copied, modified, distributed, or sold without written permission.

---

## 8. Service Availability & Modifications

- We strive to provide uninterrupted access but **do not guarantee** that the Service will always be available.
- We may modify, suspend, or discontinue any part of the Service at any time without prior notice.
- We are not liable for downtime, data loss, or service interruptions.

---

## 9. Account Suspension & Termination

We reserve the right to:
- Suspend or terminate accounts that violate these Terms
- Restrict access for suspected abuse, fraud, or misuse
- Remove content that violates applicable laws or policies

Termination may occur without notice in serious cases.

---

## 10. Limitation of Liability

To the maximum extent permitted by law:
- Langos AI shall not be liable for indirect, incidental, or consequential damages
- Use of the Service is at your own risk
- We are not responsible for learning outcomes, progress, or results

---

## 11. Indemnification

You agree to indemnify and hold harmless Langos AI from any claims, damages, losses, or expenses arising from:
- Your misuse of the Service
- Violation of these Terms
- Violation of applicable laws or third-party rights

---

## 12. Governing Law & Jurisdiction

These Terms shall be **governed by and construed in accordance with the laws of India**.  
Any disputes shall be subject to the exclusive jurisdiction of courts in India.

---

## 13. Changes to These Terms

We may update these Terms from time to time.  
Changes will be posted on this page with an updated “Last updated” date. Continued use of the Service constitutes acceptance of the revised Terms.

---

## 14. Contact Information

For questions or concerns regarding these Terms, please contact us:

**Email:** ${SUPPORT_EMAIL}  
**Website:** ${APP_URL}`
    },
    "refund-policy": {
        title: "Refund & Cancellation Policy",
        lastUpdated: "December 2025",
        content: `# Refund & Cancellation Policy

**Last updated:** December 2025  

This Refund & Cancellation Policy applies to **Langos AI** (“**Langos**”, “**we**”, “**our**”, or “**us**”), accessible at **${APP_URL}**, and governs subscription purchases made through **Razorpay**.

By purchasing a subscription on Langos AI, you agree to this policy.

---

## 1. Subscription Plans

Langos AI offers **paid monthly subscription plans**, including but not limited to:
- **Apprentice**
- **Archmage**

Each plan provides access to premium AI-powered language learning features, subject to fair usage limits and plan-specific benefits.

---

## 2. Refund Eligibility

We offer refunds under **strict and limited conditions** to ensure fairness and prevent misuse.

You may be eligible for a refund **only if all of the following conditions are met**:

- The refund request is made **within 48 hours** of the initial subscription purchase
- You have used **less than 20%** of the allocated tokens, AI credits, or equivalent usage limits for that subscription
- The subscription was purchased directly through Langos AI via Razorpay

### Important Notes:
- **No refunds** will be issued after 48 hours from the time of purchase
- **No refunds** will be issued if usage exceeds 20%
- Refund eligibility applies **only to the specific subscription purchase**, not renewals after continued use
- Usage beyond the stated limits is considered **final and non-refundable**

---

## 3. Subscription Cancellation

- Users may cancel their subscription **at any time** through their **Profile Settings** on the Langos AI dashboard
- Cancellation will **stop future billing**
- The current active subscription period will remain accessible until it expires
- **No partial or prorated refunds** are issued for unused time after cancellation

---

## 4. Refund Processing Timeline

- Approved refunds are processed within **5–7 business days**
- The actual time for funds to reflect in your account may vary depending on your bank or payment provider
- Refunds are issued back to the **original payment method** used via Razorpay

---

## 5. How to Request a Refund

To request a refund, please contact us at:

**Email:** ${SUPPORT_EMAIL}  

Include the following details in your request:
- Order ID / Payment Reference ID
- Registered email address
- Reason for the refund request

Incomplete requests may result in delays or rejection.

---

## 6. Razorpay Compliance

All payments, refunds, and cancellations are processed in accordance with **Razorpay’s payment policies** and applicable Indian laws.  
Langos AI reserves the right to deny refund requests that do not meet the conditions outlined in this policy.

---

## 7. Changes to This Policy

We may update this Refund & Cancellation Policy from time to time.  
Any changes will be posted on this page with an updated “Last updated” date. Continued use of the Service constitutes acceptance of the revised policy.

---

## 8. Contact Us

For any questions or concerns regarding refunds or cancellations, please contact:

**Email:** ${SUPPORT_EMAIL}  
**Website:** ${APP_URL}`
    },
    "disclaimer": {
        title: "Legal Disclaimer",
        lastUpdated: "December 2025",
        content: `# Legal Disclaimer

**Last updated:** December 2025  

This Legal Disclaimer applies to **Langos AI** (“**Langos**”, “**we**”, “**our**”, or “**us**”), accessible at **${APP_URL}**.  
By accessing or using our platform, you acknowledge and agree to the terms outlined in this Disclaimer.

---

## 1. Educational Purpose Only

Langos AI is an **AI-powered educational platform** designed to support language learning.  
All content provided through the platform — including AI-generated conversations, lessons, grammar suggestions, vocabulary explanations, and pronunciation guidance — is intended **solely for educational and practice purposes**.

The Service is **not a substitute** for formal education, certified instruction, or professional advice.

---

## 2. AI-Generated Content Disclaimer

Langos AI uses **Large Language Models (LLMs)** to generate responses dynamically.  
As a result, AI-generated content:

- May be **inaccurate, incomplete, or outdated**
- May include **hallucinations** (made-up facts, words, or explanations)
- May produce **grammatically incorrect or unnatural phrasing**
- May generate **inaccurate translations or explanations**
- May occasionally produce **culturally insensitive or unintended responses**, despite safety filters

Users are advised to **critically evaluate and verify** any AI-generated content before relying on it.

---

## 3. No Professional Advice

While the AI may generate general information, **Langos AI does not provide**:

- Legal advice  
- Medical advice  
- Financial advice  
- Professional, academic, or certification guidance  

Any information resembling factual or advisory content is **incidental** and should not be relied upon for real-world decision-making.

---

## 4. No Accuracy or Outcome Guarantees

We make **no guarantees** regarding:
- The accuracy or reliability of AI responses
- Language learning outcomes or progress
- Exam success, fluency, or proficiency improvements

Learning outcomes vary based on individual effort, usage patterns, and external factors beyond our control.

---

## 5. User Responsibility

By using Langos AI, you agree that:
- You interact with AI-generated content **at your own risk**
- You are responsible for how you interpret and use the content
- You will verify any critical information independently
- You will not rely on the platform for high-risk or real-world decisions

---

## 6. Limitation of Liability

To the maximum extent permitted by applicable law:

- Langos AI **disclaims all liability** for errors, inaccuracies, omissions, or offensive content generated by the AI
- We are not responsible for any loss, damage, or harm resulting from the use or misuse of the Service
- This includes direct, indirect, incidental, consequential, or special damages

---

## 7. Global Use Disclaimer

Langos AI is available to users worldwide.  
We make no representations that the content is appropriate, lawful, or accurate for all jurisdictions, cultures, or linguistic contexts.

Users are responsible for compliance with local laws and regulations.

---

## 8. Changes to This Disclaimer

We may update this Legal Disclaimer from time to time.  
Any changes will be posted on this page with an updated “Last updated” date. Continued use of the Service constitutes acceptance of the revised Disclaimer.

---

## 9. Contact Information

If you have questions or concerns regarding this Disclaimer, please contact us:

**Email:** ${SUPPORT_EMAIL}  
**Website:** ${APP_URL}`
    },
    "cookie-policy": {
        title: "Cookie Policy",
        lastUpdated: "December 2025",
        content: `# Cookie Policy

**Last updated:** December 2025  

This Cookie Policy explains how **Langos AI** (“**Langos**”, “**we**”, “**our**”, or “**us**”) uses cookies and similar technologies on **${APP_URL}**.

By using our website, you consent to the use of cookies as described in this policy, subject to your cookie preferences and applicable laws.

---

## 1. What Are Cookies?

Cookies are small text files stored on your device when you visit a website.  
They help websites function properly, improve user experience, analyze usage, and deliver relevant content or advertisements.

Cookies may be **session cookies** (deleted when you close your browser) or **persistent cookies** (stored for a set period).

---

## 2. Types of Cookies We Use

Langos AI uses the following categories of cookies:

### 2.1 Essential Cookies (Strictly Necessary)

These cookies are required for the website to function and cannot be disabled.

**Purpose includes:**
- User authentication and session management
- Security and fraud prevention
- Account access and login persistence

**Examples:**
- Authentication cookies provided by **Clerk**

---

### 2.2 Analytics Cookies

These cookies help us understand how users interact with the platform so we can improve performance and usability.

**Purpose includes:**
- Tracking page visits and usage patterns
- Measuring feature engagement
- Identifying technical issues

**Provider:**
- **Google Analytics**

Data collected is aggregated and anonymized where possible.

---

### 2.3 Advertising & Personalization Cookies

These cookies are used to deliver relevant advertisements and measure ad performance.

**Purpose includes:**
- Showing personalized or non-personalized ads
- Measuring ad effectiveness
- Preventing repeated ads

**Provider:**
- **Google Ads** (current or future)

Advertising cookies may track users across websites.

---

## 3. Third-Party Cookies

Some cookies are set by third-party services we use, including:
- Google Analytics
- Google Ads
- Clerk (authentication)

These third parties may collect information in accordance with their own privacy and cookie policies.

---

## 4. Cookie Consent & EU Compliance (GDPR)

Because Langos AI serves users globally, including in the **European Union**, we comply with the **GDPR** and related regulations.

- A **cookie consent banner** is displayed when you first visit the site
- **Non-essential cookies** (analytics and advertising) are only loaded **after consent**
- You may withdraw or change consent at any time

---

## 5. Managing & Opting Out of Cookies

You can manage or disable cookies through your browser settings at any time.  
Please note that disabling essential cookies may affect site functionality.

### Google Opt-Out Tools:
- Google Analytics Opt-Out Browser Add-on  
  https://tools.google.com/dlpage/gaoptout
- Google Ads Ad Settings  
  https://adssettings.google.com

---

## 6. CCPA (California Residents)

Under the **California Consumer Privacy Act (CCPA)**:
- We do **not sell** personal data
- Advertising cookies may be considered “sharing” for ad personalization
- Users may opt out by managing cookies or using browser-level controls

---

## 7. Changes to This Cookie Policy

We may update this Cookie Policy from time to time.  
Any changes will be posted on this page with an updated “Last updated” date. Continued use of the website constitutes acceptance of the revised policy.

---

## 8. Contact Us

If you have questions about this Cookie Policy or our data practices, please contact us:

**Email:** ${SUPPORT_EMAIL}  
**Website:** ${APP_URL}`
    }
};
