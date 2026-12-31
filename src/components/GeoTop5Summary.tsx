'use client';

import React, { useMemo } from 'react';
import { Product } from '@/data/products';
import { getAmazonProductUrl } from '@/lib/amazon';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import {
  selectTopGifts,
  getWhyItWinsReason,
  GiftRankOptions,
} from '@/lib/giftRanking';
import { Award, ChevronDown, ExternalLink, Star } from 'lucide-react';

interface GeoTop5SummaryProps {
  products: Product[];
  /** Human-readable profile/topic label, e.g. "hombres", "niñas de 12 años", "menos de 20 €" */
  profileLabel: string;
  /** Optional custom full H2 override (otherwise builds "Top 5 mejores regalos para {profileLabel} en 2026") */
  customHeading?: string;
  /** Optional custom preposition before profileLabel in Spanish (default: "para", use "" if label already includes preposition) */
  esPreposition?: string;
  isDark?: boolean;
  rankOptions?: GiftRankOptions;
}

function getGeoCopy(localeKey: string) {
  if (localeKey === 'es' || localeKey === 'es-us') {
    return {
      eyebrow: 'Selección editorial rápida · Actualizado 2026',
      buildHeading: (label: string, prep: string) =>
        prep
          ? `Top 5 mejores regalos ${prep} ${label} en 2026`
          : `Top 5 mejores regalos ${label} en 2026`,
      buildIntro: (
        label: string,
        prep: string,
        p1: string,
        _pr1: string,
        p2: string,
        _pr2: string,
        p3: string
      ) => {
        const target = prep ? `${prep} ${label}` : label;
        const seed = [...label].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4;
        if (seed === 0) {
          return `Nuestra selección destacada ${target} reúne opciones con valoraciones contrastadas y utilidad real, entre las que sobresalen ${p1}, ${p2} y ${p3}.`;
        }
        if (seed === 1) {
          return `Si buscas acertar ${target} sin caer en tópicos, estas propuestas combinan buena acogida entre compradores y disponibilidad en Amazon: ${p1}, ${p2} y ${p3}.`;
        }
        if (seed === 2) {
          return `Comparamos las alternativas más prácticas ${target} priorizando calidad, opiniones verificadas y facilidad de uso, encabezadas por ${p1}, ${p2} y ${p3}.`;
        }
        return `Selección rápida ${target} pensada para decidir en minutos entre regalos con buena puntuación, incluyendo ${p1}, ${p2} y ${p3}.`;
      },
      colRank: '#',
      colGift: 'Regalo recomendado',
      colPrice: 'Precio aprox.',
      colWhy: 'Por qué acierta',
      colAction: 'Disponibilidad',
      ctaBtn: 'Ver en Amazon',
      verifiedNote: 'Precios orientativos sujetos a ofertas en tiempo real',
      toggleOpenLabel: 'Ver Top 5 rápido',
      toggleCloseLabel: 'Ocultar',
    };
  }

  if (localeKey.startsWith('en')) {
    return {
      eyebrow: 'Quick Editorial Pick · Updated 2026',
      buildHeading: (label: string) => `Top 5 Best Gifts: ${label} (2026)`,
      buildIntro: (
        label: string,
        _prep: string,
        p1: string,
        _pr1: string,
        p2: string,
        _pr2: string,
        p3: string
      ) => {
        const seed = [...label].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 3;
        if (seed === 0) {
          return `Our curated picks for ${label} highlight practical options with strong buyer ratings, including ${p1}, ${p2}, and ${p3}.`;
        }
        if (seed === 1) {
          return `Comparing standout gift choices for ${label} across real reviews and everyday usefulness: ${p1}, ${p2}, and ${p3}.`;
        }
        return `A quick shortlist for ${label} to help you pick confidently without endless scrolling, led by ${p1}, ${p2}, and ${p3}.`;
      },
      colRank: '#',
      colGift: 'Recommended Gift',
      colPrice: 'Approx. Price',
      colWhy: 'Why It Wins',
      colAction: 'Availability',
      ctaBtn: 'View on Amazon',
      verifiedNote: 'Approximate prices — check live stock & deals',
      toggleOpenLabel: 'Quick Top 5',
      toggleCloseLabel: 'Hide',
    };
  }

  if (localeKey === 'fr') {
    return {
      eyebrow: 'Sélection rapide · Mis à jour 2026',
      buildHeading: (label: string) => `Top 5 des meilleurs cadeaux : ${label} (2026)`,
      buildIntro: (
        label: string,
        _prep: string,
        p1: string,
        pr1: string,
        p2: string,
        pr2: string,
        p3: string,
        pr3: string
      ) =>
        `En résumé, les 5 meilleures idées cadeaux pour ${label} en 2026 sont menées par ${p1} (env. ${pr1}), suivi de ${p2} (${pr2}) et ${p3} (${pr3}).`,
      colRank: '#',
      colGift: 'Cadeau recommandé',
      colPrice: 'Prix env.',
      colWhy: 'Pourquoi ça plaît',
      colAction: 'Voir',
      ctaBtn: 'Voir sur Amazon',
      verifiedNote: 'Prix indicatifs selon les offres en cours',
      toggleOpenLabel: 'Voir Top 5',
      toggleCloseLabel: 'Masquer',
    };
  }

  if (localeKey === 'de') {
    return {
      eyebrow: 'Schnellübersicht · Aktualisiert 2026',
      buildHeading: (label: string) => `Top 5 beste Geschenke: ${label} (2026)`,
      buildIntro: (
        label: string,
        _prep: string,
        p1: string,
        pr1: string,
        p2: string,
        pr2: string,
        p3: string,
        pr3: string
      ) =>
        `Kurz gesagt: Die 5 bestbewerteten Geschenkideen für ${label} 2026 werden angeführt von ${p1} (ca. ${pr1}), gefolgt von ${p2} (${pr2}) und ${p3} (${pr3}).`,
      colRank: '#',
      colGift: 'Empfohlenes Geschenk',
      colPrice: 'Ca.-Preis',
      colWhy: 'Warum es überzeugt',
      colAction: 'Angebot',
      ctaBtn: 'Bei Amazon ansehen',
      verifiedNote: 'Ungefähre Preise — Live-Angebote prüfen',
      toggleOpenLabel: 'Top 5 ansehen',
      toggleCloseLabel: 'Ausblenden',
    };
  }

  if (localeKey === 'it') {
    return {
      eyebrow: 'Selezione rapida · Aggiornato 2026',
      buildHeading: (label: string) => `Top 5 migliori regali: ${label} (2026)`,
      buildIntro: (
        label: string,
        _prep: string,
        p1: string,
        pr1: string,
        p2: string,
        pr2: string,
        p3: string,
        pr3: string
      ) =>
        `In sintesi, i 5 regali più apprezzati per ${label} nel 2026 sono guidati da ${p1} (circa ${pr1}), seguiti da ${p2} (${pr2}) e ${p3} (${pr3}).`,
      colRank: '#',
      colGift: 'Regalo consigliato',
      colPrice: 'Prezzo ca.',
      colWhy: 'Perché conquista',
      colAction: 'Offerta',
      ctaBtn: 'Vedi su Amazon',
      verifiedNote: 'Prezzi indicativi soggetti a offerte in tempo reale',
      toggleOpenLabel: 'Vedi Top 5',
      toggleCloseLabel: 'Nascondi',
    };
  }

  return {
    eyebrow: 'Seleção rápida · Atualizado 2026',
    buildHeading: (label: string) => `Top 5 melhores presentes: ${label} (2026)`,
    buildIntro: (
      label: string,
      _prep: string,
      p1: string,
      pr1: string,
      p2: string,
      pr2: string,
      p3: string,
      pr3: string
    ) =>
      `Em resumo, os 5 presentes mais bem avaliados para ${label} em 2026 são liderados por ${p1} (aprox. ${pr1}), seguidos por ${p2} (${pr2}) e ${p3} (${pr3}).`,
    colRank: '#',
    colGift: 'Presente recomendado',
    colPrice: 'Preço aprox.',
    colWhy: 'Por que acerta',
    colAction: 'Oferta',
    ctaBtn: 'Ver na Amazon',
    verifiedNote: 'Preços aproximados sujeitos a ofertas em tempo real',
    toggleOpenLabel: 'Ver Top 5',
    toggleCloseLabel: 'Ocultar',
  };
}

function shortTitle(title: string): string {
  const clean = title.replace(/\s+/g, ' ').trim();
  let cut = clean;
  if (clean.length > 58) {
    const slice = clean.slice(0, 56);
    const lastSep = Math.max(slice.lastIndexOf(' – '), slice.lastIndexOf(' - '), slice.lastIndexOf(' '));
    cut = lastSep > 28 ? slice.slice(0, lastSep) : slice;
  }
  // Remove unclosed parenthetical tails and trailing punctuation/dashes
  cut = cut.replace(/\s*\([^)]*$/, '').replace(/[\s\-–—:,/|]+$/, '').trim();
  return cut || clean.slice(0, 56).trim();
}

export default function GeoTop5Summary({
  products,
  profileLabel,
  customHeading,
  esPreposition = 'para',
  isDark = false,
  rankOptions,
}: GeoTop5SummaryProps) {
  const { localeKey, langCode, amazonRegion, formatPrice } = useActiveLocale();

  const top5 = useMemo(
    () => selectTopGifts(products, 5, rankOptions),
    [products, rankOptions]
  );

  if (top5.length < 3) return null;

  const copy = getGeoCopy(localeKey);
  const headingText = customHeading || copy.buildHeading(profileLabel, esPreposition);
  const introText = copy.buildIntro(
    profileLabel,
    esPreposition,
    shortTitle(top5[0].title),
    formatPrice(top5[0].priceText),
    shortTitle(top5[1].title),
    formatPrice(top5[1].priceText),
    shortTitle(top5[2].title),
    formatPrice(top5[2].priceText)
  );

  return (
    <section
      aria-label={headingText}
      className={`rounded-2xl border overflow-hidden shadow-xs mb-4 sm:mb-6 ${
        isDark
          ? 'bg-slate-900/90 border-purple-500/30 text-slate-100'
          : 'bg-white border-slate-200/90 text-slate-900'
      }`}
    >
      {/* COLLAPSED-BY-DEFAULT NATIVE <details> ON BOTH MOBILE & DESKTOP (1 sleek compact bar -> products appear immediately above the fold, while 100% of the schema.org/Table & intro stays in SSR HTML for SEO/AI!) */}
      <details className="group">
        <summary
          className={`list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none px-3.5 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-3 transition-colors ${
            isDark
              ? 'bg-gradient-to-r from-[#16132b] via-[#13192c] to-[#111827] hover:from-[#1e1a3a] text-slate-100'
              : 'bg-gradient-to-r from-amber-50/75 via-white to-slate-50/80 hover:from-amber-50 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isDark ? 'bg-amber-400/20 text-amber-300' : 'bg-amber-100 text-amber-800'
              }`}
            >
              <Award className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 ${
                  isDark
                    ? 'bg-amber-400/15 text-amber-300 border-amber-400/35'
                    : 'bg-amber-100/90 text-amber-950 border-amber-300/80'
                }`}
              >
                Top {top5.length}
              </span>
              <h2
                className={`text-xs sm:text-sm md:text-[15px] font-black tracking-tight truncate ${
                  isDark ? 'text-white' : 'text-slate-950'
                }`}
              >
                {headingText}
              </h2>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold shrink-0 px-2.5 sm:px-3 py-1 rounded-full border transition-colors ${
              isDark
                ? 'bg-white/10 border-amber-400/30 text-amber-300 group-hover:bg-white/15'
                : 'bg-amber-100/85 border-amber-300/70 text-amber-950 group-hover:bg-amber-200/80'
            }`}
          >
            <span className="group-open:hidden">{copy.toggleOpenLabel}</span>
            <span className="hidden group-open:inline">{copy.toggleCloseLabel}</span>
            <ChevronDown
              className="w-3.5 h-3.5 transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </span>
        </summary>

        <div className={`border-t ${isDark ? 'border-slate-800' : 'border-slate-200/80'}`}>
          {/* Editorial Summary Intro */}
          <p
            className={`px-3.5 sm:px-6 py-2.5 sm:py-3.5 text-[11.5px] sm:text-sm leading-relaxed border-b ${
              isDark
                ? 'text-slate-300 border-slate-800 bg-slate-950/40'
                : 'text-slate-700 border-slate-100 bg-slate-50/70'
            }`}
          >
            {introText}
          </p>

          {/* DESKTOP / TABLET: Full Semantic HTML Table (directly readable by ChatGPT, Perplexity & Google AI Overviews) */}
          <div className="hidden sm:block">
            <div className="overflow-x-auto">
              <table
                itemScope
                itemType="https://schema.org/Table"
                className="w-full text-left border-collapse text-[13px]"
              >
                <caption className="sr-only">{headingText}</caption>
                <thead>
                  <tr
                    className={`border-b text-[11px] uppercase tracking-wider font-extrabold ${
                      isDark
                        ? 'bg-slate-950/70 border-slate-800 text-slate-300'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <th scope="col" className="py-3 px-4 w-12 text-center">
                      {copy.colRank}
                    </th>
                    <th scope="col" className="py-3 px-4 w-[32%]">
                      {copy.colGift}
                    </th>
                    <th scope="col" className="py-3 px-4 w-[14%] whitespace-nowrap">
                      {copy.colPrice}
                    </th>
                    <th scope="col" className="py-3 px-4">
                      {copy.colWhy}
                    </th>
                    <th scope="col" className="py-3 px-4 text-right whitespace-nowrap w-[15%]">
                      {copy.colAction}
                    </th>
                  </tr>
                </thead>
                <tbody className={isDark ? 'divide-y divide-slate-800' : 'divide-y divide-slate-200/75'}>
                  {top5.map((item, idx) => {
                    const url = getAmazonProductUrl(item.asin, item.searchQuery || item.title, amazonRegion);
                    const why = getWhyItWinsReason(item, localeKey);
                    return (
                      <tr
                        key={item.id}
                        className={
                          isDark
                            ? 'hover:bg-slate-800/50 transition-colors'
                            : 'hover:bg-amber-50/35 transition-colors'
                        }
                      >
                        <td className="py-3 px-4 text-center align-top">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-black ${
                              idx === 0
                                ? 'bg-amber-400 text-slate-950 shadow-2xs'
                                : idx === 1
                                ? 'bg-slate-200 text-slate-900'
                                : idx === 2
                                ? 'bg-amber-700 text-white'
                                : isDark
                                ? 'bg-slate-800 text-slate-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {idx + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top">
                          <a
                            href={url}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className={`font-bold leading-snug hover:underline block ${
                              isDark ? 'text-white hover:text-amber-300' : 'text-slate-950 hover:text-[#007185]'
                            }`}
                          >
                            {item.title}
                          </a>
                          <div className="flex items-center gap-1.5 mt-1 text-[11px]">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
                            <span className={isDark ? 'font-bold text-amber-200' : 'font-bold text-slate-800'}>
                              {item.rating}
                            </span>
                            {item.reviewsCount ? (
                              <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                                ({item.reviewsCount.toLocaleString(langCode)})
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <span className={`font-black text-sm block ${isDark ? 'text-white' : 'text-slate-950'}`}>
                            {formatPrice(item.priceText)}
                          </span>
                          <span className={`text-[10.5px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {localeKey === 'es' || localeKey === 'es-us' ? 'Precio ref.' : 'Ref. price'}
                          </span>
                        </td>
                        <td className="py-3 px-4 align-top">
                          <p className={`text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                            {why}
                          </p>
                        </td>
                        <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                          <a
                            href={url}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-extrabold text-[11px] border border-[#f0c14b] shadow-2xs transition-colors"
                          >
                            <span>{copy.ctaBtn}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div
              className={`px-6 py-2 text-[11px] border-t ${
                isDark
                  ? 'bg-slate-950/60 border-slate-800 text-slate-400'
                  : 'bg-slate-50/90 border-slate-200/70 text-slate-600'
              }`}
            >
              {copy.verifiedNote}
            </div>
          </div>

          {/* MOBILE: Compact 5-item list (no horizontal table scroll) */}
          <ol
            className={`sm:hidden divide-y ${
              isDark ? 'divide-slate-800' : 'divide-slate-200/80'
            }`}
          >
            {top5.map((item, idx) => {
              const url = getAmazonProductUrl(item.asin, item.searchQuery || item.title, amazonRegion);
              return (
                <li key={item.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950'
                          : idx === 1
                          ? 'bg-slate-200 text-slate-900'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : isDark
                          ? 'bg-slate-800 text-slate-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <a
                      href={url}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className={`font-bold text-xs leading-snug line-clamp-1 ${
                        isDark ? 'text-white' : 'text-slate-950'
                      }`}
                    >
                      {shortTitle(item.title)}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`font-black text-xs ${isDark ? 'text-amber-300' : 'text-slate-950'}`}>
                      {formatPrice(item.priceText)}
                    </span>
                    <a
                      href={url}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="inline-flex items-center px-2 py-1 rounded-lg bg-[#ffd814] text-slate-950 font-extrabold text-[10px]"
                    >
                      Ver
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </details>
    </section>
  );
}
