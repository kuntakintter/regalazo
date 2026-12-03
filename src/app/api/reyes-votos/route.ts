import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export type KingId = 'melchor' | 'gaspar' | 'baltasar';

const VALID_KINGS: readonly KingId[] = ['melchor', 'gaspar', 'baltasar'] as const;
const KV_HASH_KEY = 'ubr:reyes:votos:2026';

export interface ReyesVotesCounts {
  melchor: number;
  gaspar: number;
  baltasar: number;
}

const globalStore = globalThis as typeof globalThis & {
  __ubrReyesVotes?: ReyesVotesCounts;
};

function getMemoryCounts(): ReyesVotesCounts {
  if (!globalStore.__ubrReyesVotes) {
    globalStore.__ubrReyesVotes = { melchor: 0, gaspar: 0, baltasar: 0 };
  }
  return globalStore.__ubrReyesVotes;
}

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.REDIS_REST_API_URL;
  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.REDIS_REST_API_TOKEN;
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

async function kvCommand(args: (string | number)[]): Promise<unknown> {
  const cfg = getKvConfig();
  if (!cfg) return null;
  const res = await fetch(`${cfg.url}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: unknown };
  return data.result ?? null;
}

async function readCounts(): Promise<{ counts: ReyesVotesCounts; persistent: boolean }> {
  const cfg = getKvConfig();
  if (cfg) {
    try {
      const raw = await kvCommand(['HGETALL', KV_HASH_KEY]);
      if (Array.isArray(raw)) {
        const parsed: ReyesVotesCounts = { melchor: 0, gaspar: 0, baltasar: 0 };
        for (let i = 0; i < raw.length - 1; i += 2) {
          const k = String(raw[i]) as KingId;
          const v = Math.max(0, Number(raw[i + 1]) || 0);
          if (VALID_KINGS.includes(k)) parsed[k] = v;
        }
        return { counts: parsed, persistent: true };
      }
    } catch {
      // Fallback to in-memory counter if KV is unreachable
    }
  }
  const mem = getMemoryCounts();
  return { counts: { ...mem }, persistent: false };
}

async function applyVote(
  king: KingId,
  previousKing: KingId | null
): Promise<{ counts: ReyesVotesCounts; persistent: boolean }> {
  if (previousKing === king) {
    return readCounts();
  }

  const cfg = getKvConfig();
  if (cfg) {
    try {
      await kvCommand(['HINCRBY', KV_HASH_KEY, king, 1]);
      if (previousKing) {
        const decVal = await kvCommand(['HINCRBY', KV_HASH_KEY, previousKing, -1]);
        if (typeof decVal === 'number' && decVal < 0) {
          await kvCommand(['HSET', KV_HASH_KEY, previousKing, 0]);
        }
      }
      return readCounts();
    } catch {
      // Fallback to in-memory counter
    }
  }

  const mem = getMemoryCounts();
  mem[king] += 1;
  if (previousKing && mem[previousKing] > 0) {
    mem[previousKing] -= 1;
  }
  return { counts: { ...mem }, persistent: false };
}

function isValidKing(v: unknown): v is KingId {
  return typeof v === 'string' && (VALID_KINGS as readonly string[]).includes(v);
}

export async function GET() {
  const { counts, persistent } = await readCounts();
  const total = counts.melchor + counts.gaspar + counts.baltasar;
  return NextResponse.json(
    { counts, total, persistent },
    {
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { king?: unknown; previousKing?: unknown };
    if (!isValidKing(body?.king)) {
      return NextResponse.json({ error: 'Rey Mago no válido' }, { status: 400 });
    }
    const previousKing = isValidKing(body?.previousKing) ? body.previousKing : null;
    const { counts, persistent } = await applyVote(body.king, previousKing);
    const total = counts.melchor + counts.gaspar + counts.baltasar;

    const response = NextResponse.json(
      { counts, total, selectedKing: body.king, persistent },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
    response.cookies.set('ubr_rey_favorito', body.king, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
    return response;
  } catch {
    return NextResponse.json({ error: 'Solicitud inválida' }, { status: 400 });
  }
}
