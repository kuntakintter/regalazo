'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Headphones,
  Tv,
  Truck,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Gift,
  ArrowUpDown,
  Calendar,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import GeoTop5Summary from '@/components/GeoTop5Summary';
import SeoFaq from '@/components/SeoFaq';
import {
  HARRY_POTTER_CATEGORIES,
  HARRY_POTTER_PRODUCTS,
  HarryPotterCategory,
} from '@/data/harryPotterData';
import { AMAZON_DISCLOSURE } from '@/lib/amazon';
import { AMAZON_BOUNTIES, getBountyUrl } from '@/lib/amazonBounties';
import { trackBountyClick } from '@/lib/analytics';
import { generateProductItemListSchema } from '@/lib/schemaProduct';
import { useActiveLocale } from '@/hooks/useActiveLocale';

const PRICE_FILTERS = [
  { id: 'all', label: 'Todos los precios' },
  { id: '<20', label: 'Menos de 20 € (Amigo Invisible)' },
  { id: '20-50', label: '20 € – 50 €' },
  { id: '>50', label: 'Más de 50 € (Reyes)' },
] as const;

const HARRY_POTTER_FAQS = [
  {
    question: '¿Cuándo se estrena la serie de Harry Potter de HBO en España y dónde se puede ver?',
    answer:
      'La primera temporada de la serie de Harry Potter (basada en La Piedra Filosofal) se estrena el 25 de diciembre de 2026 con doble episodio en España en HBO Max, y continúa con un episodio semanal cada lunes hasta el 8 de febrero de 2027. En España puedes contratar Max directamente desde la app de Amazon Prime Video a través de Prime Video Channels (requiere tener Amazon Prime activo; el canal Max se paga aparte).',
  },
  {
    question: '¿Cómo escuchar los 7 audiolibros de Harry Potter en español gratis?',
    answer:
      'Audible de Amazon incluye la saga completa de los 7 libros de Harry Potter narrados en castellano por Leonor Watling. Los nuevos usuarios pueden activar una prueba gratuita de 30 días (o 3 meses gratis si ya son clientes de Amazon Prime) y cancelar en 1 clic sin permanencia.',
  },
  {
    question: '¿Cuáles son los mejores regalos de Harry Potter por menos de 20 € para Amigo Invisible?',
    answer:
      'Entre los regalos oficiales más valorados por debajo de 20 € destacan UNO Harry Potter (9,98 €, más de 33.000 reseñas), la Varita Oficial Deluxe de 30 cm (14,99 €), el Funko Pop! de Harry Potter (15,95 €), la taza grande de Hogwarts (14,23 €), el Marco Espejo de Oesed (19,99 €) y El Libro de Hechizos con varita luminosa UV (19,90 €).',
  },
  {
    question: '¿Qué set de LEGO Harry Potter o regalo grande acierta seguro en Reyes 2027?',
    answer:
      'Para un regalo principal de Reyes, los más buscados y mejor valorados son el LEGO Castillo de Hogwarts: Clase de Herbología 76445 (48,90 €), el Autobús Noctámbulo 76446 (41,99 €), el Ford Anglia Volador de 868 piezas 76470 (68,99 €), la edición ilustrada interactiva MinaLima de La Piedra Filosofal (37,95 €) y el videojuego Hogwarts Legacy para PS5 (39,95 €).',
  },
];

export default function HarryPotterView() {
  const { amazonRegion, activeCurrency, countryCode } = useActiveLocale();
  const [selectedCategory, setSelectedCategory] = useState<HarryPotterCategory>('all');
  const [selectedPrice, setSelectedPrice] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const audibleUrl = getBountyUrl('audible', amazonRegion);
  const primeUrl = getBountyUrl('prime', amazonRegion);
  const channelsUrl = getBountyUrl('channels', amazonRegion);

  const filteredProducts = useMemo(() => {
    const list = HARRY_POTTER_PRODUCTS.filter((p) => {
      if (selectedCategory !== 'all' && p.hpCategory !== selectedCategory) return false;
      if (selectedPrice === '<20' && p.priceNumeric >= 20) return false;
      if (selectedPrice === '20-50' && (p.priceNumeric < 20 || p.priceNumeric > 50)) return false;
      if (selectedPrice === '>50' && p.priceNumeric <= 50) return false;
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceNumeric - b.priceNumeric);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.priceNumeric - a.priceNumeric);
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
    }
    return list;
  }, [selectedCategory, selectedPrice, sortBy]);

  const itemListSchema = useMemo(
    () =>
      generateProductItemListSchema(HARRY_POTTER_PRODUCTS, 'Regalos de Harry Potter 2026–2027', {
        currency: activeCurrency,
        countryCode,
        region: amazonRegion,
        brandFallback: 'Un Buen Regalo',
      }),
    [activeCurrency, countryCode, amazonRegion]
  );

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: 'https://www.unbuenregalo.es',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Harry Potter',
        item: 'https://www.unbuenregalo.es/harrypotter',
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Header currentTheme="classic" />

      {/* 1. FULL-BLEED HOGWARTS VELVET & GOLD FLAGSHIP HERO */}
      <section className="relative w-full bg-gradient-to-br from-[#160b1c] via-[#2b1022] to-[#0f172a] text-white border-b-4 border-amber-400 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-10 w-[28rem] h-[28rem] rounded-full bg-rose-600/15 blur-3xl"
        />

        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 relative z-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-amber-200/90 mb-4 sm:mb-5 min-w-0 overflow-hidden"
          >
            <Link href="/" className="hover:text-white transition-colors font-medium shrink-0">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-amber-400/70 shrink-0" aria-hidden="true" />
            <span className="text-[#ffd814] font-bold truncate min-w-0">Especial Harry Potter 2026–2027</span>
          </nav>

          {/* 12-Col Split Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* LEFT 7 COLS */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd814] text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-md">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ESTRENO SERIE HBO · 25 DICIEMBRE 2026</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-amber-300/30 text-amber-100 font-bold text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>17 regalos oficiales verificados en Amazon</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08]">
                Regalos de{' '}
                <span className="bg-gradient-to-r from-[#ffd814] via-amber-200 to-rose-300 bg-clip-text text-transparent">
                  Harry Potter
                </span>{' '}
                y Especial Serie HBO 2026–2027
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                Con el estreno doble de la serie de <strong className="text-white">Harry Potter el 25 de diciembre</strong>, reunimos en un solo lugar los mejores{' '}
                <strong className="text-white">regalos oficiales para Navidad y Reyes desde 7,95 €</strong> (LEGO Hogwarts, libro MinaLima, varitas, juegos en español y Hogwarts Legacy), además de cómo escuchar los{' '}
                <strong className="text-[#ffd814]">7 audiolibros completos GRATIS 30 días</strong> y cómo activar la serie desde Prime Video.
              </p>

              {/* 3 Fact Tiles */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-xl">
                <div className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="text-base sm:text-xl font-black text-[#ffd814]">25 Dic</div>
                  <div className="text-[11px] text-slate-300 font-medium leading-tight">
                    Doble episodio · semanal hasta 8 feb
                  </div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="text-base sm:text-xl font-black text-emerald-300">7 libros</div>
                  <div className="text-[11px] text-slate-300 font-medium leading-tight">
                    Gratis 30 días en Audible (ES)
                  </div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="text-base sm:text-xl font-black text-sky-300">Desde 7,95 €</div>
                  <div className="text-[11px] text-slate-300 font-medium leading-tight">
                    17 regalos verificados 4,5★–4,9★
                  </div>
                </div>
              </div>

              {/* Jump Links */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href="#catalogo-harry-potter"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-black text-xs sm:text-sm shadow-md transition-colors"
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Ver los 17 regalos oficiales</span>
                </a>
                <a
                  href="#ver-serie-y-audiolibros"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-xs sm:text-sm transition-colors"
                >
                  <Tv className="w-4 h-4 text-sky-300" aria-hidden="true" />
                  <span>Cómo ver la serie en Prime Video</span>
                </a>
              </div>
            </div>

            {/* RIGHT 5 COLS: AUDIBLE HARRY POTTER + PRIME CHANNELS SPOTLIGHT CARD */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-slate-900/95 border border-amber-400/35 shadow-2xl shadow-black/50 backdrop-blur-md">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
                  <img
                    src="/images/suscripciones/audible.webp"
                    alt="Audiolibros de Harry Potter en Audible de Amazon"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/35 to-slate-950/45" />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd814] text-slate-950 text-[11px] font-black uppercase tracking-wide shadow-md">
                      <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>AUDIBLE · SAGA COMPLETA</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/80 border border-emerald-400/40 text-emerald-300 text-[11px] font-black">
                      0 € · 30 DÍAS GRATIS
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                      Escucha los 7 libros de Harry Potter GRATIS en español
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                      Narrados al completo por <strong className="text-white">Leonor Watling</strong> en Audible (y edición coral <em>Full-Cast</em> en inglés). Prueba <strong className="text-[#ffd814]">30 días gratis</strong> — o <strong className="text-[#ffd814]">3 meses gratis si tienes Amazon Prime</strong> — y cancela en 1 clic.
                    </p>
                  </div>

                  <ul className="space-y-1.5">
                    <li className="flex items-center gap-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>Los 7 libros íntegros incluidos sin anuncios ni permanencia</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>Ideal mientras salen los episodios semanales de la serie HBO</span>
                    </li>
                  </ul>

                  <a
                    href={audibleUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    onClick={() =>
                      trackBountyClick({
                        bountyId: 'audible',
                        bountyTitle: 'Audible Harry Potter 7 Libros Gratis',
                        region: amazonRegion,
                        placement: 'harrypotter_hero_audible',
                        destinationUrl: audibleUrl,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 text-xs sm:text-sm font-black shadow-md transition-colors"
                  >
                    <span>Escuchar Harry Potter gratis en Audible</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>

                  {/* Secondary Prime + Channels mini bar */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-300 font-medium">
                      ¿Ver la serie en Prime Video o envío 24 h?
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={primeUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        onClick={() =>
                          trackBountyClick({
                            bountyId: 'prime',
                            bountyTitle: AMAZON_BOUNTIES.prime.titleEs,
                            region: amazonRegion,
                            placement: 'harrypotter_hero_prime',
                            destinationUrl: primeUrl,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#00a8e1] hover:bg-sky-500 text-white font-black transition-colors"
                      >
                        Prime 30d gratis
                      </a>
                      <a
                        href={channelsUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        onClick={() =>
                          trackBountyClick({
                            bountyId: 'channels',
                            bountyTitle: AMAZON_BOUNTIES.channels.titleEs,
                            region: amazonRegion,
                            placement: 'harrypotter_hero_channels',
                            destinationUrl: channelsUrl,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-sky-200 font-bold transition-colors"
                      >
                        Canales Prime Video →
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* 2. FILTERABLE REAL HARRY POTTER PRODUCTS CATALOG */}
        <section id="catalogo-harry-potter" className="mb-12">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs mb-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span>Catálogo Oficial de Regalos de Harry Potter</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                    {filteredProducts.length} regalos
                  </span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Productos reales con enlace directo verificado a Amazon y valoraciones entre 4,5★ y 4,9★.
                </p>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')
                  }
                  aria-label="Ordenar regalos de Harry Potter"
                  className="text-xs font-bold text-slate-800 bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="featured">Destacados Top Ventas</option>
                  <option value="price-asc">Precio: menor a mayor</option>
                  <option value="price-desc">Precio: mayor a menor</option>
                  <option value="rating">Mejor valorados</option>
                </select>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {HARRY_POTTER_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#2b1022] text-[#ffd814] shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span aria-hidden="true">{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Budget Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100">
              <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                Presupuesto:
              </span>
              {PRICE_FILTERS.map((pf) => (
                <button
                  key={pf.id}
                  type="button"
                  onClick={() => setSelectedPrice(pf.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedPrice === pf.id
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currentTheme="classic"
                  rankBadge={
                    sortBy === 'featured' && selectedCategory === 'all' && selectedPrice === 'all'
                      ? idx === 0
                        ? 1
                        : idx === 1
                        ? 2
                        : idx === 2
                        ? 3
                        : undefined
                      : undefined
                  }
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800">
                No hay productos con esa combinación exacta de categoría y presupuesto.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedPrice('all');
                }}
                className="px-4 py-2 rounded-xl bg-[#131921] text-white text-xs font-bold cursor-pointer"
              >
                Ver los {HARRY_POTTER_PRODUCTS.length} regalos de Harry Potter
              </button>
            </div>
          )}
        </section>

        {/* 3. GEO TOP 5 SUMMARY FOR GOOGLE AI OVERVIEWS, CHATGPT & GEMINI */}
        <GeoTop5Summary
          products={HARRY_POTTER_PRODUCTS}
          profileLabel="fans de Harry Potter en 2026–2027"
          customHeading="Top 5 mejores regalos de Harry Potter recomendados en 2026–2027"
          esPreposition="para"
        />

        {/* 4. GUIDE: HOW TO WATCH THE HBO SERIES + FREE AUDIOBOOKS */}
        <section
          id="ver-serie-y-audiolibros"
          className="mb-12 rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-sm"
        >
          <div className="px-5 sm:px-8 py-5 bg-gradient-to-r from-[#131921] via-[#241023] to-[#131921] text-white">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#ffd814] mb-1">
              <Tv className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guía rápida · Estreno 25 de diciembre de 2026</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Cómo ver la serie de Harry Potter en España y disfrutar la saga gratis en Audible
            </h2>
          </div>

          <div className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Step 1: Prime 30 days */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-sky-900">
                  <Truck className="w-4 h-4 text-[#00a8e1]" aria-hidden="true" />
                  <span>1. Activa Amazon Prime 30 días gratis</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Es el paso imprescindible tanto para <strong>recibir tus regalos de Harry Potter en 24 h</strong> antes de Reyes como para acceder a los canales de streaming integrados en Prime Video.
                </p>
              </div>
              <a
                href={primeUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() =>
                  trackBountyClick({
                    bountyId: 'prime',
                    bountyTitle: AMAZON_BOUNTIES.prime.titleEs,
                    region: amazonRegion,
                    placement: 'harrypotter_guide_prime',
                    destinationUrl: primeUrl,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#00a8e1] hover:bg-sky-600 text-white text-xs font-black transition-colors"
              >
                <span>Probar Prime 30 días gratis</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Step 2: Prime Video Channels (Max) */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-slate-900">
                  <Tv className="w-4 h-4 text-indigo-700" aria-hidden="true" />
                  <span>2. Añade el canal Max en Prime Video</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  La serie se estrena el <strong>25 de diciembre a las 09:00 h</strong> (episodios 1 y 2) y cada lunes hasta el 8 de febrero en HBO Max. Desde <strong>Prime Video Channels</strong> puedes suscribirte a Max (cuota aparte) y unificar todo en la misma app.
                </p>
              </div>
              <a
                href={channelsUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() =>
                  trackBountyClick({
                    bountyId: 'channels',
                    bountyTitle: AMAZON_BOUNTIES.channels.titleEs,
                    region: amazonRegion,
                    placement: 'harrypotter_guide_channels',
                    destinationUrl: channelsUrl,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#131921] hover:bg-slate-800 text-white text-xs font-black transition-colors"
              >
                <span>Ver Prime Video Channels</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Step 3: Audible Free 7 Audiobooks */}
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/60 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-900">
                  <Headphones className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span>3. Escucha los 7 libros GRATIS en Audible</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Disfruta de toda la saga narrada por <strong>Leonor Watling</strong> gratis durante <strong>30 días (o 3 meses si tienes Prime)</strong>. Sin permanencia y cancelable en 1 clic.
                </p>
              </div>
              <a
                href={audibleUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() =>
                  trackBountyClick({
                    bountyId: 'audible',
                    bountyTitle: 'Audible Harry Potter 7 Libros',
                    region: amazonRegion,
                    placement: 'harrypotter_guide_audible',
                    destinationUrl: audibleUrl,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 text-xs font-black transition-colors"
              >
                <span>Activar Audible gratis</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* Affiliate disclosure */}
        <p className="text-[11px] text-slate-500 leading-relaxed mb-8 px-1">
          {AMAZON_DISCLOSURE}
        </p>

        {/* FAQ Section with JSON-LD */}
        <SeoFaq
          currentTheme="classic"
          localeKey="es"
          hubSlug="harrypotter"
          customFaqs={HARRY_POTTER_FAQS}
        />
      </main>

      <Footer currentTheme="classic" />
    </div>
  );
}
