import { Metadata } from 'next';
import { buildSocialMetadata } from '@/lib/ogMetadata';

export const metadata: Metadata = buildSocialMetadata({
  title: 'Regalos de Último Minuto 2026: Ideas al Instante y Envío en 24 h | Un Buen Regalo',
  socialTitle: '⚡ Regalos de Último Minuto 2026: Entrega Hoy Gratis o Envío en 24 h',
  description:
    '¿Sin tiempo para comprar regalo en Navidad, Reyes o cumpleaños? Descubre los mejores regalos de último minuto con entrega instantánea (Audible, Kindle Unlimited, Music, Prime Video, Smartbox) y envío rápido en 24 h.',
  canonicalUrl: 'https://www.unbuenregalo.es/regalos-ultimo-minuto',
  imageUrl: 'https://www.unbuenregalo.es/og-cover.png',
  imageAlt: 'Guía de regalos de último minuto y suscripciones gratis de Amazon en unbuenregalo.es',
  keywords: [
    'regalos de ultimo minuto',
    'regalos ultima hora',
    'regalos digitales al instante',
    'que regalar hoy sin envio',
    'regalos de ultima hora navidad',
    'regalos de ultima hora reyes',
    'regalo instantaneo por email',
    'audible regalo prueba gratis',
    'kindle unlimited regalo',
    'amazon prime envio 24 horas',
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
