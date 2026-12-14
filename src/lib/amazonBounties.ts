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
  category: 'trial' | 'registry';
  imageUrl: string;
  brandTagEs: string;
  brandTagEn: string;
  pillTagEs: string;
  pillTagEn: string;
  badgeEs: string;
  badgeEn: string;
  titleEs: string;
  titleEn: string;
  trialEs: string;
  trialEn: string;
  shortDescEs: string;
  shortDescEn: string;
  bulletsEs: [string, string, string];
  bulletsEn: [string, string, string];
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
    category: 'trial',
    imageUrl: '/images/suscripciones/audible.webp',
    brandTagEs: 'AUDIOLIBROS & PODCASTS',
    brandTagEn: 'AUDIOBOOKS & PODCASTS',
    pillTagEs: '0 € · 30 DÍAS GRATIS',
    pillTagEn: '$0 · 30 DAYS FREE',
    badgeEs: '3 meses gratis con Prime',
    badgeEn: 'Free trial · Cancel anytime',
    titleEs: 'Audible de Amazon',
    titleEn: 'Audible Audiobooks',
    trialEs: '30 días GRATIS (3 meses si tienes Prime)',
    trialEn: '30-Day FREE Trial',
    shortDescEs:
      'Más de 90.000 audiolibros, novelas narradas por actores y podcasts exclusivos sin anuncios.',
    shortDescEn:
      'Instant access to thousands of audiobooks and originals with zero shipping wait.',
    bulletsEs: [
      '+90.000 audiolibros y podcasts exclusivos',
      'Escucha sin conexión en coche o paseando',
      'Sin permanencia · cancela en 1 clic',
    ],
    bulletsEn: [
      'Thousands of bestsellers & exclusive originals',
      'Offline listening on phone or car',
      'No commitment · cancel in 1 click',
    ],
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
    category: 'trial',
    imageUrl: '/images/suscripciones/prime.webp',
    brandTagEs: 'ENVÍO 24H + PRIME VIDEO',
    brandTagEn: '1-DAY DELIVERY + VIDEO',
    pillTagEs: '0 € · ENVÍO EN 24 H',
    pillTagEn: '$0 · FAST SHIPPING',
    badgeEs: 'Envíos gratis Navidad',
    badgeEn: 'Holiday Express Shipping',
    titleEs: 'Amazon Prime + Video',
    titleEn: 'Amazon Prime + Video',
    trialEs: '30 días GRATIS sin compromiso',
    trialEn: '30-Day FREE Trial',
    shortDescEs:
      'Recibe tus regalos físicos en 1 día sin gastos de envío + películas, series y ofertas flash.',
    shortDescEn:
      'Fast free delivery on holiday gifts plus hit movies and series on Prime Video.',
    bulletsEs: [
      'Envíos rápidos gratis en 24 h en millones de productos',
      'Incluye Prime Video, Prime Reading y Prime Gaming',
      '30 días gratis · cancela cuando quieras',
    ],
    bulletsEn: [
      'Fast free 1-day shipping on millions of gifts',
      'Includes Prime Video, Reading & Gaming perks',
      '30 days free · cancel anytime in 1 click',
    ],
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
    category: 'trial',
    imageUrl: '/images/suscripciones/kindle.webp',
    brandTagEs: 'LECTURA ILIMITADA',
    brandTagEn: 'UNLIMITED EBOOKS',
    pillTagEs: '0 € · +1M DE EBOOKS',
    pillTagEn: '$0 · MILLIONS OF BOOKS',
    badgeEs: 'En móvil, tablet o Kindle',
    badgeEn: 'Any phone, tablet or Kindle',
    titleEs: 'Kindle Unlimited',
    titleEn: 'Kindle Unlimited',
    trialEs: '30 días GRATIS · +1 millón de libros',
    trialEn: '30-Day FREE Trial · Unlimited Reading',
    shortDescEs:
      'Biblioteca infinita de novelas, cómics y revistas en cualquier dispositivo al instante.',
    shortDescEn:
      'Read millions of eBooks, magazines, and audiobooks on any phone, tablet, or Kindle.',
    bulletsEs: [
      'Más de 1 millón de eBooks y revistas al instante',
      'No necesitas Kindle: funciona en móvil y tablet',
      'Complemento ideal si regalas un libro o eReader',
    ],
    bulletsEn: [
      'Over 1 million eBooks & magazines immediately',
      'Works on any smartphone, tablet, or Kindle',
      'Perfect instant companion to any book gift',
    ],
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
    category: 'trial',
    imageUrl: '/images/suscripciones/music.webp',
    brandTagEs: 'AUDIO HD · SIN ANUNCIOS',
    brandTagEn: 'HD AUDIO · AD-FREE',
    pillTagEs: '0 € · 100M CANCIONES',
    pillTagEn: '$0 · 100M SONGS HD',
    badgeEs: 'Audio espacial y offline',
    badgeEn: 'Spatial audio & offline',
    titleEs: 'Amazon Music Unlimited',
    titleEn: 'Amazon Music Unlimited',
    trialEs: '30 días GRATIS · 100M canciones',
    trialEn: '30-Day FREE Trial · 100M Songs',
    shortDescEs:
      'Música en alta definición sin interrupciones y descarga sin conexión desde el primer minuto.',
    shortDescEn:
      'Ad-free HD streaming and offline playlists—ideal when gifting headphones or speakers.',
    bulletsEs: [
      '100 millones de canciones en Audio HD y Espacial',
      'Cero anuncios y descargas offline en el móvil',
      'Acierto total junto a auriculares o altavoces',
    ],
    bulletsEn: [
      '100M songs in lossless HD & Spatial Audio',
      'Zero ads plus unlimited offline downloads',
      'Ideal instant bonus with headphones or speakers',
    ],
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
    category: 'trial',
    imageUrl: '/images/suscripciones/student.webp',
    brandTagEs: 'UNIVERSITARIOS 18–24',
    brandTagEn: 'STUDENTS & AGES 18–24',
    pillTagEs: '90 DÍAS GRATIS · -50%',
    pillTagEn: 'FREE TRIAL · 50% OFF',
    badgeEs: '3 meses sin coste',
    badgeEn: 'Half-price Prime membership',
    titleEs: 'Prime Student',
    titleEn: 'Prime Student',
    trialEs: '90 días GRATIS + 50% de descuento',
    trialEn: 'Free Trial + 50% Off Prime',
    shortDescEs:
      'Tres meses gratis de envíos en 24 h, Prime Video y ofertas exclusivas para universitarios.',
    shortDescEn:
      'Fast shipping, Prime Video, and student-only deals at half the standard Prime price.',
    bulletsEs: [
      '90 días completos gratis con envíos en 1 día',
      'Después cuesta la mitad que Prime normal',
      'Descuentos exclusivos en tecnología y libros',
    ],
    bulletsEn: [
      'Extended free trial with fast 1-day shipping',
      '50% off standard Prime rate after trial',
      'Exclusive deals on tech, audio & study gear',
    ],
    ctaEs: 'Activar Prime Student gratis',
    ctaEn: 'Start Prime Student Free',
    idealForEs: 'Jóvenes de 18 a 24 años y estudiantes universitarios',
    idealForEn: 'College students & young adults 18–24',
    accent: 'violet',
    esUrl: `https://www.amazon.es/joinstudent?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/joinstudent?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  channels: {
    id: 'channels',
    category: 'trial',
    imageUrl: '/images/suscripciones/channels.webp',
    brandTagEs: 'CINE & SERIES EXTRA',
    brandTagEn: 'STREAMING CHANNELS',
    pillTagEs: 'PRUEBAS GRATIS / CANAL',
    pillTagEn: 'FREE CHANNEL TRIALS',
    badgeEs: 'MGM+, MUBI, Noggin…',
    badgeEn: 'MGM+, Starz, Paramount+…',
    titleEs: 'Prime Video Channels',
    titleEn: 'Prime Video Channels',
    trialEs: 'Pruebas GRATIS por canal sin permanencia',
    trialEn: 'FREE Channel Trials · Cancel Anytime',
    shortDescEs:
      'Añade canales de cine de autor, clásicos, conciertos y programación infantil dentro de Prime Video.',
    shortDescEn:
      'Add specialty movie and series channels right inside Prime Video with 1-click cancellation.',
    bulletsEs: [
      'Canales como MUBI, MGM+, Mezzo o Noggin',
      'Todo integrado en la misma app de Prime Video',
      'Activa y cancela cada canal por separado en 1 clic',
    ],
    bulletsEn: [
      'Top cinema, indie & family specialty channels',
      'Unified inside your existing Prime Video app',
      'Independent free trials · cancel in 1 click',
    ],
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
    category: 'trial',
    imageUrl: '/images/suscripciones/channels.webp',
    brandTagEs: 'CINE Y SERIES AL INSTANTE',
    brandTagEn: 'INSTANT STREAMING',
    pillTagEs: '0 € · 30 DÍAS GRATIS',
    pillTagEn: '$0 · 30 DAYS FREE',
    badgeEs: 'Smart TV, móvil y tablet',
    badgeEn: 'Smart TV, phone & tablet',
    titleEs: 'Prime Video · 30 días gratis',
    titleEn: 'Prime Video · 30-Day Trial',
    trialEs: '30 días GRATIS · Películas y series',
    trialEn: '30-Day FREE Trial',
    shortDescEs:
      'Estrenos, series originales y cine familiar en Smart TV, móvil o tablet al instante.',
    shortDescEn:
      'Watch hit originals, movies, and family classics on any Smart TV, phone, or tablet.',
    bulletsEs: [
      'Películas de estreno y series Amazon Originals',
      'Calidad 4K HDR y descargas sin conexión',
      '30 días gratis sin permanencia',
    ],
    bulletsEn: [
      'Hit movies and acclaimed Amazon Originals',
      '4K HDR streaming & offline downloads',
      '30 days free with zero commitment',
    ],
    ctaEs: 'Ver Prime Video gratis',
    ctaEn: 'Try Prime Video Free',
    idealForEs: 'Noches de peli en familia y entretenimiento inmediato',
    idealForEn: 'Family movie nights & instant entertainment',
    accent: 'sky',
    esUrl: `https://www.primevideo.com/?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/gp/video/primesignup?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  wedding: {
    id: 'wedding',
    category: 'registry',
    imageUrl: '/images/suscripciones/wedding.webp',
    brandTagEs: 'PAREJAS & BODAS',
    brandTagEn: 'COUPLES & WEDDINGS',
    pillTagEs: '100% GRATIS · SIN DUPLICADOS',
    pillTagEn: '100% FREE REGISTRY',
    badgeEs: 'Comparte en 1 enlace',
    badgeEn: '1-link guest sharing',
    titleEs: 'Lista de Bodas Amazon',
    titleEn: 'Amazon Wedding Registry',
    trialEs: '100% GRATIS · Regalos elegidos por vosotros',
    trialEn: '100% FREE · Easy Gift Sharing',
    shortDescEs:
      'Organiza regalos de boda, compromiso o mudanza en una lista compartible con invitados.',
    shortDescEn:
      'Create a free shareable wedding gift list with fast delivery and extended returns.',
    bulletsEs: [
      'Crea y comparte vuestra lista en 2 minutos gratis',
      'Evita regalos repetidos y controla cada envío',
      'Regalos en grupo para artículos de mayor importe',
    ],
    bulletsEn: [
      'Free shareable gift list ready in 2 minutes',
      'Eliminate duplicate gifts with live tracking',
      'Group gifting support for big-ticket items',
    ],
    ctaEs: 'Crear Lista de Bodas gratis',
    ctaEn: 'Create Wedding Registry Free',
    idealForEs: 'Parejas, bodas, compromisos y regalos en grupo',
    idealForEn: 'Couples, engagements & group wedding gifts',
    accent: 'rose',
    esUrl: `https://www.amazon.es/wedding?tag=${AMAZON_AFFILIATE_TAG_ES}`,
    intlUrl: `https://www.amazon.com/wedding?tag=${AMAZON_AFFILIATE_TAG_INTL}`,
  },
  babyRegistry: {
    id: 'babyRegistry',
    category: 'registry',
    imageUrl: '/images/suscripciones/baby.webp',
    brandTagEs: 'BEBÉS & FUTUROS PAPÁS',
    brandTagEn: 'EXPECTING PARENTS',
    pillTagEs: 'GRATIS + 15% DTO.',
    pillTagEn: 'FREE + 15% DISCOUNT',
    badgeEs: 'Regalo de bienvenida',
    badgeEn: 'Welcome Box eligible',
    titleEs: 'Lista de Nacimiento Amazon',
    titleEn: 'Amazon Baby Registry',
    trialEs: '100% GRATIS · Hasta 15% dto. bienvenida',
    trialEn: '100% FREE · 15% Completion Discount',
    shortDescEs:
      'Comparte los imprescindibles del bebé con familia y amigos y desbloquea hasta un 15% de descuento.',
    shortDescEn:
      'Share your baby gift list in one link and unlock up to 15% off eligible essentials.',
    bulletsEs: [
      'Hasta 15% de descuento de bienvenida en tu lista',
      'Comparte por WhatsApp para evitar duplicados',
      'Acceso a regalo de bienvenida (según condiciones)',
    ],
    bulletsEn: [
      'Up to 15% completion discount on baby essentials',
      'Easy WhatsApp sharing to avoid duplicate gifts',
      'Welcome box perk for eligible Prime members',
    ],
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
