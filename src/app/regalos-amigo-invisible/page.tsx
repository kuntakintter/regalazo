import type { Metadata } from 'next';
import GoldenGiftLandingView from '@/components/GoldenGiftLandingView';
import { GOLDEN_LANDINGS } from '@/lib/goldenLandings';

const cfg = GOLDEN_LANDINGS['regalos-amigo-invisible'];

export const metadata: Metadata = {
  title: cfg.title,
  description: cfg.description,
  keywords: cfg.keywords,
  alternates: { canonical: `https://www.unbuenregalo.es/${cfg.slug}` },
  openGraph: {
    title: cfg.title,
    description: cfg.description,
    url: `https://www.unbuenregalo.es/${cfg.slug}`,
    siteName: 'Un Buen Regalo',
    locale: 'es_ES',
    type: 'website',
    images: [{ url: 'https://www.unbuenregalo.es/og-cover.png', width: 1200, height: 630, alt: cfg.h1 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: cfg.title,
    description: cfg.description,
    images: ['https://www.unbuenregalo.es/og-cover.png'],
  },
};

export default function RegalosAmigoInvisiblePage() {
  return <GoldenGiftLandingView slug="regalos-amigo-invisible" />;
}
