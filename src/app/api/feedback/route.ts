import { NextResponse } from 'next/server';

const REPORT_WEBHOOK_URL = "https://discord.com/api/webhooks/1453776526536474708/LbTwWZxhyr9StqCwvVpu9Xc5Db4iPA0B7DMmtS3pJHul2-uReqyq0TsHRPxcqm68akmA";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { feedback, context, userEmail } = body;

        if (!feedback) {
            return NextResponse.json({ error: 'Feedback is required' }, { status: 400 });
        }

        const embed = {
            title: "🐛 New Issue Report",
            description: feedback,
            color: 15158332, // Red/Orange for Bugs
            fields: [] as any[],
            footer: {
                text: "Lango AI Feedback System",
                icon_url: "https://langos.top/favicon.ico"
            },
            timestamp: new Date().toISOString()
        };

        // Add Context Fields if available
        if (context) {
            if (context.lessonId) embed.fields.push({ name: "Lesson ID", value: context.lessonId, inline: true });
            if (context.language) embed.fields.push({ name: "Language", value: context.language, inline: true });
            if (context.moduleType) embed.fields.push({ name: "Module", value: context.moduleType, inline: true });
        }

        if (userEmail) {
            embed.fields.push({ name: "Reporter", value: userEmail, inline: false });
        }

        const discordBody = {
            embeds: [embed]
        };

        const response = await fetch(REPORT_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(discordBody)
        });

        if (!response.ok) {
            console.error("Discord Feedback Webhook Error:", await response.text());
            return NextResponse.json({ error: 'Failed to send feedback' }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("Feedback API Error:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
