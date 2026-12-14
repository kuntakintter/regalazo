'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { Product } from '@/data/products';
import { getAmazonProductUrl } from '@/lib/amazon';
import { scoreGiftProduct } from '@/lib/giftRanking';
import { useVoting } from '@/context/VotingContext';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import {
  Trophy,
  Award,
  Star,
  ExternalLink,
  ShieldCheck,
  Flame,
  Clock,
  ShoppingBag,
  Heart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface TopPodiumProps {
  products: Product[];
  filterLabel?: string;
  isDark?: boolean;
  showTable?: boolean;
  omitSchema?: boolean;
  allowBabyBasics?: boolean;
}

function getProductFamily(p: Product): string {
  const text = `${p.category || ''} ${p.subcategory || ''} ${p.title || ''} ${p.searchQuery || ''}`.toLowerCase();
  if (text.includes('auricular') || text.includes('headphone') || text.includes('soundcore') || text.includes('tune 510') || text.includes('airpods')) return 'audio';
  if (text.includes('libro') || text.includes('habitos') || text.includes('hábitos') || text.includes('lectura') || text.includes('novela')) return 'book';
  if (text.includes('figura') || text.includes('funko') || text.includes('banpresto') || text.includes('ichibansho') || text.includes('estatua')) return 'figure';
  if (text.includes('lego') || text.includes('bloques') || text.includes('construccion') || text.includes('construcción')) return 'lego';
  if (text.includes('juego') || text.includes('mesa') || text.includes('cartas') || text.includes('catan') || text.includes('pokemon tcg') || text.includes('puzzle') || text.includes('dobble')) return 'games';
  if (text.includes('cafeter') || text.includes('cafe') || text.includes('café') || text.includes('espresso') || text.includes('taza')) return 'coffee';
  if (text.includes('lámpara') || text.includes('lampara') || text.includes('led') || text.includes('iluminac') || text.includes('tira')) return 'lighting';
  if (text.includes('consola') || text.includes('ps5') || text.includes('switch') || text.includes('mando') || text.includes('gaming')) return 'gaming';
  if (text.includes('smartbox') || text.includes('escapada') || text.includes('experiencia') || text.includes('vuelo')) return 'experience';
  if (text.includes('coche') || text.includes('delorean') || text.includes('die-cast') || text.includes('vehiculo') || text.includes('batmóvil') || text.includes('batmovil')) return 'diecast';
  if (text.includes('mochila') || text.includes('bolsa') || text.includes('maleta') || text.includes('cartera') || text.includes('neceser')) return 'bags';
  if (text.includes('casco') || text.includes('moto') || text.includes('chaqueta')) return 'moto';
  if (text.includes('reloj') || text.includes('smartwatch') || text.includes('band')) return 'watch';
  if (text.includes('perfum') || text.includes('colonia') || text.includes('aroma') || text.includes('difusor')) return 'fragrance';
  if (text.includes('dulce') || text.includes('chuche') || text.includes('chocolate') || text.includes('snack')) return 'sweets';
  if (text.includes('altavoz') || text.includes('speaker') || text.includes('echo dot') || text.includes('alexa')) return 'speaker';
  return (p.subcategory || p.category || 'other').toLowerCase();
}

export default function TopPodium({ products, filterLabel, isDark = false, showTable = false, omitSchema = false, allowBabyBasics = false }: TopPodiumProps) {
  const { ui, langCode, amazonRegion, formatPrice } = useActiveLocale();
  const { toggleItem, isItemInList } = useVoting();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeSetIndex, setActiveSetIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showFullTop10, setShowFullTop10] = useState(false);

  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number; isTomorrow: boolean }>({
    hours: 3,
    minutes: 42,
    seconds: 18,
    isTomorrow: true,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(19, 30, 0, 0);

      let diff = cutoff.getTime() - now.getTime();
      let isTomorrow = true;

      if (diff <= 0) {
        cutoff.setDate(cutoff.getDate() + 1);
        diff = cutoff.getTime() - now.getTime();
        isTomorrow = false;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds, isTomorrow });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const podiumSets = useMemo(() => {
    if (!products || products.length < 3) return [];

    const sorted = [...products].sort(
      (a, b) =>
        scoreGiftProduct(b, { allowBabyBasics }) -
        scoreGiftProduct(a, { allowBabyBasics })
    );

    const sets: Array<[Product, Product, Product]> = [];
    const usedIds = new Set<string>();
    const maxSets = 8;

    for (let s = 0; s < maxSets; s++) {
      const pool = sorted.filter((p) => !usedIds.has(p.id));
      if (pool.length < 3) break;

      const gold = pool[0];
      const goldFam = getProductFamily(gold);

      const silver = pool.find((p) => p.id !== gold.id && getProductFamily(p) !== goldFam);
      if (!silver) break;
      const silverFam = getProductFamily(silver);

      const bronze = pool.find(
        (p) =>
          p.id !== gold.id &&
          p.id !== silver.id &&
          getProductFamily(p) !== goldFam &&
          getProductFamily(p) !== silverFam
      );
      if (!bronze) break;

      usedIds.add(gold.id);
      usedIds.add(silver.id);
      usedIds.add(bronze.id);
      sets.push([gold, silver, bronze]);
    }

    if (sets.length === 0 && products.length >= 3) {
      sets.push([sorted[0], sorted[1], sorted[2]]);
    }

    return sets;
  }, [products, allowBabyBasics]);

  useEffect(() => {
    if (activeSetIndex >= podiumSets.length) {
      setActiveSetIndex(0);
    }
  }, [podiumSets.length, activeSetIndex]);

  const switchSet = useCallback(
    (newIndex: number) => {
      if (newIndex === activeSetIndex) return;
      setIsAnimating(true);
      setTimeout(() => {
        setActiveSetIndex(newIndex);
        setIsAnimating(false);
      }, 150);
    },
    [activeSetIndex]
  );

  const handlePrev = useCallback(() => {
    if (podiumSets.length <= 1) return;
    const prev = (activeSetIndex - 1 + podiumSets.length) % podiumSets.length;
    switchSet(prev);
  }, [activeSetIndex, podiumSets.length, switchSet]);

  const handleNext = useCallback(() => {
    if (podiumSets.length <= 1) return;
    const next = (activeSetIndex + 1) % podiumSets.length;
    switchSet(next);
  }, [activeSetIndex, podiumSets.length, switchSet]);

  useEffect(() => {
    if (isPaused || podiumSets.length <= 1) return;
    const timer = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setActiveSetIndex((curr) => (curr + 1) % podiumSets.length);
        setIsAnimating(false);
      }, 150);
    }, 7000);
    return () => clearInterval(timer);
  }, [isPaused, podiumSets.length]);

  if (!podiumSets || podiumSets.length === 0) return null;

  const currentSet = podiumSets[activeSetIndex] || podiumSets[0];
  const [gold, silver, bronze] = currentSet;

  const podiumPicks = [
    {
      rank: 1,
      badgeText: `🥇 #1 ${ui.podiumAwards[0]}`,
      badgeClass: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black shadow-xs border border-amber-300',
      cardClass: isDark
        ? 'border-2 border-amber-400 bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-950 shadow-xl shadow-amber-500/15 ring-2 ring-amber-400/30 text-white'
        : 'border-2 border-amber-400 bg-gradient-to-b from-amber-500/10 via-white to-amber-50/40 shadow-xl shadow-amber-500/15 ring-2 ring-amber-400/25 text-slate-900',
      orderClass: 'order-2',
      podiumHeight: 'h-16 sm:h-32 md:h-44',
      numberSize: 'text-3xl sm:text-5xl md:text-7xl',
      podiumNumber: '1',
      podiumSubtitle: `#1 · ${ui.podiumWinnerBadge}`,
      podiumBg: 'bg-gradient-to-b from-[#fde68a] via-[#f59e0b] to-[#b45309]',
      podiumBorder: 'border-amber-400',
      podiumHighlight: 'border-t-4 border-amber-200/90 shadow-[inset_0_3px_6px_rgba(255,255,255,0.7),0_12px_24px_rgba(217,119,6,0.3)]',
      btnClass: 'bg-[#ffd814] hover:bg-[#f7ca00] text-slate-900 border border-[#fcd200]',
      whyText: ui.podiumAwards[0],
      product: gold,
    },
    {
      rank: 2,
      badgeText: `🥈 #2 ${ui.podiumAwards[1]}`,
      badgeClass: 'bg-gradient-to-r from-slate-200 to-slate-300 text-slate-900 font-black shadow-xs border border-slate-400',
      cardClass: isDark
        ? 'border-2 border-slate-500 bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 shadow-lg text-white'
        : 'border-2 border-slate-300 bg-gradient-to-b from-slate-100/60 via-white to-slate-50 shadow-md text-slate-900',
      orderClass: 'order-1',
      podiumHeight: 'h-12 sm:h-24 md:h-32',
      numberSize: 'text-2xl sm:text-4xl md:text-6xl',
      podiumNumber: '2',
      podiumSubtitle: `#2 · ${ui.podiumSilverBadge}`,
      podiumBg: 'bg-gradient-to-b from-[#f8fafc] via-[#cbd5e1] to-[#64748b]',
      podiumBorder: 'border-slate-300',
      podiumHighlight: 'border-t-4 border-white/90 shadow-[inset_0_3px_6px_rgba(255,255,255,0.8),0_10px_20px_rgba(100,116,139,0.2)]',
      btnClass: 'bg-[#ffd814] hover:bg-[#f7ca00] text-slate-900 border border-[#fcd200]',
      whyText: ui.podiumAwards[1],
      product: silver,
    },
    {
      rank: 3,
      badgeText: `🥉 #3 ${ui.podiumAwards[2]}`,
      badgeClass: 'bg-gradient-to-r from-amber-700 to-orange-800 text-white font-black shadow-xs border border-amber-600',
      cardClass: isDark
        ? 'border-2 border-orange-500/70 bg-gradient-to-b from-orange-500/15 via-slate-900 to-slate-950 shadow-lg text-white'
        : 'border-2 border-orange-200 bg-gradient-to-b from-orange-50/40 via-white to-orange-50/20 shadow-md text-slate-900',
      orderClass: 'order-3',
      podiumHeight: 'h-9 sm:h-20 md:h-26',
      numberSize: 'text-xl sm:text-3xl md:text-5xl',
      podiumNumber: '3',
      podiumSubtitle: `#3 · ${ui.podiumBronzeBadge}`,
      podiumBg: 'bg-gradient-to-b from-[#d97706] via-[#92400e] to-[#451a03]',
      podiumBorder: 'border-amber-600',
      podiumHighlight: 'border-t-4 border-amber-400/50 shadow-[inset_0_3px_6px_rgba(255,255,255,0.4),0_8px_16px_rgba(120,53,15,0.25)]',
      btnClass: 'bg-[#ffd814] hover:bg-[#f7ca00] text-slate-900 border border-[#fcd200]',
      whyText: ui.podiumAwards[2],
      product: bronze,
    },
  ];

  const top10ComparisonList = useMemo(() => {
    if (!products || products.length === 0) return [];
    const sorted = [...products].sort(
      (a, b) =>
        scoreGiftProduct(b, { allowBabyBasics }) -
        scoreGiftProduct(a, { allowBabyBasics })
    );
    return sorted.slice(0, 10);
  }, [products, allowBabyBasics]);

  const awardForRank = (idx: number) => {
    if (idx === 0) return `🥇 #1 ${ui.podiumAwards[0]}`;
    if (idx === 1) return `🥈 #2 ${ui.podiumAwards[1]}`;
    if (idx === 2) return `🥉 #3 ${ui.podiumAwards[2]}`;
    return `★ #${idx + 1} Top`;
  };

  const podiumSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${ui.podiumTitlePrefix}${filterLabel ? ` ${filterLabel}` : ''} (2026)`,
    description: ui.podiumSubtitle,
    numberOfItems: top10ComparisonList.length,
    itemListElement: top10ComparisonList.map((prod, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: prod.title,
      description: `${awardForRank(idx)} — ${prod.description || prod.title}`,
      image: prod.imageUrl.startsWith('http')
        ? prod.imageUrl
        : `https://www.unbuenregalo.es${prod.imageUrl}`,
    })),
  };

  return (
    <section
      className="mb-6 sm:mb-14 pt-0 sm:pt-2 relative overflow-x-clip"
      aria-label={ui.podiumEyebrow}
      onMouseEnter={() => {
        if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
          setIsPaused(true);
        }
      }}
      onMouseLeave={() => {
        if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
          setIsPaused(false);
        }
      }}
    >
      {!omitSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(podiumSchema) }}
        />
      )}

      {/* Header Banner */}
      <div
        className={`relative mb-3 sm:mb-6 p-2.5 sm:p-5 rounded-2xl sm:rounded-3xl border backdrop-blur-md ${
          isDark
            ? 'bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-purple-500/20 border-orange-500/30'
            : 'bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-purple-500/10 border-amber-300/60'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 items-center justify-center shadow-lg shadow-amber-500/30 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="hidden sm:flex items-center gap-2">
                <span
                  className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isDark ? 'text-amber-300 bg-amber-950/80 border border-amber-500/40' : 'text-amber-800 bg-amber-100'
                  }`}
                >
                  {ui.podiumEyebrow}
                </span>
                <span className={`text-xs font-bold hidden sm:inline ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  • {ui.amazonStoreBadge}
                </span>
              </div>
              <h2 className={`text-sm sm:text-xl font-black leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                🏆 {ui.podiumTitlePrefix}{filterLabel ? ` · ${filterLabel}` : ''}
              </h2>
            </div>
          </div>

          <div className="hidden sm:flex flex-col sm:flex-row items-end sm:items-center gap-2 self-end sm:self-center">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold shadow-2xs border ${
                isDark
                  ? 'bg-rose-950/70 border-rose-500/40 text-rose-300'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
              <span>
                {ui.podiumCountdownLabel}:{' '}
                <strong className={`font-mono ${isDark ? 'text-rose-200' : 'text-rose-900'}`}>
                  {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:
                  {String(timeLeft.seconds).padStart(2, '0')}
                </strong>
              </span>
            </div>

            <div className={`text-xs font-semibold flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              <Flame className="w-4 h-4 text-orange-600" />
              <span>{ui.badgeUpdated2026}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Podium Stage Container */}
      <div className="max-w-4xl mx-auto relative px-1 sm:px-4 md:px-0">
        {podiumSets.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous ranking"
            className="hidden sm:flex absolute sm:-left-6 lg:-left-10 top-1/2 -translate-y-1/2 z-30 sm:w-12 sm:h-12 bg-white/95 dark:bg-slate-900/95 hover:bg-[#ffd814] dark:hover:bg-amber-500 text-slate-800 dark:text-white hover:text-slate-950 shadow-xl border-2 border-slate-200 dark:border-slate-700 hover:border-amber-400 rounded-full items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer group/nav"
          >
            <ChevronLeft className="w-6 h-6 group-hover/nav:-translate-x-0.5 transition-transform" />
          </button>
        )}

        {podiumSets.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next ranking"
            className="hidden sm:flex absolute sm:-right-6 lg:-right-10 top-1/2 -translate-y-1/2 z-30 sm:w-12 sm:h-12 bg-white/95 dark:bg-slate-900/95 hover:bg-[#ffd814] dark:hover:bg-amber-500 text-slate-800 dark:text-white hover:text-slate-950 shadow-xl border-2 border-slate-200 dark:border-slate-700 hover:border-amber-400 rounded-full items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer group/nav"
          >
            <ChevronRight className="w-6 h-6 group-hover/nav:translate-x-0.5 transition-transform" />
          </button>
        )}

        <div
          className={`grid grid-cols-3 gap-1.5 sm:gap-4 md:gap-5 items-end pt-3 sm:pt-5 transition-opacity duration-200 ${
            isAnimating ? 'opacity-40' : 'opacity-100'
          }`}
        >
          {podiumPicks.map((pick) => {
            const directUrl = getAmazonProductUrl(
              pick.product.asin,
              pick.product.searchQuery || pick.product.title,
              amazonRegion
            );
            const isGold = pick.rank === 1;

            return (
              <div
                key={`${activeSetIndex}-${pick.product.id}`}
                className={`flex flex-col ${pick.orderClass} relative group`}
              >
                <div
                  className={`rounded-t-xl sm:rounded-t-2xl rounded-b-none p-1.5 sm:p-3.5 md:p-4 flex flex-col justify-between transition-all duration-300 relative ${
                    isGold ? 'pt-4 sm:pt-6 z-10' : 'z-0'
                  } ${pick.cardClass}`}
                >
                  {isGold && (
                    <div className="absolute -top-2.5 sm:-top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 font-black text-[7.5px] xs:text-[9px] sm:text-[10px] md:text-[11px] px-1.5 sm:px-3 py-0.5 rounded-full shadow-md border border-white sm:border-2 flex items-center gap-0.5 sm:gap-1 uppercase tracking-wider whitespace-nowrap z-20">
                      <span>👑</span>
                      <span className="hidden sm:inline">{ui.podiumWinnerBadge}</span>
                      <span className="sm:hidden">#1</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-1 mb-1 sm:mb-2">
                    <span className={`px-1 sm:px-2 py-0.5 rounded text-[8px] sm:text-[11px] font-bold flex items-center gap-0.5 sm:gap-1 truncate ${pick.badgeClass}`}>
                      <span className="hidden sm:inline">{pick.badgeText}</span>
                      <span className="sm:hidden">{pick.rank === 1 ? '🥇 #1' : pick.rank === 2 ? '🥈 #2' : '🥉 #3'}</span>
                    </span>
                    <div className="flex items-center gap-0.5 sm:gap-1 text-amber-500 text-[10px] sm:text-xs font-bold shrink-0">
                      <Star className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span className={isDark ? 'text-white' : 'text-slate-900'}>{pick.product.rating}</span>
                      <span className={`text-[9px] sm:text-[10px] hidden md:inline ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        ({pick.product.reviewsCount?.toLocaleString(langCode)})
                      </span>
                    </div>
                  </div>

                  <div className="relative w-full h-20 xs:h-24 sm:h-36 md:h-40 bg-white rounded-lg sm:rounded-xl mb-1.5 sm:mb-2.5 border border-slate-200/80 group-hover:border-slate-300 transition-colors overflow-hidden">
                    <a
                      href={directUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="w-full h-full p-1 sm:p-2 flex items-center justify-center cursor-pointer relative"
                    >
                      <span className="sr-only">{ui.viewOnAmazon}: </span>
                      {!failedImages[pick.product.id] ? (
                        <Image
                          src={pick.product.imageUrl}
                          alt={pick.product.title}
                          fill
                          loading={pick.rank === 1 ? 'eager' : 'lazy'}
                          sizes="(max-width: 640px) 33vw, 300px"
                          className="object-contain p-1 group-hover:scale-105 transition-transform duration-300"
                          unoptimized={pick.product.imageUrl.startsWith('http')}
                          onError={() => setFailedImages((prev) => ({ ...prev, [pick.product.id]: true }))}
                        />
                      ) : (
                        <span className="w-full h-full bg-slate-50 flex flex-col items-center justify-center text-slate-600 p-1 text-center">
                          <ShoppingBag className="w-5 h-5 sm:w-8 sm:h-8 mb-0.5 text-amber-600" aria-hidden="true" />
                          <span className="text-[9px] sm:text-[11px] font-bold text-slate-700 line-clamp-2">
                            {pick.product.title}
                          </span>
                        </span>
                      )}
                    </a>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute bottom-1 right-1 text-[7.5px] sm:text-[9px] font-bold bg-slate-900/90 text-white px-1 sm:px-1.5 py-0.5 rounded backdrop-blur-xs flex items-center gap-0.5 z-10"
                    >
                      <ShieldCheck className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-emerald-400" aria-hidden="true" />
                      Prime
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleItem(pick.product);
                      }}
                      title={ui.addToVote}
                      aria-label={`${isItemInList(pick.product.id) ? ui.removeFromVote : ui.addToVote}: ${pick.product.title}`}
                      className={`absolute top-1 right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full backdrop-blur-xs flex items-center justify-center transition-transform shadow-2xs z-20 cursor-pointer border ${
                        isItemInList(pick.product.id)
                          ? 'bg-rose-50 border-rose-200 text-rose-600 scale-105'
                          : 'bg-white/95 border-slate-200 text-slate-600 hover:text-rose-600 hover:scale-105'
                      }`}
                    >
                      <Heart className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isItemInList(pick.product.id) ? 'fill-rose-500 text-rose-600' : ''}`} aria-hidden="true" />
                    </button>
                  </div>

                  <a
                    href={directUrl}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`font-bold text-[9.5px] xs:text-[10px] sm:text-xs md:text-sm line-clamp-2 transition-colors mb-1 sm:mb-2 leading-tight sm:leading-snug min-h-[1.7rem] sm:min-h-[2.6rem] cursor-pointer ${
                      isDark ? 'text-white hover:text-amber-400' : 'text-slate-900 hover:text-amber-600'
                    }`}
                    title={pick.product.title}
                  >
                    {pick.product.title}
                  </a>

                  <div
                    className={`p-1.5 rounded-lg border mb-2.5 hidden sm:flex items-start gap-1.5 text-[11px] leading-tight ${
                      isDark ? 'bg-slate-800/80 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="line-clamp-2">{pick.whyText}</span>
                  </div>

                  <div
                    className={`pt-1.5 sm:pt-2.5 border-t flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-2 ${
                      isDark ? 'border-slate-800' : 'border-slate-200/70'
                    }`}
                  >
                    <div className="w-full sm:w-auto text-center sm:text-left">
                      <span className={`text-[7.5px] sm:text-[9px] uppercase font-bold block leading-none hidden sm:block ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        {ui.podiumPriceLabel}
                      </span>
                      <span
                        className={`text-xs sm:text-base md:text-lg font-black tracking-tight leading-none ${
                          isDark ? 'text-white' : 'text-slate-950'
                        }`}
                      >
                        {formatPrice(pick.product.priceText)}
                      </span>
                    </div>

                    <a
                      href={directUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className={`w-full sm:w-auto px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-full font-black text-[10px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs hover:scale-103 active:scale-97 shrink-0 cursor-pointer ${pick.btnClass}`}
                    >
                      <span className="hidden sm:inline">{ui.podiumCheckPriceBtn}</span>
                      <span className="sm:hidden">{ui.searchBuyBtn}</span>
                      <span className="sr-only">: {pick.product.title}</span>
                      <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div
                  className={`w-full flex flex-col items-center justify-center py-1 sm:py-2.5 rounded-b-xl sm:rounded-b-2xl border-x-2 border-b-2 relative overflow-hidden transition-all select-none ${pick.podiumHeight} ${pick.podiumBg} ${pick.podiumBorder} ${pick.podiumHighlight}`}
                >
                  <div className="absolute top-0 inset-x-0 h-0.5 sm:h-1 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
                  <span
                    className={`font-black text-white tracking-tighter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] sm:drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] leading-none ${pick.numberSize}`}
                  >
                    {pick.podiumNumber}
                  </span>
                  <span
                    className={`text-[7.5px] sm:text-[10px] font-black tracking-wider uppercase px-1.5 sm:px-2 py-0.5 rounded-full mt-1 sm:mt-1.5 backdrop-blur-xs whitespace-nowrap shrink-0 truncate max-w-[92%] ${
                      pick.rank === 1
                        ? 'bg-amber-50/85 text-amber-950 border border-amber-900/20'
                        : pick.rank === 2
                        ? 'bg-white/85 text-slate-950 border border-slate-400/50'
                        : 'bg-slate-950/60 text-white border border-white/25'
                    }`}
                  >
                    <span className="hidden sm:inline">{pick.podiumSubtitle}</span>
                    <span className="sm:hidden">#{pick.rank}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:block h-3 mx-6 bg-gradient-to-b from-slate-900/20 to-transparent rounded-full filter blur-[2px] mt-1" />

        {podiumSets.length > 1 && (
          <div className="flex items-center justify-center gap-1 mt-4">
            {podiumSets.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => switchSet(idx)}
                aria-label={`${ui.slideIndicatorAria} ${idx + 1}`}
                className="min-w-6 min-h-6 inline-flex items-center justify-center p-1 rounded-full cursor-pointer"
              >
                <span
                  className={`block transition-all rounded-full ${
                    activeSetIndex === idx
                      ? 'w-6 h-2 bg-amber-500 shadow-xs'
                      : 'w-2 h-2 bg-slate-400 hover:bg-slate-500 dark:bg-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SEO TOP 10 COMPARISON TABLE */}
      {showTable && top10ComparisonList.length >= 4 && (
        <div
          className={`mt-8 rounded-3xl border overflow-hidden shadow-md ${
            isDark ? 'bg-slate-900/95 border-slate-800 text-white' : 'bg-white border-slate-200/90 text-slate-900'
          }`}
        >
          <div
            className={`px-4 sm:px-6 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isDark
                ? 'bg-slate-950 border-slate-800'
                : 'bg-gradient-to-r from-slate-900 via-[#131921] to-slate-900 text-white border-slate-800'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-md ring-2 ring-amber-300/40">
                <Trophy className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider whitespace-nowrap shadow-2xs">
                    TOP {top10ComparisonList.length}
                  </span>
                  <h3 className="text-sm sm:text-base font-black text-white leading-tight">
                    {ui.podiumQuickTableTitle}{filterLabel ? ` · ${filterLabel}` : ''}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-300">
                  {ui.podiumSubtitle}
                </p>
              </div>
            </div>
            {top10ComparisonList.length > 5 && (
              <button
                type="button"
                onClick={() => setShowFullTop10((prev) => !prev)}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all cursor-pointer shrink-0 self-start sm:self-center"
              >
                {showFullTop10 ? ui.hideFilters : `${ui.viewAllLink} (${top10ComparisonList.length})`}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table
              itemScope
              itemType="https://schema.org/Table"
              className="w-full text-left border-collapse text-xs"
            >
              <caption className="sr-only">
                {ui.podiumQuickTableTitle}{filterLabel ? ` · ${filterLabel}` : ''}
              </caption>
              <thead>
                <tr
                  className={`border-b text-[11px] uppercase tracking-wider font-extrabold ${
                    isDark ? 'bg-slate-800/70 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <th scope="col" className="py-3 px-3 sm:px-4 w-16 text-center">{ui.podiumColRank}</th>
                  <th scope="col" className="py-3 px-3 sm:px-4">{ui.podiumColProduct}</th>
                  <th scope="col" className="py-3 px-3 sm:px-4 hidden md:table-cell">{ui.podiumScoreLabel}</th>
                  <th scope="col" className="py-3 px-3 sm:px-4 text-center">{ui.podiumColRating}</th>
                  <th scope="col" className="py-3 px-3 sm:px-4 text-right">{ui.podiumColPrice}</th>
                  <th scope="col" className="py-3 px-3 sm:px-4 text-right">{ui.podiumColAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                {top10ComparisonList.map((item, idx) => {
                  const itemUrl = getAmazonProductUrl(item.asin, item.searchQuery || item.title, amazonRegion);
                  const isHiddenRow = idx >= 5 && !showFullTop10;
                  return (
                    <tr
                      key={item.id}
                      className={`${isHiddenRow ? 'hidden print:table-row' : ''} ${
                        isDark ? 'hover:bg-slate-800/50' : 'hover:bg-amber-50/40'
                      } transition-colors`}
                    >
                      <td className="py-2.5 px-3 sm:px-4 text-center font-black">
                        <span
                          className={`inline-flex items-center justify-center min-w-7 h-7 px-1.5 rounded-full text-xs font-black whitespace-nowrap ${
                            idx === 0
                              ? 'bg-amber-400 text-slate-950 shadow-xs'
                              : idx === 1
                              ? 'bg-slate-200 text-slate-900'
                              : idx === 2
                              ? 'bg-amber-700 text-white'
                              : isDark
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-bold">
                        <a
                          href={itemUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className={`hover:underline line-clamp-1 ${
                            isDark ? 'text-white hover:text-amber-300' : 'text-slate-900 hover:text-indigo-600'
                          }`}
                        >
                          {item.title}
                        </a>
                        <span className={`block md:hidden text-[10px] font-semibold mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-800'}`}>
                          {awardForRank(idx)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 hidden md:table-cell">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            idx === 0
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : isDark
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {awardForRank(idx)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-center font-bold whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                          <span className={isDark ? 'text-white' : 'text-slate-900'}>{item.rating}</span>
                        </span>
                        <span className={`text-[10px] ml-1 hidden sm:inline ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          ({item.reviewsCount?.toLocaleString(langCode)})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-right font-black text-sm whitespace-nowrap">
                        {formatPrice(item.priceText)}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleItem(item)}
                            title={ui.addToVote}
                            aria-label={`${isItemInList(item.id) ? ui.removeFromVote : ui.addToVote}: ${item.title}`}
                            className={`w-7 h-7 flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                              isItemInList(item.id)
                                ? 'bg-rose-50 border-rose-200 text-rose-600'
                                : isDark
                                ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-rose-400'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isItemInList(item.id) ? 'fill-rose-500 text-rose-600' : ''}`} aria-hidden="true" />
                          </button>
                          <a
                            href={itemUrl}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-black text-[11px] inline-flex items-center gap-1 shadow-2xs transition-transform hover:scale-102"
                          >
                            <span>{ui.searchBuyBtn}</span>
                            <span className="sr-only">: {item.title}</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {top10ComparisonList.length > 5 && !showFullTop10 && (
            <div
              className={`px-4 py-2.5 text-center border-t ${
                isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowFullTop10(true)}
                className="text-xs font-extrabold text-indigo-700 dark:text-amber-400 hover:underline cursor-pointer"
              >
                ▼ {ui.viewAllLink} ({top10ComparisonList.length})
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
