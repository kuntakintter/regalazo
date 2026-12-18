import { Metadata } from 'next';
import { buildSocialMetadata } from '@/lib/ogMetadata';

export const metadata: Metadata = buildSocialMetadata({
  title: 'Regalos Harry Potter (2026) y Serie HBO: LEGO, Varitas, Top',
  socialTitle:
    '⚡ Regalos de Harry Potter 2026–2027 · Especial Serie HBO (25 Dic) + 7 Audiolibros Gratis',
  description:
    'Top regalos oficiales de Harry Potter en Amazon desde 7,95 €: LEGO Hogwarts, varitas, juegos, cómo ver la serie HBO (25 dic) y 7 audiolibros gratis.',
  canonicalUrl: 'https://www.unbuenregalo.es/harrypotter',
  imageUrl: 'https://www.unbuenregalo.es/images/products/hp-piedra-filosofal-minalima.webp',
  imageAlt: 'Regalos oficiales de Harry Potter y especial serie HBO en unbuenregalo.es',
  keywords: [
    'regalos harry potter',
    'regalos de harry potter originales',
    'regalos harry potter reyes 2027',
    'regalos harry potter navidad 2026',
    'serie harry potter hbo estreno españa',
    'donde ver serie harry potter amazon prime',
    'audiolibros harry potter gratis audible leonor watling',
    'lego harry potter hogwarts',
    'varita harry potter oficial',
    'harry potter piedra filosofal minalima',
    'monopoly harry potter español',
    'regalos harry potter menos de 20 euros',
  ],
});

export default function HarryPotterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
