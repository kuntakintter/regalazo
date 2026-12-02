import { Product } from '@/data/products';
import { parsePrice } from '@/lib/amazon';

export type GoldenLandingSlug =
  | 'regalos-amigo-invisible'
  | 'regalos-para-padres'
  | 'regalos-para-madres'
  | 'regalos-para-abuelos'
  | 'regalos-para-amigos';

export interface GoldenLandingFaq {
  question: string;
  answer: string;
}

export interface GoldenLandingConfig {
  slug: GoldenLandingSlug;
  badge: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  breadcrumbLabel: string;
  accentGradient: string;
  accentPill: string;
  keywords: string[];
  priceChips: Array<{ id: string; label: string }>;
  guideTitle: string;
  guideBlocks: Array<{ title: string; body: string }>;
  faqs: GoldenLandingFaq[];
  relatedSlugs: Array<{ href: string; label: string }>;
  filterProducts: (allProducts: Product[]) => Product[];
}

function productText(p: Product): string {
  return `${p.title} ${p.description} ${p.category} ${p.subcategory} ${p.searchQuery} ${p.badge}`.toLowerCase();
}

function isBabyOrToddler(p: Product): boolean {
  return p.ageRange === '0-12m' || p.ageRange === '1-3' || p.ageRange === '4-6';
}

export const GOLDEN_LANDINGS: Record<GoldenLandingSlug, GoldenLandingConfig> = {
  'regalos-amigo-invisible': {
    slug: 'regalos-amigo-invisible',
    badge: 'ESPECIAL NAVIDAD & OFICINA · DESDE 8 €',
    title: 'Regalos Amigo Invisible (2026): +70 Ideas Originales de 10€, 15€ y 20€',
    description:
      '¿Qué regalar en el Amigo Invisible? Selección de +70 regalos originales y útiles por menos de 10 €, 15 € y 20 € para oficina, amigos y familia con envío rápido Amazon Prime.',
    h1: 'Regalos Amigo Invisible (2026): Ideas Originales por 10 €, 15 € y 20 €',
    subtitle:
      'Acierta sin gastar de más en el amigo invisible del trabajo, amigos o familia. Filtra al instante por presupuesto real y añade tus favoritos a la votación de grupo.',
    breadcrumbLabel: 'Regalos Amigo Invisible',
    accentGradient: 'from-[#131921] via-[#064e3b] to-[#0f172a]',
    accentPill: 'bg-emerald-400 text-slate-950',
    keywords: [
      'regalos amigo invisible',
      'regalo amigo invisible 10 euros',
      'regalo amigo invisible 15 euros',
      'regalo amigo invisible 20 euros',
      'regalos amigo invisible originales',
      'que regalar en el amigo invisible',
      'amigo invisible oficina',
      'detalles amigo invisible hombres y mujeres',
      'regalos baratos navidad 2026',
    ],
    priceChips: [
      { id: 'all', label: 'Todos (≤25 €)' },
      { id: '<10', label: 'Menos de 10 €' },
      { id: '<15', label: 'Menos de 15 €' },
      { id: '<20', label: 'Menos de 20 €' },
    ],
    guideTitle: 'Cómo acertar seguro en el Amigo Invisible (Oficina, Amigos o Familia)',
    guideBlocks: [
      {
        title: 'Regalos unisex que nunca fallan por 10 € – 15 €',
        body: 'Cuando no conoces a fondo a la persona (típico amigo invisible de oficina o clase), apuesta por juegos de cartas rápidos como Virus o Taco Gato, tazas térmicas, libretas premium, juegos de café o detalles gourmet que cualquiera disfruta desde el primer día.',
      },
      {
        title: 'Ideas originales de 15 € a 20 € que parecen más caras',
        body: 'Con un presupuesto de 20 € puedes regalar sets LEGO compactos (F1, flores botánicas), libros superventas, lámparas ambientales LED o accesorios de hogar y cocina con más de 4,6 estrellas en Amazon.',
      },
      {
        title: 'Evita regalos "trampa" que acaban en un cajón',
        body: 'Huye de tallas de ropa complicadas o bromas de un solo uso. Si dudas entre dos opciones, guárdalas con el corazón y pregunta en 1 clic por WhatsApp usando nuestra herramienta de votación en grupo.',
      },
    ],
    faqs: [
      {
        question: '¿Qué regalar en un amigo invisible de 10 euros sin quedar mal?',
        answer:
          'Por menos de 10 € triunfan los juegos de cartas portátiles (Uno, Dobble, Virus), libros de bolsillo top ventas, sets de té o café especial, calcetines originales y accesorios útiles para escritorio o móvil.',
      },
      {
        question: '¿Cuáles son los mejores regalos de amigo invisible por 15 o 20 euros?',
        answer:
          'Entre 15 € y 20 € destacan los coches LEGO Speed Champions (como el Ferrari F1), termos de acero inoxidable, juegos de mesa familiares, velas aromáticas premium y packs gourmet con valoración superior a 4,6★ en Amazon.',
      },
      {
        question: '¿Qué regalar en el amigo invisible de la oficina a alguien que apenas conozco?',
        answer:
          'Elige siempre un detalle unisex y práctico: una taza térmica para el café del trabajo, un juego de mesa social, una planta LEGO decorativa o una caja gourmet de chocolate y café.',
      },
    ],
    relatedSlugs: [
      { href: '/regalos-menos-20-euros', label: 'Menos de 20 €' },
      { href: '/regalos-para-amigos', label: 'Regalos para Amigos' },
      { href: '/votar', label: 'Votar en grupo por WhatsApp' },
      { href: '/navidad', label: 'Especial Navidad' },
    ],
    filterProducts: (all) =>
      all
        .filter((p) => {
          const price = parsePrice(p.priceText);
          return price > 0 && price <= 25 && !isBabyOrToddler(p) && p.rating >= 4.4 && Boolean(p.imageUrl);
        })
        .sort((a, b) => (b.reviewsCount || 0) * b.rating - (a.reviewsCount || 0) * a.rating),
  },

  'regalos-para-padres': {
    slug: 'regalos-para-padres',
    badge: 'NAVIDAD, CUMPLEAÑOS & DÍA DEL PADRE',
    title: 'Regalos para Padres (2026): +60 Ideas Originales para tu Padre',
    description:
      '¿Qué regalar a mi padre que tiene de todo? Más de 60 regalos originales para padres de 40, 50, 60 y 70 años: café barista, motor, herramientas, perfumería y gadgets 4.6★+.',
    h1: 'Regalos para Padres (2026): Ideas Originales para Acertar con tu Padre',
    subtitle:
      'Selección cuidada para padres que dicen que "no necesitan nada": café de calidad, motor, tecnología práctica, experiencias y detalles con valoración excelente.',
    breadcrumbLabel: 'Regalos para Padres',
    accentGradient: 'from-[#131921] via-[#1e293b] to-[#0f172a]',
    accentPill: 'bg-[#ffd814] text-slate-950',
    keywords: [
      'regalos para padres',
      'regalo para mi padre',
      'que regalar a mi padre',
      'regalos originales para padres',
      'que regalar a un padre que tiene de todo',
      'regalos navidad para padre',
      'regalo padre 50 años',
      'regalo padre 60 años',
      'regalos dia del padre 2026',
    ],
    priceChips: [
      { id: 'all', label: 'Todos' },
      { id: '<20', label: 'Menos de 20 €' },
      { id: '15-30', label: '15 € – 30 €' },
      { id: '30-60', label: '30 € – 60 €' },
      { id: '>60', label: '+60 €' },
    ],
    guideTitle: 'Guía rápida: cómo acertar con un padre que dice que tiene de todo',
    guideBlocks: [
      {
        title: 'Para padres cafeteros, cocinitas o amantes del buen vivir',
        body: 'Una cafetera espresso italiana o barista, un molinillo de precisión, un set de coctelería o una caja de experiencias gastronómicas son aciertos seguros que disfrutará cada semana.',
      },
      {
        title: 'Para padres manitas, moteros o fans de la Fórmula 1',
        body: 'Herramientas de precisión, accesorios útiles para el coche, maquetas LEGO de Ferrari o Aston Martin y equipamiento de motor combinan utilidad real con emoción.',
      },
      {
        title: 'Detalles elegantes por menos de 50 €',
        body: 'Una fragancia masculina clásica, un reloj deportivo, un buen libro o unos auriculares con cancelación de ruido elevan su rutina diaria sin fallar con la talla.',
      },
    ],
    faqs: [
      {
        question: '¿Qué regalar a un padre que dice que no quiere nada?',
        answer:
          'Lo mejor es mejorar algo que usa todos los días (un mejor café, una cartera minimalista, unos auriculares cómodos o un accesorio para el coche) o regalar una experiencia para compartir en familia.',
      },
      {
        question: '¿Qué regalar a un padre de 50 o 60 años en Navidad?',
        answer:
          'Entre los 50 y 60 años triunfan las cafeteras barista, libros de historia o novela negra, perfumes clásicos masculinos, packs gourmet, gadgets útiles para el automóvil y cajas de escapadas.',
      },
    ],
    relatedSlugs: [
      { href: '/que-regalar-a-un-hombre', label: 'Regalos para Hombres' },
      { href: '/competicion', label: 'Mundo de la Competición' },
      { href: '/amantes-del-cafe', label: 'Amantes del Café' },
      { href: '/regalos-para-los-que-tienen-de-todo', label: 'Para los que tienen de todo' },
    ],
    filterProducts: (all) =>
      all
        .filter((p) => {
          if (isBabyOrToddler(p) || p.ageRange === '7-9' || p.ageRange === '10-12') return false;
          if (p.gender === 'girl') return false;
          const t = productText(p);
          if (t.includes('maquillaje') || t.includes('vestido') || t.includes('muñeca')) return false;
          return p.rating >= 4.5 && Boolean(p.imageUrl);
        })
        .sort((a, b) => (b.reviewsCount || 0) * b.rating - (a.reviewsCount || 0) * a.rating),
  },

  'regalos-para-madres': {
    slug: 'regalos-para-madres',
    badge: 'NAVIDAD, CUMPLEAÑOS & DÍA DE LA MADRE',
    title: 'Regalos para Madres (2026): +60 Ideas Originales para tu Madre',
    description:
      '¿Qué regalar a mi madre? Descubre +60 regalos originales y emotivos para madres de 40, 50, 60 y 70 años: perfumes, bienestar, hogar, lectura y experiencias 4.6★+.',
    h1: 'Regalos para Madres (2026): Ideas Especiales para Sorprender a tu Madre',
    subtitle:
      'Desde detalles elegantes por menos de 20 € hasta regalazos de bienestar, perfumería top, hogar acogedor y escapadas que realmente va a disfrutar.',
    breadcrumbLabel: 'Regalos para Madres',
    accentGradient: 'from-[#4c0519] via-[#881337] to-[#1e1b4b]',
    accentPill: 'bg-rose-300 text-slate-950',
    keywords: [
      'regalos para madres',
      'regalo para mi madre',
      'que regalar a mi madre',
      'regalos originales para madres',
      'que regalar a una madre que tiene de todo',
      'regalos navidad para madre',
      'regalo madre 50 años',
      'regalo madre 60 años',
      'regalos dia de la madre 2026',
    ],
    priceChips: [
      { id: 'all', label: 'Todos' },
      { id: '<20', label: 'Menos de 20 €' },
      { id: '15-30', label: '15 € – 30 €' },
      { id: '30-60', label: '30 € – 60 €' },
      { id: '>60', label: '+60 €' },
    ],
    guideTitle: 'Cómo elegir un regalo inolvidable para tu madre',
    guideBlocks: [
      {
        title: 'Perfumería, autocuidado y momentos de relax',
        body: 'Cofres de perfumes icónicos, sets de cuidado facial, difusores de aromas y masajeadores de cuello ofrecen ese rato de desconexión que toda madre se merece.',
      },
      {
        title: 'Hogar bonito, café y lectura sin prisas',
        body: 'Ramos botánicos que no se marchitan, libros superventas, mantas cálidas y cafeteras de diseño convierten su rincón favorito de casa en un pequeño lujo diario.',
      },
      {
        title: 'Regalos en grupo entre hermanos',
        body: 'Si compráis el regalo entre varios hermanos, añade 3 o 4 opciones con el corazón y elegid juntos en 1 minuto mediante la votación por WhatsApp.',
      },
    ],
    faqs: [
      {
        question: '¿Qué regalar a una madre que tiene de todo?',
        answer:
          'Los regalos que mejor funcionan son los consumibles premium (perfumes, tés o cafés de especialidad), detalles de bienestar y autocuidado o una caja de experiencias para disfrutar de una escapada o spa.',
      },
      {
        question: '¿Cuáles son los regalos más valorados para madres en Navidad 2026?',
        answer:
          'Lideran las ventas los cofres de perfumería femenina, flores LEGO Botanicals, lectores e-book/libros superventas, pequeños electrodomésticos de diseño y packs de spa o gastronomía.',
      },
    ],
    relatedSlugs: [
      { href: '/que-regalar-a-una-mujer', label: 'Regalos para Mujeres' },
      { href: '/amantes-del-cafe', label: 'Café y Hogar' },
      { href: '/regalos-para-los-que-tienen-de-todo', label: 'Para los que tienen de todo' },
      { href: '/votar', label: 'Decidir entre hermanos por WhatsApp' },
    ],
    filterProducts: (all) =>
      all
        .filter((p) => {
          if (isBabyOrToddler(p) || p.ageRange === '7-9' || p.ageRange === '10-12') return false;
          if (p.gender === 'boy') return false;
          const t = productText(p);
          if (t.includes('casco moto') || t.includes('gta') || t.includes('minimotos')) return false;
          return p.rating >= 4.5 && Boolean(p.imageUrl);
        })
        .sort((a, b) => (b.reviewsCount || 0) * b.rating - (a.reviewsCount || 0) * a.rating),
  },

  'regalos-para-abuelos': {
    slug: 'regalos-para-abuelos',
    badge: 'DETALLES PRÁCTICOS & EN FAMILIA',
    title: 'Regalos para Abuelos (2026): +50 Ideas Prácticas y Cariñosas',
    description:
      '¿Qué regalar a tus abuelos en Navidad o cumpleaños? Más de 50 ideas útiles, cómodas y emotivas para abuelo y abuela de 70 y 80 años con envío rápido Amazon.',
    h1: 'Regalos para Abuelos (2026): Ideas Útiles y Emotivas para Abuelo y Abuela',
    subtitle:
      'Regalos pensados para su comodidad diaria y para disfrutar en familia: confort en casa, lectura, juegos de mesa clásicos, café y detalles prácticos sin complicaciones.',
    breadcrumbLabel: 'Regalos para Abuelos',
    accentGradient: 'from-[#1e293b] via-[#78350f] to-[#131921]',
    accentPill: 'bg-amber-300 text-slate-950',
    keywords: [
      'regalos para abuelos',
      'que regalar a mis abuelos en navidad',
      'regalos originales para abuela',
      'regalos para abuelo 70 años',
      'regalos para abuelo 80 años',
      'regalos practicos personas mayores',
      'regalo navidad abuelos 2026',
    ],
    priceChips: [
      { id: 'all', label: 'Todos' },
      { id: '<20', label: 'Menos de 20 €' },
      { id: '15-30', label: '15 € – 30 €' },
      { id: '30-60', label: '30 € – 60 €' },
      { id: '>60', label: '+60 €' },
    ],
    guideTitle: 'Qué valoran de verdad los abuelos en un regalo',
    guideBlocks: [
      {
        title: 'Comodidad real y cero tecnología complicada',
        body: 'Evita aparatos llenos de menús difíciles. Apuesta por confort diario, mantas térmicas seguras, tazas y cafeteras fáciles de usar, bienestar y aromas suaves para el hogar.',
      },
      {
        title: 'Juegos y recuerdos para compartir con los nietos',
        body: 'Un buen juego de mesa familiar (Carcassonne, Rummikub, ajedrez o cartas) o un álbum/marco digital cargado con fotos de la familia genera momentos que recuerdan todo el año.',
      },
      {
        title: 'Lectura, música y detalles gourmet',
        body: 'Packs de infusiones, chocolates artesanales, libros en ediciones cómodas de leer y perfumes clásicos son regalos agradecidos que siempre se aprovechan.',
      },
    ],
    faqs: [
      {
        question: '¿Qué regalar a unos abuelos mayores que dicen que no necesitan nada?',
        answer:
          'Los aciertos seguros son los detalles de confort diario (calor, descanso, bienestar), packs gourmet de café o dulces, juegos de mesa para jugar con los nietos y perfumes o libros clásicos.',
      },
      {
        question: '¿Cuánto suele costar un buen regalo para abuelos en Navidad?',
        answer:
          'Entre 15 € y 50 € tienes opciones estupendas y muy bien valoradas; lo más importante es que sea fácil de usar, práctico y tenga un toque cariñoso.',
      },
    ],
    relatedSlugs: [
      { href: '/regalos-para-padres', label: 'Regalos para Padres' },
      { href: '/regalos-para-madres', label: 'Regalos para Madres' },
      { href: '/carta-papa-noel', label: 'Carta a Papá Noel' },
      { href: '/carta-reyes-magos', label: 'Carta a los Reyes Magos' },
    ],
    filterProducts: (all) =>
      all
        .filter((p) => {
          if (isBabyOrToddler(p) || p.ageRange === '7-9' || p.ageRange === '10-12') return false;
          const t = productText(p);
          const goodMatch =
            t.includes('café') ||
            t.includes('cafe') ||
            t.includes('hogar') ||
            t.includes('libro') ||
            t.includes('mesa') ||
            t.includes('perfum') ||
            t.includes('gourmet') ||
            t.includes('experiencia') ||
            t.includes('manta') ||
            t.includes('bienestar') ||
            t.includes('reloj') ||
            t.includes('cocina');
          const exclude = t.includes('gta') || t.includes('gaming') || t.includes('ps5') || t.includes('fortnite');
          return !exclude && goodMatch && p.rating >= 4.5 && Boolean(p.imageUrl);
        })
        .sort((a, b) => (b.reviewsCount || 0) * b.rating - (a.reviewsCount || 0) * a.rating),
  },

  'regalos-para-amigos': {
    slug: 'regalos-para-amigos',
    badge: 'CUMPLEAÑOS, 16–30 AÑOS & MEJORES AMIGOS',
    title: 'Regalos para Amigos (2026): +70 Ideas Originales para Amigo o Amiga',
    description:
      '¿Qué regalar a un amigo o mejor amiga? Ideas originales para amigos de 16, 18, 20 o 30 años: juegos de mesa, gaming, LEGO, gadgets divertidos y regalos en grupo desde 10 €.',
    h1: 'Regalos para Amigos (2026): Ideas Originales para tu Mejor Amigo o Amiga',
    subtitle:
      'Desde regalos para un amigo de 16 años hasta detalles divertidos para tu grupo de toda la vida. Filtra por presupuesto y decide el regalo común por WhatsApp.',
    breadcrumbLabel: 'Regalos para Amigos',
    accentGradient: 'from-[#131921] via-[#312e81] to-[#1e1b4b]',
    accentPill: 'bg-sky-300 text-slate-950',
    keywords: [
      'regalos para amigos',
      'que regalar a un amigo',
      'regalo para amigo de 16 años',
      'regalo para mejor amigo',
      'regalo original para amiga',
      'regalo cumpleaños amigo',
      'regalos frikis para amigos',
      'regalos en grupo amigos',
    ],
    priceChips: [
      { id: 'all', label: 'Todos' },
      { id: '<15', label: 'Menos de 15 €' },
      { id: '<20', label: 'Menos de 20 €' },
      { id: '15-30', label: '15 € – 30 €' },
      { id: '30-60', label: '30 € – 60 €' },
    ],
    guideTitle: 'Cómo acertar con el regalo de un amigo (solo o a medias entre todo el grupo)',
    guideBlocks: [
      {
        title: 'Para amigos adolescentes y jóvenes (15 a 22 años)',
        body: 'Periféricos gaming, iluminación LED para el escritorio, figuras anime/series, sobres Pokémon, sudaderas o merchandising de F1 y GTA 6 son apuestas ganadoras con cero riesgo.',
      },
      {
        title: 'Para disfrutar en las quedadas del grupo',
        body: 'Los juegos de mesa modernos (Catan, Carcassonne, Virus, Código Secreto, Exploding Kittens) son un regalo doble: le encantan al cumpleañero y los estrenáis esa misma noche.',
      },
      {
        title: '¿Compráis el regalo entre varios amigos?',
        body: 'Evita 200 mensajes sin acuerdo en el grupo: pulsa el corazón en 3–4 finalistas y comparte el enlace de votación rápida por WhatsApp.',
      },
    ],
    faqs: [
      {
        question: '¿Qué regalar a un amigo de 16 o 18 años en su cumpleaños?',
        answer:
          'A los 16–18 años triunfan los accesorios gaming (auriculares, ratón RGB, soporte de mando), sets LEGO Speed Champions o Technic, figuras de anime/cine, altavoces Bluetooth portátiles y juegos de mesa para jugar con la pandilla.',
      },
      {
        question: '¿Cómo elegir un regalo en grupo con amigos sin discutir por WhatsApp?',
        answer:
          'Solo tienes que marcar de 2 a 6 productos favoritos con el botón del corazón y abrir el botón Votación Grupo: se genera un enlace gratuito donde cada amigo vota su opción preferida en 1 clic.',
      },
    ],
    relatedSlugs: [
      { href: '/regalos-amigo-invisible', label: 'Amigo Invisible' },
      { href: '/votar', label: 'Votación en Grupo WhatsApp' },
      { href: '/gaming', label: 'Regalos Gaming' },
      { href: '/regalos-gta-6', label: 'Regalos GTA 6' },
      { href: '/competicion', label: 'Mundo de la Competición' },
    ],
    filterProducts: (all) =>
      all
        .filter((p) => !isBabyOrToddler(p) && p.rating >= 4.5 && Boolean(p.imageUrl))
        .sort((a, b) => (b.reviewsCount || 0) * b.rating - (a.reviewsCount || 0) * a.rating),
  },
};

export const GOLDEN_LANDING_SLUGS = Object.keys(GOLDEN_LANDINGS) as GoldenLandingSlug[];
