'use client';

import React from 'react';
import Image from 'next/image';
import { ChristmasToy } from '@/data/cartaNavidadToys';
import { WiseKingInfo } from '@/components/ReyesMagosRankingSelector';

interface PrintableRoyalLetterProps {
  isReyes: boolean;
  localeKey: string;
  chosenKingInfo: WiseKingInfo | null;
  letterHeading: string;
  salutation: string;
  renderedIntro: string;
  extraNote: string;
  letterExtraNoteHeading: string;
  letterClosing: string;
  letterSignedBy: string;
  signedName: string;
  letterWishesHeading: string;
  selectedToys: ChristmasToy[];
  failedImgIds: Record<string, boolean>;
  onImageError: (id: string) => void;
}

function CornerFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`w-9 h-9 sm:w-11 sm:h-11 print:w-10 print:h-10 pointer-events-none select-none ${className}`}
    >
      <path
        d="M4 38V10C4 6.686 6.686 4 10 4H38"
        stroke="#b45309"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 32V13C9 10.791 10.791 9 13 9H32"
        stroke="#991b1b"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M15 15L16.5 18.5L20 20L16.5 21.5L15 25L13.5 21.5L10 20L13.5 18.5L15 15Z"
        fill="#d97706"
      />
    </svg>
  );
}

function BethlehemStar({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z"
        fill="#d97706"
        stroke="#92400e"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function RoyalPostmarkStamp({ isReyes }: { isReyes: boolean }) {
  const topLine = isReyes ? 'CORREO REAL' : 'POLO NORTE';
  const bottomLine = isReyes ? 'DE ORIENTE' : 'EXPRESS';
  const dateLine = isReyes ? '5 ENERO' : '24 DIC';

  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="w-16 h-16 sm:w-22 sm:h-22 print:w-20 print:h-20 pointer-events-none select-none -rotate-12 opacity-90"
    >
      {/* Double postmark rings */}
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="#fef3c7"
        fillOpacity="0.45"
        stroke="#991b1b"
        strokeWidth="2.6"
        strokeDasharray="5 2.5"
      />
      <circle cx="60" cy="60" r="46" fill="none" stroke="#991b1b" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="32" fill="none" stroke="#b45309" strokeWidth="1" />

      {/* Center Bethlehem star */}
      <path
        d="M60 44L62.6 53.4L72 56L62.6 58.6L60 68L57.4 58.6L48 56L57.4 53.4L60 44Z"
        fill="#b45309"
      />

      {/* Stamp text */}
      <text
        x="60"
        y="34"
        textAnchor="middle"
        fill="#991b1b"
        fontSize="9.2"
        fontWeight="900"
        fontFamily="serif"
        letterSpacing="0.8"
      >
        {topLine}
      </text>
      <text
        x="60"
        y="83"
        textAnchor="middle"
        fill="#991b1b"
        fontSize="8.8"
        fontWeight="900"
        fontFamily="serif"
        letterSpacing="0.8"
      >
        {bottomLine}
      </text>
      <text
        x="60"
        y="96"
        textAnchor="middle"
        fill="#92400e"
        fontSize="8"
        fontWeight="800"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        ★ {dateLine} ★
      </text>
    </svg>
  );
}

function RoyalWaxSeal({ isReyes }: { isReyes: boolean }) {
  return (
    <svg
      viewBox="0 0 88 88"
      aria-hidden="true"
      className="w-14 h-14 sm:w-16 sm:h-16 print:w-15 print:h-15 shrink-0 select-none"
    >
      {/* Scalloped crimson wax silhouette */}
      <path
        d="M44 4 C51 4,55 9,61 10 C67 11,72 16,75 22 C78 28,83 33,83 40 C83 47,79 53,77 59 C75 65,71 72,65 75 C59 78,52 83,44 83 C36 83,30 78,24 75 C18 72,13 66,11 59 C9 53,5 47,5 40 C5 33,10 28,13 22 C16 16,21 11,27 10 C33 9,37 4,44 4 Z"
        fill="#991b1b"
        stroke="#7f1d1d"
        strokeWidth="2"
      />
      <circle
        cx="44"
        cy="44"
        r="28"
        fill="#b91c1c"
        stroke="#fbbf24"
        strokeWidth="1.8"
        strokeDasharray="3 2"
      />
      {isReyes ? (
        /* Golden Royal Crown */
        <path
          d="M27 52 L25 35 L35 42 L44 30 L53 42 L63 35 L61 52 Z M27 55 H61 V58 H27 Z"
          fill="#fcd34d"
          stroke="#78350f"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      ) : (
        /* Golden North Pole Star */
        <path
          d="M44 26 L48 39 L61 44 L48 49 L44 62 L40 49 L27 44 L40 39 Z"
          fill="#fcd34d"
          stroke="#78350f"
          strokeWidth="1"
        />
      )}
    </svg>
  );
}

export default function PrintableRoyalLetter({
  isReyes,
  localeKey,
  chosenKingInfo,
  letterHeading,
  salutation,
  renderedIntro,
  extraNote,
  letterExtraNoteHeading,
  letterClosing,
  letterSignedBy,
  signedName,
  letterWishesHeading,
  selectedToys,
  failedImgIds,
  onImageError,
}: PrintableRoyalLetterProps) {
  return (
    <div className="printable-royal-letter air-mail-envelope p-2.5 sm:p-3.5 print:p-2 rounded-3xl sm:rounded-4xl print:rounded-2xl shadow-2xl print:shadow-none">
      {/* Warm ivory royal parchment sheet */}
      <section className="bg-[#fdf8ec] text-slate-900 rounded-2xl sm:rounded-3xl print:rounded-xl p-2.5 sm:p-4 print:p-2.5 relative overflow-hidden">
        {/* Outer double golden border */}
        <div className="border-[3px] border-double border-amber-600/90 rounded-xl sm:rounded-2xl print:rounded-xl p-1">
          {/* Inner thin crimson royal frame */}
          <div className="border border-red-800/40 rounded-lg sm:rounded-xl print:rounded-lg px-4 py-5 sm:px-8 sm:py-7 print:px-6 print:py-5 relative">
            {/* 4 Ornate Golden Corner Flourishes */}
            <CornerFlourish className="absolute top-1.5 left-1.5" />
            <CornerFlourish className="absolute top-1.5 right-1.5 scale-x-[-1]" />
            <CornerFlourish className="absolute bottom-1.5 left-1.5 scale-y-[-1]" />
            <CornerFlourish className="absolute bottom-1.5 right-1.5 scale-[-1]" />

            {/* Top-left Bethlehem Star cluster */}
            <div
              className="hidden sm:flex print:flex items-start gap-1 absolute top-5 left-6 pointer-events-none select-none"
              aria-hidden="true"
            >
              <BethlehemStar className="w-6 h-6" />
              <BethlehemStar className="w-3.5 h-3.5 mt-3 opacity-85" />
              <BethlehemStar className="w-2.5 h-2.5 mt-0.5 opacity-75" />
            </div>

            {/* Top-right Official Royal Postmark Stamp */}
            <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-5 print:top-3 print:right-4">
              <RoyalPostmarkStamp isReyes={isReyes} />
            </div>

            <div className="max-w-2xl mx-auto text-center space-y-4 print:space-y-3.5 relative z-10">
              {/* Hero Colorful Illustration (ALWAYS prints!) */}
              <div className="pt-1 flex justify-center">
                {isReyes ? (
                  chosenKingInfo ? (
                    <img
                      src={chosenKingInfo.bodyAvatar}
                      alt={`Rey Mago ${chosenKingInfo.name}`}
                      width={320}
                      height={478}
                      className="h-28 sm:h-32 print:h-28 w-auto object-contain drop-shadow-[0_6px_12px_rgba(120,53,15,0.22)] print:drop-shadow-none"
                    />
                  ) : (
                    <img
                      src="/images/cast-reyes-magos.png"
                      alt="Sus Majestades Melchor, Gaspar y Baltasar"
                      width={960}
                      height={478}
                      className="h-24 sm:h-28 print:h-24 w-auto object-contain drop-shadow-[0_6px_12px_rgba(120,53,15,0.2)] print:drop-shadow-none"
                    />
                  )
                ) : (
                  <img
                    src="/images/cast-papa-noel-rodolfo.webp"
                    alt="Papá Noel y Rodolfo"
                    width={320}
                    height={320}
                    className="h-24 sm:h-28 print:h-24 w-auto object-contain drop-shadow-[0_6px_12px_rgba(120,53,15,0.2)] print:drop-shadow-none"
                  />
                )}
              </div>

              {/* Official Royal Crest Ribbon & Calligraphic Salutation */}
              <div className="space-y-2">
                <div className="inline-flex items-center justify-center gap-2 px-4 py-1 rounded-full bg-amber-100/95 border-2 border-red-800/85 text-red-950 shadow-2xs">
                  <BethlehemStar className="w-3 h-3 shrink-0" />
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.12em] font-sans">
                    {letterHeading}
                  </span>
                  <BethlehemStar className="w-3 h-3 shrink-0" />
                </div>

                <h2 className="text-2xl sm:text-4xl print:text-3xl font-black text-red-950 font-serif tracking-tight leading-tight">
                  {salutation}
                </h2>

                {/* Golden Ornamental Star Divider */}
                <div className="flex items-center justify-center gap-2.5 pt-0.5" aria-hidden="true">
                  <span className="h-[1.5px] w-16 sm:w-24 bg-amber-500/80 rounded-full" />
                  <BethlehemStar className="w-4 h-4" />
                  <span className="h-[1.5px] w-16 sm:w-24 bg-amber-500/80 rounded-full" />
                </div>
              </div>

              {/* Ruled Parchment Letter Body + Wax Seal Signature */}
              <div className="royal-ruled-body bg-[#fffdf7] rounded-xl p-5 sm:p-6 print:p-5 border-2 border-amber-400/80 text-left text-sm sm:text-base print:text-[15px] text-slate-900 leading-[1.9] space-y-3 font-serif shadow-inner print:shadow-none">
                <p>{renderedIntro}</p>

                {extraNote.trim() && (
                  <div className="pt-1 border-l-4 border-amber-500 pl-3.5 bg-amber-50/60 py-2 rounded-r-lg">
                    <p className="text-[11px] font-sans font-extrabold uppercase tracking-wider text-red-900">
                      {letterExtraNoteHeading}
                    </p>
                    <p className="italic text-slate-800 mt-0.5">{extraNote}</p>
                  </div>
                )}

                <p className="font-bold text-red-900 pt-1">{letterClosing}</p>

                {/* Signature row with authentic crimson & gold wax seal */}
                <div className="pt-2 flex items-center justify-between gap-4 border-t border-dashed border-amber-300">
                  <div className="flex items-center gap-2.5">
                    <RoyalWaxSeal isReyes={isReyes} />
                    <span className="text-[10px] sm:text-[11px] font-sans font-extrabold uppercase tracking-widest text-red-900/80 leading-tight">
                      {isReyes ? (
                        <>
                          Sello Real
                          <br />
                          de Oriente
                        </>
                      ) : (
                        <>
                          Sello Oficial
                          <br />
                          Polo Norte
                        </>
                      )}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="block text-[11px] font-sans font-semibold text-slate-600">
                      {letterSignedBy}
                    </span>
                    <span className="inline-block text-xl sm:text-2xl font-black italic text-red-950 font-serif border-b-2 border-dotted border-amber-600 px-2 pb-0.5 min-w-[110px] text-center">
                      {signedName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Illustrated Wishes List */}
              <div className="pt-1 text-left print:break-inside-avoid">
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="h-px flex-1 bg-amber-500/70" aria-hidden="true" />
                  <h3 className="text-[11px] sm:text-xs font-sans font-black uppercase tracking-[0.12em] text-red-950 flex items-center gap-1.5 shrink-0">
                    <BethlehemStar className="w-3 h-3" />
                    <span>{letterWishesHeading}</span>
                    <BethlehemStar className="w-3 h-3" />
                  </h3>
                  <span className="h-px flex-1 bg-amber-500/70" aria-hidden="true" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 print:gap-2">
                  {selectedToys.map((t, idx) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-2.5 bg-white p-2 print:p-2 rounded-xl border-[1.5px] border-amber-400/80 shadow-2xs print:shadow-none print:break-inside-avoid"
                    >
                      <div className="relative w-12 h-12 print:w-11 print:h-11 rounded-lg overflow-hidden shrink-0 bg-amber-50/50 border border-amber-200/70 flex items-center justify-center">
                        {!failedImgIds[t.id] ? (
                          <Image
                            src={t.imageUrl}
                            alt={t.shortTitle}
                            fill
                            unoptimized
                            onError={() => onImageError(t.id)}
                            className="object-contain p-1"
                            sizes="48px"
                          />
                        ) : (
                          <span className="text-lg" aria-hidden="true">
                            🎁
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-amber-100 border border-red-800/70 text-red-900 text-[10px] font-sans font-black leading-none mb-1">
                          {localeKey.startsWith('en') && !isReyes ? `Wish #${idx + 1}` : `Deseo #${idx + 1}`}
                        </span>
                        <p className="text-xs font-sans font-bold text-slate-900 leading-snug line-clamp-2">
                          {t.shortTitle}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Printable Brand Footer */}
              <div className="pt-3 mt-1 border-t-2 border-amber-400/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left print:flex-row print:text-left print:break-inside-avoid">
                <img
                  src="/logo-header.webp"
                  alt="UnBuenRegalo.es"
                  width={132}
                  height={45}
                  className="h-9 sm:h-10 print:h-9 w-auto object-contain shrink-0"
                />
                <div className="font-sans text-[11px] leading-snug text-slate-700 sm:text-right print:text-right">
                  <p className="font-extrabold text-red-950">
                    {isReyes
                      ? 'Carta oficial a los Reyes Magos · 100% Gratis'
                      : localeKey.startsWith('en')
                      ? 'Official Letter to Santa · 100% Free'
                      : 'Carta oficial a Papá Noel · 100% Gratis'}
                  </p>
                  <p className="font-bold text-red-800">
                    {isReyes
                      ? 'unbuenregalo.es/carta-reyes-magos'
                      : 'unbuenregalo.es/carta-papa-noel'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
