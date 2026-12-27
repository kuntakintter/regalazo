/**
 * Cloudflare Pages Function: /api/sync-prices
 * Official Amazon Creators API v3.2 (OAuth2 LwA EU endpoint, getItems up to 10 ASINs/batch).
 * Zero HTML scraping. Requires AMAZON_CLIENT_ID, AMAZON_CLIENT_SECRET, AMAZON_PARTNER_TAG
 * in Cloudflare Pages -> Settings -> Environment variables (Production).
 */

let cachedToken = null;
let cachedTokenExpiresAt = 0;

async function getCreatorsAccessToken(clientId, clientSecret) {
  const now = Date.now();
  if (cachedToken && now < cachedTokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const res = await fetch('https://api.amazon.co.uk/auth/o2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      scope: 'creatorsapi::default',
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data || !data.access_token) return null;

  cachedToken = data.access_token;
  const ttlSeconds = Number(data.expires_in) || 3600;
  cachedTokenExpiresAt = now + ttlSeconds * 1000;
  return cachedToken;
}

export async function onRequestGet(context) {
  const { request, env } = context;
  try {
    const url = new URL(request.url);
    const asinsParam = (url.searchParams.get('asins') || url.searchParams.get('asin') || '').trim();
    const regionParam = url.searchParams.get('region');
    const countryHeader = request.headers.get('cf-ipcountry') || '';
    const region =
      regionParam === 'es' || regionParam === 'intl'
        ? regionParam
        : countryHeader && countryHeader.toUpperCase() !== 'ES'
        ? 'intl'
        : 'es';

    const isIntl = region === 'intl';
    const marketplace = isIntl ? 'www.amazon.com' : 'www.amazon.es';
    const partnerTag = isIntl
      ? (env && env.AMAZON_PARTNER_TAG_INTL) || 'vapegadgets22-20'
      : (env && env.AMAZON_PARTNER_TAG) || 'vapegadgets22-21';

    const clientId = env && env.AMAZON_CLIENT_ID;
    const clientSecret = env && env.AMAZON_CLIENT_SECRET;

    const rawAsins = asinsParam
      .split(',')
      .map((a) => a.trim().toUpperCase())
      .filter((a) => /^[A-Z0-9]{10}$/.test(a));
    const uniqueAsins = Array.from(new Set(rawAsins)).slice(0, 20);

    if (!clientId || !clientSecret) {
      return Response.json({
        success: true,
        region,
        marketplace,
        partnerTag,
        credentialsConfigured: false,
        officialApiEligible: false,
        methodUsed: 'Faltan variables AMAZON_CLIENT_ID / AMAZON_CLIENT_SECRET en Cloudflare Pages',
        itemsProcessed: 0,
        items: [],
      });
    }

    if (uniqueAsins.length === 0) {
      return Response.json({
        success: true,
        region,
        marketplace,
        partnerTag,
        credentialsConfigured: true,
        officialApiEligible: true,
        itemsProcessed: 0,
        items: [],
      });
    }

    const accessToken = await getCreatorsAccessToken(clientId, clientSecret);
    if (!accessToken) {
      return Response.json({
        success: true,
        region,
        marketplace,
        partnerTag,
        credentialsConfigured: true,
        officialApiEligible: false,
        methodUsed: 'Error obteniendo token OAuth de Amazon Creators API',
        itemsProcessed: 0,
        items: [],
      });
    }

    const items = [];
    let apiEligible = false;

    for (let i = 0; i < uniqueAsins.length; i += 10) {
      const batch = uniqueAsins.slice(i, i + 10);
      const res = await fetch('https://creatorsapi.amazon/catalog/v1/getItems', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'x-marketplace': marketplace,
        },
        body: JSON.stringify({
          itemIds: batch,
          itemIdType: 'ASIN',
          marketplace,
          partnerTag,
          partnerType: 'Associates',
          resources: [
            'images.primary.large',
            'itemInfo.title',
            'offersV2.listings.price',
            'customerReviews.starRating',
          ],
        }),
      });

      if (!res.ok) {
        break;
      }

      apiEligible = true;
      const data = await res.json();
      const returned = (data && data.itemsResult && Array.isArray(data.itemsResult.items))
        ? data.itemsResult.items
        : [];

      for (const item of returned) {
        const asin = item && item.asin;
        if (!asin) continue;
        const listing =
          item.offersV2 && Array.isArray(item.offersV2.listings) && item.offersV2.listings[0];
        const money = listing && listing.price && listing.price.money;
        const displayAmount = money && money.displayAmount;
        const imageUrl =
          item.images && item.images.primary && item.images.primary.large && item.images.primary.large.url;
        const title = item.itemInfo && item.itemInfo.title && item.itemInfo.title.displayValue;
        items.push({
          asin,
          title: title || '',
          currentPriceText: displayAmount || '',
          imageUrl: imageUrl || undefined,
          rating:
            item.customerReviews && item.customerReviews.starRating
              ? Number(item.customerReviews.starRating.value) || 0
              : 0,
          source: 'creators_api',
          status: displayAmount ? 'updated' : 'unavailable',
          url: item.detailPageURL || `https://${marketplace}/dp/${asin}/?tag=${partnerTag}&linkCode=ll1`,
        });
      }
    }

    return Response.json(
      {
        success: true,
        region,
        marketplace,
        timestamp: new Date().toISOString(),
        partnerTag,
        credentialsConfigured: true,
        officialApiEligible: apiEligible,
        methodUsed: apiEligible
          ? 'Amazon Creators API v3.2 Oficial'
          : 'No elegible o error en marketplace solicitado',
        itemsProcessed: items.length,
        items,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
        },
      }
    );
  } catch (err) {
    return Response.json(
      { success: false, error: (err && err.message) || 'Error en sincronización de precios' },
      { status: 500 }
    );
  }
}
