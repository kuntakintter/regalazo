import { NextResponse } from 'next/server';
import { PRODUCTS } from '@/data/products';
import {
  isValidActiveAsin,
  INTL_FALLBACK_ASINS,
  AmazonRegion,
  AMAZON_AFFILIATE_TAG_ES,
  AMAZON_AFFILIATE_TAG_INTL,
} from '@/lib/amazon';

export const dynamic = 'force-dynamic';

interface SyncItemResult {
  asin: string;
  title: string;
  previousPriceText: string;
  currentPriceText: string;
  imageUrl?: string;
  source: 'creators_api' | 'cached';
  status: 'updated' | 'unchanged' | 'unavailable';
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

async function getAmazonOAuthToken(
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
    const targetAsin = searchParams.get('asin');
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get('limit') || '10', 10)));
    const region = resolveRequestRegion(request, searchParams.get('region'));
    const marketplaceHost = region === 'intl' ? 'www.amazon.com' : 'www.amazon.es';

    const clientId = process.env.AMAZON_CLIENT_ID;
    const clientSecret = process.env.AMAZON_CLIENT_SECRET;
    const partnerTag =
      region === 'intl'
        ? process.env.AMAZON_PARTNER_TAG_INTL || AMAZON_AFFILIATE_TAG_INTL
        : process.env.AMAZON_PARTNER_TAG || AMAZON_AFFILIATE_TAG_ES;

    const itemsToProcess = (
      targetAsin
        ? PRODUCTS.filter((p) => p.asin === targetAsin && isValidActiveAsin(p.asin))
        : PRODUCTS.filter(
            (p) =>
              isValidActiveAsin(p.asin) &&
              !(region === 'intl' && INTL_FALLBACK_ASINS.has(p.asin || ''))
          ).slice(0, limit)
    ).filter((p): p is typeof p & { asin: string } => Boolean(p.asin));

    const apiToken =
      clientId && clientSecret ? await getAmazonOAuthToken(clientId, clientSecret) : null;

    let apiEligible = false;
    const apiItemMap = new Map<string, { priceText?: string; imageUrl?: string }>();

    if (apiToken && itemsToProcess.length > 0) {
      // Official Creators API supports up to 10 ASINs per getItems batch call
      for (let i = 0; i < itemsToProcess.length; i += 10) {
        const batchAsins = itemsToProcess.slice(i, i + 10).map((p) => p.asin);
        const res = await fetch('https://creatorsapi.amazon/catalog/v1/getItems', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiToken}`,
            'Content-Type': 'application/json',
            'x-marketplace': marketplaceHost,
          },
          body: JSON.stringify({
            itemIds: batchAsins,
            itemIdType: 'ASIN',
            marketplace: marketplaceHost,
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
          apiEligible = false;
          break;
        }

        apiEligible = true;
        const data = await res.json();
        const returnedItems = Array.isArray(data?.itemsResult?.items)
          ? data.itemsResult.items
          : [];
        for (const item of returnedItems) {
          const asin: string | undefined = item?.asin;
          if (!asin) continue;
          const displayAmount: string | undefined =
            item?.offersV2?.listings?.[0]?.price?.money?.displayAmount;
          const imageUrl: string | undefined = item?.images?.primary?.large?.url;
          apiItemMap.set(asin, { priceText: displayAmount, imageUrl });
        }
      }
    }

    const results: SyncItemResult[] = itemsToProcess.map((item) => {
      const apiData = apiItemMap.get(item.asin);
      const livePrice = apiData?.priceText;
      const isUpdated = Boolean(livePrice && livePrice !== item.priceText);
      return {
        asin: item.asin,
        title: item.title,
        previousPriceText: item.priceText,
        currentPriceText: livePrice || item.priceText,
        imageUrl: apiData?.imageUrl,
        source: livePrice ? 'creators_api' : 'cached',
        status: isUpdated ? 'updated' : livePrice ? 'unchanged' : 'unavailable',
      };
    });

    return NextResponse.json({
      success: true,
      region,
      marketplace: marketplaceHost,
      timestamp: new Date().toISOString(),
      partnerTag,
      credentialsConfigured: Boolean(clientId && clientSecret),
      officialApiEligible: apiEligible,
      methodUsed: apiEligible
        ? 'Amazon Creators API v3.2 Oficial'
        : 'Pendiente de elegibilidad Creators API (10 ventas enviadas / 30 días)',
      itemsProcessed: results.length,
      items: results,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Error en sincronización de precios';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  return GET(request);
}
