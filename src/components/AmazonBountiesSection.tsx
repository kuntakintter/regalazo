'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Headphones,
  Truck,
  BookOpen,
  Music,
  GraduationCap,
  Heart,
  Tv,
  Baby,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import {
  AMAZON_BOUNTIES,
  AmazonBountyId,
  CORE_FEATURED_BOUNTY_IDS,
  getBountyUrl,
} from '@/lib/amazonBounties';
import { trackBountyClick } from '@/lib/analytics';

interface AmazonBountiesSectionProps {
  placement?: string;
  bountyIds?: AmazonBountyId[];
  compact?: boolean;
  showGuideLink?: boolean;
  showCategoryFilter?: boolean;
}

function BountyIcon({ id, className }: { id: AmazonBountyId; className?: string }) {
  switch (id) {
    case 'audible':
      return <Headphones className={className} aria-hidden="true" />;
    case 'prime':
      return <Truck className={className} aria-hidden="true" />;
    case 'kindle':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'music':
      return <Music className={className} aria-hidden="true" />;
    case 'student':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'wedding':
      return <Heart className={className} aria-hidden="true" />;
    case 'channels':
    case 'primeVideo':
      return <Tv className={className} aria-hidden="true" />;
    case 'babyRegistry':
      return <Baby className={className} aria-hidden="true" />;
  }
}

const ACCENT_UI = {
  amber: {
    ring: 'border-amber-400/80 ring-2 ring-amber-400/30 shadow-md',
    pill: 'bg-amber-400 text-slate-950',
    check: 'text-amber-600',
    trialText: 'text-amber-800',
    button: 'bg-gradient-to-r from-[#131921] via-slate-900 to-[#131921] hover:from-amber-500 hover:to-amber-600 hover:text-slate-950 text-white',
    iconBadge: 'bg-amber-500/90 text-white',
  },
  sky: {
    ring: 'border-slate-200/90 hover:border-sky-300 shadow-xs',
    pill: 'bg-[#00a8e1] text-white',
    check: 'text-sky-600',
    trialText: 'text-sky-800',
    button: 'bg-gradient-to-r from-[#0088c2] to-[#00a8e1] hover:from-[#0073a6] hover:to-[#0092c7] text-white',
    iconBadge: 'bg-[#00a8e1]/90 text-white',
  },
  indigo: {
    ring: 'border-slate-200/90 hover:border-indigo-300 shadow-xs',
    pill: 'bg-indigo-600 text-white',
    check: 'text-indigo-600',
    trialText: 'text-indigo-800',
    button: 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white',
    iconBadge: 'bg-indigo-600/90 text-white',
  },
  emerald: {
    ring: 'border-slate-200/90 hover:border-emerald-300 shadow-xs',
    pill: 'bg-emerald-500 text-slate-950',
    check: 'text-emerald-600',
    trialText: 'text-emerald-800',
    button: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white',
    iconBadge: 'bg-emerald-600/90 text-white',
  },
  violet: {
    ring: 'border-slate-200/90 hover:border-violet-300 shadow-xs',
    pill: 'bg-violet-500 text-white',
    check: 'text-violet-600',
    trialText: 'text-violet-800',
    button: 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white',
    iconBadge: 'bg-violet-600/90 text-white',
  },
  rose: {
    ring: 'border-slate-200/90 hover:border-rose-300 shadow-xs',
    pill: 'bg-rose-500 text-white',
    check: 'text-rose-600',
    trialText: 'text-rose-800',
    button: 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white',
    iconBadge: 'bg-rose-600/90 text-white',
  },
  slate: {
    ring: 'border-slate-200/90 hover:border-slate-400 shadow-xs',
    pill: 'bg-sky-400 text-slate-950',
    check: 'text-slate-700',
    trialText: 'text-slate-800',
    button: 'bg-gradient-to-r from-slate-800 to-slate-950 hover:from-slate-900 hover:to-black text-white',
    iconBadge: 'bg-slate-800/90 text-white',
  },
};

export default function AmazonBountiesSection({
  placement = 'bounties_section',
  bountyIds = CORE_FEATURED_BOUNTY_IDS,
  compact = false,
  showGuideLink = true,
  showCategoryFilter = false,
}: AmazonBountiesSectionProps) {
  const { localeKey, amazonRegion } = useActiveLocale();
  const isEs = localeKey === 'es' || localeKey === 'es-us';
  const [filterCat, setFilterCat] = useState<'all' | 'trial' | 'registry'>('all');

  const visibleIds = showCategoryFilter
    ? bountyIds.filter((id) => {
        if (filterCat === 'all') return true;
        return AMAZON_BOUNTIES[id].category === filterCat;
      })
    : bountyIds;

  return (
    <section
      aria-label={
        isEs
          ? 'Suscripciones gratis de Amazon y regalos digitales al instante'
          : 'Free Amazon subscriptions and instant digital gifts'
      }
      className={compact ? 'mb-10' : 'mb-12'}
    >
      {/* Clean Editorial Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-sky-900 bg-sky-100 border border-sky-200 px-3 py-1 rounded-full">
            <Clock className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
            <span>
              {isEs
                ? 'Entrega instantánea · 0 € de coste inicial'
                : 'Instant Delivery · $0 Free Trials'}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            {isEs
              ? 'Suscripciones Gratis de Amazon y Regalos al Instante'
              : 'Free Amazon Subscriptions & Instant Digital Gifts'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
            {isEs
              ? 'Activa pruebas gratuitas oficiales sin permanencia o crea listas de regalo sin duplicados en menos de 1 minuto.'
              : 'Activate official commitment-free trials or free gift registries in under 1 minute.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {showCategoryFilter && (
            <div className="inline-flex items-center p-1 rounded-xl bg-white border border-slate-200 shadow-2xs text-xs">
              {(
                [
                  { id: 'all', labelEs: `Todas (${bountyIds.length})`, labelEn: `All (${bountyIds.length})` },
                  { id: 'trial', labelEs: 'Pruebas Gratis (30–90 días)', labelEn: 'Free Trials' },
                  { id: 'registry', labelEs: 'Listas Gratis', labelEn: 'Free Registries' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterCat(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                    filterCat === tab.id
                      ? 'bg-[#131921] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isEs ? tab.labelEs : tab.labelEn}
                </button>
              ))}
            </div>
          )}

          {showGuideLink && isEs && (
            <Link
              href="/regalos-ultimo-minuto"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#131921] hover:bg-slate-800 text-white text-xs font-black shadow-xs transition-colors whitespace-nowrap"
            >
              <span>Ver las 8 suscripciones gratis</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {/* Luxury Studio Photo Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {visibleIds.map((id) => {
          const item = AMAZON_BOUNTIES[id];
          const uiStyle = ACCENT_UI[item.accent];
          const url = getBountyUrl(id, amazonRegion);
          const title = isEs ? item.titleEs : item.titleEn;
          const brandTag = isEs ? item.brandTagEs : item.brandTagEn;
          const pillTag = isEs ? item.pillTagEs : item.pillTagEn;
          const trial = isEs ? item.trialEs : item.trialEn;
          const bullets = isEs ? item.bulletsEs : item.bulletsEn;
          const cta = isEs ? item.ctaEs : item.ctaEn;

          return (
            <article
              key={id}
              className={`group flex flex-col overflow-hidden rounded-2xl bg-white border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${uiStyle.ring}`}
            >
              {/* Full-bleed 16:9 Studio Cover Visual */}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() =>
                  trackBountyClick({
                    bountyId: item.id,
                    bountyTitle: title,
                    region: amazonRegion,
                    placement: `${placement}_image`,
                    destinationUrl: url,
                  })
                }
                className="relative block aspect-[16/9] w-full overflow-hidden bg-slate-950"
              >
                <img
                  src={item.imageUrl}
                  alt={title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {/* Bottom & top subtle dark scrims for razor-sharp badge legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-slate-950/45" />

                {/* Top Row: Brand Category + Top Pick Badge */}
                <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/70 backdrop-blur-md border border-white/15 text-[10px] font-extrabold tracking-wider text-white uppercase">
                    <span className={`w-4 h-4 rounded flex items-center justify-center ${uiStyle.iconBadge}`}>
                      <BountyIcon id={id} className="w-2.5 h-2.5" />
                    </span>
                    <span>{brandTag}</span>
                  </span>

                  {item.id === 'audible' && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#ffd814] text-slate-950 text-[10px] font-black uppercase tracking-wide shadow-md">
                      {isEs ? 'TOP #1' : '#1 PICK'}
                    </span>
                  )}
                </div>

                {/* Bottom Overlay: Unmistakable Offer Pill */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-black tracking-wide shadow-md ${uiStyle.pill}`}
                  >
                    {pillTag}
                  </span>
                </div>
              </a>

              {/* Crisp Scannable Card Body */}
              <div className="flex-1 flex flex-col justify-between p-4 sm:p-5">
                <div className="space-y-3">
                  <div>
                    <h3 className="text-base sm:text-[17px] font-black text-slate-900 leading-tight group-hover:text-indigo-900 transition-colors">
                      {title}
                    </h3>
                    <p className={`text-xs font-extrabold mt-1 ${uiStyle.trialText}`}>
                      {trial}
                    </p>
                  </div>

                  <ul className="space-y-1.5">
                    {bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-600 leading-snug">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${uiStyle.check}`}
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    onClick={() =>
                      trackBountyClick({
                        bountyId: item.id,
                        bountyTitle: title,
                        region: amazonRegion,
                        placement,
                        destinationUrl: url,
                      })
                    }
                    className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-black shadow-sm transition-all ${uiStyle.button}`}
                  >
                    <span>{cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                  <p className="flex items-center justify-center gap-1 text-[10.5px] font-semibold text-slate-500">
                    <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>
                      {isEs ? 'Oficial Amazon · Cancela en 1 clic' : 'Official Amazon · 1-click cancel'}
                    </span>
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Extra quick pills strip on Home */}
      {!compact && !showCategoryFilter && (
        <div className="mt-5 rounded-2xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-slate-700">
              {isEs ? 'Más programas gratis en Amazon:' : 'More free Amazon perks:'}
            </span>
            {(['student', 'wedding', 'babyRegistry', 'channels'] as AmazonBountyId[]).map((extraId) => {
              const extra = AMAZON_BOUNTIES[extraId];
              const extraUrl = getBountyUrl(extraId, amazonRegion);
              const extraTitle = isEs ? extra.titleEs : extra.titleEn;
              return (
                <a
                  key={extraId}
                  href={extraUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() =>
                    trackBountyClick({
                      bountyId: extra.id,
                      bountyTitle: extraTitle,
                      region: amazonRegion,
                      placement: `${placement}_extra_pill`,
                      destinationUrl: extraUrl,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-[#131921] hover:text-white text-slate-800 font-bold transition-colors"
                >
                  <BountyIcon id={extraId} className="w-3.5 h-3.5" />
                  <span>{extraTitle}</span>
                </a>
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500">
            {isEs
              ? 'Enlaces de afiliado verificados · Sujeto a elegibilidad de Amazon.'
              : 'Verified affiliate links · Subject to Amazon eligibility.'}
          </span>
        </div>
      )}
    </section>
  );
}
