import { Product } from '@/data/products';
import { parsePrice } from '@/lib/amazon';

export interface GiftRankOptions {
  allowBabyBasics?: boolean;
  preferGender?: 'boy' | 'girl';
}

const NON_GIFT_UTILITY_RE =
  /\b(baber[oa]s?|pa[nñ]al(?:es)?|parches?\s+(?:de\s+)?acn[eé]|pimple\s+patch|acne\s+patch|chupetes?|biber[oó]n(?:es)?|sacaleches|toallitas?\s+h[uú]medas|cepillo\s+de\s+dientes\s+manual|pasta\s+de\s+dientes|compresas?|bastoncillos?)\b/i;

export function getGiftFamily(p: Product): string {
  const text = `${p.category || ''} ${p.subcategory || ''} ${p.title || ''} ${p.searchQuery || ''}`.toLowerCase();
  if (text.includes('auricular') || text.includes('headphone') || text.includes('soundcore') || text.includes('tune 510') || text.includes('airpods')) return 'audio';
  if (text.includes('libro') || text.includes('habitos') || text.includes('hábitos') || text.includes('lectura') || text.includes('novela')) return 'book';
  if (text.includes('figura') || text.includes('funko') || text.includes('banpresto') || text.includes('ichibansho') || text.includes('estatua')) return 'figure';
  if (text.includes('lego') || text.includes('bloques') || text.includes('construccion') || text.includes('construcción')) return 'lego';
  if (text.includes('juego') || text.includes('mesa') || text.includes('cartas') || text.includes('catan') || text.includes('pokemon tcg') || text.includes('puzzle') || text.includes('dobble') || text.includes('fantasma blitz')) return 'games';
  if (text.includes('cafeter') || text.includes('cafe') || text.includes('café') || text.includes('espresso') || text.includes('taza')) return 'coffee';
  if (text.includes('lámpara') || text.includes('lampara') || text.includes('sunset') || text.includes('led') || text.includes('iluminac') || text.includes('tira')) return 'lighting';
  if (text.includes('consola') || text.includes('ps5') || text.includes('switch') || text.includes('mando') || text.includes('gaming') || text.includes('gta')) return 'gaming';
  if (text.includes('smartbox') || text.includes('escapada') || text.includes('experiencia') || text.includes('vuelo')) return 'experience';
  if (text.includes('coche') || text.includes('delorean') || text.includes('die-cast') || text.includes('vehiculo') || text.includes('batmóvil') || text.includes('batmovil')) return 'diecast';
  if (text.includes('baliza') || text.includes('v16') || text.includes('dgt')) return 'v16';
  if (text.includes('mochila') || text.includes('bolsa') || text.includes('maleta') || text.includes('cartera') || text.includes('neceser')) return 'bags';
  if (text.includes('casco') || text.includes('moto') || text.includes('chaqueta')) return 'moto';
  if (text.includes('reloj') || text.includes('smartwatch') || text.includes('band')) return 'watch';
  if (text.includes('perfum') || text.includes('colonia') || text.includes('aroma') || text.includes('difusor')) return 'fragrance';
  if (text.includes('dulce') || text.includes('chuche') || text.includes('chocolate') || text.includes('snack')) return 'sweets';
  if (text.includes('altavoz') || text.includes('speaker') || text.includes('echo dot') || text.includes('alexa')) return 'speaker';
  if (text.includes('babero') || text.includes('pañal') || text.includes('biberon') || text.includes('biberón')) return 'baby-utility';
  return (p.subcategory || p.category || 'other').toLowerCase();
}

export function isEverydayUtilityNonGift(p: Product): boolean {
  const haystack = `${p.title || ''} ${p.subcategory || ''} ${p.category || ''}`;
  return NON_GIFT_UTILITY_RE.test(haystack);
}

/**
 * Balanced gift-worthiness score:
 * - Uses log-smoothed review count × rating so 5€ everyday consumables with 40k reviews
 *   cannot hijack #1 over genuine high-rated gifts (LEGO, board games, V16 beacons, perfumes).
 * - Strongly demotes baby bibs / acne patches / basic utilities unless allowBabyBasics is true.
 */
export function scoreGiftProduct(p: Product, options: GiftRankOptions = {}): number {
  const { allowBabyBasics = false, preferGender } = options;
  const rating = Math.max(3.5, Math.min(5.0, p.rating || 4.4));
  const reviews = Math.max(15, p.reviewsCount || 80);
  const price = parsePrice(p.priceText);

  let score = Math.log10(reviews + 10) * Math.pow(rating, 1.35);

  // Subtle boost for the sweet-spot gift price range (12€ – 95€)
  if (price >= 12 && price <= 95) {
    score *= 1.08;
  } else if (price > 0 && price < 8) {
    score *= 0.82;
  }

  // Boost editorial badges
  if (p.badge && p.badge.trim().length > 0) {
    score *= 1.05;
  }

  // Optional gender alignment nudge for persona hubs
  if (preferGender && p.gender === preferGender) {
    score *= 1.15;
  }

  // Strongly penalize everyday non-gift consumables/utilities on general gift pages
  if (!allowBabyBasics && isEverydayUtilityNonGift(p)) {
    score *= 0.18;
  }

  return score;
}

/**
 * Selects up to `count` diverse, high-converting gift recommendations.
 * First pass enforces unique product families for editorial variety;
 * second pass fills any remaining slots if the pool is narrow.
 */
export function selectTopGifts(
  products: Product[],
  count = 5,
  options: GiftRankOptions = {}
): Product[] {
  if (!products || products.length === 0) return [];

  const deduped: Product[] = [];
  const seenKeys = new Set<string>();
  for (const p of products) {
    const key = (p.asin || p.id || p.title).toLowerCase();
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      deduped.push(p);
    }
  }

  const sorted = [...deduped].sort(
    (a, b) => scoreGiftProduct(b, options) - scoreGiftProduct(a, options)
  );

  const picked: Product[] = [];
  const usedIds = new Set<string>();
  const usedFamilies = new Set<string>();

  for (const item of sorted) {
    if (picked.length >= count) break;
    const fam = getGiftFamily(item);
    if (!usedFamilies.has(fam)) {
      picked.push(item);
      usedIds.add(item.id);
      usedFamilies.add(fam);
    }
  }

  if (picked.length < count) {
    for (const item of sorted) {
      if (picked.length >= count) break;
      if (!usedIds.has(item.id)) {
        picked.push(item);
        usedIds.add(item.id);
      }
    }
  }

  return picked;
}

function cleanSnippet(raw: string, maxLen = 112): string {
  const cleaned = raw
    .replace(/\s+/g, ' ')
    .replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s•·-]+/u, '')
    .trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLen) return cleaned;
  const cut = cleaned.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = lastSpace > 60 ? cut.slice(0, lastSpace) : cut;
  return `${trimmed.replace(/[,;:.]+$/, '')}…`;
}

/**
 * Generates a concise, factual "Por qué acierta" / "Why it wins" summary sentence
 * ideal for both fast-scanning shoppers and AI answer engines (ChatGPT, Perplexity, AI Overviews).
 */
export function getWhyItWinsReason(p: Product, localeKey: string): string {
  const isEs = localeKey === 'es' || localeKey === 'es-us';
  const isEn = localeKey.startsWith('en');

  // For Spanish pages, prefer curated idealFor -> first pro -> first sentence of description
  if (isEs) {
    if (p.idealFor && p.idealFor.trim().length >= 16) {
      return cleanSnippet(p.idealFor, 115);
    }
    if (p.pros && p.pros.length > 0 && p.pros[0].trim().length >= 14) {
      return cleanSnippet(p.pros[0], 115);
    }
    if (p.description && p.description.trim().length >= 16) {
      const firstSentence = p.description.split(/(?<=[.!?])\s+/)[0] || p.description;
      return cleanSnippet(firstSentence, 115);
    }
    const revStr = p.reviewsCount ? `+${p.reviewsCount.toLocaleString('es-ES')} reseñas` : 'muy bien valorado';
    return `Valorado con ${p.rating || 4.6}/5 (${revStr}) y envío rápido Prime.`;
  }

  // Non-Spanish locales: clean factual localized summary (avoids leaking raw Spanish prose on EN/FR/DE/IT/PT pages!)
  const ratingStr = String(p.rating || 4.6);
  const revNum = p.reviewsCount ? p.reviewsCount.toLocaleString('en-US') : '120+';
  if (isEn) {
    return `Top-rated pick (${ratingStr}/5 across ${revNum} verified buyer reviews) with fast Prime delivery.`;
  }
  if (localeKey === 'fr') {
    return `Très bien noté (${ratingStr}/5 sur ${revNum} avis vérifiés) avec livraison rapide Prime.`;
  }
  if (localeKey === 'de') {
    return `Top bewertet (${ratingStr}/5 bei ${revNum} verifizierten Bewertungen) mit schneller Prime-Lieferung.`;
  }
  if (localeKey === 'it') {
    return `Molto apprezzato (${ratingStr}/5 su ${revNum} recensioni verificate) con spedizione rapida Prime.`;
  }
  if (localeKey === 'pt' || localeKey === 'pt-br') {
    return `Muito bem avaliado (${ratingStr}/5 em ${revNum} avaliações verificadas) com entrega rápida.`;
  }
  return `${ratingStr}/5 (${revNum} reviews) · Prime.`;
}
