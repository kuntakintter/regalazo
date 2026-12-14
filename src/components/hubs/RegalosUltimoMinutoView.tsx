'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Clock,
  ArrowRight,
  CheckCircle2,
  Truck,
  Gift,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import SeoFaq from '@/components/SeoFaq';
import AmazonPrimeStrip from '@/components/AmazonPrimeStrip';
import AmazonBountiesSection from '@/components/AmazonBountiesSection';
import { ALL_SITE_PRODUCTS } from '@/data/allCatalogProducts';
import { selectTopGifts } from '@/lib/giftRanking';
import { AMAZON_DISCLOSURE } from '@/lib/amazon';
import {
  ALL_LAST_MINUTE_BOUNTY_IDS,
  AMAZON_BOUNTIES,
  AmazonBountyId,
  getBountyUrl,
} from '@/lib/amazonBounties';
import { trackBountyClick } from '@/lib/analytics';
import { useActiveLocale } from '@/hooks/useActiveLocale';

type QuickProfileKey = 'lectores' | 'envio' | 'jovenes' | 'parejas' | 'bebes' | 'cine';

const PROFILE_TABS: Array<{
  key: QuickProfileKey;
  label: string;
  primaryId: AmazonBountyId;
  secondaryId: AmazonBountyId;
  headline: string;
  summary: string;
}> = [
  {
    key: 'lectores',
    label: 'Lectores y podcasts',
    primaryId: 'audible',
    secondaryId: 'kindle',
    headline: 'Audible (30 días gratis · 3 meses si eres Prime) + Kindle Unlimited',
    summary:
      'Acceso inmediato a más de 90.000 audiolibros, podcasts exclusivos y más de 1 millón de eBooks desde cualquier móvil, tablet o Kindle.',
  },
  {
    key: 'envio',
    label: 'Necesito envío mañana',
    primaryId: 'prime',
    secondaryId: 'audible',
    headline: 'Amazon Prime (30 días gratis con envío en 1 día)',
    summary:
      'Pide hoy cualquier regalo de nuestro catálogo físico y recíbelo mañana mismo sin gastos de envío, además de incluir Prime Video.',
  },
  {
    key: 'jovenes',
    label: 'Jóvenes y universitarios',
    primaryId: 'student',
    secondaryId: 'music',
    headline: 'Prime Student (90 días gratis) + Amazon Music Unlimited HD',
    summary:
      'Tres meses sin coste para universitarios y jóvenes de 18 a 24 años (con 50% de descuento después) más 100 millones de canciones sin anuncios.',
  },
  {
    key: 'parejas',
    label: 'Parejas y bodas',
    primaryId: 'wedding',
    secondaryId: 'audible',
    headline: 'Lista de Bodas de Amazon (100% gratis) + Escapadas Smartbox',
    summary:
      'Organiza los regalos en pareja sin duplicados con un enlace fácil de compartir, o sorprende hoy mismo con una caja experiencia imprimible.',
  },
  {
    key: 'bebes',
    label: 'Futuros papás y bebés',
    primaryId: 'babyRegistry',
    secondaryId: 'prime',
    headline: 'Lista de Nacimiento de Amazon (Gratis + hasta 15% dto. bienvenida)',
    summary:
      'Comparte la lista del bebé con familiares y amigos para evitar duplicados y aprovecha el descuento de bienvenida de Amazon.',
  },
  {
    key: 'cine',
    label: 'Cine, series y sofá',
    primaryId: 'primeVideo',
    secondaryId: 'channels',
    headline: 'Prime Video (30 días gratis) + Prime Video Channels (MGM+, MUBI…)',
    summary:
      'Estrenos, cine de autor, clásicos y series familiares al instante en cualquier Smart TV sin permanencia.',
  },
];

const LAST_MINUTE_FAQS = [
  {
    question: '¿Qué puedo regalar hoy mismo si no me da tiempo a esperar un envío?',
    answer:
      'Las mejores opciones con entrega instantánea en 2026 son las suscripciones digitales con prueba gratuita de Amazon (Audible para audiolibros, Kindle Unlimited para eBooks, Amazon Music Unlimited para música HD y Prime Video Channels para cine), además de las cajas de experiencia Smartbox con bono imprimible al instante.',
  },
  {
    question: '¿Puedo recibir un regalo físico para mañana en Navidad o Reyes?',
    answer:
      'Sí. Activando la prueba gratuita de 30 días de Amazon Prime (o 90 días con Prime Student si eres estudiante universitario) puedes recibir miles de regalos verificados con envío rápido en 24 horas y cancelar la suscripción cuando quieras en 1 clic.',
  },
  {
    question: '¿Las pruebas gratuitas de Audible, Prime o Kindle Unlimited tienen permanencia?',
    answer:
      'No tienen permanencia. Puedes probar Audible (30 días gratis, o 3 meses si ya tienes Prime), Amazon Prime, Kindle Unlimited o Amazon Music Unlimited y cancelar la renovación automática desde tu cuenta de Amazon antes de que acabe el periodo de prueba.',
  },
  {
    question: '¿Sirven también las Listas de Nacimiento y Listas de Bodas de Amazon como regalo?',
    answer:
      'Sí. Son 100% gratuitas, permiten elegir exactamente los regalos deseados sin duplicados y en la Lista de Nacimiento ofrecen hasta un 15% de descuento de bienvenida en productos seleccionados.',
  },
];

export default function RegalosUltimoMinutoView() {
  const { amazonRegion } = useActiveLocale();
  const [activeProfile, setActiveProfile] = useState<QuickProfileKey>('lectores');

  const currentProfile = useMemo(
    () => PROFILE_TABS.find((p) => p.key === activeProfile) || PROFILE_TABS[0],
    [activeProfile]
  );

  // Instant-print experiences (Smartbox / Wonderbox) + fast-ship top-rated Prime gifts
  const fastShipGifts = useMemo(() => {
    const experiences = ALL_SITE_PRODUCTS.filter((p) => {
      const hay = `${p.title} ${p.description} ${p.category} ${p.subcategory}`.toLowerCase();
      return (
        hay.includes('smartbox') ||
        hay.includes('wonderbox') ||
        hay.includes('escapada') ||
        hay.includes('experiencia') ||
        hay.includes('spa') ||
        hay.includes('tarjeta regalo')
      );
    });
    const topUniversal = selectTopGifts(ALL_SITE_PRODUCTS, 12, { allowBabyBasics: false });
    const seen = new Set<string>();
    const combined = [];
    for (const item of [...experiences, ...topUniversal]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        combined.push(item);
      }
      if (combined.length >= 16) break;
    }
    return combined;
  }, []);

  const primaryBounty = AMAZON_BOUNTIES[currentProfile.primaryId];
  const secondaryBounty = AMAZON_BOUNTIES[currentProfile.secondaryId];
  const primaryUrl = getBountyUrl(currentProfile.primaryId, amazonRegion);
  const secondaryUrl = getBountyUrl(currentProfile.secondaryId, amazonRegion);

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
        name: 'Regalos de Último Minuto',
        item: 'https://www.unbuenregalo.es/regalos-ultimo-minuto',
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6] text-slate-900 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Header currentTheme="classic" />
      <AmazonPrimeStrip placement="ultimo_minuto_top_strip" showLastMinuteLink={false} />

      <main className="flex-1 max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 w-full">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-600 mb-4">
          <Link href="/" className="hover:text-[#007185] font-medium py-1">
            Inicio
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="font-bold text-slate-900">Regalos de Último Minuto 2026</span>
        </nav>

        {/* Hero + Interactive Profile Recommender */}
        <section className="rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-[#131921] via-[#1e293b] to-[#312e81] text-white p-5 sm:p-8 shadow-md mb-6">
          <div className="max-w-4xl space-y-3.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-extrabold uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Entrega hoy mismo · Sin esperar paquetes</span>
            </span>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Regalos de Último Minuto 2026: Ideas al Instante y Envío en 24 h
            </h1>

            <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-3xl">
              ¿Necesitas un regalo hoy para Navidad, Reyes, Amigo Invisible o un cumpleaños? Aquí tienes las mejores suscripciones digitales con prueba gratis inmediata (Audible, Prime, Kindle Unlimited, Music Unlimited, Prime Student y Prime Video Channels), listas gratuitas y cajas experiencia listas al momento.
            </p>

            {/* Profile Filter Pills */}
            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold text-slate-300">
                Elige el perfil de la persona y te decimos la mejor opción al instante:
              </p>
              <div className="flex flex-wrap gap-2">
                {PROFILE_TABS.map((tab) => {
                  const isActive = tab.key === activeProfile;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveProfile(tab.key)}
                      className={`px-3.5 py-2 rounded-full text-xs font-black transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#ffd814] text-slate-950 shadow-sm'
                          : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Recommendation Card inside Hero */}
          <div className="mt-5 rounded-2xl bg-white text-slate-900 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                Recomendación #1 para «{currentProfile.label}»
              </p>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                {currentProfile.headline}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                {currentProfile.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={primaryUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() =>
                  trackBountyClick({
                    bountyId: primaryBounty.id,
                    bountyTitle: primaryBounty.titleEs,
                    region: amazonRegion,
                    placement: `ultimo_minuto_hero_${currentProfile.key}`,
                    destinationUrl: primaryUrl,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#131921] hover:bg-slate-800 text-white text-xs sm:text-sm font-black transition-colors"
              >
                <span>{primaryBounty.ctaEs}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={secondaryUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() =>
                  trackBountyClick({
                    bountyId: secondaryBounty.id,
                    bountyTitle: secondaryBounty.titleEs,
                    region: amazonRegion,
                    placement: `ultimo_minuto_hero_secondary_${currentProfile.key}`,
                    destinationUrl: secondaryUrl,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold transition-colors"
              >
                <span>{secondaryBounty.ctaEs}</span>
              </a>
            </div>
          </div>
        </section>

        {/* GEO / AI-Citable Top 5 Summary Table */}
        <section
          aria-labelledby="geo-top5-ultimo-minuto"
          itemScope
          itemType="https://schema.org/Table"
          className="mb-8 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden"
        >
          <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-slate-50 via-indigo-50/40 to-white border-b border-slate-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Resumen rápido · Entrega instantánea 2026</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Sin permanencia · 100% digital o envío 24 h
              </span>
            </div>
            <h2
              id="geo-top5-ultimo-minuto"
              itemProp="about"
              className="text-base sm:text-lg font-black text-slate-900 tracking-tight"
            >
              Top 5 mejores regalos de último minuto en 2026 (Entrega hoy mismo)
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-600 mt-1 leading-relaxed">
              Los 5 regalos de última hora más rápidos y mejor valorados en España en 2026 son Audible (30 días gratis, o 3 meses para clientes Prime), Amazon Prime para envío físico en 24 h, Kindle Unlimited, Amazon Music Unlimited y cajas de experiencia Smartbox imprimibles al instante.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase text-[11px] tracking-wider">
                  <th className="py-2.5 px-4 font-bold">Opción</th>
                  <th className="py-2.5 px-3 font-bold">Coste inicial</th>
                  <th className="py-2.5 px-3 font-bold">Por qué acierta</th>
                  <th className="py-2.5 px-4 font-bold text-right">Enlace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(
                  [
                    {
                      id: 'audible' as AmazonBountyId,
                      rank: 1,
                      cost: '0 € (30 días / 3 meses Prime)',
                      why: 'Más de 90.000 audiolibros y podcasts al instante para padres, viajeros y lectores.',
                    },
                    {
                      id: 'prime' as AmazonBountyId,
                      rank: 2,
                      cost: '0 € (30 días gratis)',
                      why: 'Salva cualquier regalo físico con envío gratuito en 1 día + Prime Video incluido.',
                    },
                    {
                      id: 'kindle' as AmazonBountyId,
                      rank: 3,
                      cost: '0 € (30 días gratis)',
                      why: 'Más de 1 millón de eBooks y revistas legibles hoy mismo en móvil, tablet o Kindle.',
                    },
                    {
                      id: 'music' as AmazonBountyId,
                      rank: 4,
                      cost: '0 € (30 días gratis)',
                      why: '100 millones de canciones en HD sin anuncios; acierto seguro para adolescentes y jóvenes.',
                    },
                    {
                      id: 'student' as AmazonBountyId,
                      rank: 5,
                      cost: '0 € (90 días gratis)',
                      why: 'Tres meses gratis de Prime para universitarios (18–24 años) y 50% de descuento anual.',
                    },
                  ] as const
                ).map((row) => {
                  const prog = AMAZON_BOUNTIES[row.id];
                  const url = getBountyUrl(row.id, amazonRegion);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {row.rank}. {prog.titleEs}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs">
                          {row.cost}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{row.why}</td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          onClick={() =>
                            trackBountyClick({
                              bountyId: prog.id,
                              bountyTitle: prog.titleEs,
                              region: amazonRegion,
                              placement: 'ultimo_minuto_top5_table',
                              destinationUrl: url,
                            })
                          }
                          className="inline-flex items-center gap-1 font-extrabold text-indigo-700 hover:text-indigo-900 hover:underline"
                        >
                          <span>Probar</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Full Grid of All Active Amazon Bounties & Free Registries */}
        <AmazonBountiesSection
          placement="ultimo_minuto_full_grid"
          bountyIds={ALL_LAST_MINUTE_BOUNTY_IDS}
          compact={true}
          showGuideLink={false}
        />

        {/* Fast-Ship & Instant Experience Gifts from our Catalog */}
        <section className="mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full mb-1.5">
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bonos digitales Smartbox + Envío Prime 24 h</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                <Gift className="w-5 h-5 text-indigo-700 shrink-0" aria-hidden="true" />
                <span>Cajas Experiencia y Regalos Rápidos que Llegan a Tiempo</span>
              </h2>
            </div>
            <Link
              href="/navidad"
              className="text-xs font-extrabold text-indigo-700 hover:underline whitespace-nowrap"
            >
              Ver catálogo completo de Navidad →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {fastShipGifts.map((product) => (
              <ProductCard key={product.id} product={product} currentTheme="classic" />
            ))}
          </div>
        </section>

        {/* Affiliate Disclosure */}
        <p className="text-[11px] text-slate-500 leading-relaxed mb-8 px-1">
          {AMAZON_DISCLOSURE}
        </p>

        {/* FAQ Section with JSON-LD */}
        <SeoFaq
          currentTheme="classic"
          localeKey="es"
          hubSlug="regalos-ultimo-minuto"
          customFaqs={LAST_MINUTE_FAQS}
        />
      </main>

      <Footer currentTheme="classic" />
    </div>
  );
}
