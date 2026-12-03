'use client';

import React, { useEffect, useState } from 'react';
import { Check, Trophy } from 'lucide-react';

export type KingId = 'melchor' | 'gaspar' | 'baltasar';

export interface WiseKingInfo {
  id: KingId;
  name: string;
  avatar: string;
  barColor: string;
  idleBorder: string;
  selectedStyle: string;
}

export const WISE_KINGS: readonly WiseKingInfo[] = [
  {
    id: 'melchor',
    name: 'Melchor',
    avatar: '/images/rey-melchor.png',
    barColor: 'bg-sky-600',
    idleBorder: 'border-red-200 hover:border-sky-400 bg-white/85',
    selectedStyle: 'border-sky-600 bg-sky-50/90 ring-2 ring-sky-400/50 shadow-sm',
  },
  {
    id: 'gaspar',
    name: 'Gaspar',
    avatar: '/images/rey-gaspar.png',
    barColor: 'bg-emerald-600',
    idleBorder: 'border-red-200 hover:border-emerald-400 bg-white/85',
    selectedStyle: 'border-emerald-600 bg-emerald-50/90 ring-2 ring-emerald-400/50 shadow-sm',
  },
  {
    id: 'baltasar',
    name: 'Baltasar',
    avatar: '/images/rey-baltasar.png',
    barColor: 'bg-purple-600',
    idleBorder: 'border-red-200 hover:border-purple-400 bg-white/85',
    selectedStyle: 'border-purple-600 bg-purple-50/90 ring-2 ring-purple-400/50 shadow-sm',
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

interface VoteCounts {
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

interface Props {
  selectedKing: KingId | null;
  onSelectKing: (king: KingId) => void;
}

export default function ReyesMagosRankingSelector({ selectedKing, onSelectKing }: Props) {
  const [counts, setCounts] = useState<VoteCounts>({ melchor: 0, gaspar: 0, baltasar: 0 });
  const [votedKing, setVotedKing] = useState<KingId | null>(null);
  const [isVoting, setIsVoting] = useState(false);

  useEffect(() => {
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
      .then((data: { counts?: VoteCounts } | null) => {
        if (!active || !data?.counts) return;
        const merged: VoteCounts = {
          melchor: Math.max(cached.melchor, Number(data.counts.melchor) || 0),
          gaspar: Math.max(cached.gaspar, Number(data.counts.gaspar) || 0),
          baltasar: Math.max(cached.baltasar, Number(data.counts.baltasar) || 0),
        };
        if (stored && merged[stored] === 0) merged[stored] = 1;
        setCounts(merged);
        writeCachedCounts(merged);
      })
      .catch(() => {
        // Keep cached counts offline/static cleanly
      });

    return () => {
      active = false;
    };
  }, []);

  const handleKingClick = async (king: KingId) => {
    onSelectKing(king);
    const prevVote = votedKing;
    writeStoredKing(king);

    if (prevVote === king) return;

    setVotedKing(king);
    const optimistic: VoteCounts = {
      melchor: Math.max(0, counts.melchor + (king === 'melchor' ? 1 : 0) - (prevVote === 'melchor' ? 1 : 0)),
      gaspar: Math.max(0, counts.gaspar + (king === 'gaspar' ? 1 : 0) - (prevVote === 'gaspar' ? 1 : 0)),
      baltasar: Math.max(0, counts.baltasar + (king === 'baltasar' ? 1 : 0) - (prevVote === 'baltasar' ? 1 : 0)),
    };
    setCounts(optimistic);
    writeCachedCounts(optimistic);

    setIsVoting(true);
    try {
      const res = await fetch('/api/reyes-votos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ king, previousKing: prevVote }),
      });
      if (res.ok) {
        const data = (await res.json()) as { counts?: VoteCounts };
        if (data?.counts) {
          const synced: VoteCounts = {
            melchor: Math.max(0, Number(data.counts.melchor) || 0),
            gaspar: Math.max(0, Number(data.counts.gaspar) || 0),
            baltasar: Math.max(0, Number(data.counts.baltasar) || 0),
          };
          if (synced[king] === 0) synced[king] = 1;
          setCounts(synced);
          writeCachedCounts(synced);
        }
      }
    } catch {
      // Optimistic local state already persisted in cookie + localStorage
    } finally {
      setIsVoting(false);
    }
  };

  const totalVotes = counts.melchor + counts.gaspar + counts.baltasar;
  const maxVotes = Math.max(counts.melchor, counts.gaspar, counts.baltasar);

  return (
    <div className="font-sans space-y-2 print:hidden" aria-label="Elige a qué Rey Mago enviar tu carta">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <span className="text-xs font-bold text-slate-800">
          👑 ¿A qué Rey Mago le envías tu carta?
        </span>
        <span className="text-[11px] font-semibold text-slate-600">
          Toca su cara para elegirlo y votar
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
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
              onClick={() => handleKingClick(king.id)}
              aria-pressed={isSelected}
              className={`rounded-2xl p-2 sm:p-3 border-2 transition-colors flex flex-col items-center text-center cursor-pointer ${
                isSelected ? king.selectedStyle : king.idleBorder
              }`}
            >
              {/* Clean circular face — zero text overlaid on top of the portrait */}
              <div className="relative mb-1.5">
                <img
                  src={king.avatar}
                  alt={`Rey Mago ${king.name}`}
                  width={68}
                  height={68}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover shadow-xs transition-transform ${
                    isSelected ? 'scale-105' : ''
                  }`}
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-600 text-white border-2 border-white flex items-center justify-center shadow-xs"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <span className="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                {king.name}
              </span>

              {/* Clean slim ranking bar + percentage + vote count below the face */}
              <div className="w-full mt-1.5 space-y-1">
                <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${king.barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-center gap-1">
                  {isLeader && (
                    <Trophy className="w-3 h-3 text-amber-600 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-xs sm:text-sm font-black text-red-800 tabular-nums leading-none">
                    {pct}%
                  </span>
                </div>
                <span className="block text-[10px] sm:text-[11px] font-semibold text-slate-600 tabular-nums leading-tight">
                  {votes} {votes === 1 ? 'voto' : 'votos'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
