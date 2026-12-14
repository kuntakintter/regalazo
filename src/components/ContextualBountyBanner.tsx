'use client';

import React from 'react';
import {
  Baby,
  Headphones,
  BookOpen,
  Music,
  GraduationCap,
  Heart,
  Truck,
  Tv,
  ArrowRight,
} from 'lucide-react';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { AMAZON_BOUNTIES, AmazonBountyId, getBountyUrl } from '@/lib/amazonBounties';
import { trackBountyClick } from '@/lib/analytics';

export type ContextualBountyVariant =
  | 'baby'
  | 'student'
  | 'teen'
  | 'wedding'
  | 'adults'
  | 'office';

interface ContextualBountyBannerProps {
  variant: ContextualBountyVariant;
  placement: string;
}

interface VariantConfig {
  primaryId: AmazonBountyId;
  secondaryId?: AmazonBountyId;
  eyebrowEs: string;
  eyebrowEn: string;
  headingEs: string;
  headingEn: string;
  bodyEs: string;
  bodyEn: string;
  containerClass: string;
  iconBgClass: string;
  eyebrowClass: string;
  primaryBtnClass: string;
}

const VARIANT_MAP: Record<ContextualBountyVariant, VariantConfig> = {
  baby: {
    primaryId: 'babyRegistry',
    secondaryId: 'prime',
    eyebrowEs: 'Truco gratis para futuros papás y familiares',
    eyebrowEn: 'Free perk for expecting parents & family',
    headingEs: 'Crea gratis la Lista de Nacimiento en Amazon (hasta 15% dto. de bienvenida)',
    headingEn: 'Create a Free Amazon Baby Registry (Up to 15% Completion Discount)',
    bodyEs:
      'Reúne todos los regalos del bebé en un único enlace compartible para evitar duplicados y acceder al descuento de bienvenida en productos seleccionados.',
    bodyEn:
      'Share your baby gift list in one link to avoid duplicates and unlock up to 15% off eligible essentials.',
    containerClass: 'border-pink-200 bg-gradient-to-r from-[#fdf6f7] via-rose-50/70 to-white',
    iconBgClass: 'bg-pink-600 text-white',
    eyebrowClass: 'text-pink-700',
    primaryBtnClass: 'bg-pink-600 hover:bg-pink-700 text-white',
  },
  student: {
    primaryId: 'student',
    secondaryId: 'music',
    eyebrowEs: 'Ventaja exclusiva para 18–24 años y universitarios',
    eyebrowEn: 'Exclusive perk for students & ages 18–24',
    headingEs: 'Activa 90 días gratis de Prime Student + 50% de descuento anual',
    headingEn: 'Activate Prime Student Free Trial + 50% Off Annual Membership',
    bodyEs:
      'Envíos gratis en 24 h para regalos y compras de clase, Prime Video incluido y acceso a música sin anuncios con prueba gratuita.',
    bodyEn:
      'Fast free shipping, Prime Video streaming, and student-only deals at half the standard Prime rate.',
    containerClass: 'border-violet-200 bg-gradient-to-r from-violet-50/80 via-indigo-50/50 to-white',
    iconBgClass: 'bg-violet-600 text-white',
    eyebrowClass: 'text-violet-700',
    primaryBtnClass: 'bg-violet-600 hover:bg-violet-700 text-white',
  },
  teen: {
    primaryId: 'music',
    secondaryId: 'channels',
    eyebrowEs: 'Extra ideal si regalas auriculares, altavoz o móvil',
    eyebrowEn: 'Ideal bonus if gifting headphones or speakers',
    headingEs: 'Completa el regalo con 30 días gratis de Amazon Music Unlimited en HD',
    headingEn: 'Pair Your Gift with 30 Days Free of Amazon Music Unlimited HD',
    bodyEs:
      'Más de 100 millones de canciones y playlists sin anuncios desde el primer minuto, cancelable en 1 clic sin permanencia.',
    bodyEn:
      '100M ad-free songs and offline playlists ready out of the box—cancel anytime in 1 click.',
    containerClass: 'border-emerald-200 bg-gradient-to-r from-emerald-50/80 via-teal-50/50 to-white',
    iconBgClass: 'bg-emerald-600 text-white',
    eyebrowClass: 'text-emerald-800',
    primaryBtnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  wedding: {
    primaryId: 'wedding',
    secondaryId: 'audible',
    eyebrowEs: 'Para parejas, aniversarios y planes juntos',
    eyebrowEn: 'For couples, weddings & anniversaries',
    headingEs: 'Crea gratis vuestra Lista de Bodas en Amazon o prueba Audible 30 días gratis',
    headingEn: 'Create a Free Amazon Wedding Registry or Try Audible Free for 30 Days',
    bodyEs:
      'Organiza regalos en pareja sin duplicados con un enlace fácil de compartir, o disfruta gratis de miles de audiolibros en vuestros viajes.',
    bodyEn:
      'Organize couple gifts in one easy link, or enjoy thousands of audiobooks together free for 30 days.',
    containerClass: 'border-rose-200 bg-gradient-to-r from-rose-50/80 via-amber-50/40 to-white',
    iconBgClass: 'bg-rose-600 text-white',
    eyebrowClass: 'text-rose-700',
    primaryBtnClass: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
  adults: {
    primaryId: 'audible',
    secondaryId: 'kindle',
    eyebrowEs: 'Extra perfecto para quien ya tiene de todo',
    eyebrowEn: 'Zero-clutter gift for someone who has everything',
    headingEs: 'Completa tu regalo con 30 días gratis de Audible o Kindle Unlimited',
    headingEn: 'Add 30 Days Free of Audible Audiobooks or Kindle Unlimited',
    bodyEs:
      'Miles de novelas, podcasts y libros digitales al instante para escuchar paseando o en el coche. Los clientes Prime disfrutan de 3 meses gratis en Audible.',
    bodyEn:
      'Instant access to thousands of audiobooks and eBooks on any phone or Kindle—cancel anytime.',
    containerClass: 'border-amber-200 bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-white',
    iconBgClass: 'bg-[#f7991c] text-white',
    eyebrowClass: 'text-amber-800',
    primaryBtnClass: 'bg-[#131921] hover:bg-slate-800 text-white',
  },
  office: {
    primaryId: 'audible',
    secondaryId: 'prime',
    eyebrowEs: '¿Regalo de última hora o entrega para mañana?',
    eyebrowEn: 'Last-minute gift or need delivery tomorrow?',
    headingEs: 'Activa Amazon Prime 30 días gratis (envío 24 h) o prueba Audible sin coste',
    headingEn: 'Get 1-Day Delivery Free with Prime or Try Audible Free Today',
    bodyEs:
      'Llega a tiempo a tu Amigo Invisible o entrega de regalos con envíos rápidos gratuitos, o regala acceso inmediato a +90.000 audiolibros.',
    bodyEn:
      'Arrive on time for Secret Santa or office gifts with free fast shipping, or unlock instant audiobooks.',
    containerClass: 'border-sky-200 bg-gradient-to-r from-sky-50/80 via-indigo-50/40 to-white',
    iconBgClass: 'bg-[#00a8e1] text-white',
    eyebrowClass: 'text-sky-800',
    primaryBtnClass: 'bg-[#131921] hover:bg-slate-800 text-white',
  },
};

function VariantIcon({ id }: { id: AmazonBountyId }) {
  switch (id) {
    case 'babyRegistry':
      return <Baby className="w-5 h-5" aria-hidden="true" />;
    case 'student':
      return <GraduationCap className="w-5 h-5" aria-hidden="true" />;
    case 'music':
      return <Music className="w-5 h-5" aria-hidden="true" />;
    case 'wedding':
      return <Heart className="w-5 h-5" aria-hidden="true" />;
    case 'kindle':
      return <BookOpen className="w-5 h-5" aria-hidden="true" />;
    case 'channels':
    case 'primeVideo':
      return <Tv className="w-5 h-5" aria-hidden="true" />;
    case 'prime':
      return <Truck className="w-5 h-5" aria-hidden="true" />;
    default:
      return <Headphones className="w-5 h-5" aria-hidden="true" />;
  }
}

export default function ContextualBountyBanner({
  variant,
  placement,
}: ContextualBountyBannerProps) {
  const { localeKey, amazonRegion } = useActiveLocale();
  const isEs = localeKey === 'es' || localeKey === 'es-us';
  const cfg = VARIANT_MAP[variant];

  const primary = AMAZON_BOUNTIES[cfg.primaryId];
  const primaryUrl = getBountyUrl(cfg.primaryId, amazonRegion);

  const secondary = cfg.secondaryId ? AMAZON_BOUNTIES[cfg.secondaryId] : null;
  const secondaryUrl = cfg.secondaryId ? getBountyUrl(cfg.secondaryId, amazonRegion) : '';

  return (
    <aside
      aria-label={isEs ? cfg.headingEs : cfg.headingEn}
      className={`mb-8 rounded-2xl border p-4 sm:p-5 shadow-xs ${cfg.containerClass}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${cfg.iconBgClass}`}
          >
            <VariantIcon id={cfg.primaryId} />
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold uppercase tracking-wider ${cfg.eyebrowClass}`}>
              {isEs ? cfg.eyebrowEs : cfg.eyebrowEn}
            </p>
            <h2 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
              {isEs ? cfg.headingEs : cfg.headingEn}
            </h2>
            <p className="text-xs text-slate-700 leading-relaxed max-w-2xl">
              {isEs ? cfg.bodyEs : cfg.bodyEn}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={primaryUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() =>
              trackBountyClick({
                bountyId: primary.id,
                bountyTitle: isEs ? primary.titleEs : primary.titleEn,
                region: amazonRegion,
                placement,
                destinationUrl: primaryUrl,
              })
            }
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black transition-colors whitespace-nowrap ${cfg.primaryBtnClass}`}
          >
            <span>{isEs ? primary.ctaEs : primary.ctaEn}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          {secondary && (
            <a
              href={secondaryUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() =>
                trackBountyClick({
                  bountyId: secondary.id,
                  bountyTitle: isEs ? secondary.titleEs : secondary.titleEn,
                  region: amazonRegion,
                  placement: `${placement}_secondary`,
                  destinationUrl: secondaryUrl,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <span>{isEs ? secondary.ctaEs : secondary.ctaEn}</span>
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
