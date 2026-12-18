'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Clock,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Gift,
  Award,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import SeoFaq from '@/components/SeoFaq';
import AmazonBountiesSection from '@/components/AmazonBountiesSection';
import { ALL_SITE_PRODUCTS } from '@/data/allCatalogProducts';
import { selectTopGifts } from '@/lib/giftRanking';
import { generateProductItemListSchema } from '@/lib/schemaProduct';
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
    headline: 'Audible (30 días gratis · 3 meses con Prime)',
    summary:
      'Acceso inmediato a más de 90.000 audiolibros narrados y podcasts exclusivos. Combínalo con Kindle Unlimited (+1M eBooks).',
  },
  {
    key: 'envio',
    label: 'Envío para mañana',
    primaryId: 'prime',
    secondaryId: 'audible',
    headline: 'Amazon Prime · 30 días gratis con envío 24 h',
    summary:
      'Pide hoy cualquier regalo físico de Navidad o Reyes y recíbelo mañana mismo sin gastos de envío, más Prime Video incluido.',
  },
  {
    key: 'jovenes',
    label: 'Jóvenes 18–24',
    primaryId: 'student',
    secondaryId: 'music',
    headline: 'Prime Student · 90 días gratis + 50% descuento',
    summary:
      'Tres meses completos sin coste para universitarios y jóvenes, además de 100 millones de canciones sin anuncios con Music Unlimited.',
  },
  {
    key: 'parejas',
    label: 'Parejas y bodas',
    primaryId: 'wedding',
    secondaryId: 'audible',
    headline: 'Lista de Bodas Amazon (100% gratis)',
    summary:
      'Organizad los regalos de boda, compromiso o mudanza en un enlace único para invitados sin duplicados y con regalos en grupo.',
  },
  {
    key: 'bebes',
    label: 'Futuros papás',
    primaryId: 'babyRegistry',
    secondaryId: 'prime',
    headline: 'Lista de Nacimiento Amazon (+15% dto. bienvenida)',
    summary:
      'Reúne todos los esenciales del bebé en una lista compartible por WhatsApp y desbloquea hasta un 15% de descuento de bienvenida.',
  },
  {
    key: 'cine',
    label: 'Cine y series',
    primaryId: 'channels',
    secondaryId: 'primeVideo',
    headline: 'Prime Video + Canales Extra (MGM+, MUBI…)',
    summary:
      'Cine de autor, estrenos y programación familiar en Smart TV al instante con pruebas gratuitas independientes por canal.',
  },
];

const LAST_MINUTE_FAQS = [
  {
    question: '¿Qué puedo regalar hoy mismo si no me da tiempo a esperar un envío?',
    answer:
      'Las mejores opciones con entrega instantánea en 2026 son las suscripciones digitales con prueba gratuita oficial de Amazon (Audible para audiolibros, Kindle Unlimited para eBooks, Amazon Music Unlimited para música HD y Prime Video Channels para cine), además de las cajas de experiencia Smartbox con bono imprimible al instante.',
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

const RANK_BADGE_STYLES = [
  'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-amber-500/30',
  'bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-sky-500/30',
  'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-indigo-500/30',
  'bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 shadow-emerald-500/30',
  'bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-purple-500/30',
];

export default function RegalosUltimoMinutoView() {
  const { amazonRegion } = useActiveLocale();
  const [activeProfile, setActiveProfile] = useState<QuickProfileKey>('lectores');

  const currentProfile = useMemo(
    () => PROFILE_TABS.find((p) => p.key === activeProfile) || PROFILE_TABS[0],
    [activeProfile]
  );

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
        name: 'Suscripciones Gratis y Regalos de Último Minuto',
        item: 'https://www.unbuenregalo.es/regalos-ultimo-minuto',
      },
    ],
  };

  const itemListSchema = useMemo(
    () =>
      generateProductItemListSchema(
        fastShipGifts,
        'Suscripciones Gratis Amazon y Regalos de Último Minuto 2026',
        {
          currency: 'EUR',
          countryCode: 'ES',
          region: amazonRegion,
          brandFallback: 'Un Buen Regalo',
        }
      ),
    [fastShipGifts, amazonRegion]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9] text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <Header currentTheme="classic" />

      {/* 1. FULL-BLEED CINEMATIC EDITORIAL HERO (Matching Reacondicionados flagship width & energy) */}
      <section className="relative w-full bg-gradient-to-br from-[#0b1220] via-[#131d33] to-[#1e1b4b] text-white border-b-4 border-[#febd69] overflow-hidden">
        {/* Ambient radial depth lights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-10 w-[28rem] h-[28rem] rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 lg:py-12 relative z-10">
          {/* Breadcrumb inside dark hero */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-sky-200/90 mb-4 sm:mb-5 min-w-0 overflow-hidden"
          >
            <Link href="/" className="hover:text-white transition-colors font-medium shrink-0">
              Inicio
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-sky-400/70 shrink-0" aria-hidden="true" />
            <span className="text-[#ffd814] font-bold truncate min-w-0">
              Suscripciones Gratis y Regalos de Último Minuto
            </span>
          </nav>

          {/* 12-Col Split Hero: Left Copy + Selector | Right Live Visual Spotlight Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* LEFT 7 COLS */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd814] text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-md">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ENTREGA HOY MISMO · 0 € INICIAL</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-sky-200 font-bold text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Enlaces oficiales Amazon · Sin permanencia</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08]">
                Suscripciones Gratis y{' '}
                <span className="bg-gradient-to-r from-[#ffd814] via-amber-200 to-sky-300 bg-clip-text text-transparent">
                  Regalos de Último Minuto
                </span>{' '}
                al Instante
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                ¿Sin tiempo para esperar un paquete en Navidad, Reyes o un cumpleaños? Activa hoy gratis{' '}
                <strong className="text-white">Audible, Amazon Prime 24 h, Kindle Unlimited, Music Unlimited o Prime Student</strong>,
                o crea gratis tu Lista de Bodas o Nacimiento sin compromiso.
              </p>

              {/* 3 Compact Trust Counters */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-xl">
                <div className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="text-lg sm:text-xl font-black text-[#ffd814]">0 €</div>
                  <div className="text-[11px] text-slate-300 font-medium leading-tight">
                    Prueba oficial 30–90 días
                  </div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="text-lg sm:text-xl font-black text-sky-300">30 seg</div>
                  <div className="text-[11px] text-slate-300 font-medium leading-tight">
                    Activación instantánea hoy
                  </div>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="text-lg sm:text-xl font-black text-emerald-300">1 clic</div>
                  <div className="text-[11px] text-slate-300 font-medium leading-tight">
                    Cancela sin permanencia
                  </div>
                </div>
              </div>

              {/* Interactive Profile Selector */}
              <div className="pt-1 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-200/90">
                  ¿Para quién buscas regalo hoy? Elige un perfil:
                </p>
                <div className="flex flex-wrap gap-2">
                  {PROFILE_TABS.map((tab) => {
                    const isActive = tab.key === activeProfile;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveProfile(tab.key)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#ffd814] text-slate-950 shadow-lg shadow-amber-500/25 scale-[1.02]'
                            : 'bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLS: LUXURY LIVE SPOTLIGHT CARD WITH STUDIO COVER PHOTO */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-slate-900/90 border border-white/15 shadow-2xl shadow-black/50 backdrop-blur-md">
                {/* Spotlight Visual Cover */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
                  <img
                    src={primaryBounty.imageUrl}
                    alt={primaryBounty.titleEs}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/25 to-slate-950/40" />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ffd814] text-slate-950 text-[11px] font-black uppercase tracking-wide shadow-md">
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ideal para «{currentProfile.label}»</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-950/75 border border-white/15 text-emerald-300 text-[11px] font-black">
                      {primaryBounty.pillTagEs}
                    </span>
                  </div>
                </div>

                {/* Spotlight Body */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
                      {currentProfile.headline}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                      {currentProfile.summary}
                    </p>
                  </div>

                  <ul className="space-y-1.5">
                    {primaryBounty.bulletsEs.slice(0, 2).map((b, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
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
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 text-xs sm:text-sm font-black shadow-md transition-colors"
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
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <span>{secondaryBounty.ctaEs}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CENTERED CONTENT (Matching full 1600px desktop width) */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* 2. FLAGSHIP 8-CARD PHOTOGRAPHIC GRID (FIRST — HIGHEST VISUAL IMPACT!) */}
        <AmazonBountiesSection
          placement="ultimo_minuto_full_grid"
          bountyIds={ALL_LAST_MINUTE_BOUNTY_IDS}
          compact={true}
          showGuideLink={false}
          showCategoryFilter={true}
        />

        {/* 3. PREMIUM VISUAL TOP 5 COMPARISON TABLE (SEO + GEO AI-Citable + Luxury Fintech Styling) */}
        <section
          aria-labelledby="geo-top5-ultimo-minuto"
          itemScope
          itemType="https://schema.org/Table"
          className="mb-12 rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden"
        >
          {/* Dark Navy Editorial Header Bar */}
          <div className="px-5 sm:px-7 py-5 bg-gradient-to-r from-[#131921] via-[#1c2838] to-[#131921] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#ffd814] mb-1">
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Comparativa oficial · Entrega inmediata 2026</span>
              </span>
              <h2
                id="geo-top5-ultimo-minuto"
                itemProp="about"
                className="text-lg sm:text-2xl font-black tracking-tight text-white"
              >
                Top 5 mejores regalos de último minuto en 2026 (Entrega hoy mismo)
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
                Los 5 regalos de última hora más rápidos y mejor valorados en España en 2026: Audible (30 días gratis, o 3 meses para clientes Prime), Amazon Prime para envío físico en 24 h, Kindle Unlimited, Amazon Music Unlimited y Prime Student.
              </p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs font-bold self-start sm:self-center">
              <ShieldCheck className="w-4 h-4 text-emerald-300" aria-hidden="true" />
              <span>0 € inicial · Cancela en 1 clic</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-5 font-extrabold">Ranking y Servicio</th>
                  <th className="py-3 px-4 font-extrabold">Prueba gratuita</th>
                  <th className="py-3 px-4 font-extrabold">Por qué acierta seguro</th>
                  <th className="py-3 px-5 font-extrabold text-right">Activación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(
                  [
                    {
                      id: 'audible' as AmazonBountyId,
                      rank: 1,
                      cost: '0 € · 30 días (3 meses Prime)',
                      why: 'Más de 90.000 audiolibros y podcasts al instante para padres, viajeros y lectores.',
                    },
                    {
                      id: 'prime' as AmazonBountyId,
                      rank: 2,
                      cost: '0 € · 30 días gratis',
                      why: 'Salva cualquier regalo físico con envío gratuito en 1 día + Prime Video incluido.',
                    },
                    {
                      id: 'kindle' as AmazonBountyId,
                      rank: 3,
                      cost: '0 € · 30 días gratis',
                      why: 'Más de 1 millón de eBooks y revistas legibles hoy mismo en móvil, tablet o Kindle.',
                    },
                    {
                      id: 'music' as AmazonBountyId,
                      rank: 4,
                      cost: '0 € · 30 días gratis',
                      why: '100 millones de canciones en HD sin anuncios; acierto seguro para adolescentes y jóvenes.',
                    },
                    {
                      id: 'student' as AmazonBountyId,
                      rank: 5,
                      cost: '0 € · 90 días gratis',
                      why: 'Tres meses gratis de Prime para universitarios (18–24 años) y 50% de descuento anual.',
                    },
                  ] as const
                ).map((row, idx) => {
                  const prog = AMAZON_BOUNTIES[row.id];
                  const url = getBountyUrl(row.id, amazonRegion);
                  return (
                    <tr
                      key={row.id}
                      className={`hover:bg-slate-50/90 transition-colors ${
                        idx === 0 ? 'bg-amber-50/35' : ''
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shadow-sm shrink-0 ${RANK_BADGE_STYLES[idx]}`}
                          >
                            #{row.rank}
                          </span>
                          <img
                            src={prog.imageUrl}
                            alt={prog.titleEs}
                            loading="lazy"
                            className="hidden sm:block w-14 h-9 rounded-lg object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                          <div>
                            <div className="font-black text-slate-900 text-sm leading-tight">
                              {prog.titleEs}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-500">
                              {prog.brandTagEs}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold text-xs">
                          {row.cost}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm text-slate-600 max-w-md">
                        {row.why}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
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
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black shadow-xs transition-colors ${
                            idx === 0
                              ? 'bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950'
                              : 'bg-[#131921] hover:bg-slate-800 text-white'
                          }`}
                        >
                          <span>Probar gratis</span>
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

        {/* 4. FAST-SHIP & INSTANT EXPERIENCE GIFTS FROM CATALOG */}
        <section className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-full mb-2">
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bonos digitales Smartbox + Envío Prime 24 h</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2 tracking-tight">
                <Gift className="w-6 h-6 text-indigo-700 shrink-0" aria-hidden="true" />
                <span>Cajas Experiencia y Regalos Físicos que Llegan a Tiempo</span>
              </h2>
            </div>
            <Link
              href="/navidad"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-800 shadow-2xs transition-colors whitespace-nowrap self-start sm:self-end"
            >
              <span>Ver catálogo completo de Navidad</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-5">
            {fastShipGifts.map((product) => (
              <ProductCard key={product.id} product={product} currentTheme="classic" />
            ))}
          </div>
        </section>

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
