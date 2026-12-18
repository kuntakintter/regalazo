'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Clock,
  ExternalLink,
  Globe,
  Lock,
  RefreshCw,
  ShoppingBag,
  Users,
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Mail,
  Printer,
} from 'lucide-react';

interface SessionRow {
  sid: string;
  lastTs: number;
  firstTs: number;
  expiresAt: number;
  clicksCount: number;
  lastTitle: string;
  lastPage: string;
  kind: string;
  tag: string;
  country: string;
}

interface ClickRow {
  id: string;
  ts: number;
  expiresAt: number;
  title: string;
  page: string;
  kind: string;
  tag: string;
  country: string;
  sid: string;
}

interface EngagementCounts {
  whatsappGroups: number;
  lettersCreated: number;
  lettersCreatedPapaNoel: number;
  lettersCreatedReyes: number;
  lettersPrinted: number;
  lettersPrintedPapaNoel: number;
  lettersPrintedReyes: number;
}

interface DashboardPayload {
  now: number;
  persistent: boolean;
  live30m: { clicks: number; people: number };
  active24h: { clicks: number; people: number; expiringUnder3h: number };
  engagement?: {
    last24h: EngagementCounts;
    totals: EngagementCounts;
  };
  topPages: Array<{ name: string; count: number }>;
  topCountries: Array<{ name: string; count: number }>;
  topProducts: Array<{ name: string; count: number }>;
  sessions: SessionRow[];
  recentClicks: ClickRow[];
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return 'Caducada';
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function formatAgo(ms: number): string {
  const sec = Math.max(0, Math.floor(ms / 1000));
  if (sec < 60) return `hace ${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `hace ${min} min`;
  const hr = Math.floor(min / 60);
  const remMin = min % 60;
  return `hace ${hr}h ${remMin}m`;
}

export default function PanelClicsPage() {
  const [adminKey, setAdminKey] = useState<string>('');
  const [inputKey, setInputKey] = useState<string>('');
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'sessions' | 'clicks'>('sessions');
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  useEffect(() => {
    try {
      (window as unknown as Record<string, unknown>)['ga-disable-G-YVZTK194QQ'] = true;
      const saved = localStorage.getItem('ubr_panel_clics_key');
      if (saved) {
        setAdminKey(saved);
        setInputKey(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchStats = useCallback(async (keyToUse: string) => {
    if (!keyToUse) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/affiliate-clicks?key=${encodeURIComponent(keyToUse)}`, {
        cache: 'no-store',
      });
      if (res.status === 401) {
        setError('Clave incorrecta. Comprueba tu clave de acceso.');
        setData(null);
        return;
      }
      if (!res.ok) {
        setError('No se pudo conectar con /api/affiliate-clicks.');
        return;
      }
      const json: DashboardPayload = await res.json();
      setData(json);
      try {
        localStorage.setItem('ubr_panel_clics_key', keyToUse);
      } catch {
        // ignore
      }
    } catch {
      setError('Error de red al consultar las métricas en vivo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!adminKey) return;
    fetchStats(adminKey);
    const poll = setInterval(() => fetchStats(adminKey), 15000);
    return () => clearInterval(poll);
  }, [adminKey, fetchStats]);

  // Live 1-second countdown ticker
  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputKey.trim();
    if (!clean) return;
    setAdminKey(clean);
  };

  if (!adminKey || (!data && error)) {
    return (
      <div className="min-h-screen bg-[#0a0f1d] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-amber-300" />
          </div>
          <h1 className="text-xl font-black tracking-tight mb-1">Panel Privado · Ventana 24 h</h1>
          <p className="text-xs text-slate-400 mb-5">
            Seguimiento en tiempo real de clics salientes con tu código de afiliado de Amazon (últimas 24 horas).
          </p>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="Introduce tu clave privada"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
              autoFocus
            />
            {error && <p className="text-xs text-rose-400 font-semibold">{error}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm transition-colors cursor-pointer"
            >
              Entrar al panel en vivo
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f1d] text-slate-100 pb-14">
      <header className="sticky top-0 z-20 bg-[#0a0f1d]/90 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-black uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              En vivo
            </span>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
              Ventana 24 h · Amazon Afiliados
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchStats(adminKey)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300"
            >
              <span>Web</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {data && !data.persistent && (
          <div className="rounded-2xl p-3.5 bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Modo memoria temporal:</strong> vincula el KV <code className="px-1 py-0.5 rounded bg-slate-900">REYES_VOTOS_KV</code> o{' '}
              <code className="px-1 py-0.5 rounded bg-slate-900">CLICKS_KV</code> en Cloudflare Pages → Settings → Bindings para persistencia 24 h garantizada entre reinicios.
            </span>
          </div>
        )}

        {data && data.persistent && (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300/90">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Cloudflare KV persistente activo · Se actualiza automáticamente cada 15 s</span>
          </div>
        )}

        {/* KPI CARDS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-950/80 to-slate-900 border border-emerald-500/30 p-4">
            <div className="flex items-center justify-between text-emerald-300 text-xs font-bold mb-1.5">
              <span>Tiempo real (30 min)</span>
              <Activity className="w-4 h-4" />
            </div>
            <div className="text-3xl font-black text-white tabular-nums">
              {data?.live30m.people ?? 0}
            </div>
            <p className="text-[11px] text-emerald-200/80 mt-1">
              personas · <strong>{data?.live30m.clicks ?? 0}</strong> clics a Amazon
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-amber-950/70 to-slate-900 border border-amber-400/35 p-4">
            <div className="flex items-center justify-between text-amber-300 text-xs font-bold mb-1.5">
              <span>Con tu código (24 h)</span>
              <Users className="w-4 h-4" />
            </div>
            <div className="text-3xl font-black text-white tabular-nums">
              {data?.active24h.people ?? 0}
            </div>
            <p className="text-[11px] text-amber-200/80 mt-1">
              personas activas · <strong>{data?.active24h.clicks ?? 0}</strong> clics totales
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
            <div className="flex items-center justify-between text-rose-300 text-xs font-bold mb-1.5">
              <span>Caducan pronto (&lt; 3 h)</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-3xl font-black text-white tabular-nums">
              {data?.active24h.expiringUnder3h ?? 0}
            </div>
            <p className="text-[11px] text-slate-400 mt-1">ventanas cerca de cumplir 24 h</p>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4">
            <div className="flex items-center justify-between text-sky-300 text-xs font-bold mb-1.5">
              <span>País principal (24 h)</span>
              <Globe className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-white">
              {data?.topCountries[0]
                ? `${data.topCountries[0].name} (${data.topCountries[0].count})`
                : '—'}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 truncate">
              {data?.topCountries
                .slice(1, 4)
                .map((c) => `${c.name}: ${c.count}`)
                .join(' · ') || 'Esperando primeros clics'}
            </p>
          </div>
        </section>

        {/* TOOLS ENGAGEMENT INDICATORS (WHATSAPP GROUPS + LETTERS CREATED & PRINTED) */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/25 p-4">
            <div className="flex items-center justify-between text-emerald-300 text-xs font-bold mb-1.5">
              <span>Grupos de WhatsApp</span>
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white tabular-nums">
                {data?.engagement?.last24h.whatsappGroups ?? 0}
              </span>
              <span className="text-xs font-bold text-emerald-300/90">últimas 24 h</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Total acumulado: <strong className="text-slate-200 tabular-nums">{data?.engagement?.totals.whatsappGroups ?? 0}</strong>
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-rose-950/60 to-slate-900 border border-rose-500/25 p-4">
            <div className="flex items-center justify-between text-rose-300 text-xs font-bold mb-1.5">
              <span>Cartas hechas</span>
              <Mail className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white tabular-nums">
                {data?.engagement?.last24h.lettersCreated ?? 0}
              </span>
              <span className="text-xs font-bold text-rose-300/90">últimas 24 h</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              🎅 {data?.engagement?.last24h.lettersCreatedPapaNoel ?? 0} · 👑{' '}
              {data?.engagement?.last24h.lettersCreatedReyes ?? 0} · Total:{' '}
              <strong className="text-slate-200 tabular-nums">{data?.engagement?.totals.lettersCreated ?? 0}</strong>
            </p>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-400/25 p-4">
            <div className="flex items-center justify-between text-indigo-300 text-xs font-bold mb-1.5">
              <span>Cartas impresas</span>
              <Printer className="w-4 h-4" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white tabular-nums">
                {data?.engagement?.last24h.lettersPrinted ?? 0}
              </span>
              <span className="text-xs font-bold text-indigo-300/90">últimas 24 h</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              🎅 {data?.engagement?.last24h.lettersPrintedPapaNoel ?? 0} · 👑{' '}
              {data?.engagement?.last24h.lettersPrintedReyes ?? 0} · Total:{' '}
              <strong className="text-slate-200 tabular-nums">{data?.engagement?.totals.lettersPrinted ?? 0}</strong>
            </p>
          </div>
        </section>

        {/* TOP PAGES & TOP PRODUCTS */}
        {data && (data.topPages.length > 0 || data.topProducts.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">
                Páginas que más clics envían a Amazon (24 h)
              </h2>
              <div className="space-y-2">
                {data.topPages.map((p) => (
                  <div key={p.name} className="flex items-center justify-between text-xs gap-2">
                    <span className="font-mono text-sky-300 truncate">{p.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-white font-black tabular-nums shrink-0">
                      {p.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">
                Productos / suscripciones más clicados (24 h)
              </h2>
              <div className="space-y-2">
                {data.topProducts.map((p) => (
                  <div key={p.name} className="flex items-center justify-between text-xs gap-2">
                    <span className="text-slate-200 truncate">{p.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300 font-black tabular-nums shrink-0">
                      {p.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* LIVE COUNTDOWN LIST */}
        <section className="rounded-3xl bg-slate-900/85 border border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-black text-white">
                Ventana activa en directo (cuenta atrás hasta 24 h)
              </h2>
            </div>
            <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800 text-xs font-bold">
              <button
                type="button"
                onClick={() => setTab('sessions')}
                className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                  tab === 'sessions' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Por persona ({data?.sessions.length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setTab('clicks')}
                className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                  tab === 'clicks' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Todos los clics ({data?.recentClicks.length ?? 0})
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {tab === 'sessions' ? (
              data && data.sessions.length > 0 ? (
                data.sessions.map((s) => {
                  const remaining = Math.max(0, s.expiresAt - nowTick);
                  const pct = Math.max(0, Math.min(100, (remaining / (24 * 3600 * 1000)) * 100));
                  const barColor =
                    remaining < 3 * 3600 * 1000
                      ? 'bg-rose-500'
                      : remaining < 10 * 3600 * 1000
                      ? 'bg-amber-400'
                      : 'bg-emerald-400';
                  const isRealtime = nowTick - s.lastTs <= 30 * 60 * 1000;
                  return (
                    <div key={s.sid} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          {isRealtime && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black">
                              ● 30 min
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold">
                            {s.country}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 text-[10px] font-bold">
                            {s.kind}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {formatAgo(nowTick - s.lastTs)} · {s.clicksCount}{' '}
                            {s.clicksCount === 1 ? 'clic' : 'clics'}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-white truncate">{s.lastTitle}</p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">
                          Desde {s.lastPage} · tag={s.tag}
                        </p>
                      </div>

                      <div className="sm:w-48 shrink-0">
                        <div className="flex items-center justify-between text-xs font-black mb-1 tabular-nums">
                          <span className="text-slate-400 font-semibold">Caduca en</span>
                          <span className={remaining < 3 * 3600 * 1000 ? 'text-rose-400' : 'text-emerald-300'}>
                            {formatRemaining(remaining)}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-10 text-center text-sm text-slate-400">
                  Todavía no hay clics registrados desde que se activó el contador. En cuanto alguien pulse un enlace a Amazon en <strong className="text-white">unbuenregalo.es</strong>, aparecerá aquí al instante con su cuenta atrás de 24 h.
                </div>
              )
            ) : data && data.recentClicks.length > 0 ? (
              data.recentClicks.map((c) => {
                const remaining = Math.max(0, c.expiresAt - nowTick);
                return (
                  <div key={c.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-white">{c.title}</span>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {c.country} · {c.kind} · <span className="font-mono text-sky-300">{c.page}</span> ·{' '}
                        {formatAgo(nowTick - c.ts)}
                      </div>
                    </div>
                    <div className="font-black text-emerald-300 tabular-nums shrink-0">
                      Quedan {formatRemaining(remaining)}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-10 text-center text-sm text-slate-400">
                Sin clics en las últimas 24 horas todavía.
              </div>
            )}
          </div>
        </section>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Nota técnica: este panel registra en tiempo real los clics reales salidos desde{' '}
          <strong className="text-slate-300">unbuenregalo.es</strong> hacia Amazon en las últimas 24 h (sin guardar datos personales). Si una persona realiza la compra antes o pulsa el enlace de otro afiliado fuera de tu web, Amazon cierra su cookie antes de las 24 h; si añade el artículo a la cesta, Amazon lo mantiene hasta 90 días.
        </p>
      </main>
    </div>
  );
}
