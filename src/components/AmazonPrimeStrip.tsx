'use client';

import React from 'react';
import Link from 'next/link';
import { Truck, ArrowRight } from 'lucide-react';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { AMAZON_BOUNTIES, getBountyUrl } from '@/lib/amazonBounties';
import { trackBountyClick } from '@/lib/analytics';

interface AmazonPrimeStripProps {
  placement?: string;
  showLastMinuteLink?: boolean;
}

export default function AmazonPrimeStrip({
  placement = 'top_prime_strip',
  showLastMinuteLink = true,
}: AmazonPrimeStripProps) {
  const { localeKey, amazonRegion } = useActiveLocale();
  const isEs = localeKey === 'es' || localeKey === 'es-us';
  const primeUrl = getBountyUrl('prime', amazonRegion);
  const prime = AMAZON_BOUNTIES.prime;

  return (
    <div className="w-full bg-gradient-to-r from-[#0f2942] via-[#153e63] to-[#0f2942] text-white border-b border-sky-400/20">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#00a8e1] text-white font-black uppercase tracking-wide text-[10px] shrink-0">
            <Truck className="w-3 h-3" aria-hidden="true" />
            <span>PRIME</span>
          </span>
          <span className="text-slate-100 leading-snug">
            {isEs ? (
              <>
                <strong className="text-white">¿Tu regalo tiene que llegar mañana?</strong> Activa Amazon Prime{' '}
                <strong className="text-[#ffd814]">30 días gratis</strong> con envío rápido en 24 h sin permanencia.
              </>
            ) : (
              <>
                <strong className="text-white">Need your gift delivered tomorrow?</strong> Try Amazon Prime{' '}
                <strong className="text-[#ffd814]">FREE for 30 days</strong> with fast delivery &amp; 1-click cancel.
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={primeUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() =>
              trackBountyClick({
                bountyId: prime.id,
                bountyTitle: isEs ? prime.titleEs : prime.titleEn,
                region: amazonRegion,
                placement,
                destinationUrl: primeUrl,
              })
            }
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-black text-xs transition-colors whitespace-nowrap"
          >
            <span>{isEs ? 'Probar 30 días gratis' : 'Start 30-day free trial'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          {showLastMinuteLink && isEs && (
            <Link
              href="/regalos-ultimo-minuto"
              className="hidden md:inline-flex items-center text-[11px] font-bold text-sky-200 hover:text-white underline underline-offset-2 whitespace-nowrap"
            >
              Más regalos al instante
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
