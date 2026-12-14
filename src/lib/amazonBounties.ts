import {
  AMAZON_AFFILIATE_TAG_ES,
  AMAZON_AFFILIATE_TAG_INTL,
  AmazonRegion,
  detectClientAmazonRegion,
} from '@/lib/amazon';

export type AmazonBountyId =
  | 'audible'
  | 'prime'
  | 'kindle'
  | 'music'
  | 'student'
  | 'wedding'
  | 'channels'
  | 'primeVideo'
  | 'babyRegistry';

export interface AmazonBountyProgram {
  id: AmazonBountyId;
  badgeEs: string;
  badgeEn: string;
  titleEs: string;
  titleEn: string;
  trialEs: string;
  trialEn: string;
  shortDescEs: string;
  shortDescEn: string;
  ctaEs: string;
  ctaEn: string;
  idealForEs: string;
  idealForEn: string;
  accent: 'amber' | 'sky' | 'indigo' | 'emerald' | 'violet' | 'rose' | 'slate';
  esUrl: string;
  intlUrl: string;
  featured?: boolean;
}

/**
 * Official active Amazon Associates Spain (vapegadgets22-21) & US/International (vapegadgets22-20)
 * Bounty / Special Commission landing URLs verified live from afiliados.amazon.es/ratePlan.
 */
export const AMAZON_BOUNTIES: Record<AmazonBountyId, AmazonBountyProgram> = {
  audible: {
    id: 'audible',
    badgeEs: 'Más popular · 0 € prueba',
    badgeEn: 'Most popular · $0 trial',
    titleEs: 'Audible · Audiolibros y Podcasts',
    titleEn: 'Audible · Audiobooks & Podcasts',
    trialEs: '30 días GRATIS (3 meses con Prime)',
    trialEn: '30-Day FREE Trial',
    shortDescEs:
      'Acceso ilimitado a más de 90.000 audiolibros, novelas y podcasts originales sin anuncios. Ideal para regalar al instante o probar sin permanencia.',
    shortDescEn:
      'Instant access to thousands of audiobooks and originals with zero shipping wait. Cancel anytime in 1 click.',
    ctaEs: 'Probar Audible gratis',
    ctaEn: 'Try Audible Free',
    idealForEs: 'Padres, madres, lectores, viajeros y regalos de último minuto',
    idealForEn: 'Readers, commuters, parents & last-minute gifts',
    accent: 'amber',
    esUrl: `https://www.amazon.es/hz/audible/mlp/membership/plus?actionCode=AMSTM1450129210001&tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/hz/audible/mlp/membership/plus?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
    featured: true,
  },
  prime: {
    id: 'prime',
    badgeEs: 'Envío en 24 h · Gratis',
    badgeEn: 'Fast 1-Day Delivery',
    titleEs: 'Amazon Prime + Prime Video',
    titleEn: 'Amazon Prime + Prime Video',
    trialEs: '30 días GRATIS sin compromiso',
    trialEn: '30-Day FREE Trial',
    shortDescEs:
      'Envíos rápidos gratis en 1 día para llegar a tiempo en Navidad y Reyes, más películas, series en Prime Video y descuentos exclusivos.',
    shortDescEn:
      'Fast free delivery on holiday gifts plus streaming movies and series on Prime Video. Cancel anytime.',
    ctaEs: 'Activar Prime 30 días gratis',
    ctaEn: 'Start 30-Day Free Trial',
    idealForEs: 'Recibir cualquier regalo mañana mismo sin gastos de envío',
    idealForEn: 'Getting physical gifts delivered tomorrow with free shipping',
    accent: 'sky',
    esUrl: `https://www.amazon.es/amazonprime?_encoding=UTF8&primeCampaignId=prime_assoc_ft&tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/amazonprime?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
    featured: true,
  },
  kindle: {
    id: 'kindle',
    badgeEs: 'Lectura ilimitada · 0 €',
    badgeEn: 'Unlimited Reading · $0',
    titleEs: 'Kindle Unlimited',
    titleEn: 'Kindle Unlimited',
    trialEs: '30 días GRATIS · +1 millón de eBooks',
    trialEn: '30-Day FREE Trial · Millions of eBooks',
    shortDescEs:
      'Millones de libros digitales, cómics y revistas en cualquier móvil, tablet o eReader Kindle. Acompañamiento perfecto si regalas un libro o Kindle.',
    shortDescEn:
      'Read millions of eBooks, magazines, and audiobooks on any phone, tablet, or Kindle eReader.',
    ctaEs: 'Probar Kindle Unlimited gratis',
    ctaEn: 'Try Kindle Unlimited Free',
    idealForEs: 'Amantes de la lectura, padres, madres y estudiantes',
    idealForEn: 'Book lovers, parents & Kindle owners',
    accent: 'indigo',
    esUrl: `https://www.amazon.es/kindle-dbs/hz/signup?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/kindle-dbs/hz/signup?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
    featured: true,
  },
  music: {
    id: 'music',
    badgeEs: 'Audio HD · Sin anuncios',
    badgeEn: 'HD Audio · Ad-Free',
    titleEs: 'Amazon Music Unlimited',
    titleEn: 'Amazon Music Unlimited',
    trialEs: '30 días GRATIS · 100M canciones',
    trialEn: '30-Day FREE Trial · 100M Songs',
    shortDescEs:
      'Música a la carta en alta definición sin anuncios y modo sin conexión. El extra perfecto si regalas auriculares inalámbricos o un altavoz.',
    shortDescEn:
      'Ad-free HD streaming and offline playlists. The ideal instant bonus when gifting headphones or speakers.',
    ctaEs: 'Probar Music gratis',
    ctaEn: 'Try Amazon Music Free',
    idealForEs: 'Adolescentes, jóvenes y amantes de la música',
    idealForEn: 'Teens, music fans & headphone gift bundles',
    accent: 'emerald',
    esUrl: `https://www.amazon.es/gp/dmusic/promotions/AmazonMusicUnlimited?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/music/unlimited?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
    featured: true,
  },
  student: {
    id: 'student',
    badgeEs: 'Universitarios y 18–24 años',
    badgeEn: 'Students & Ages 18–24',
    titleEs: 'Prime Student · 90 días gratis',
    titleEn: 'Prime Student · Free Trial',
    trialEs: '90 días GRATIS + 50% dto. anual',
    trialEn: 'Free Trial + 50% Off Prime',
    shortDescEs:
      'Tres meses gratis de envíos en 24 h, Prime Video, ofertas exclusivas para universitarios y tarifa reducida a mitad de precio.',
    shortDescEn:
      'Fast shipping, Prime Video, and exclusive student discounts at half the standard Prime price.',
    ctaEs: 'Activar Prime Student gratis',
    ctaEn: 'Start Prime Student Free',
    idealForEs: 'Jóvenes de 18 a 24 años y estudiantes universitarios',
    idealForEn: 'College students & young adults 18–24',
    accent: 'violet',
    esUrl: `https://www.amazon.es/joinstudent?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/joinstudent?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  wedding: {
    id: 'wedding',
    badgeEs: 'Gratis para parejas',
    badgeEn: 'Free Wedding Registry',
    titleEs: 'Lista de Bodas en Amazon',
    titleEn: 'Amazon Wedding Registry',
    trialEs: '100% GRATIS · Comparte en 1 enlace',
    trialEn: '100% FREE · Easy Gift Sharing',
    shortDescEs:
      'Organiza los regalos de boda o aniversario en una lista compartible con familiares e invitados para evitar duplicados y elegir exactamente lo que deseáis.',
    shortDescEn:
      'Create a free shareable wedding gift list with universal items, fast shipping, and easy returns.',
    ctaEs: 'Crear Lista de Bodas gratis',
    ctaEn: 'Create Wedding Registry Free',
    idealForEs: 'Parejas, bodas, compromisos y regalos en grupo',
    idealForEn: 'Couples, engagements & group wedding gifts',
    accent: 'rose',
    esUrl: `https://www.amazon.es/wedding?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/wedding?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  channels: {
    id: 'channels',
    badgeEs: 'Cine, series y documentales',
    badgeEn: 'Movies & Streaming Channels',
    titleEs: 'Prime Video Channels',
    titleEn: 'Prime Video Channels',
    trialEs: 'Pruebas GRATIS por canal (MUBI, MGM+…)',
    trialEn: 'FREE Channel Trials (MGM+, Starz…)',
    shortDescEs:
      'Añade canales temáticos de cine de autor, clásicos, conciertos y series infantiles dentro de Prime Video sin contratos de permanencia.',
    shortDescEn:
      'Add specialty streaming channels right inside Prime Video with free trial offers and 1-click cancellation.',
    ctaEs: 'Explorar canales gratis',
    ctaEn: 'Explore Free Channel Trials',
    idealForEs: 'Cinéfilos, series en familia y regalos para disfrutar en el sofá',
    idealForEn: 'Movie lovers, families & cozy streaming gifts',
    accent: 'slate',
    esUrl: `https://www.primevideo.com/storefront/channels?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/gp/video/storefront/channels?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  primeVideo: {
    id: 'primeVideo',
    badgeEs: 'Cine y series al instante',
    badgeEn: 'Instant Streaming',
    titleEs: 'Prime Video · 30 días gratis',
    titleEn: 'Prime Video · 30-Day Free Trial',
    trialEs: '30 días GRATIS · Películas y series',
    trialEn: '30-Day FREE Trial',
    shortDescEs:
      'Estrenos, series originales y cine familiar en Smart TV, móvil o tablet incluido con la prueba gratuita de 30 días.',
    shortDescEn:
      'Watch hit originals, movies, and family classics on any Smart TV, phone, or tablet.',
    ctaEs: 'Ver Prime Video gratis',
    ctaEn: 'Try Prime Video Free',
    idealForEs: 'Noches de peli en familia y entretenimiento inmediato',
    idealForEn: 'Family movie nights & instant entertainment',
    accent: 'sky',
    esUrl: `https://www.primevideo.com/?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/gp/video/primesignup?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  babyRegistry: {
    id: 'babyRegistry',
    badgeEs: 'Gratis + 15% dto. bienvenida',
    badgeEn: 'Free + 15% Completion Discount',
    titleEs: 'Lista de Nacimiento de Amazon',
    titleEn: 'Amazon Baby Registry',
    trialEs: '100% GRATIS · Regalo de bienvenida',
    trialEn: '100% FREE · Welcome Box Eligible',
    shortDescEs:
      'Crea gratis la lista del bebé para compartir con familia y amigos, evitar regalos repetidos y disfrutar de hasta un 15% de descuento en artículos seleccionados.',
    shortDescEn:
      'Build a free baby gift list to share with family, unlock a 15% completion discount, and enjoy easy 1-year returns.',
    ctaEs: 'Crear Lista de Nacimiento gratis',
    ctaEn: 'Create Baby Registry Free',
    idealForEs: 'Embarazadas, recién nacidos, baby shower y futuros papás',
    idealForEn: 'Expecting parents, baby showers & newborns',
    accent: 'rose',
    esUrl: `https://www.amazon.es/baby-reg/homepage?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/baby-reg/homepage?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
};

export const CORE_FEATURED_BOUNTY_IDS: AmazonBountyId[] = [
  'audible',
  'prime',
  'kindle',
  'music',
];

export const ALL_LAST_MINUTE_BOUNTY_IDS: AmazonBountyId[] = [
  'audible',
  'prime',
  'kindle',
  'music',
  'student',
  'channels',
  'wedding',
  'babyRegistry',
];

export function getBountyUrl(id: AmazonBountyId, region?: AmazonRegion): string {
  const resolvedRegion = region || detectClientAmazonRegion();
  const program = AMAZON_BOUNTIES[id];
  return resolvedRegion === 'intl' ? program.intlUrl : program.esUrl;
}
