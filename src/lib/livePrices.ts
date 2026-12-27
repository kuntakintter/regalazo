'use client';

import { useEffect, useState } from 'react';
import { isValidActiveAsin, AmazonRegion } from '@/lib/amazon';

export interface LiveAmazonPriceData {
  asin: string;
  currentPriceText: string;
  imageUrl?: string;
  rating: number;
  url?: string;
}

const CACHE_KEY = 'ubr_live_prices_es_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_BATCH_SIZE = 20;

interface CacheEntry {
  data: LiveAmazonPriceData;
  ts: number;
}

const memoryCache = new Map<string, CacheEntry>();
const pendingAsins = new Set<string>();
const failedAsins = new Set<string>();
const listeners = new Map<string, Set<(d: LiveAmazonPriceData) => void>>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let sessionLoaded = false;

function loadSessionCache() {
  if (sessionLoaded || typeof window === 'undefined') return;
  sessionLoaded = true;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, CacheEntry>;
    const now = Date.now();
    for (const [asin, entry] of Object.entries(parsed)) {
      if (entry && entry.data && now - entry.ts < CACHE_TTL_MS) {
        memoryCache.set(asin, entry);
      }
    }
  } catch {
    // ignore storage errors
  }
}

function saveSessionCache() {
  if (typeof window === 'undefined') return;
  try {
    const obj: Record<string, CacheEntry> = {};
    const now = Date.now();
    memoryCache.forEach((val, key) => {
      if (now - val.ts < CACHE_TTL_MS) obj[key] = val;
    });
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch {
    // ignore storage errors
  }
}

function notify(asin: string, data: LiveAmazonPriceData) {
  const subs = listeners.get(asin);
  if (!subs) return;
  subs.forEach((fn) => fn(data));
}

async function flushBatch() {
  flushTimer = null;
  if (pendingAsins.size === 0) return;

  const batch = Array.from(pendingAsins).slice(0, MAX_BATCH_SIZE);
  batch.forEach((a) => pendingAsins.delete(a));

  try {
    const res = await fetch(
      `/api/sync-prices?asins=${encodeURIComponent(batch.join(','))}&region=es`
    );
    if (!res.ok) {
      batch.forEach((a) => failedAsins.add(a));
      return;
    }
    const json = await res.json();
    if (!json || !json.officialApiEligible || !Array.isArray(json.items)) {
      // Env vars not configured or API temporarily unavailable — stop hammering this session
      batch.forEach((a) => failedAsins.add(a));
      return;
    }
    const now = Date.now();
    const returnedSet = new Set<string>();
    for (const item of json.items) {
      const asin = typeof item?.asin === 'string' ? item.asin.toUpperCase() : '';
      if (!asin) continue;
      returnedSet.add(asin);
      const data: LiveAmazonPriceData = {
        asin,
        currentPriceText: typeof item.currentPriceText === 'string' ? item.currentPriceText : '',
        imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : undefined,
        rating: typeof item.rating === 'number' && Number.isFinite(item.rating) ? item.rating : 0,
        url: typeof item.url === 'string' ? item.url : undefined,
      };
      if (data.currentPriceText || data.imageUrl) {
        memoryCache.set(asin, { data, ts: now });
        notify(asin, data);
      }
    }
    batch.forEach((a) => {
      if (!returnedSet.has(a)) failedAsins.add(a);
    });
    saveSessionCache();
  } catch {
    batch.forEach((a) => failedAsins.add(a));
  }

  if (pendingAsins.size > 0 && !flushTimer) {
    flushTimer = setTimeout(flushBatch, 180);
  }
}

export function useLiveAmazonPrice(
  asin: string | undefined,
  region: AmazonRegion
): LiveAmazonPriceData | null {
  const normalized = asin ? asin.trim().toUpperCase() : '';
  const eligible = region === 'es' && Boolean(normalized) && isValidActiveAsin(normalized);

  const [live, setLive] = useState<LiveAmazonPriceData | null>(() => {
    if (!eligible || typeof window === 'undefined') return null;
    loadSessionCache();
    const cached = memoryCache.get(normalized);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;
    return null;
  });

  useEffect(() => {
    if (!eligible) {
      setLive(null);
      return;
    }
    loadSessionCache();
    const cached = memoryCache.get(normalized);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      setLive(cached.data);
      return;
    }
    if (failedAsins.has(normalized)) return;

    let set = listeners.get(normalized);
    if (!set) {
      set = new Set();
      listeners.set(normalized, set);
    }
    const handler = (data: LiveAmazonPriceData) => setLive(data);
    set.add(handler);

    pendingAsins.add(normalized);
    if (!flushTimer) {
      flushTimer = setTimeout(flushBatch, 80);
    }

    return () => {
      const current = listeners.get(normalized);
      if (current) {
        current.delete(handler);
        if (current.size === 0) listeners.delete(normalized);
      }
    };
  }, [eligible, normalized]);

  return live;
}
