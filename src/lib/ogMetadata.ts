import { Metadata } from 'next';
import { I18N_SEO_ROUTES, isIndexableLocale } from '@/lib/i18nRoutes';
import { getHreflangAlternatesForPath } from '@/lib/filterRoutes';

export interface SocialHubSnippet {
  title: string;
  socialTitle: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

// Map of curated, high-CTR Open Graph visuals (1200x630, 1.91:1 aspect ratio)
export const HUB_OG_SNIPPETS: Record<string, SocialHubSnippet> = {
  // Hubs Especiales por Pasión
  competicion: {
    title: 'Regalos F1, MotoGP y Simracing (2026): Scalextric y Merch',
    socialTitle: '🏁 Mundo de la Competición: F1, MotoGP, Scalextric y Volantes Simracing | Un Buen Regalo',
    description: '¿Qué regalar a un fan de las carreras? Top ideas F1, MotoGP, Alonso, Márquez, Scalextric y volantes simracing (4.5★+ en Amazon) desde 14€.',
    imageUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Monoplaza de Fórmula 1 y coches de competición en plena carrera de circuito',
  },
  motoristas: {
    title: 'Regalos para Motoristas y Moteros (2026): Cascos y Gadgets',
    socialTitle: '🏍️ Regalos para Motoristas y Moteros: Cascos, Chaquetas y Gadgets | Un Buen Regalo',
    description: '¿Qué regalar a un motorista? Top ideas y accesorios de moto (4.5★+ en Amazon): cascos homologados, intercomunicadores Cardo, guantes y antirrobos.',
    imageUrl: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Motorista equipado en ruta panorámica con casco y chaqueta de protección',
  },
  gaming: {
    title: 'Regalos para Gamers (2026): +50 Ideas Baratas (<30€) y Pro',
    socialTitle: '🎮 Regalos para Gamers: Auriculares, Ratones y Setup Barato 2026',
    description: '¿Buscas un regalo gamer barato o pro para PC y PS5? Auriculares HyperX 7.1, ratones Logitech, luces RGB y chollos por menos de 30€ (4.5★+ Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Setup gaming profesional con teclado mecánico, ratón RGB e iluminación envolvente',
  },
  ciclismo: {
    title: 'Regalos para Ciclistas (2026): Top Ideas MTB y Carretera',
    socialTitle: '🚴 Regalos para Ciclistas: Accesorios de Carretera y MTB | Un Buen Regalo',
    description: '¿Qué regalar a un ciclista de carretera o MTB? Radar Garmin Varia, ciclocomputadores GPS, cascos MIPS y luces top valoradas en Amazon (4.5★+).',
    imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Ciclista en carretera de montaña con equipamiento deportivo y bicicleta moderna',
  },
  automovil: {
    title: 'Regalos para Amantes de los Coches (2026): Gadgets y Motor',
    socialTitle: '🚗 Regalos para Amantes de los Coches y Detailing | Un Buen Regalo',
    description: '¿Qué regalar a alguien que ama los coches? Arrancadores NOCO, dashcams 4K, compresores Xiaomi y kits de detailing verificados en Amazon (4.5★+).',
    imageUrl: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Coche deportivo iluminado con detalles de alta gama en carretera',
  },
  mascotas: {
    title: 'Regalos para Dueños de Perros y Gatos (2026): Top Ideas',
    socialTitle: '🐾 Regalos para Amantes de los Perros y Gatos | Un Buen Regalo',
    description: '¿Qué regalar a un amante de perros o gatos? GPS Tractive, fuentes Catit inteligentes, arneses Julius-K9 y juguetes interactivos (4.5★+ Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Perro y gato felices con accesorios de cuidado y bienestar animal',
  },
  'amantes-del-cafe': {
    title: 'Regalos para Amantes del Café (2026): Cafeteras y Barista',
    socialTitle: '☕ Regalos para Amantes del Café: Guía Barista y Gourmet',
    description: '¿Qué regalar a un cafetero? Cafeteras Bialetti, molinillos Timemore C3, espumadores y termos Stanley con valoraciones 4.5★+ en Amazon.',
    imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Taza de café espresso barista con arte latte y granos de café de especialidad',
  },
  'regalos-gta-6': {
    title: 'Regalos GTA 6 y GTA VI (2026): Merch Vice City y Setup PS5',
    socialTitle: '🌴 Regalos GTA VI y GTA 6: Merch Oficial y Accesorios',
    description: '¿Buscas un regalo de GTA VI o GTA 6? Pósters enmarcados, mandos PS5 Nova Pink, neones Vice City y tarjetas de reserva en Amazon.',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Setup gamer con luces de neón rosa y azul estilo retro Vice City de GTA 6',
  },
  reacondicionados: {
    title: 'Reacondicionados Amazon (2026): 1 Año Garantía y Hasta -50%',
    socialTitle: '♻️ Reacondicionados Certificados vs Segunda Mano: 1 Año de Garantía Oficial Amazon | Un Buen Regalo',
    description:
      '¿Buscas iPhone, iPad, portátil o cafetera reacondicionado con garantía? Compara +70 chollos Amazon Renewed (batería >80%, como nuevos y 1 año de garantía).',
    imageUrl:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Productos reacondicionados certificados y segunda mano con 1 año de garantía oficial de Amazon',
  },
  'black-friday': {
    title: 'Black Friday 2026: Mayores Descuentos Reales en Amazon (%)',
    socialTitle: '% Black Friday 2026: Ofertas Reales Ordenadas por Mayor Descuento | Un Buen Regalo',
    description:
      'Explora las ofertas reales de Black Friday 2026 en Amazon ordenadas de mayor a menor descuento (%), con filtro por precio, edades y categorías.',
    imageUrl:
      'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Black Friday 2026 con descuentos reales y ofertas verificadas en Amazon',
  },
  navidad: {
    title: 'Regalos de Navidad y Reyes 2026: +80 Ideas y Decoración',
    socialTitle: '🎄 Regalos de Navidad y Reyes Magos: Trenes e Ideas 2026',
    description: '¿Qué regalar esta Navidad y Reyes 2026? Top +80 regalos originales, trenes para el árbol, calendarios de adviento y amigo invisible desde 10€.',
    imageUrl: 'https://images.unsplash.com/photo-1543258103-a62bdc069871?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Árbol de Navidad decorado con luces cálidas y tren clásico navideño rodeando la base',
  },
  halloween: {
    title: 'Especial Halloween 2026: Disfraces, Decoración y Máscaras',
    socialTitle: '🎃 Especial Halloween 2026: Disfraces, Telarañas Gigantes y Máscaras LED',
    description: 'Todo para Halloween 2026: máscaras LED de La Purga, telarañas gigantes, disfraces hinchables y luces de calabaza con envío rápido en Amazon.',
    imageUrl: 'https://images.unsplash.com/photo-1508361001413-7a9dca21d08a?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Calabazas iluminadas y decoración nocturna especial Halloween',
  },

  // Hubs por Rango de Edad
  'bebes-0-a-12-meses': {
    title: 'Regalos para Bebés y Recién Nacidos (0-12m): Top Ideas 2026',
    socialTitle: '🧸 Regalos para Bebés y Recién Nacidos (0 a 12 Meses)',
    description: '¿Qué regalar a un recién nacido? Tartas de pañales Dodot, cunas colecho, cochecitos ultraligeros y juguetes sensoriales (4.6★+ Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Bebé durmiendo plácidamente con osito de peluche y mantita suave',
  },
  'ninos-1-a-3-anos': {
    title: 'Regalos Niños 1 a 3 Años (2026): Top Juguetes Montessori',
    socialTitle: '🧩 Regalos para Niños de 1 a 3 Años: Juguetes Montessori',
    description: '¿Qué regalar a un niño de 1, 2 o 3 años? Torres de aprendizaje Montessori, triciclos evolutivos, LEGO DUPLO y cuentos interactivos (4.6★+).',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Juguetes educativos de madera Montessori y bloques de construcción infantiles',
  },
  'ninos-4-a-6-anos': {
    title: 'Regalos Niños 4 a 6 Años (2026): Top Juguetes y Juegos',
    socialTitle: '🎨 Regalos para Niños y Niñas de 4 a 6 Años: Juegos y Creatividad',
    description: '¿Qué regalar a un niño o niña de 4 a 6 años? Circuitos Mario Kart, patinetes LED, disfraces y maletines creativos (4.6★+ en Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Niños jugando con pinturas de colores, plastilina y juguetes creativos',
  },
  'ninos-7-a-9-anos': {
    title: 'Regalos Niños 7 a 9 Años (2026): Scalextric, LEGO y STEM',
    socialTitle: '⚡ Regalos para Niños de 7 a 9 Años: Scalextric y LEGO Creator',
    description: 'Top regalos para niños y niñas de 7 a 9 años: pistas Scalextric, coches RC 4x4, Magia Borrás y sets LEGO Creator (4.6★+ en Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Construcción creativa de bloques de juguete y circuitos de carreras',
  },
  'ninos-10-a-12-anos': {
    title: 'Regalos Niños 10 a 12 Años (2026): Top Ideas Preadolescentes',
    socialTitle: '🚀 Regalos para Chicos y Chicas de 10 a 12 Años (Preadolescentes)',
    description: '¿Qué regalar a un niño o niña de 10 a 12 años? Juego de cartas Virus!, minidrones con cámara, escape rooms y robótica STEM (4.6★+).',
    imageUrl: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Dron infantil sobrevolando y tecnología educativa para preadolescentes',
  },
  'jovenes-13-a-15-anos': {
    title: 'Regalos Adolescentes 13 a 15 Años (2026): Chicas y Chicos',
    socialTitle: '🎧 Regalos para Chicas y Chicos Adolescentes (13 a 15 Años)',
    description: '¿Qué regalar a una chica o chico de 13 a 15 años? Cámaras Instax Mini, auriculares JBL, Catan, skincare juvenil y moda teen (4.6★+).',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Auriculares inalámbricos modernos y accesorios urbanos para jóvenes',
  },
  'jovenes-16-a-18-anos': {
    title: 'Regalos Jóvenes 16 a 18 Años (2026): Gaming, PS5 y Estilo',
    socialTitle: '🎮 Regalos para Jóvenes de 16 a 18 Años (Gaming, Tech y Estilo)',
    description: 'Top regalos para jóvenes de 16 a 18 años: mandos PS5, periféricos gaming, fragancias unisex, moda urbana y tecnología (4.6★+ Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Mando de consola inalámbrico de última generación con luces y estética moderna',
  },
  'adultos-mas-de-18-anos': {
    title: 'Regalos para Adultos +18 Años (2026): +80 Ideas Originales',
    socialTitle: '✨ Regalos para Adultos: Cajas Smartbox, Drones y Tecnología',
    description: 'Top +80 regalos originales para adultos: escapadas Smartbox, maquetas LEGO Icons, cafeteras barista, drones 4K y gadgets (4.6★+ Amazon).',
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Caja de regalo prémium con lazo elegante sobre fondo sofisticado',
  },
  'fiesta-revelacion-genero': {
    title: 'Fiesta Revelación de Género (2026): Top 10 Cañones y Globos',
    socialTitle: '🎉 Todo para la Fiesta Revelación de Género: Humo Holi, Globos y Confeti',
    description: 'Top 10 artículos para fiesta revelación de género y baby shower: cañones de confeti y humo holi biodegradables y globos gigantes niño o niña.',
    imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1200&h=630&q=85',
    imageAlt: 'Globos de fiesta de colores y confeti para revelación de género de bebé',
  },
};

// Fallback high-impact image for category hubs
const CATEGORY_IMAGE_KEYWORDS: Array<{ match: RegExp; url: string; alt: string }> = [
  { match: /lego/i, url: 'https://images.unsplash.com/photo-1585366119957-e9730b6d0f60?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Construcción con bloques de LEGO' },
  { match: /coche|scalextric|carrera/i, url: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Circuitos de coches y pistas de carreras' },
  { match: /libro|cuento|comic/i, url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Libros y cuentos recomendados' },
  { match: /perfum|colonia|fraganc/i, url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Perfumes y fragancias originales' },
  { match: /smartphone|telef/i, url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Smartphones y tecnología móvil' },
  { match: /juego|mesa|cartas/i, url: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Juegos de mesa y cartas familiares' },
  { match: /ropa|moda|disfraz|calzado/i, url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Ropa, moda y accesorios seleccionados' },
  { match: /bici|patin/i, url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Bicis y patinetes infantiles' },
  { match: /dron|robot/i, url: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&h=630&q=85', alt: 'Drones y robótica educativa' },
];

export function getCategoryOgImage(subcategoryName: string): { url: string; alt: string } {
  for (const item of CATEGORY_IMAGE_KEYWORDS) {
    if (item.match.test(subcategoryName)) {
      return { url: item.url, alt: item.alt };
    }
  }
  return {
    url: 'https://www.unbuenregalo.es/og-cover.png',
    alt: `Ideas de regalo seleccionadas en ${subcategoryName}`,
  };
}

export function buildSocialMetadata({
  title,
  socialTitle,
  description,
  canonicalUrl,
  routePath,
  ogLocale = 'es_ES',
  siteName = 'Un Buen Regalo',
  imageUrl,
  imageAlt,
  keywords,
}: {
  title: string;
  socialTitle?: string;
  description: string;
  canonicalUrl: string;
  routePath?: string;
  ogLocale?: string;
  siteName?: string;
  imageUrl: string;
  imageAlt: string;
  keywords?: string[];
}): Metadata {
  const displayTitle = socialTitle || title;

  let resolvedPath = routePath;
  let detectedLocale = 'es';
  if (canonicalUrl.startsWith('https://www.unbuenregalo.es')) {
    let tail = canonicalUrl.slice('https://www.unbuenregalo.es'.length);
    const segments = tail.split('/').filter(Boolean);
    if (segments.length > 0 && I18N_SEO_ROUTES[segments[0]]) {
      detectedLocale = segments[0];
      segments.shift();
      tail = segments.length > 0 ? `/${segments.join('/')}` : '';
    }
    if (resolvedPath === undefined) {
      resolvedPath = tail;
    }
  }

  const indexable = isIndexableLocale(detectedLocale);

  return {
    title,
    description,
    keywords,
    ...(indexable
      ? {}
      : {
          robots: {
            index: false,
            follow: true,
          },
        }),
    alternates: {
      canonical: canonicalUrl,
      ...(indexable && resolvedPath !== undefined
        ? { languages: getHreflangAlternatesForPath(resolvedPath) }
        : {}),
    },
    other: {
      thumbnail: imageUrl || 'https://www.unbuenregalo.es/logo-square.png',
      'pinterest-rich-pin': 'true',
      'p:domain_verify': '59f5c86d8219a56b73b7dd6ccedde7c1',
    },
    openGraph: {
      title: displayTitle,
      description,
      url: canonicalUrl,
      type: 'website',
      siteName,
      locale: ogLocale,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
        {
          url: 'https://www.unbuenregalo.es/logo-square.png',
          width: 1024,
          height: 1024,
          alt: 'Un Buen Regalo (unbuenregalo.es)',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: displayTitle,
      description,
      images: [imageUrl],
    },
  };
}
