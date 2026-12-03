const VALID_KINGS = ['melchor', 'gaspar', 'baltasar'];
const STORAGE_KEY = 'ubr:reyes:votos:2026';

// Warm-isolate fallback when no KV binding or Redis env vars are configured yet
const memoryCounts = { melchor: 0, gaspar: 0, baltasar: 0 };

function isValidKing(v) {
  return typeof v === 'string' && VALID_KINGS.includes(v);
}

function getRedisConfig(env) {
  const url =
    env?.KV_REST_API_URL || env?.UPSTASH_REDIS_REST_URL || env?.REDIS_REST_API_URL;
  const token =
    env?.KV_REST_API_TOKEN || env?.UPSTASH_REDIS_REST_TOKEN || env?.REDIS_REST_API_TOKEN;
  if (url && token) return { url: String(url).replace(/\/$/, ''), token: String(token) };
  return null;
}

async function redisCommand(cfg, args) {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.result ?? null;
}

function sanitizeCounts(raw) {
  return {
    melchor: Math.max(0, Number(raw?.melchor) || 0),
    gaspar: Math.max(0, Number(raw?.gaspar) || 0),
    baltasar: Math.max(0, Number(raw?.baltasar) || 0),
  };
}

async function readCounts(env) {
  // 1. Native Cloudflare Workers KV binding (`REYES_VOTOS_KV`) — 100% free tier built into Cloudflare Pages
  if (env?.REYES_VOTOS_KV && typeof env.REYES_VOTOS_KV.get === 'function') {
    try {
      const stored = await env.REYES_VOTOS_KV.get(STORAGE_KEY, { type: 'json' });
      return { counts: sanitizeCounts(stored), persistent: true };
    } catch {
      // Fallback below
    }
  }

  // 2. Upstash Redis REST fallback
  const redis = getRedisConfig(env);
  if (redis) {
    try {
      const raw = await redisCommand(redis, ['HGETALL', STORAGE_KEY]);
      if (Array.isArray(raw)) {
        const parsed = { melchor: 0, gaspar: 0, baltasar: 0 };
        for (let i = 0; i < raw.length - 1; i += 2) {
          const k = String(raw[i]);
          const v = Math.max(0, Number(raw[i + 1]) || 0);
          if (VALID_KINGS.includes(k)) parsed[k] = v;
        }
        return { counts: parsed, persistent: true };
      }
    } catch {
      // Fallback below
    }
  }

  return { counts: { ...memoryCounts }, persistent: false };
}

async function applyVote(env, king, previousKing) {
  if (previousKing === king) {
    return readCounts(env);
  }

  // 1. Native Cloudflare Workers KV binding (`REYES_VOTOS_KV`)
  if (env?.REYES_VOTOS_KV && typeof env.REYES_VOTOS_KV.put === 'function') {
    try {
      const current = await env.REYES_VOTOS_KV.get(STORAGE_KEY, { type: 'json' });
      const next = sanitizeCounts(current);
      next[king] += 1;
      if (previousKing && next[previousKing] > 0) {
        next[previousKing] -= 1;
      }
      await env.REYES_VOTOS_KV.put(STORAGE_KEY, JSON.stringify(next));
      return { counts: next, persistent: true };
    } catch {
      // Fallback below
    }
  }

  // 2. Upstash Redis REST
  const redis = getRedisConfig(env);
  if (redis) {
    try {
      await redisCommand(redis, ['HINCRBY', STORAGE_KEY, king, 1]);
      if (previousKing) {
        const decVal = await redisCommand(redis, ['HINCRBY', STORAGE_KEY, previousKing, -1]);
        if (typeof decVal === 'number' && decVal < 0) {
          await redisCommand(redis, ['HSET', STORAGE_KEY, previousKing, 0]);
        }
      }
      return readCounts(env);
    } catch {
      // Fallback below
    }
  }

  memoryCounts[king] += 1;
  if (previousKing && memoryCounts[previousKing] > 0) {
    memoryCounts[previousKing] -= 1;
  }
  return { counts: { ...memoryCounts }, persistent: false };
}

export async function onRequestGet(context) {
  const { counts, persistent } = await readCounts(context.env);
  const total = counts.melchor + counts.gaspar + counts.baltasar;
  return new Response(JSON.stringify({ counts, total, persistent }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    if (!isValidKing(body?.king)) {
      return new Response(JSON.stringify({ error: 'Rey Mago no válido' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
    const previousKing = isValidKing(body?.previousKing) ? body.previousKing : null;
    const { counts, persistent } = await applyVote(context.env, body.king, previousKing);
    const total = counts.melchor + counts.gaspar + counts.baltasar;

    return new Response(
      JSON.stringify({ counts, total, selectedKing: body.king, persistent }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store, max-age=0',
          'Set-Cookie': `ubr_rey_favorito=${encodeURIComponent(body.king)}; Path=/; Max-Age=31536000; SameSite=Lax`,
        },
      }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Solicitud inválida' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}
