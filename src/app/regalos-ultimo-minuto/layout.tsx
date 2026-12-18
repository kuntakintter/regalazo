import { Metadata } from 'next';
import { buildSocialMetadata } from '@/lib/ogMetadata';

export const metadata: Metadata = buildSocialMetadata({
  title: 'Suscripciones Gratis Amazon y Regalos Último Minuto (2026)',
  socialTitle: '⚡ Suscripciones Gratis Amazon (30 Días) y Regalos de Último Minuto',
  description:
    'Activa Audible, Amazon Prime, Kindle y Music 30 días gratis sin permanencia + regalos de último minuto con entrega al instante o envío en 24 h.',
  canonicalUrl: 'https://www.unbuenregalo.es/regalos-ultimo-minuto',
  imageUrl: 'https://www.unbuenregalo.es/og-cover.png',
  imageAlt: 'Guía de suscripciones gratis de Amazon y regalos de último minuto en unbuenregalo.es',
  keywords: [
    'suscripciones gratis amazon',
    'suscripciones gratis 30 dias',
    'probar audible gratis',
    'amazon prime 30 dias gratis',
    'kindle unlimited gratis',
    'amazon music unlimited gratis',
    'regalos de ultimo minuto',
    'regalos ultima hora',
    'regalos digitales al instante',
    'que regalar hoy sin envio',
    'regalos de ultima hora navidad',
    'regalos de ultima hora reyes',
    'cajas experiencia smartbox regalo inmediato',
    'lista de nacimiento amazon',
    'lista de bodas amazon',
  ],
});

export default function RegalosUltimoMinutoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
