'use client';

import React from 'react';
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
    card: 'border-amber-300 bg-gradient-to-b from-amber-50/75 to-white ring-1 ring-amber-200/70',
    iconBox: 'bg-[#f7991c] text-white',
    trial: 'text-amber-800',
    button: 'bg-[#131921] hover:bg-slate-800 text-white',
    badge: 'bg-amber-500 text-white',
  },
  sky: {
    card: 'border-slate-200 bg-gradient-to-b from-sky-50/70 to-white',
    iconBox: 'bg-[#00a8e1] text-white',
    trial: 'text-sky-800',
    button: 'bg-[#00a8e1] hover:bg-sky-600 text-white',
    badge: 'bg-sky-600 text-white',
  },
  indigo: {
    card: 'border-slate-200 bg-gradient-to-b from-indigo-50/60 to-white',
    iconBox: 'bg-indigo-600 text-white',
    trial: 'text-indigo-800',
    button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    badge: 'bg-indigo-600 text-white',
  },
  emerald: {
    card: 'border-slate-200 bg-gradient-to-b from-emerald-50/65 to-white',
    iconBox: 'bg-emerald-600 text-white',
    trial: 'text-emerald-800',
    button: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    badge: 'bg-emerald-600 text-white',
  },
  violet: {
    card: 'border-slate-200 bg-gradient-to-b from-violet-50/65 to-white',
    iconBox: 'bg-violet-600 text-white',
    trial: 'text-violet-800',
    button: 'bg-violet-600 hover:bg-violet-700 text-white',
    badge: 'bg-violet-600 text-white',
  },
  rose: {
    card: 'border-rose-200 bg-gradient-to-b from-rose-50/70 to-white',
    iconBox: 'bg-rose-600 text-white',
    trial: 'text-rose-800',
    button: 'bg-rose-600 hover:bg-rose-700 text-white',
    badge: 'bg-rose-600 text-white',
  },
  slate: {
    card: 'border-slate-200 bg-gradient-to-b from-slate-100/80 to-white',
    iconBox: 'bg-slate-800 text-white',
    trial: 'text-slate-800',
    button: 'bg-slate-800 hover:bg-slate-950 text-white',
    badge: 'bg-slate-800 text-white',
  },
};

export default function AmazonBountiesSection({
  placement = 'bounties_section',
  bountyIds = CORE_FEATURED_BOUNTY_IDS,
  compact = false,
  showGuideLink = true,
}: AmazonBountiesSectionProps) {
  const { localeKey, amazonRegion } = useActiveLocale();
  const isEs = localeKey === 'es' || localeKey === 'es-us';

  return (
    <section
      aria-label={
        isEs
          ? 'Regalos digitales de último minuto y pruebas gratis de Amazon'
          : 'Last-minute digital gifts and free Amazon trials'
      }
      className={`rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-xs ${
        compact ? 'p-4 sm:p-6 mb-8' : 'p-5 sm:p-7 mb-10'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-full mb-2">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isEs ? 'Entrega instantánea · Pruebas gratis 0 €' : 'Instant Delivery · $0 Free Trials'}
            </span>
          </span>
          <h2 className="text-lg sm:text-2xl font-black tracking-tight text-slate-900">
            {isEs
              ? 'Regalos digitales de último minuto y suscripciones gratis de Amazon'
              : 'Instant Last-Minute Digital Gifts & Free Amazon Trials'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
            {isEs
              ? 'Ideales si necesitas acertar hoy mismo sin esperar paquetes o recibir tus regalos de Navidad y Reyes en 24 h. Sin permanencia y cancelables en 1 clic.'
              : 'Perfect when you need a zero-wait gift today or 1-day holiday shipping. Cancel anytime with no commitment.'}
          </p>
        </div>

        {showGuideLink && isEs && (
          <Link
            href="/regalos-ultimo-minuto"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700 hover:text-indigo-900 hover:underline whitespace-nowrap self-start sm:self-end py-1"
          >
            <span>Ver guía completa último minuto</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {bountyIds.map((id) => {
          const item = AMAZON_BOUNTIES[id];
          const uiStyle = ACCENT_UI[item.accent];
          const url = getBountyUrl(id, amazonRegion);
          const title = isEs ? item.titleEs : item.titleEn;
          const trial = isEs ? item.trialEs : item.trialEn;
          const desc = isEs ? item.shortDescEs : item.shortDescEn;
          const cta = isEs ? item.ctaEs : item.ctaEn;
          const badge = isEs ? item.badgeEs : item.badgeEn;

          return (
            <article
              key={id}
              className={`relative flex flex-col justify-between rounded-2xl border p-4 transition-shadow hover:shadow-md ${uiStyle.card}`}
            >
              {item.id === 'audible' && (
                <span
                  className={`absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wide shadow-xs ${uiStyle.badge}`}
                >
                  {isEs ? 'Más popular' : 'Top pick'}
                </span>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-xs shrink-0 ${uiStyle.iconBox}`}
                  >
                    <BountyIcon id={id} className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 text-right leading-tight">
                    {badge}
                  </span>
                </div>

                <h3 className="font-black text-slate-900 text-sm sm:text-[15px] leading-snug pt-0.5">
                  {title}
                </h3>

                <p className={`text-xs font-extrabold ${uiStyle.trial}`}>{trial}</p>

                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>

              <div className="pt-3.5 mt-3.5 border-t border-slate-200/70">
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
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-colors ${uiStyle.button}`}
                >
                  <span>{cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Extra free Amazon gift registries & perks quick links */}
      {!compact && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-500">
              {isEs ? 'También gratis en Amazon:' : 'Also free on Amazon:'}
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-colors"
                >
                  <BountyIcon id={extraId} className="w-3.5 h-3.5 text-slate-600" />
                  <span>{extraTitle}</span>
                </a>
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500">
            {isEs
              ? 'Enlaces de afiliado · Sujeto a condiciones de prueba para clientes elegibles de Amazon.'
              : 'Affiliate links · Subject to Amazon free-trial eligibility terms.'}
          </span>
        </div>
      )}
    </section>
  );
}
