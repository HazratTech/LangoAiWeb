/**
 * SPDX-License-Identifier: LicenseRef-Langos-Attribution-NonCommercial-1.0
 * Copyright (c) 2025-2026 Hazrat Ummar Shaikh. All Rights Reserved.
 * Non-commercial / educational use requires visible attribution.
 * Production or commercial use requires a purchased license (see LICENSE).
 */

import { NextResponse } from 'next/server';
import { APP_URL } from '@/lib/config';

export async function POST(req: Request) {
    try {
        const webhookUrl = process.env.DISCORD_CONTACT_WEBHOOK_URL;
        const notifyUserId = process.env.DISCORD_NOTIFY_USER_ID;

        if (!webhookUrl) {
            console.error('Contact API Error: DISCORD_CONTACT_WEBHOOK_URL is not configured');
            return NextResponse.json({ error: 'Contact service is not configured' }, { status: 503 });
        }

        const body = await req.json();
        const { name, email, subject, message } = body;

        if (!name || !email || !message) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const embed = {
            title: "New Contact Form Submission",
            color: 5814783, // Indigo/Purple color
            fields: [
                { name: "Name", value: name, inline: true },
                { name: "Email", value: email, inline: true },
                { name: "Subject", value: subject || "General", inline: false },
                { name: "Message", value: message }
            ],
            footer: {
                text: "Langos AI Contact System",
                icon_url: `${APP_URL}/favicon.ico`
            },
            timestamp: new Date().toISOString()
        };

        const discordBody = {
            content: notifyUserId ? `<@${notifyUserId}> You have a new message!` : "You have a new message!",
            embeds: [embed]
        };

        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(discordBody)
        });

        if (!response.ok) {
            console.error("Discord Webhook Error:", await response.text());
            return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("Contact API Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
