/**
 * Cloudflare Pages Function: /api/live-search
 * Uses ONLY the official Amazon Creators API v3.2 (OAuth2 LwA EU endpoint).
 * Zero HTML scraping. While the Associates account is below the 10-shipped-sales / 30-day
 * eligibility threshold (403 AssociateNotEligible), it returns an empty result set gracefully
 * so the frontend falls back to curated catalog matches + direct official Amazon search links.
 */

let cachedToken = null;
let cachedTokenExpiresAt = 0;

function formatMoney(amount, currency, isIntl) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return '';
  if (currency === 'USD' || isIntl) {
    return `$${amount.toFixed(2)}`;
  }
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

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
    const query = (url.searchParams.get('q') || '').trim();
    const limit = Math.min(10, Math.max(1, parseInt(url.searchParams.get('limit') || '8', 10)));
    const page = Math.min(10, Math.max(1, parseInt(url.searchParams.get('page') || '1', 10)));
    const minPrice = parseFloat(url.searchParams.get('minPrice') || '') || 0;
    const maxPrice = parseFloat(url.searchParams.get('maxPrice') || '') || 0;
    const sort = url.searchParams.get('sort') || 'featured';
    const dealsOnly = url.searchParams.get('dealsOnly') === '1';

    const regionParam = url.searchParams.get('region');
    const countryHeader = request.headers.get('cf-ipcountry') || '';
    const region =
      regionParam === 'es' || regionParam === 'intl'
        ? regionParam
        : countryHeader && countryHeader.toUpperCase() !== 'ES'
        ? 'intl'
        : 'es';

    if (query.length < 2) {
      return Response.json({ success: true, region, count: 0, page, results: [] });
    }

    const isIntl = region === 'intl';
    const marketplace = isIntl ? 'www.amazon.com' : 'www.amazon.es';
    const baseUrl = isIntl ? 'https://www.amazon.com' : 'https://www.amazon.es';
    const partnerTag = isIntl
      ? (env && env.AMAZON_PARTNER_TAG_INTL) || 'vapegadgets22-20'
      : (env && env.AMAZON_PARTNER_TAG) || 'vapegadgets22-21';

    const clientId = env && env.AMAZON_CLIENT_ID;
    const clientSecret = env && env.AMAZON_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return Response.json({
        success: true,
        region,
        query,
        page,
        source: 'creators_api',
        apiEligible: false,
        count: 0,
        results: [],
      });
    }

    const accessToken = await getCreatorsAccessToken(clientId, clientSecret);
    if (!accessToken) {
      return Response.json({
        success: true,
        region,
        query,
        page,
        source: 'creators_api',
        apiEligible: false,
        count: 0,
        results: [],
      });
    }

    const payload = {
      keywords: query,
      itemCount: limit,
      itemPage: page,
      marketplace,
      partnerTag,
      partnerType: 'Associates',
      resources: [
        'images.primary.large',
        'itemInfo.title',
        'offersV2.listings.price',
        'customerReviews.starRating',
      ],
    };

    if (minPrice > 0) payload.minPrice = Math.round(minPrice * 100);
    if (maxPrice > 0) payload.maxPrice = Math.round(maxPrice * 100);
    if (sort === 'price-asc') payload.sortBy = 'Price:LowToHigh';
    else if (sort === 'price-desc') payload.sortBy = 'Price:HighToLow';
    else if (sort === 'rating') payload.sortBy = 'AvgCustomerReviews';

    const apiRes = await fetch('https://creatorsapi.amazon/catalog/v1/searchItems', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-marketplace': marketplace,
      },
      body: JSON.stringify(payload),
    });

    if (!apiRes.ok) {
      return Response.json({
        success: true,
        region,
        query,
        page,
        source: 'creators_api',
        apiEligible: false,
        count: 0,
        results: [],
      });
    }

    const data = await apiRes.json();
    const rawItems = (data && data.searchResult && Array.isArray(data.searchResult.items))
      ? data.searchResult.items
      : [];

    const results = [];
    for (const item of rawItems) {
      const asin = item && item.asin;
      const title = item && item.itemInfo && item.itemInfo.title && item.itemInfo.title.displayValue;
      const imageUrl = item && item.images && item.images.primary && item.images.primary.large && item.images.primary.large.url;
      const listing = item && item.offersV2 && Array.isArray(item.offersV2.listings) && item.offersV2.listings[0];
      const priceObj = listing && listing.price;
      const money = priceObj && priceObj.money;
      const amount = money && typeof money.amount === 'number' ? money.amount : 0;
      const currency = (money && money.currency) || (isIntl ? 'USD' : 'EUR');
      const priceText = (money && money.displayAmount) || formatMoney(amount, currency, isIntl);

      if (!asin || !title || !imageUrl || !priceText) continue;

      const savingBasis = priceObj && priceObj.savingBasis && priceObj.savingBasis.money;
      const savings = priceObj && priceObj.savings;
      const originalAmount = savingBasis && typeof savingBasis.amount === 'number' ? savingBasis.amount : 0;
      const discountPercent =
        savings && typeof savings.percentage === 'number' && savings.percentage >= 3
          ? Math.round(savings.percentage)
          : originalAmount > amount && amount > 0
          ? Math.round(((originalAmount - amount) / originalAmount) * 100)
          : undefined;
      const originalPriceText =
        discountPercent && originalAmount > amount
          ? (savingBasis && savingBasis.displayAmount) || formatMoney(originalAmount, currency, isIntl)
          : undefined;
      const savingsText =
        discountPercent && savings && savings.money
          ? savings.money.displayAmount || formatMoney(savings.money.amount, currency, isIntl)
          : undefined;

      if (dealsOnly && !discountPercent) continue;

      const rating =
        item && item.customerReviews && item.customerReviews.starRating
          ? Number(item.customerReviews.starRating.value) || 0
          : 0;

      results.push({
        asin,
        title,
        imageUrl,
        priceText,
        originalPriceText,
        discountPercent,
        savingsText,
        rating,
        reviewsCount: 0,
        isPrimeEligible: Boolean(listing && listing.deliveryInfo && listing.deliveryInfo.isPrimeEligible),
        url: item.detailPageURL || `${baseUrl}/dp/${asin}/?tag=${partnerTag}&linkCode=ll1`,
      });
    }

    return Response.json({
      success: true,
      region,
      query,
      page,
      source: 'creators_api',
      apiEligible: true,
      updatedAt: new Date().toISOString(),
      count: results.length,
      results,
    });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message || 'Search error', results: [] },
      { status: 500 }
    );
  }
}
