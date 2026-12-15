import { NextResponse } from 'next/server';
import {
  AmazonRegion,
  AMAZON_AFFILIATE_TAG_ES,
  AMAZON_AFFILIATE_TAG_INTL,
  AMAZON_BASE_URL,
  AMAZON_INTL_URL,
} from '@/lib/amazon';

export const dynamic = 'force-dynamic';

export interface LiveSearchResult {
  asin: string;
  title: string;
  imageUrl: string;
  priceText: string;
  originalPriceText?: string;
  discountPercent?: number;
  savingsText?: string;
  dealBadge?: string;
  rating: number;
  reviewsCount: number;
  isPrimeEligible?: boolean;
  url: string;
}

function resolveRequestRegion(request: Request, regionParam: string | null): AmazonRegion {
  if (regionParam === 'es' || regionParam === 'intl') {
    return regionParam;
  }
  const countryHeader =
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    '';
  if (countryHeader && countryHeader.toUpperCase() !== 'ES') {
    return 'intl';
  }
  return 'es';
}

function formatMoney(amount: number, currency: string, isIntl: boolean): string {
  if (!Number.isFinite(amount) || amount <= 0) return '';
  if (currency === 'USD' || isIntl) {
    return `$${amount.toFixed(2)}`;
  }
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

async function getAmazonCreatorsToken(
  clientId: string,
  clientSecret: string
): Promise<string | null> {
  try {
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
    return data.access_token || null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').trim();
    const limit = Math.min(10, Math.max(1, parseInt(searchParams.get('limit') || '8', 10)));
    const page = Math.min(10, Math.max(1, parseInt(searchParams.get('page') || '1', 10)));
    const region = resolveRequestRegion(request, searchParams.get('region'));

    if (query.length < 2) {
      return NextResponse.json({ success: true, region, count: 0, results: [] });
    }

    const isIntl = region === 'intl';
    const marketplace = isIntl ? 'www.amazon.com' : 'www.amazon.es';
    const baseUrl = isIntl ? AMAZON_INTL_URL : AMAZON_BASE_URL;
    const partnerTag = isIntl
      ? process.env.AMAZON_PARTNER_TAG_INTL || AMAZON_AFFILIATE_TAG_INTL
      : process.env.AMAZON_PARTNER_TAG || AMAZON_AFFILIATE_TAG_ES;

    const clientId = process.env.AMAZON_CLIENT_ID;
    const clientSecret = process.env.AMAZON_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return NextResponse.json({
        success: true,
        region,
        query,
        source: 'creators_api',
        apiEligible: false,
        count: 0,
        results: [],
      });
    }

    const accessToken = await getAmazonCreatorsToken(clientId, clientSecret);
    if (!accessToken) {
      return NextResponse.json({
        success: true,
        region,
        query,
        source: 'creators_api',
        apiEligible: false,
        count: 0,
        results: [],
      });
    }

    const apiRes = await fetch('https://creatorsapi.amazon/catalog/v1/searchItems', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'x-marketplace': marketplace,
      },
      body: JSON.stringify({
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
      }),
    });

    if (!apiRes.ok) {
      return NextResponse.json({
        success: true,
        region,
        query,
        source: 'creators_api',
        apiEligible: false,
        count: 0,
        results: [],
      });
    }

    const data = await apiRes.json();
    const rawItems = Array.isArray(data?.searchResult?.items) ? data.searchResult.items : [];
    const results: LiveSearchResult[] = [];

    for (const item of rawItems) {
      const asin: string | undefined = item?.asin;
      const title: string | undefined = item?.itemInfo?.title?.displayValue;
      const imageUrl: string | undefined = item?.images?.primary?.large?.url;
      const listing = item?.offersV2?.listings?.[0];
      const money = listing?.price?.money;
      const amount = typeof money?.amount === 'number' ? money.amount : 0;
      const currency = money?.currency || (isIntl ? 'USD' : 'EUR');
      const priceText = money?.displayAmount || formatMoney(amount, currency, isIntl);

      if (!asin || !title || !imageUrl || !priceText) continue;

      const savingBasis = listing?.price?.savingBasis?.money;
      const savings = listing?.price?.savings;
      const originalAmount = typeof savingBasis?.amount === 'number' ? savingBasis.amount : 0;
      const discountPercent =
        typeof savings?.percentage === 'number' && savings.percentage >= 3
          ? Math.round(savings.percentage)
          : originalAmount > amount && amount > 0
          ? Math.round(((originalAmount - amount) / originalAmount) * 100)
          : undefined;

      results.push({
        asin,
        title,
        imageUrl,
        priceText,
        originalPriceText:
          discountPercent && originalAmount > amount
            ? savingBasis?.displayAmount || formatMoney(originalAmount, currency, isIntl)
            : undefined,
        discountPercent,
        savingsText:
          discountPercent && savings?.money
            ? savings.money.displayAmount || formatMoney(savings.money.amount, currency, isIntl)
            : undefined,
        rating: Number(item?.customerReviews?.starRating?.value) || 0,
        reviewsCount: 0,
        isPrimeEligible: Boolean(listing?.deliveryInfo?.isPrimeEligible),
        url: item?.detailPageURL || `${baseUrl}/dp/${asin}/?tag=${partnerTag}&linkCode=ll1`,
      });
    }

    return NextResponse.json({
      success: true,
      region,
      query,
      source: 'creators_api',
      apiEligible: true,
      updatedAt: new Date().toISOString(),
      count: results.length,
      results,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error en búsqueda de Amazon';
    return NextResponse.json({ success: false, error: message, results: [] }, { status: 500 });
  }
}
