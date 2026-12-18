const STORAGE_KEY = 'ubr:affiliate:clicks:24h:v1';
const ENGAGEMENT_KEY = 'ubr:site:engagement:v1';
const VALID_ENGAGEMENT_EVENTS = new Set(['whatsapp_group', 'letter_created', 'letter_printed']);
const WINDOW_24H_MS = 24 * 60 * 60 * 1000;
const WINDOW_30M_MS = 30 * 60 * 1000;
const WINDOW_3H_MS = 3 * 60 * 60 * 1000;
const MAX_STORED_CLICKS = 600;
const MAX_STORED_EVENTS = 600;

// Warm-isolate fallback if KV binding is not attached yet
let memoryClicks = [];
let memoryEngagement = {
  totals: {
    whatsappGroups: 0,
    lettersCreated: 0,
    lettersCreatedPapaNoel: 0,
    lettersCreatedReyes: 0,
    lettersPrinted: 0,
    lettersPrintedPapaNoel: 0,
    lettersPrintedReyes: 0,
  },
  events24h: [],
};

function getKvBinding(env) {
  if (env?.CLICKS_KV && typeof env.CLICKS_KV.get === 'function') return env.CLICKS_KV;
  if (env?.REYES_VOTOS_KV && typeof env.REYES_VOTOS_KV.get === 'function') return env.REYES_VOTOS_KV;
  return null;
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

function isBotUa(ua) {
  if (!ua) return true;
  return /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|inspect|gptbot|chatgpt|claudebot|perplexity|facebookexternalhit|pinterest|whatsapp|telegrambot|discordbot|twitterbot|Applebot|bingpreview/i.test(
    ua
  );
}

function pruneClicks(list, now) {
  if (!Array.isArray(list)) return [];
  const cutoff = now - WINDOW_24H_MS;
  const valid = list.filter(
    (item) => item && typeof item.ts === 'number' && item.ts >= cutoff && item.ts <= now + 60000
  );
  valid.sort((a, b) => b.ts - a.ts);
  return valid.slice(0, MAX_STORED_CLICKS);
}

async function readClicks(env, now) {
  const kv = getKvBinding(env);
  if (kv) {
    try {
      const stored = await kv.get(STORAGE_KEY, { type: 'json' });
      return { clicks: pruneClicks(stored, now), persistent: true };
    } catch {
      // Fallback below
    }
  }

  const redis = getRedisConfig(env);
  if (redis) {
    try {
      const raw = await redisCommand(redis, ['GET', STORAGE_KEY]);
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : [];
      return { clicks: pruneClicks(parsed, now), persistent: true };
    } catch {
      // Fallback below
    }
  }

  memoryClicks = pruneClicks(memoryClicks, now);
  return { clicks: memoryClicks, persistent: false };
}

async function saveClicks(env, clicks) {
  const kv = getKvBinding(env);
  if (kv) {
    try {
      await kv.put(STORAGE_KEY, JSON.stringify(clicks), { expirationTtl: 86400 + 3600 });
      return true;
    } catch {
      // Fallback below
    }
  }

  const redis = getRedisConfig(env);
  if (redis) {
    try {
      await redisCommand(redis, ['SET', STORAGE_KEY, JSON.stringify(clicks), 'EX', 90000]);
      return true;
    } catch {
      // Fallback below
    }
  }

  memoryClicks = clicks;
  return false;
}

function sanitizeEngagement(raw, now) {
  const t = raw?.totals || {};
  const totals = {
    whatsappGroups: Math.max(0, Number(t.whatsappGroups) || 0),
    lettersCreated: Math.max(0, Number(t.lettersCreated) || 0),
    lettersCreatedPapaNoel: Math.max(0, Number(t.lettersCreatedPapaNoel) || 0),
    lettersCreatedReyes: Math.max(0, Number(t.lettersCreatedReyes) || 0),
    lettersPrinted: Math.max(0, Number(t.lettersPrinted) || 0),
    lettersPrintedPapaNoel: Math.max(0, Number(t.lettersPrintedPapaNoel) || 0),
    lettersPrintedReyes: Math.max(0, Number(t.lettersPrintedReyes) || 0),
  };
  const cutoff = now - WINDOW_24H_MS;
  const events24h = Array.isArray(raw?.events24h)
    ? raw.events24h
        .filter((e) => e && typeof e.ts === 'number' && e.ts >= cutoff && VALID_ENGAGEMENT_EVENTS.has(e.type))
        .sort((a, b) => b.ts - a.ts)
        .slice(0, MAX_STORED_EVENTS)
    : [];
  return { totals, events24h };
}

async function readEngagement(env, now) {
  const kv = getKvBinding(env);
  if (kv) {
    try {
      const stored = await kv.get(ENGAGEMENT_KEY, { type: 'json' });
      return sanitizeEngagement(stored, now);
    } catch {
      // Fallback below
    }
  }
  const redis = getRedisConfig(env);
  if (redis) {
    try {
      const raw = await redisCommand(redis, ['GET', ENGAGEMENT_KEY]);
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : null;
      return sanitizeEngagement(parsed, now);
    } catch {
      // Fallback below
    }
  }
  memoryEngagement = sanitizeEngagement(memoryEngagement, now);
  return memoryEngagement;
}

async function saveEngagement(env, state) {
  const kv = getKvBinding(env);
  if (kv) {
    try {
      await kv.put(ENGAGEMENT_KEY, JSON.stringify(state));
      return true;
    } catch {
      // Fallback below
    }
  }
  const redis = getRedisConfig(env);
  if (redis) {
    try {
      await redisCommand(redis, ['SET', ENGAGEMENT_KEY, JSON.stringify(state)]);
      return true;
    } catch {
      // Fallback below
    }
  }
  memoryEngagement = state;
  return false;
}

function summarizeEngagement(state) {
  const last24h = {
    whatsappGroups: 0,
    lettersCreated: 0,
    lettersCreatedPapaNoel: 0,
    lettersCreatedReyes: 0,
    lettersPrinted: 0,
    lettersPrintedPapaNoel: 0,
    lettersPrintedReyes: 0,
  };
  for (const ev of state.events24h) {
    if (ev.type === 'whatsapp_group') {
      last24h.whatsappGroups += 1;
    } else if (ev.type === 'letter_created') {
      last24h.lettersCreated += 1;
      if (ev.kind === 'reyes') last24h.lettersCreatedReyes += 1;
      else last24h.lettersCreatedPapaNoel += 1;
    } else if (ev.type === 'letter_printed') {
      last24h.lettersPrinted += 1;
      if (ev.kind === 'reyes') last24h.lettersPrintedReyes += 1;
      else last24h.lettersPrintedPapaNoel += 1;
    }
  }
  return { last24h, totals: state.totals };
}

function detectTag(href) {
  const m = String(href || '').match(/[?&]tag=([A-Za-z0-9\-_]+)/i);
  return m ? m[1] : 'vapegadgets22-21';
}

function detectKind(href, title) {
  const u = String(href || '').toLowerCase();
  const t = String(title || '').toLowerCase();
  if (
    u.includes('audible') ||
    u.includes('prime') ||
    u.includes('kindle') ||
    u.includes('music/unlimited') ||
    u.includes('baby-reg') ||
    u.includes('wedding') ||
    t.includes('audible') ||
    t.includes('prime') ||
    t.includes('kindle') ||
    t.includes('music') ||
    t.includes('hbo') ||
    t.includes('30 días gratis')
  ) {
    return 'Suscripción / Prueba';
  }
  if (u.includes('/gp/aws/cart/add')) return 'Cesta Multi-Regalo';
  if (u.includes('/s?')) return 'Búsqueda Amazon';
  return 'Producto';
}

export async function onRequestPost(context) {
  try {
    const ua = context.request.headers.get('user-agent') || '';
    if (isBotUa(ua)) {
      return new Response(JSON.stringify({ ok: true, ignored: 'bot' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const rawText = await context.request.text();
    const body = rawText ? JSON.parse(rawText) : {};

    // Handle custom site engagement events (WhatsApp voting groups, letters created, letters printed)
    const eventType = String(body?.eventType || '');
    if (VALID_ENGAGEMENT_EVENTS.has(eventType)) {
      const now = Date.now();
      const kind = body?.letterKind === 'reyes' ? 'reyes' : 'papa-noel';
      const sid = String(body?.sid || '')
        .replace(/[^A-Za-z0-9\-_]/g, '')
        .slice(0, 28) || `anon-${now.toString(36)}`;
      const state = await readEngagement(context.env, now);

      // Deduplicate accidental double-fires within 3 seconds
      const isDup = state.events24h.some(
        (e) => e.type === eventType && e.sid === sid && now - e.ts < 3000
      );
      if (!isDup) {
        if (eventType === 'whatsapp_group') {
          state.totals.whatsappGroups += 1;
        } else if (eventType === 'letter_created') {
          state.totals.lettersCreated += 1;
          if (kind === 'reyes') state.totals.lettersCreatedReyes += 1;
          else state.totals.lettersCreatedPapaNoel += 1;
        } else if (eventType === 'letter_printed') {
          state.totals.lettersPrinted += 1;
          if (kind === 'reyes') state.totals.lettersPrintedReyes += 1;
          else state.totals.lettersPrintedPapaNoel += 1;
        }
        state.events24h = [{ ts: now, type: eventType, kind, sid }, ...state.events24h].slice(
          0,
          MAX_STORED_EVENTS
        );
        await saveEngagement(context.env, state);
      }

      return new Response(JSON.stringify({ ok: true, eventType }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store, max-age=0',
        },
      });
    }

    const href = String(body?.href || '').slice(0, 400);
    if (!href || (!href.includes('amazon.') && !href.includes('amzn.'))) {
      return new Response(JSON.stringify({ ok: false, error: 'invalid_url' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const now = Date.now();
    const cleanTitle = String(body?.title || 'Producto Amazon')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 95);
    const cleanPage = String(body?.page || '/')
      .replace(/[^A-Za-z0-9\-_\/]/g, '')
      .slice(0, 90) || '/';
    const sid = String(body?.sid || '')
      .replace(/[^A-Za-z0-9\-_]/g, '')
      .slice(0, 28) || `anon-${now.toString(36)}`;
    const country = String(context.request.cf?.country || 'ES').slice(0, 4).toUpperCase();
    const tag = detectTag(href);
    const kind = detectKind(href, cleanTitle);

    const { clicks } = await readClicks(context.env, now);

    // Deduplicate accidental double-fires from the same session + title within 3 seconds
    const duplicate = clicks.some(
      (c) => c.sid === sid && c.title === cleanTitle && now - c.ts < 3000
    );
    if (!duplicate) {
      const entry = {
        id: `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        ts: now,
        expiresAt: now + WINDOW_24H_MS,
        title: cleanTitle,
        page: cleanPage,
        kind,
        tag,
        country,
        sid,
      };
      const next = pruneClicks([entry, ...clicks], now);
      await saveClicks(context.env, next);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch {
    return new Response(JSON.stringify({ ok: false }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const expectedKey = String(context.env?.CLICKS_ADMIN_KEY || 'ubr2026');
  const providedKey =
    url.searchParams.get('key') || context.request.headers.get('x-admin-key') || '';

  if (providedKey !== expectedKey) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  }

  const now = Date.now();
  const [{ clicks, persistent }, engagementState] = await Promise.all([
    readClicks(context.env, now),
    readEngagement(context.env, now),
  ]);
  const engagement = summarizeEngagement(engagementState);

  const live30mCutoff = now - WINDOW_30M_MS;
  const live30mList = clicks.filter((c) => c.ts >= live30mCutoff);
  const live30mSids = new Set(live30mList.map((c) => c.sid));

  // Group by anonymous session (`sid`) so we know unique active people & their latest 24h window!
  const sessionMap = new Map();
  const pageCounts = new Map();
  const countryCounts = new Map();
  const productCounts = new Map();

  for (const c of clicks) {
    pageCounts.set(c.page, (pageCounts.get(c.page) || 0) + 1);
    countryCounts.set(c.country, (countryCounts.get(c.country) || 0) + 1);
    productCounts.set(c.title, (productCounts.get(c.title) || 0) + 1);

    const existing = sessionMap.get(c.sid);
    if (!existing) {
      sessionMap.set(c.sid, {
        sid: c.sid,
        lastTs: c.ts,
        firstTs: c.ts,
        expiresAt: c.ts + WINDOW_24H_MS,
        clicksCount: 1,
        lastTitle: c.title,
        lastPage: c.page,
        kind: c.kind,
        tag: c.tag,
        country: c.country,
      });
    } else {
      existing.clicksCount += 1;
      if (c.ts < existing.firstTs) existing.firstTs = c.ts;
    }
  }

  const sessions = Array.from(sessionMap.values()).sort((a, b) => b.lastTs - a.lastTs);
  const expiringUnder3h = sessions.filter((s) => s.expiresAt - now <= WINDOW_3H_MS).length;

  const toTopList = (map, limit = 8) =>
    Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([name, count]) => ({ name, count }));

  return new Response(
    JSON.stringify({
      now,
      persistent,
      live30m: {
        clicks: live30mList.length,
        people: live30mSids.size,
      },
      active24h: {
        clicks: clicks.length,
        people: sessions.length,
        expiringUnder3h,
      },
      engagement,
      topPages: toTopList(pageCounts, 8),
      topCountries: toTopList(countryCounts, 8),
      topProducts: toTopList(productCounts, 8),
      sessions: sessions.slice(0, 120),
      recentClicks: clicks.slice(0, 150),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
      },
    }
  );
}
