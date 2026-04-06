import type { Metadata } from 'next';
import { legalContent } from '@/lib/legalContent';

// Generate dynamic metadata for each legal page
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
    const data = legalContent[params.slug];
    if (!data) {
        return {
            title: 'Legal | Langos AI',
            description: 'Langos AI legal documentation.',
        };
    }
    return {
        title: `${data.title} | Langos AI`,
        description: `Read the ${data.title} for Langos AI. Last updated: ${data.lastUpdated}.`,
        openGraph: {
            title: `${data.title} - Langos AI`,
            description: `Official ${data.title} for Langos AI language learning platform.`,
            type: 'article',
        }
    };
}

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
