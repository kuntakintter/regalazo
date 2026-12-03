'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Check, Trophy } from 'lucide-react';

export type KingId = 'melchor' | 'gaspar' | 'baltasar';

export interface WiseKingInfo {
  id: KingId;
  name: string;
  avatar: string;
  bodyAvatar: string;
  barColor: string;
  darkBarColor: string;
  idleBorder: string;
  selectedStyle: string;
  darkIdleCard: string;
  darkSelectedCard: string;
}

export const WISE_KINGS: readonly WiseKingInfo[] = [
  {
    id: 'melchor',
    name: 'Melchor',
    avatar: '/images/rey-melchor.png',
    bodyAvatar: '/images/rey-melchor-body.webp',
    barColor: 'bg-sky-600',
    darkBarColor: 'bg-sky-400',
    idleBorder: 'border-red-200 hover:border-sky-400 bg-white/85',
    selectedStyle: 'border-sky-600 bg-sky-50/90 ring-2 ring-sky-400/50 shadow-sm',
    darkIdleCard: 'border-white/15 bg-slate-900/75 group-hover:border-sky-400/70',
    darkSelectedCard: 'border-amber-400 bg-sky-950/90 ring-2 ring-amber-400/60 shadow-lg',
  },
  {
    id: 'gaspar',
    name: 'Gaspar',
    avatar: '/images/rey-gaspar.png',
    bodyAvatar: '/images/rey-gaspar-body.webp',
    barColor: 'bg-emerald-600',
    darkBarColor: 'bg-emerald-400',
    idleBorder: 'border-red-200 hover:border-emerald-400 bg-white/85',
    selectedStyle: 'border-emerald-600 bg-emerald-50/90 ring-2 ring-emerald-400/50 shadow-sm',
    darkIdleCard: 'border-white/15 bg-slate-900/75 group-hover:border-emerald-400/70',
    darkSelectedCard: 'border-amber-400 bg-emerald-950/90 ring-2 ring-amber-400/60 shadow-lg',
  },
  {
    id: 'baltasar',
    name: 'Baltasar',
    avatar: '/images/rey-baltasar.png',
    bodyAvatar: '/images/rey-baltasar-body.webp',
    barColor: 'bg-purple-600',
    darkBarColor: 'bg-purple-400',
    idleBorder: 'border-red-200 hover:border-purple-400 bg-white/85',
    selectedStyle: 'border-purple-600 bg-purple-50/90 ring-2 ring-purple-400/50 shadow-sm',
    darkIdleCard: 'border-white/15 bg-slate-900/75 group-hover:border-purple-400/70',
    darkSelectedCard: 'border-amber-400 bg-purple-950/90 ring-2 ring-amber-400/60 shadow-lg',
  },
] as const;

export const KING_BY_ID: Record<KingId, WiseKingInfo> = {
  melchor: WISE_KINGS[0],
  gaspar: WISE_KINGS[1],
  baltasar: WISE_KINGS[2],
};

const COOKIE_KEY = 'ubr_rey_favorito';
const LS_PICK_KEY = 'ubr_rey_favorito';
const LS_COUNTS_KEY = 'ubr_reyes_votes_cache_v1';

export interface VoteCounts {
  melchor: number;
  gaspar: number;
  baltasar: number;
}

export function isKingId(v: string | null | undefined): v is KingId {
  return v === 'melchor' || v === 'gaspar' || v === 'baltasar';
}

export function readStoredKing(): KingId | null {
  if (typeof document === 'undefined') return null;
  try {
    const cookieMatch = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${COOKIE_KEY}=`));
    const cookieVal = cookieMatch ? decodeURIComponent(cookieMatch.split('=')[1]) : null;
    if (isKingId(cookieVal)) return cookieVal;

    const lsVal = localStorage.getItem(LS_PICK_KEY);
    if (isKingId(lsVal)) return lsVal;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeStoredKing(king: KingId) {
  if (typeof document === 'undefined') return;
  try {
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(king)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    localStorage.setItem(LS_PICK_KEY, king);
  } catch {
    // ignore storage errors
  }
}

function readCachedCounts(): VoteCounts {
  if (typeof window === 'undefined') return { melchor: 0, gaspar: 0, baltasar: 0 };
  try {
    const raw = localStorage.getItem(LS_COUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VoteCounts>;
      return {
        melchor: Math.max(0, Number(parsed.melchor) || 0),
        gaspar: Math.max(0, Number(parsed.gaspar) || 0),
        baltasar: Math.max(0, Number(parsed.baltasar) || 0),
      };
    }
  } catch {
    // ignore
  }
  return { melchor: 0, gaspar: 0, baltasar: 0 };
}

function writeCachedCounts(counts: VoteCounts) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LS_COUNTS_KEY, JSON.stringify(counts));
  } catch {
    // ignore
  }
}

export function useReyesVotes(enabled: boolean, onSelectKing: (king: KingId) => void) {
  const [counts, setCounts] = useState<VoteCounts>({ melchor: 0, gaspar: 0, baltasar: 0 });
  const [votedKing, setVotedKing] = useState<KingId | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const stored = readStoredKing();
    const cached = readCachedCounts();

    if (stored) {
      setVotedKing(stored);
      if (cached[stored] === 0) {
        cached[stored] = 1;
      }
    }
    setCounts(cached);

    let active = true;
    fetch('/api/reyes-votos', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { counts?: VoteCounts; persistent?: boolean } | null) => {
        if (!active || !data?.counts) return;
        const serverCounts: VoteCounts = {
          melchor: Math.max(0, Number(data.counts.melchor) || 0),
          gaspar: Math.max(0, Number(data.counts.gaspar) || 0),
          baltasar: Math.max(0, Number(data.counts.baltasar) || 0),
        };
        const resolved: VoteCounts = data.persistent
          ? serverCounts
          : {
              melchor: Math.max(cached.melchor, serverCounts.melchor),
              gaspar: Math.max(cached.gaspar, serverCounts.gaspar),
              baltasar: Math.max(cached.baltasar, serverCounts.baltasar),
            };
        if (!data.persistent && stored && resolved[stored] === 0) {
          resolved[stored] = 1;
        }
        setCounts(resolved);
        writeCachedCounts(resolved);
      })
      .catch(() => {
        // Keep cached counts offline cleanly
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  const voteKing = useCallback(
    async (king: KingId) => {
      onSelectKing(king);
      const prevVote = votedKing;
      writeStoredKing(king);

      if (prevVote === king) return;

      setVotedKing(king);
      setCounts((prev) => {
        const optimistic: VoteCounts = {
          melchor: Math.max(
            0,
            prev.melchor + (king === 'melchor' ? 1 : 0) - (prevVote === 'melchor' ? 1 : 0)
          ),
          gaspar: Math.max(
            0,
            prev.gaspar + (king === 'gaspar' ? 1 : 0) - (prevVote === 'gaspar' ? 1 : 0)
          ),
          baltasar: Math.max(
            0,
            prev.baltasar + (king === 'baltasar' ? 1 : 0) - (prevVote === 'baltasar' ? 1 : 0)
          ),
        };
        writeCachedCounts(optimistic);
        return optimistic;
      });

      setIsVoting(true);
      try {
        const res = await fetch('/api/reyes-votos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ king, previousKing: prevVote }),
        });
        if (res.ok) {
          const data = (await res.json()) as { counts?: VoteCounts; persistent?: boolean };
          if (data?.counts) {
            const synced: VoteCounts = {
              melchor: Math.max(0, Number(data.counts.melchor) || 0),
              gaspar: Math.max(0, Number(data.counts.gaspar) || 0),
              baltasar: Math.max(0, Number(data.counts.baltasar) || 0),
            };
            if (!data.persistent && synced[king] === 0) synced[king] = 1;
            setCounts(synced);
            writeCachedCounts(synced);
          }
        }
      } catch {
        // Optimistic local state already persisted in cookie + localStorage
      } finally {
        setIsVoting(false);
      }
    },
    [onSelectKing, votedKing]
  );

  return { counts, votedKing, isVoting, voteKing };
}

interface SelectorProps {
  selectedKing: KingId | null;
  counts: VoteCounts;
  isVoting: boolean;
  onSelectKing: (king: KingId) => void;
}

/**
 * Compact selector placed directly inside the cream letter paper (works on mobile & desktop).
 */
/**
 * Mobile/Tablet selector placed directly inside the cream letter paper (hidden on desktop xl+
 * because desktop displays the full-body ReyesMagosSideVoteWidget right beside the letter).
 * Shows the 3 full-body Wise Men aligned side-by-side with "¡Vota a tu Rey preferido!" above
 * and Name + live % directly underneath each King.
 */
export default function ReyesMagosRankingSelector({
  selectedKing,
  counts,
  isVoting,
  onSelectKing,
}: SelectorProps) {
  const totalVotes = counts.melchor + counts.gaspar + counts.baltasar;
  const maxVotes = Math.max(counts.melchor, counts.gaspar, counts.baltasar);
  const selectedName = selectedKing ? KING_BY_ID[selectedKing].name : null;

  return (
    <div
      className="xl:hidden font-sans space-y-2.5 print:hidden select-none"
      aria-label="Vota a tu Rey Mago preferido"
    >
      <div className="text-center space-y-0.5">
        <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-400/70 shadow-2xs">
          <span className="text-xs font-black text-red-900 tracking-tight">
            👑 ¡Vota a tu Rey preferido!
          </span>
        </div>
        <p className="text-[11px] font-semibold text-slate-600">
          {selectedName ? (
            <>
              Carta para <strong className="text-red-800 font-black">{selectedName}</strong> · Toca otro para cambiar
            </>
          ) : (
            'Toca a tu favorito para elegirlo en la carta'
          )}
        </p>
      </div>

      {/* 3 full-body Wise Men strictly aligned in 1 horizontal row */}
      <div className="w-full grid grid-cols-3 gap-1.5 sm:gap-3 items-end">
        {WISE_KINGS.map((king) => {
          const votes = counts[king.id];
          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
          const isSelected = selectedKing === king.id;
          const isLeader = totalVotes > 0 && votes === maxVotes && votes > 0;

          return (
            <button
              key={king.id}
              type="button"
              disabled={isVoting}
              onClick={() => onSelectKing(king.id)}
              aria-pressed={isSelected}
              title={`Votar por ${king.name}`}
              className="group flex flex-col items-center text-center cursor-pointer focus:outline-none min-w-0"
            >
              {/* Full-body King */}
              <div className="relative w-full flex justify-center">
                <img
                  src={king.bodyAvatar}
                  alt={`Rey Mago ${king.name}`}
                  width={320}
                  height={478}
                  className={`w-full max-w-[82px] sm:max-w-[104px] h-auto transition-transform duration-200 group-hover:-translate-y-1 ${
                    isSelected
                      ? '-translate-y-1 drop-shadow-[0_4px_10px_rgba(217,119,6,0.45)]'
                      : 'drop-shadow-[0_6px_10px_rgba(15,23,42,0.22)]'
                  }`}
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-1 w-5 h-5 rounded-full bg-emerald-600 text-white border-2 border-white flex items-center justify-center shadow-xs"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Name + Percentage box directly below each King */}
              <div
                className={`w-full mt-1.5 rounded-xl px-1.5 py-1.5 sm:px-2 sm:py-2 border-2 transition-colors ${
                  isSelected ? king.selectedStyle : king.idleBorder
                }`}
              >
                <span className="block text-[11px] sm:text-xs font-black text-slate-900 leading-tight truncate">
                  {king.name}
                </span>

                <div className="flex items-center justify-center gap-0.5 mt-1">
                  {isLeader && (
                    <Trophy className="w-3 h-3 text-amber-600 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs sm:text-sm font-black text-red-800 tabular-nums leading-none">
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mt-1.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${king.barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SideVoteProps extends SelectorProps {
  layout?: 'sidebar' | 'mobile-card';
}

/**
 * Interactive full-body Wise Men voting widget:
 * - 'sidebar': anchored on the right side on desktop (xl+).
 * - 'mobile-card': centered festive card for mobile/tablet (< xl) below the delivered letter.
 */
export function ReyesMagosSideVoteWidget({
  selectedKing,
  counts,
  isVoting,
  onSelectKing,
  layout = 'sidebar',
}: SideVoteProps) {
  const totalVotes = counts.melchor + counts.gaspar + counts.baltasar;
  const maxVotes = Math.max(counts.melchor, counts.gaspar, counts.baltasar);
  const selectedName = selectedKing ? KING_BY_ID[selectedKing].name : null;
  const isMobileCard = layout === 'mobile-card';

  return (
    <aside
      aria-label="Vota a tu Rey Mago preferido"
      className={
        isMobileCard
          ? 'xl:hidden flex flex-col items-center w-full max-w-md mx-auto mt-6 rounded-3xl p-4 bg-white/6 border border-amber-400/35 shadow-xl print:hidden select-none'
          : 'hidden xl:flex flex-col items-center absolute right-1.5 min-[1400px]:right-2 2xl:right-7 top-[475px] 2xl:top-[465px] z-20 w-[186px] min-[1400px]:w-[235px] 2xl:w-[355px] print:hidden select-none'
      }
    >
      {/* Header right above the 3 Wise Men */}
      <div className="w-full text-center mb-2.5 px-2">
        <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/45 shadow-md">
          <span className="text-xs 2xl:text-sm font-black text-amber-200 tracking-tight">
            👑 ¡Vota a tu Rey preferido!
          </span>
        </div>
        <p className="mt-1 text-[11px] 2xl:text-xs font-semibold text-slate-200">
          {selectedName ? (
            <>
              Tu voto: <strong className="text-amber-300 font-black">{selectedName}</strong>
            </>
          ) : (
            'Haz clic sobre tu favorito'
          )}
        </p>
      </div>

      {/* 3 clickable full-body Kings with Name + % directly underneath each King */}
      <div className="w-full grid grid-cols-3 gap-1.5 2xl:gap-2.5 items-end">
        {WISE_KINGS.map((king) => {
          const votes = counts[king.id];
          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
          const isSelected = selectedKing === king.id;
          const isLeader = totalVotes > 0 && votes === maxVotes && votes > 0;

          return (
            <button
              key={king.id}
              type="button"
              disabled={isVoting}
              onClick={() => onSelectKing(king.id)}
              aria-pressed={isSelected}
              title={`Votar por ${king.name}`}
              className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
            >
              {/* Full-body King */}
              <div className="relative w-full flex justify-center">
                <img
                  src={king.bodyAvatar}
                  alt={`Rey Mago ${king.name}`}
                  width={320}
                  height={478}
                  className={`w-full h-auto transition-transform duration-200 group-hover:-translate-y-1.5 ${
                    isSelected
                      ? '-translate-y-1 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]'
                      : 'drop-shadow-[0_12px_20px_rgba(0,0,0,0.6)]'
                  }`}
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 right-0 w-5 h-5 rounded-full bg-emerald-600 text-white border-2 border-white flex items-center justify-center shadow-md"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Name + Percentage box directly below each King */}
              <div
                className={`w-full mt-2 rounded-xl px-1 py-1.5 2xl:px-2 2xl:py-2 border transition-colors ${
                  isSelected ? king.darkSelectedCard : king.darkIdleCard
                }`}
              >
                <span className="block text-[11px] 2xl:text-xs font-black text-white leading-tight truncate">
                  {king.name}
                </span>

                <div className="flex items-center justify-center gap-0.5 mt-1">
                  {isLeader && (
                    <Trophy
                      className="w-3 h-3 text-amber-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-xs 2xl:text-sm font-black text-amber-300 tabular-nums leading-none">
                    {pct}%
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden mt-1.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${king.darkBarColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {totalVotes > 0 && (
        <p className="mt-2 text-[10px] 2xl:text-[11px] font-semibold text-amber-100/80 tabular-nums">
          {totalVotes} {totalVotes === 1 ? 'voto registrado' : 'votos registrados'}
        </p>
      )}
    </aside>
  );
}
