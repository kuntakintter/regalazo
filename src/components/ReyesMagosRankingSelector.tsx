'use client';

import React, { useEffect, useState } from 'react';
import { Check, Trophy } from 'lucide-react';

export type KingId = 'melchor' | 'gaspar' | 'baltasar';

export interface WiseKingInfo {
  id: KingId;
  name: string;
  avatar: string;
  barColor: string;
  ringColor: string;
  selectedBg: string;
}

export const WISE_KINGS: readonly WiseKingInfo[] = [
  {
    id: 'melchor',
    name: 'Melchor',
    avatar: '/images/rey-melchor.png',
    barColor: 'bg-sky-400',
    ringColor: 'border-sky-400/50 hover:border-sky-300',
    selectedBg: 'bg-sky-500/20 border-amber-400 ring-2 ring-amber-400/60',
  },
  {
    id: 'gaspar',
    name: 'Gaspar',
    avatar: '/images/rey-gaspar.png',
    barColor: 'bg-emerald-400',
    ringColor: 'border-emerald-400/50 hover:border-emerald-300',
    selectedBg: 'bg-emerald-500/20 border-amber-400 ring-2 ring-amber-400/60',
  },
  {
    id: 'baltasar',
    name: 'Baltasar',
    avatar: '/images/rey-baltasar.png',
    barColor: 'bg-purple-400',
    ringColor: 'border-purple-400/50 hover:border-purple-300',
    selectedBg: 'bg-purple-500/20 border-amber-400 ring-2 ring-amber-400/60',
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
      // Ensure user's own stored choice is at least reflected locally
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
  const selectedName = selectedKing ? KING_BY_ID[selectedKing].name : null;

  return (
    <section
      aria-label="Elige tu Rey Mago favorito"
      className="bg-white/6 backdrop-blur-xs rounded-3xl p-4 sm:p-5 border border-amber-400/35 shadow-xl space-y-3.5 print:hidden"
    >
      <div className="text-center space-y-1">
        <h2 className="text-base sm:text-xl font-black text-white tracking-tight">
          👑 ¿A qué Rey Mago le envías tu carta?
        </h2>
        <p className="text-[11px] sm:text-xs text-amber-100/90">
          {selectedName ? (
            <>
              Tu carta va dirigida al{' '}
              <strong className="text-amber-300 font-black">Rey {selectedName}</strong> · Toca otra
              cara si quieres cambiar
            </>
          ) : (
            'Toca la cara de tu favorito para enviarle tu carta y votar en el ranking'
          )}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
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
              className={`rounded-2xl p-2.5 sm:p-4 border-2 transition-all flex flex-col items-center text-center cursor-pointer ${
                isSelected
                  ? `${king.selectedBg} shadow-lg scale-[1.02]`
                  : `bg-slate-950/45 ${king.ringColor} hover:bg-white/10`
              }`}
            >
              {/* Clean circular face — ZERO text overlaid on top of the face */}
              <div className="relative mb-2">
                <img
                  src={king.avatar}
                  alt={`Rey Mago ${king.name}`}
                  width={84}
                  height={84}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover shadow-md transition-transform ${
                    isSelected ? 'scale-105' : ''
                  }`}
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-emerald-500 text-white border-2 border-slate-950 flex items-center justify-center shadow-md"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Name */}
              <span className="text-xs sm:text-base font-black text-white leading-tight">
                {king.name}
              </span>

              {/* Clean slim ranking bar + percentage + votes neatly BELOW */}
              <div className="w-full mt-2 space-y-1">
                <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${king.barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-center gap-1">
                  {isLeader && (
                    <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-sm sm:text-base font-black text-amber-300 tabular-nums leading-none">
                    {pct}%
                  </span>
                </div>
                <span className="block text-[10px] sm:text-xs font-semibold text-slate-300 tabular-nums leading-tight">
                  {votes} {votes === 1 ? 'voto' : 'votos'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
