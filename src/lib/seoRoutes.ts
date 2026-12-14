import { MetadataRoute } from 'next';
import { AGE_CATEGORIES, AGE_SUBCATEGORIES_MAP } from '@/data/products';

export interface SeoRouteMeta {
  ageId: string;
  ageSlug: string;
  title: string;
  h1: string;
  description: string;
  keywords: string[];
  specificYear?: number;
}

export const SEO_AGE_ROUTES: Record<string, SeoRouteMeta> = {
  'bebes-0-a-12-meses': {
    ageId: '0-12m',
    ageSlug: 'bebes-0-a-12-meses',
    title: 'Regalos para Bebés y Recién Nacidos (0-12m): Top Ideas 2026',
    h1: 'Un Buen Regalo para Bebés y Recién Nacidos: Ideas Originales (0 a 12 Meses)',
    description: '¿Qué regalar a un recién nacido? Top regalos para bebés (4.6★+ Amazon): tartas de pañales, cunas colecho, cochecitos ligeros y juguetes sensoriales.',
    keywords: ['un buen regalo para un bebe', 'regalo bebe recien nacido', 'los 10 mejores regalos para bebes', 'comparativa regalos bebes recien nacidos', 'mejores productos para bebes', 'regalo bebe 1 año', 'tartas de pañales', 'cochecitos de bebe ligeros']
  },
  'ninos-1-a-3-anos': {
    ageId: '1-3',
    ageSlug: 'ninos-1-a-3-anos',
    title: 'Regalos Niños 1 a 3 Años (2026): Top Juguetes Montessori',
    h1: 'Un Buen Regalo para Primeros Pasos: Juguetes Montessori (1 a 3 Años)',
    description: '¿Qué regalar a un niño de 1, 2 o 3 años? Juguetes Montessori de madera, torres de aprendizaje, LEGO DUPLO y triciclos evolutivos (4.6★+ Amazon).',
    keywords: ['un buen regalo para un niño de 1 a 3 años', 'regalo niño 1 año', 'regalo niño 2 años', 'regalo niño 3 años', 'los 10 mejores regalos niños 1 a 3 años', 'juguetes montessori madera', 'lego duplo']
  },
  'ninos-4-a-6-anos': {
    ageId: '4-6',
    ageSlug: 'ninos-4-a-6-anos',
    title: 'Regalos Niños 4 a 6 Años (2026): Top Juguetes y Juegos',
    h1: 'Un Buen Regalo para Niños y Niñas de 4 a 6 Años: Juegos y Creatividad',
    description: '¿Qué regalar a niños y niñas de 4 a 6 años? Circuitos Mario Kart, patinetes con ruedas LED, juegos de mesa y maletines creativos (4.6★+ Amazon).',
    keywords: ['un buen regalo para un niño de 4 a 6 años', 'regalo niña 4 años', 'regalo niño 5 años', 'regalo niño 6 años', 'los 10 mejores regalos niños 4 a 6 años', 'circuitos coches infantiles', 'patinete niño ruedas led']
  },
  'ninos-7-a-9-anos': {
    ageId: '7-9',
    ageSlug: 'ninos-7-a-9-anos',
    title: 'Regalos Niños 7 a 9 Años (2026): Scalextric, LEGO y STEM',
    h1: 'Un Buen Regalo para Niños de 7 a 9 Años: Scalextric, LEGO y STEM',
    description: 'Top regalos para niños de 7 a 9 años: pistas Scalextric, coches RC 4x4, sets LEGO Creator 3 en 1 y Magia Borrás (4.6★+ en Amazon).',
    keywords: ['un buen regalo para un niño de 7 a 9 años', 'regalo niño 7 años', 'regalo niño 8 años', 'regalo niño 9 años', 'los 10 mejores regalos niños 7 a 9 años', 'scalextric compact pista', 'lego creator 3 en 1']
  },
  'ninos-10-a-12-anos': {
    ageId: '10-12',
    ageSlug: 'ninos-10-a-12-anos',
    title: 'Regalos Niños 10 a 12 Años (2026): Top Ideas Preadolescentes',
    h1: 'Un Buen Regalo para Preadolescentes (10 a 12 Años): Chicos y Chicas',
    description: '¿Qué regalar a un chico o chica de 10 a 12 años? Juego de cartas Virus!, minidrones con cámara, escape rooms y sets LEGO (4.6★+ Amazon).',
    keywords: ['un buen regalo para niños de 10 a 12 años', 'regalo niña 10 años', 'regalo niño 11 años', 'regalo niño 12 años', 'los 10 mejores regalos niños 10 a 12 años', 'juego virus cartas', 'minidrones infantiles con camara']
  },
  'jovenes-13-a-15-anos': {
    ageId: '13-15',
    ageSlug: 'jovenes-13-a-15-anos',
    title: 'Regalos Adolescentes 13 a 15 Años (2026): Chicas y Chicos',
    h1: 'Un Buen Regalo para Adolescentes: Niñas y Chicos de 13 a 15 Años',
    description: '¿Qué regalar a una chica o chico de 13 a 15 años? Cámaras Instax Mini, auriculares JBL, Catan, skincare juvenil y moda teen (4.6★+ Amazon).',
    keywords: ['un buen regalo para una niña de 13 a 15 años', 'regalo para niña de 13 años', 'regalo para niña de 14 años', 'regalo para niña de 15 años', 'regalos para niñas de 13 a 15 años', 'regalos adolescentes 13 a 15 años', 'auriculares inalambricos jbl', 'catan juego de mesa', 'instax mini 12']
  },
  'jovenes-16-a-18-anos': {
    ageId: '16-18',
    ageSlug: 'jovenes-16-a-18-anos',
    title: 'Regalos Jóvenes 16 a 18 Años (2026): Gaming, PS5 y Estilo',
    h1: 'Un Buen Regalo para Jóvenes (16 a 18 Años - Gaming, Estilo y Tech)',
    description: '¿Qué regalar a un joven de 16 a 18 años? Mandos PS5, periféricos gaming, fragancias unisex icónicas y diarios de cuero (4.6★+ Amazon).',
    keywords: ['un buen regalo para un joven de 16 a 18 años', 'regalo 16 años chico', 'regalo 18 años chica', 'los 10 mejores regalos jovenes', 'mandos ps5 dualsense edge', 'accesorios gaming pc', 'fragancias jovenes']
  },
  'adultos-mas-de-18-anos': {
    ageId: '+18',
    ageSlug: 'adultos-mas-de-18-anos',
    title: 'Regalos para Adultos +18 Años (2026): +80 Ideas Originales',
    h1: 'Un Buen Regalo para Adultos: Ideas Originales (+18 Años)',
    description: 'Top +80 regalos originales para adultos, hombres y mujeres: cajas Smartbox, maquetas LEGO Icons, cafeteras barista y drones 4K (4.6★+).',
    keywords: ['un buen regalo para adultos', 'regalo para hombre adulto', 'regalo para mujer adulta', 'los 10 mejores regalos para adultos', 'cajas smartbox escapada', 'lego icons adultos', 'drones con camara 4k']
  },
  'fiesta-revelacion-genero': {
    ageId: 'reveal',
    ageSlug: 'fiesta-revelacion-genero',
    title: 'Fiesta Revelación de Género (2026): Top 10 Cañones y Globos',
    h1: 'Los 10 Mejores Artículos y Regalos para Fiesta Revelación de Género y Baby Shower',
    description: 'Top 10 artículos para fiesta revelación de género: cañones de confeti y humo holi biodegradables, globos gigantes niño o niña y decoración.',
    keywords: ['los 10 mejores regalos baby shower', 'comparativa fiesta revelacion genero', 'fiesta revelacion genero bebe', 'cañones confeti revelacion', 'globo sorpresa niño o niña']
  },
  'regalos-para-bebes-de-1-ano': {
    ageId: '1-3',
    ageSlug: 'regalos-para-bebes-de-1-ano',
    specificYear: 1,
    title: 'Regalos Bebé 1 Año (2026): Top 25 Juguetes Montessori (11€+)',
    h1: 'Regalos para Bebés y Niños de 1 Año: Top 15 Juguetes Montessori y 1.er Cumpleaños',
    description: '¿Qué regalar a un bebé de 1 año en su primer cumpleaños? Top 25 juguetes Montessori de madera, correpasillos y triciclos desde 11€ (4.6★+).',
    keywords: ['regalos bebe 1 año', 'regalos para bebes de 1 año', 'regalos para niños de 1 año', 'que regalar a un bebe de 1 año', 'regalo primer cumpleaños', 'juguetes 1 año montessori', 'regalo para hacer a bebe de 1 año']
  },
  'regalos-para-ninos-de-2-anos': {
    ageId: '1-3',
    ageSlug: 'regalos-para-ninos-de-2-anos',
    specificYear: 2,
    title: 'Regalos Niños y Niñas 2 Años (2026): Top 20 Montessori',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 2 Años: Juguetes Montessori',
    description: '¿Qué regalar a un niño o niña de 2 años? Top 20 bicis sin pedales, LEGO DUPLO, cocinitas de madera, pizarras magnéticas y cuentos (4.6★+).',
    keywords: ['regalo para hacer a niño de 2 años', 'regalos para niños de 2 años', 'regalos para niñas de 2 años', 'que regalar a un niño de 2 años', 'juguetes niños 2 años', 'bicicleta sin pedales 2 años']
  },
  'regalos-para-ninos-de-3-anos': {
    ageId: '1-3',
    ageSlug: 'regalos-para-ninos-de-3-anos',
    specificYear: 3,
    title: 'Regalos Niños y Niñas 3 Años (2026): Top 20 Juguetes',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 3 Años: Juegos y Primeros Pedales',
    description: '¿Qué regalar a un niño o niña de 3 años? Patinetes de 3 ruedas LED, sets Playmobil y LEGO DUPLO, disfraces infantiles y juegos de memoria.',
    keywords: ['regalo para hacer a niño de 3 años', 'regalos para niños de 3 años', 'regalos para niñas de 3 años', 'que regalar a un niño de 3 años', 'juguetes 3 años', 'patinete 3 años']
  },
  'regalos-para-ninos-de-4-anos': {
    ageId: '4-6',
    ageSlug: 'regalos-para-ninos-de-4-anos',
    specificYear: 4,
    title: 'Regalos Niños y Niñas 4 Años (2026): Top 20 Ideas',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 4 Años: Top 10 Juguetes e Ideas',
    description: '¿Qué regalar a un niño o niña de 4 años? Bloques magnéticos, primeros circuitos de carreras, maletines de arte y juegos de mesa (4.6★+).',
    keywords: ['regalo para hacer a niño de 4 años', 'regalos para niños de 4 años', 'regalos para niñas de 4 años', 'que regalar a un niño de 4 años', 'juguetes 4 años', 'bloques magneticos niños']
  },
  'regalos-para-ninos-de-5-anos': {
    ageId: '4-6',
    ageSlug: 'regalos-para-ninos-de-5-anos',
    specificYear: 5,
    title: 'Regalos Niños y Niñas 5 Años (2026): Top 20 Juguetes',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 5 Años: Juegos de Mesa y LEGO',
    description: '¿Qué regalar a un niño o niña de 5 años? Sets LEGO City y Friends, patinetes LED, cámaras infantiles digitales y kits creativos (4.6★+).',
    keywords: ['regalo para hacer a niño de 5 años', 'regalos para niños de 5 años', 'regalos para niñas de 5 años', 'que regalar a un niño de 5 años', 'juguetes 5 años', 'cámara fotos infantil']
  },
  'regalos-para-ninos-de-6-anos': {
    ageId: '4-6',
    ageSlug: 'regalos-para-ninos-de-6-anos',
    specificYear: 6,
    title: 'Regalos Niños y Niñas 6 Años (2026): Top 20 Ideas',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 6 Años: Ciencia y Carreras',
    description: '¿Qué regalar a un niño o niña de 6 años? Pistas Mario Kart, primeros experimentos, walkie-talkies recargables y juegos de lógica (4.6★+).',
    keywords: ['regalo para hacer a niño de 6 años', 'regalos para niños de 6 años', 'regalos para niñas de 6 años', 'que regalar a un niño de 6 años', 'juguetes 6 años', 'walkie talkie niños']
  },
  'regalos-para-ninos-de-7-anos': {
    ageId: '7-9',
    ageSlug: 'regalos-para-ninos-de-7-anos',
    specificYear: 7,
    title: 'Regalos Niños y Niñas 7 Años (2026): Top 20 LEGO y RC',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 7 Años: LEGO, Robótica y Deportes',
    description: '¿Qué regalar a un niño o niña de 7 años? Coches RC acrobáticos, cartas Pokémon, sets LEGO Creator y magia educativa (4.6★+ Amazon).',
    keywords: ['regalo para hacer a niño de 7 años', 'regalos para niños de 7 años', 'regalos para niñas de 7 años', 'que regalar a un niño de 7 años', 'juguetes 7 años', 'cartas pokemon regalo']
  },
  'regalos-para-ninos-de-8-anos': {
    ageId: '7-9',
    ageSlug: 'regalos-para-ninos-de-8-anos',
    specificYear: 8,
    title: 'Regalos Niños y Niñas 8 Años (2026): Comunión y Cumple',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 8 Años: Scalextric, STEM y Aventura',
    description: '¿Qué regalar a un niño o niña de 8 años? Circuitos Scalextric, robótica solar, patines ajustables y juegos de estrategia (4.6★+ Amazon).',
    keywords: ['regalo para hacer a niño de 8 años', 'regalos para niños de 8 años', 'regalos para niñas de 8 años', 'que regalar a un niño de 8 años', 'juguetes 8 años', 'regalos comunion 8 años']
  },
  'regalos-para-ninos-de-9-anos': {
    ageId: '7-9',
    ageSlug: 'regalos-para-ninos-de-9-anos',
    specificYear: 9,
    title: 'Regalos Niños y Niñas 9 Años (2026): Top 20 Ideas',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 9 Años: Tecnología y Comunión',
    description: '¿Qué regalar a un niño o niña de 9 años? Relojes inteligentes infantiles, LEGO Harry Potter, telescopios y juegos de mesa (4.6★+ Amazon).',
    keywords: ['regalo para hacer a niño de 9 años', 'regalos para niños de 9 años', 'regalos para niñas de 9 años', 'que regalar a un niño de 9 años', 'regalos primera comunion 9 años', 'juguetes 9 años']
  },
  'regalos-para-ninos-de-10-anos': {
    ageId: '10-12',
    ageSlug: 'regalos-para-ninos-de-10-anos',
    specificYear: 10,
    title: 'Regalos Niños y Niñas 10 Años (2026): Top 20 Ideas',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 10 Años: Drones y Escape Rooms',
    description: '¿Qué regalar a un niño o niña de 10 años? Minidrones con cámara HD, juego Virus!, cámaras instantáneas y kits de lettering (4.6★+ Amazon).',
    keywords: ['regalo para hacer a niño de 10 años', 'regalos para niños de 10 años', 'regalos para niñas de 10 años', 'que regalar a un niño de 10 años', 'juguetes 10 años', 'drones para niños 10 años']
  },
  'regalos-para-ninos-de-11-anos': {
    ageId: '10-12',
    ageSlug: 'regalos-para-ninos-de-11-anos',
    specificYear: 11,
    title: 'Regalos Niños y Niñas 11 Años (2026): Top 20 Ideas',
    h1: 'Regalo y Regalos para Hacer a un Niño o Niña de 11 Años: Gaming, Anime y Ciencia',
    description: '¿Qué regalar a chicos y chicas de 11 años? Figuras anime, LEGO Technic, auriculares inalámbricos, juegos de rol y patinetes (4.6★+ Amazon).',
    keywords: ['regalo para hacer a niño de 11 años', 'regalos para niños de 11 años', 'regalos para niñas de 11 años', 'que regalar a un niño de 11 años', 'regalos preadolescentes 11 años']
  },
  'regalos-para-ninos-de-12-anos': {
    ageId: '10-12',
    ageSlug: 'regalos-para-ninos-de-12-anos',
    specificYear: 12,
    title: 'Regalos Niños y Niñas 12 Años (2026): Top 20 desde 12€',
    h1: 'Regalos para Chicos y Chicas de 12 Años: Tecnología, Deportes y Juegos Top',
    description: '¿Qué regalar a un niño o niña de 12 años? Top 20 ideas desde 12€: altavoces Bluetooth, luces LED RGB, juegos de mesa y mangas (4.6★+).',
    keywords: ['regalos niña 12 años', 'regalo niña 12 años', 'regalos para niños de 12 años', 'regalos para niñas de 12 años', 'que regalar a un niño de 12 años', 'regalos 12 años chico chica']
  },
  'regalos-para-ninos-de-13-anos': {
    ageId: '13-15',
    ageSlug: 'regalos-para-ninos-de-13-anos',
    specificYear: 13,
    title: 'Regalos para Niños y Niñas de 13 Años (2026): Top 20 Ideas',
    h1: 'Regalos para Chicos y Chicas de 13 Años: Tendencias y Gadgets 2026',
    description: '¿Qué regalar a un niño o niña de 13 años en Navidad o cumpleaños? Top 20 desde 13€: Instax Mini, auriculares JBL, Catan y lámparas 3D con envío Prime 24h.',
    keywords: ['regalos para niños de 13 años', 'regalos para niñas de 13 años', 'que regalar a un niño de 13 años', 'regalos adolescentes 13 años', 'gifts for 13 year old kids']
  },
  'regalos-para-ninos-de-14-anos': {
    ageId: '13-15',
    ageSlug: 'regalos-para-ninos-de-14-anos',
    specificYear: 14,
    title: 'Regalos para Adolescentes de 14 Años (2026): Top 20 Desde 14€',
    h1: 'Regalos para Adolescentes de 14 Años (Chicos y Chicas): Gaming, Tech y Estilo',
    description: '¿Qué regalar a un adolescente de 14 años en Navidad o cumpleaños? Top 20 ideas originales desde 14€ (chicos y chicas): gaming RGB, JBL, anime y gadgets Prime.',
    keywords: ['que regalar a un adolescente de 14 años', 'regalos para niños de 14 años', 'regalos para niñas de 14 años', 'regalos adolescentes 14 años', 'que regalar a los 14 años', 'regalo 14 años']
  },
  'regalos-para-ninos-de-15-anos': {
    ageId: '13-15',
    ageSlug: 'regalos-para-ninos-de-15-anos',
    specificYear: 15,
    title: 'Regalos Adolescentes 15 Años (2026): Top 20 desde 15€',
    h1: 'Regalos para Chicos y Chicas de 15 Años: Música, Foto, Gaming y Moda',
    description: '¿Qué regalar por los 15 años? Top 20 ideas desde 15€: proyectores portátiles, cámaras Instax, tocadiscos Bluetooth y auriculares (4.6★+).',
    keywords: ['regalos 15 años', 'regalos para niños de 15 años', 'regalos para niñas de 15 años', 'regalos 15 años chica', 'regalos 15 años chico', 'que regalar a un adolescente de 15 años']
  },
  'regalos-para-jovenes-de-16-anos': {
    ageId: '16-18',
    ageSlug: 'regalos-para-jovenes-de-16-anos',
    specificYear: 16,
    title: 'Regalos Jóvenes 16 Años (2026): Top 20 Ideas desde 15€',
    h1: 'Regalos para Jóvenes de 16 Años (Chicos y Chicas): Gaming, Audio y Estilo',
    description: '¿Qué regalar a un joven de 16 años? Mandos PS5 DualSense, teclados mecánicos, zapatillas, perfumes juveniles y smartwatches (4.6★+ Amazon).',
    keywords: ['regalos 16 años', 'regalos para jovenes de 16 años', 'regalos 16 años chico', 'regalos 16 años chica', 'que regalar a los 16 años']
  },
  'regalos-para-jovenes-de-17-anos': {
    ageId: '16-18',
    ageSlug: 'regalos-para-jovenes-de-17-anos',
    specificYear: 17,
    title: 'Regalos para Jóvenes de 17 Años (2026): Top 20 Ideas Originales',
    h1: 'Regalos para Jóvenes de 17 Años: Tecnología, Gaming, Estilo y Experiencias',
    description: '¿Qué regalar a un joven de 17 años (chico o chica)? Top 20 ideas originales desde 15€: auriculares, gaming, cámaras, moda y perfumes mejor valorados (4.6★+).',
    keywords: ['regalos 17 años', 'regalos para jovenes de 17 años', 'regalos 17 años chico', 'regalos 17 años chica', 'que regalar a los 17 años']
  },
  'regalos-para-jovenes-de-18-anos': {
    ageId: '16-18',
    ageSlug: 'regalos-para-jovenes-de-18-anos',
    specificYear: 18,
    title: 'Regalos 18 Años (2026): Top 25 Ideas Mayoría de Edad (15€+)',
    h1: 'Regalos para Cumplir 18 Años: Top 25 Ideas para una Mayoría de Edad Inolvidable',
    description: '¿Qué regalar por los 18 años? Top 25 regalos originales desde 15€: relojes automáticos, experiencias y viajes, auriculares premium y tech (4.6★+).',
    keywords: ['regalos 18 años', 'regalos para jovenes de 18 años', 'regalos 18 años hombre', 'regalos 18 años mujer', 'regalo mayoria de edad 18 años', 'que regalar por los 18 años']
  }
};

export const PRIMARY_SEO_AGE_ROUTES: SeoRouteMeta[] = Object.values(SEO_AGE_ROUTES).filter(
  (r) => !r.specificYear
);

export const SPECIFIC_YEAR_AGE_ROUTES: SeoRouteMeta[] = Object.values(SEO_AGE_ROUTES).filter(
  (r) => Boolean(r.specificYear)
);

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export function getSubcategorySlugMap(ageId: string): { label: string; slug: string }[] {
  const subcategories = AGE_SUBCATEGORIES_MAP[ageId] || [];
  return subcategories.map((sub) => ({
    label: sub,
    slug: slugify(sub)
  }));
}
