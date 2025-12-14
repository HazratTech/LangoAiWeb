import { NextResponse } from 'next/server';

const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1449638799083573459/Jl8Q6OhqlE8PzUPvmK5UXv3ROuLZG5ywfL3r4y-aPN9uXzoD0q7CeZsvuwYkcz6BNiy4";
const DISCORD_USER_ID = "475357995367137282";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, subject, message } = body;

        if (!name || !email || !message) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const embed = {
            title: "📬 New Contact Form Submission",
            color: 5814783, // Indigo/Purple color
            fields: [
                { name: "Name", value: name, inline: true },
                { name: "Email", value: email, inline: true },
                { name: "Subject", value: subject || "General", inline: false },
                { name: "Message", value: message }
            ],
            footer: {
                text: "Langos AI Contact System",
                icon_url: "https://langos.top/favicon.ico"
            },
            timestamp: new Date().toISOString()
        };

        const discordBody = {
            content: `<@${DISCORD_USER_ID}> You have a new message!`,
            embeds: [embed]
        };

        const response = await fetch(DISCORD_WEBHOOK_URL, {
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
