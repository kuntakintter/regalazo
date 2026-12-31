// Cloudflare Pages Middleware:
// 1. Return HTTP 410 Gone (with X-Robots-Tag: noindex) for the 23 retired locale prefixes
//    so Googlebot drops the ~2,633 legacy 404 URLs quickly instead of wasting crawl budget.
// 2. Keep /en, /es-us (301 via _redirects), /api/*, assets, sitemaps, and all ES pages untouched.

const DEAD_LOCALES_RE =
  /^\/(de|fr|it|pt|ru|nl|pl|zh|ja|ar|uk|sv|no|da|fi|el|tr|ro|bg|cs|hu|ko|hi)(\/|$)/i;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (DEAD_LOCALES_RE.test(url.pathname)) {
    const html =
      '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>410 — Página eliminada | Un Buen Regalo</title></head><body style="font-family:system-ui,sans-serif;max-width:560px;margin:4rem auto;padding:0 1rem;color:#0f172a"><h1>410 · Esta versión de idioma ya no existe</h1><p>Hemos concentrado Un Buen Regalo en España y en inglés.</p><p><a href="https://www.unbuenregalo.es/">Ir a Un Buen Regalo (España)</a> · <a href="https://www.unbuenregalo.es/en">English edition</a></p></body></html>';
    return new Response(html, {
      status: 410,
      statusText: 'Gone',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800',
      },
    });
  }

  return context.next();
}
