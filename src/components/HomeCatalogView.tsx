'use client';

import React, { useState, useMemo, useEffect, useCallback, startTransition } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { parsePrice } from '@/lib/amazon';
import { generateProductItemListSchema } from '@/lib/schemaProduct';
import { matchesAnyKeywordWordSafe, matchesPriceFilter } from '@/lib/filterUtils';
import { SEO_AGE_ROUTES } from '@/lib/seoRoutes';
import { SEO_FILTER_ROUTES } from '@/lib/filterRoutes';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { useVoting } from '@/context/VotingContext';
import {
  applyCurrencyDisplay,
  getHubStrings,
  getLocalizedAgeMeta,
  getUiStrings,
  normalizeLocaleKey,
} from '@/lib/i18nContent';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import LiveAmazonProductCard from '@/components/LiveAmazonProductCard';
import GeoTop5Summary from '@/components/GeoTop5Summary';

const FilterBar = dynamic(() => import('@/components/FilterBar'));
const GiftWizard = dynamic(() => import('@/components/GiftWizard'), { ssr: false });
import AmazonPrimeStrip from '@/components/AmazonPrimeStrip';
import AmazonBountiesSection from '@/components/AmazonBountiesSection';
import SeoFaq from '@/components/SeoFaq';
import SocialShareWidget from '@/components/SocialShareWidget';
import ThemeAtmosphere from '@/components/ThemeAtmosphere';
import AmazonLiveSearchCard from '@/components/AmazonLiveSearchCard';
import AmazonGridDiscoveryCard from '@/components/AmazonGridDiscoveryCard';
import ChristmasCountdown from '@/components/ChristmasCountdown';
import {
  PRODUCTS,
  AGE_CATEGORIES,
  GENERAL_CATEGORY_MAPPING,
  Product,
  CLOTHING_SUBFILTERS,
  isClothingCategory,
  ANIME_SERIES_SUBFILTERS,
  isFiguresCategory,
  WHEELS_MOTOR_SUBFILTERS,
  isWheelsMotorCategory,
} from '@/data/products';
import { getCachedAllSiteProducts, loadAllSiteProducts } from '@/lib/lazyCatalog';
import { matchesSearchQuery } from '@/utils/search';
import { LiveSearchResult } from '@/app/api/live-search/route';
import { I18nRouteConfig } from '@/lib/i18nRoutes';
import {
  Gift,
  Baby,
  Puzzle,
  Palette,
  Wand2,
  Rocket,
  Headphones,
  Gamepad2,
  Wine,
  Search,
  Bot,
  Loader2,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
  ArrowRight,
  Clock,
  MessageCircle,
} from 'lucide-react';

function getMadridDaySeed(): number {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Madrid',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const numeric = Number(parts.replace(/-/g, ''));
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 20261202;
  } catch {
    return 20261202;
  }
}

function getMadridMidnightCountdown(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Madrid',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
    const m = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const s = Number(parts.find((p) => p.type === 'second')?.value ?? '0');
    const remaining = Math.max(0, 86400 - (h * 3600 + m * 60 + s));
    const remH = Math.floor(remaining / 3600);
    const remM = Math.floor((remaining % 3600) / 60);
    const remS = remaining % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(remH)}:${pad(remM)}:${pad(remS)}`;
  } catch {
    return '00:00:00';
  }
}

function getHomeCommissionTier(p: Product): 'high-impulse' | 'fashion-perfume' | 'low-tech' | 'standard' {
  const text = `${p.category || ''} ${p.subcategory || ''} ${p.title || ''}`.toLowerCase();
  const price = parsePrice(p.priceText);

  if (
    text.includes('smartphone') ||
    text.includes('telefonía') ||
    text.includes('telefonia') ||
    text.includes('móvil') ||
    text.includes('galaxy s2') ||
    text.includes('iphone') ||
    text.includes('portátil') ||
    text.includes('portatil') ||
    text.includes('consola') ||
    (price > 350 && (text.includes('electrónica') || text.includes('tecnología') || text.includes('tv')))
  ) {
    return 'low-tech';
  }

  if (
    text.includes('perfum') ||
    text.includes('colonia') ||
    text.includes('fragancia') ||
    text.includes('ropa') ||
    text.includes('moda') ||
    text.includes('bolso') ||
    text.includes('calzado') ||
    text.includes('zapatilla')
  ) {
    return 'fashion-perfume';
  }

  if (
    price >= 14 &&
    price <= 140 &&
    (text.includes('juguete') ||
      text.includes('lego') ||
      text.includes('mesa') ||
      text.includes('libro') ||
      text.includes('hogar') ||
      text.includes('cocina') ||
      text.includes('café') ||
      text.includes('cafe') ||
      text.includes('bebé') ||
      text.includes('bebe') ||
      text.includes('montessori') ||
      text.includes('construcción'))
  ) {
    return 'high-impulse';
  }

  return 'standard';
}

function getDailyHash(id: string, seed: number): number {
  let hash = seed * 2654435761;
  for (let i = 0; i < id.length; i++) {
    hash = Math.imul(hash ^ id.charCodeAt(i), 2246822519);
  }
  hash = Math.imul(hash ^ (hash >>> 15), 3266489917);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

const HERO_HARRY_POTTER_SLIDES = [
  {
    src: '/images/products/hp-lego-clase-herbologia-76445.webp',
    alt: 'LEGO Harry Potter Clase de Herbología 76445',
  },
  {
    src: '/images/products/hp-varita-deluxe-30cm.webp',
    alt: 'Varita Oficial Harry Potter Deluxe',
  },
  {
    src: '/images/products/hp-piedra-filosofal-minalima.webp',
    alt: 'Harry Potter y la Piedra Filosofal Edición MinaLima',
  },
  {
    src: '/images/products/hp-funko-pop-harry.webp',
    alt: 'Funko Pop Harry Potter',
  },
] as const;

const HERO_COMPETICION_SLIDES = [
  {
    src: 'https://m.media-amazon.com/images/I/71SJzfPx9FL._AC_UL320_.jpg',
    alt: 'LEGO Speed Champions Ferrari SF-24 F1',
  },
  {
    src: 'https://m.media-amazon.com/images/I/717GupwNxQL._AC_UL320_.jpg',
    alt: 'LEGO Speed Champions Aston Martin Alonso F1',
  },
  {
    src: 'https://m.media-amazon.com/images/I/71vf7FTHtAL._AC_UL320_.jpg',
    alt: 'Thrustmaster T300RS GT Volante Simracing',
  },
  {
    src: 'https://m.media-amazon.com/images/I/51JZNf+GOML._AC_SX342_.jpg',
    alt: 'Gorra Oficial Aston Martin F1 Fernando Alonso 14',
  },
] as const;

const HERO_REACONDICIONADOS_SLIDES = [
  {
    src: '/images/products/phone-iphone-15.jpg',
    alt: 'iPhone 15 Reacondicionado',
  },
  {
    src: 'https://m.media-amazon.com/images/I/713S72KCbFL._AC_UL320_.jpg',
    alt: 'Portátiles y Tablets Reacondicionados',
  },
  {
    src: 'https://m.media-amazon.com/images/I/61O+88bbbSL._AC_UL320_.jpg',
    alt: 'Cafeteras Espresso Reacondicionadas',
  },
  {
    src: 'https://m.media-amazon.com/images/I/51nIKENY-jL._AC_UL320_.jpg',
    alt: 'Smartphones Reacondicionados con Garantía',
  },
] as const;

// Deterministic subtle snowflakes for the Christmas Hero Card (zero hydration drift, 100% GPU CSS)
const HERO_SNOWFLAKES = [
  { left: 3, size: 4.5, opacity: 0.65, duration: 8.4, delay: -1.2 },
  { left: 8, size: 3.5, opacity: 0.50, duration: 10.6, delay: -5.4 },
  { left: 13, size: 5.5, opacity: 0.78, duration: 7.2, delay: -3.1 },
  { left: 18, size: 3, opacity: 0.45, duration: 11.4, delay: -8.2 },
  { left: 23, size: 4.5, opacity: 0.62, duration: 9.0, delay: -2.0 },
  { left: 28, size: 3.5, opacity: 0.48, duration: 12.0, delay: -6.7 },
  { left: 33, size: 5, opacity: 0.72, duration: 7.8, delay: -0.6 },
  { left: 38, size: 3, opacity: 0.46, duration: 10.2, delay: -4.9 },
  { left: 43, size: 4.5, opacity: 0.64, duration: 8.6, delay: -7.1 },
  { left: 48, size: 5.5, opacity: 0.80, duration: 6.9, delay: -2.6 },
  { left: 52, size: 3.5, opacity: 0.52, duration: 9.8, delay: -5.8 },
  { left: 57, size: 5, opacity: 0.74, duration: 7.5, delay: -1.5 },
  { left: 61, size: 3.5, opacity: 0.50, duration: 11.0, delay: -8.9 },
  { left: 66, size: 6, opacity: 0.84, duration: 6.6, delay: -3.8 },
  { left: 70, size: 4, opacity: 0.60, duration: 9.2, delay: -0.9 },
  { left: 74, size: 5, opacity: 0.76, duration: 7.4, delay: -6.1 },
  { left: 78, size: 3.5, opacity: 0.54, duration: 10.4, delay: -4.2 },
  { left: 82, size: 5.5, opacity: 0.82, duration: 7.0, delay: -2.3 },
  { left: 86, size: 4, opacity: 0.62, duration: 8.8, delay: -5.1 },
  { left: 90, size: 5, opacity: 0.78, duration: 7.6, delay: -1.7 },
  { left: 93, size: 3.5, opacity: 0.52, duration: 10.8, delay: -7.5 },
  { left: 96, size: 4.5, opacity: 0.68, duration: 8.2, delay: -3.4 },
] as const;

const HOME_FEATURED_FILTERS = [
  'regalos-para-el',
  'regalos-para-ella',
  'regalos-menos-15-euros',
  'regalos-de-15-a-30-euros',
  'regalos-de-30-a-60-euros',
  'regalos-mas-de-60-euros',
  'minimotos-y-motos-electricas',
  'coches-electricos-para-ninos',
  'figuras-one-piece',
  'figuras-dragon-ball',
  'cartas-y-sobres-pokemon',
  'lego-y-construccion',
  'videojuegos-y-setup-gamer',
  'perfumeria-colonias-y-fragancias',
  'sobre-ruedas-coches-quads-y-patinetes',
  'escapadas-y-experiencias-regalo',
] as const;

const AGE_BANNER_ICONS: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; bg: string; color: string }
> = {
  '0-12m': { icon: Baby, bg: 'bg-rose-50 border-rose-200', color: 'text-rose-600' },
  '1-3': { icon: Puzzle, bg: 'bg-emerald-50 border-emerald-200', color: 'text-emerald-600' },
  '4-6': { icon: Palette, bg: 'bg-amber-50 border-amber-200', color: 'text-amber-600' },
  '7-9': { icon: Wand2, bg: 'bg-indigo-50 border-indigo-200', color: 'text-indigo-600' },
  '10-12': { icon: Rocket, bg: 'bg-blue-50 border-blue-200', color: 'text-blue-600' },
  '13-15': { icon: Headphones, bg: 'bg-violet-50 border-violet-200', color: 'text-violet-600' },
  '16-18': { icon: Gamepad2, bg: 'bg-purple-50 border-purple-200', color: 'text-purple-600' },
  '+18': { icon: Wine, bg: 'bg-rose-50 border-rose-200', color: 'text-rose-700' },
};

// Isolated 1-second midnight countdown so ticking never re-renders the 2,000-node catalog view (fixes INP)
const MidnightCountdownPill = React.memo(function MidnightCountdownPill({ isEs }: { isEs: boolean }) {
  const [countdown, setCountdown] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setCountdown(getMadridMidnightCountdown());
    sync();
    const id = setInterval(sync, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-800 font-semibold">
      <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-hidden="true" />
      <span>{isEs ? 'Finaliza hoy en' : 'Ends today in'}</span>
      <span className="font-black text-rose-700 tabular-nums tracking-tight">
        {countdown ?? '00:00:00'}
      </span>
    </span>
  );
});

// Isolated auto-rotating mini-carousel so slide ticks never re-render the catalog grid (fixes INP)
const HeroMiniCarousel = React.memo(function HeroMiniCarousel({
  slides,
  intervalMs,
  activeDotClass,
}: {
  slides: ReadonlyArray<{ src: string; alt: string }>;
  intervalMs: number;
  activeDotClass: string;
}) {
  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    const mountTimer = setTimeout(() => setMounted(true), 1200);
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => {
      clearTimeout(mountTimer);
      clearInterval(timer);
    };
  }, [slides.length, intervalMs]);

  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0">
      <div className="relative w-28 h-22 sm:w-32 sm:h-24 rounded-xl bg-white p-2 shadow-md overflow-hidden ring-1 ring-white/20">
        {slides.map((slide, idx) =>
          idx === 0 || mounted ? (
            <Image
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="128px"
              loading={idx === 0 ? 'eager' : 'lazy'}
              unoptimized={slide.src.startsWith('http')}
              className={`object-contain p-1.5 transition-opacity duration-500 ease-in-out ${
                idx === slideIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            />
          ) : null
        )}
      </div>
      <div className="flex items-center gap-1" aria-hidden="true">
        {slides.map((slide, idx) => (
          <span
            key={slide.src}
            className={`h-1 rounded-full ${idx === slideIdx ? `w-3.5 ${activeDotClass}` : 'w-1 bg-white/35'}`}
          />
        ))}
      </div>
    </div>
  );
});

export function HomeCatalogView({
  i18nConfig,
  initialDaySeed,
}: {
  i18nConfig?: I18nRouteConfig;
  initialDaySeed?: number;
}) {
  const router = useRouter();
  const {
    localeKey: routeLocaleKey,
    localePath,
    tTerm,
    tBudget,
    ui: routeUi,
    activeCurrency,
    countryCode,
    amazonRegion,
    amazonSiteName,
    formatPrice,
    isRtl,
  } = useActiveLocale();

  const { setIsDrawerOpen } = useVoting();
  const effectiveLocaleKey = i18nConfig
    ? normalizeLocaleKey(i18nConfig.slug)
    : routeLocaleKey;
  const ui = i18nConfig ? getUiStrings(effectiveLocaleKey) : routeUi;
  const isEs = effectiveLocaleKey === 'es' || effectiveLocaleKey === 'es-us';

  const [selectedAge, setSelectedAge] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedClothingSub, setSelectedClothingSub] = useState<string>('all');
  const [selectedAnimeSub, setSelectedAnimeSub] = useState<string>('all');
  const [selectedWheelsSub, setSelectedWheelsSub] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<'all' | 'boy' | 'girl' | 'reveal'>('all');
  const [selectedPrice, setSelectedPrice] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);
  const [dailySeed, setDailySeed] = useState<number>(initialDaySeed ?? 0);
  const [fullCatalog, setFullCatalog] = useState<Product[] | null>(() => getCachedAllSiteProducts());

  // Sync Madrid daily seed once on mount without running a 1s interval on the whole page
  useEffect(() => {
    const nextSeed = getMadridDaySeed();
    setDailySeed((prev) => (prev === nextSeed ? prev : nextSeed));
  }, []);

  const [liveAmazonProducts, setLiveAmazonProducts] = useState<LiveSearchResult[]>([]);
  const [isLoadingLive, setIsLoadingLive] = useState(false);

  const needsFullCatalog =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedClothingSub !== 'all' ||
    selectedAnimeSub !== 'all' ||
    selectedWheelsSub !== 'all';

  // Lazy-load the 1.1 MB multi-niche catalog only when user searches or picks a niche filter
  useEffect(() => {
    if (!needsFullCatalog || fullCatalog) return;
    let active = true;
    loadAllSiteProducts().then((items) => {
      if (active) {
        startTransition(() => setFullCatalog(items));
      }
    });
    return () => {
      active = false;
    };
  }, [needsFullCatalog, fullCatalog]);

  const handleQuickPrompt = (promptItem: {
    query: string;
    price?: string;
    category?: string;
    age?: string;
    gender?: 'boy' | 'girl' | 'reveal' | 'all';
    sort?: 'featured' | 'price-asc' | 'price-desc' | 'rating';
  }) => {
    startTransition(() => {
      setSearchQuery(promptItem.query);
      setSelectedPrice(promptItem.price || 'all');
      setSelectedGender(promptItem.gender || 'all');
      setSortBy(promptItem.sort || 'featured');
      setSelectedAge(promptItem.age || 'all');
      if (promptItem.category) {
        setSelectedCategory(promptItem.category);
      } else {
        setSelectedCategory('all');
      }
      setSelectedClothingSub('all');
      setSelectedAnimeSub('all');
      setSelectedWheelsSub('all');
      setVisibleCount(20);
      setLiveAmazonProducts([]);
    });
  };

  const handleSelectAge = (age: string) => {
    startTransition(() => {
      setSelectedAge(age);
      setSelectedCategory('all');
      setSelectedClothingSub('all');
      setSelectedAnimeSub('all');
      setSelectedWheelsSub('all');
      setVisibleCount(18);
      if (selectedPrice !== 'all') setSelectedPrice('all');
      if (searchQuery) setSearchQuery('');
      setLiveAmazonProducts([]);
    });
  };

  const handleSelectCategory = (cat: string) => {
    startTransition(() => {
      setSelectedCategory(cat);
      setSelectedClothingSub('all');
      setSelectedAnimeSub('all');
      setSelectedWheelsSub('all');
      if (selectedPrice !== 'all') setSelectedPrice('all');
      if (searchQuery) setSearchQuery('');
      setLiveAmazonProducts([]);
    });
  };

  const handleSelectClothingSub = (sub: string) => {
    startTransition(() => {
      setSelectedClothingSub(sub);
      setVisibleCount(18);
      setLiveAmazonProducts([]);
    });
  };

  const handleSelectAnimeSub = (sub: string) => {
    startTransition(() => {
      setSelectedAnimeSub(sub);
      setVisibleCount(18);
      setLiveAmazonProducts([]);
    });
  };

  const handleSelectWheelsSub = (sub: string) => {
    startTransition(() => {
      setSelectedWheelsSub(sub);
      setVisibleCount(18);
      setLiveAmazonProducts([]);
    });
  };

  const handleSelectGender = (gender: 'all' | 'boy' | 'girl' | 'reveal') => {
    startTransition(() => {
      setSelectedGender(gender);
      setVisibleCount(18);
      if (searchQuery) setSearchQuery('');
      setLiveAmazonProducts([]);
    });
  };

  const handleSearchChange = (query: string) => {
    startTransition(() => {
      setSearchQuery(query);
      setLiveAmazonProducts([]);
      if (query.trim().length > 0) {
        if (selectedAge !== 'all') setSelectedAge('all');
        if (selectedCategory !== 'all') setSelectedCategory('all');
        if (selectedClothingSub !== 'all') setSelectedClothingSub('all');
        if (selectedAnimeSub !== 'all') setSelectedAnimeSub('all');
        if (selectedWheelsSub !== 'all') setSelectedWheelsSub('all');
        if (selectedGender !== 'all') setSelectedGender('all');
        if (selectedPrice !== 'all') setSelectedPrice('all');
      }
    });
  };

  // Filter products across lazy-loaded full catalog for search, category or subfilters
  const filteredProducts = useMemo(() => {
    const isSearching = searchQuery.trim() !== '';
    const sourceCatalog = needsFullCatalog && fullCatalog ? fullCatalog : PRODUCTS;

    return sourceCatalog.filter((product) => {
      // 1. Search query filter
      if (isSearching && !matchesSearchQuery(product, searchQuery)) {
        return false;
      }

      // 2. Gender filter
      if (!isSearching && selectedGender === 'reveal') {
        const isRevealSub = product.subcategory === 'Fiestas y Revelación de Género';
        const hasRevealKeyword =
          product.title.toLowerCase().includes('revelación') ||
          product.description.toLowerCase().includes('revelación') ||
          product.searchQuery.toLowerCase().includes('revelacion');
        if (!isRevealSub && !hasRevealKeyword) return false;
      } else if (!isSearching && selectedGender !== 'all') {
        if (product.gender !== 'unisex' && product.gender !== selectedGender) {
          return false;
        }
      }

      // 3. Age filter
      if (!isSearching && selectedAge !== 'all' && product.ageRange !== selectedAge) {
        return false;
      }

      // 4. Category / Subcategory filter
      if (!isSearching && selectedCategory !== 'all') {
        const sel = selectedCategory.trim();

        if (selectedAge !== 'all') {
          if (product.subcategory.toLowerCase() !== sel.toLowerCase()) {
            return false;
          }
        } else {
          const allowedSubcategories = GENERAL_CATEGORY_MAPPING[sel] || [sel];
          const matchesMapping = allowedSubcategories.some(
            (allowed) => allowed.toLowerCase() === product.subcategory.toLowerCase()
          );
          if (!matchesMapping) {
            return false;
          }
        }
      }

      // 4.5. Clothing subfilter (word-boundary safe)
      if (!isSearching && isClothingCategory(selectedCategory) && selectedClothingSub !== 'all') {
        const currentSub = CLOTHING_SUBFILTERS.find((s) => s.id === selectedClothingSub);
        if (currentSub && currentSub.keywords.length > 0) {
          const textToMatch = `${product.title} ${product.description} ${product.subcategory} ${product.searchQuery}`.toLowerCase();
          if (!matchesAnyKeywordWordSafe(textToMatch, currentSub.keywords)) {
            return false;
          }
        }
      }

      // 4.6. Anime & Series subfilter (word-boundary safe: avoids 'ace'/'boros'/'vegeta' false positives)
      if (!isSearching && isFiguresCategory(selectedCategory) && selectedAnimeSub !== 'all') {
        const currentAnime = ANIME_SERIES_SUBFILTERS.find((s) => s.id === selectedAnimeSub);
        if (currentAnime && currentAnime.keywords.length > 0) {
          const textToMatch = `${product.title} ${product.description} ${product.subcategory} ${product.searchQuery} ${product.badge}`.toLowerCase();
          if (!matchesAnyKeywordWordSafe(textToMatch, currentAnime.keywords)) {
            return false;
          }
        }
      }

      // 4.7. Wheels & Motor subfilter (word-boundary safe + scope guard)
      if (!isSearching && isWheelsMotorCategory(selectedCategory) && selectedWheelsSub !== 'all') {
        const currentWheel = WHEELS_MOTOR_SUBFILTERS.find((s) => s.id === selectedWheelsSub);
        if (currentWheel && currentWheel.keywords.length > 0) {
          const isWheelsScope =
            isWheelsMotorCategory(product.subcategory) ||
            isWheelsMotorCategory(product.category) ||
            product.subcategory === 'Coches RC y Teledirigidos' ||
            product.id.startsWith('wheels-') ||
            product.id.startsWith('13-') ||
            product.id.startsWith('46-');
          if (!isWheelsScope) return false;

          const textToMatch = `${product.title} ${product.description} ${product.subcategory} ${product.searchQuery} ${product.badge}`.toLowerCase();
          if (!matchesAnyKeywordWordSafe(textToMatch, currentWheel.keywords)) {
            return false;
          }
        }
      }

      // 5. Price filter (supports all presets including 15-30, 30-60, >60)
      if (selectedPrice !== 'all' && !matchesPriceFilter(product.priceText, selectedPrice)) {
        return false;
      }

      return true;
    });
  }, [
    selectedAge,
    selectedCategory,
    selectedClothingSub,
    selectedAnimeSub,
    selectedWheelsSub,
    selectedGender,
    selectedPrice,
    searchQuery,
    needsFullCatalog,
    fullCatalog,
  ]);

  const sortedFilteredProducts = useMemo(() => {
    const list = [...filteredProducts];
    const isDefaultHomeFeed =
      sortBy === 'featured' &&
      selectedAge === 'all' &&
      selectedCategory === 'all' &&
      selectedGender === 'all' &&
      selectedPrice === 'all' &&
      searchQuery.trim() === '';

    if (sortBy === 'price-asc') {
      list.sort((a, b) => parsePrice(a.priceText) - parsePrice(b.priceText));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => parsePrice(b.priceText) - parsePrice(a.priceText));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (isDefaultHomeFeed) {
      // Daily 00:00 (Europe/Madrid) balanced rotation:
      // - Keep top-rated (>=4.6★) impulse gifts (7%-10% Amazon categories) up front
      // - Push expensive low-commission smartphones/tech out of row 1
      // - Strictly cap perfume/fashion/bags (max 1 in first 4, max 2 in first 12) so Home stays varied!
      const topPool = list.filter((p) => p.rating >= 4.6 && p.imageUrl);
      const restPool = list.filter((p) => !(p.rating >= 4.6 && p.imageUrl));

      const scoreProduct = (p: Product) => {
        const tier = getHomeCommissionTier(p);
        const tierBonus =
          tier === 'high-impulse'
            ? 14
            : tier === 'fashion-perfume'
            ? 10
            : tier === 'low-tech'
            ? -38
            : 0;
        const hashBoost = dailySeed > 0 ? getDailyHash(p.id, dailySeed) * 42 : 0;
        return (
          (p.rating || 4.6) * 20 +
          Math.min(Math.log10((p.reviewsCount || 10) + 1) * 8, 32) +
          tierBonus +
          hashBoost
        );
      };

      topPool.sort((a, b) => scoreProduct(b) - scoreProduct(a));

      // Diversify the top 20 slots with strict category balance and fashion/perfume cap
      const diversifiedTop: Product[] = [];
      const remainingTop = [...topPool];
      const usedSubcatsInWindow: string[] = [];
      let fashionPerfumeInTop4 = 0;
      let fashionPerfumeInTop12 = 0;

      while (diversifiedTop.length < 20 && remainingTop.length > 0) {
        const slotIndex = diversifiedTop.length;
        const pickIdx = remainingTop.findIndex((item) => {
          const tier = getHomeCommissionTier(item);
          // Never put expensive low-commission phones/tech in the first 8 slots
          if (slotIndex < 8 && tier === 'low-tech') return false;
          // Cap perfume/fashion/bags so homepage stays a diverse gift store
          if (tier === 'fashion-perfume') {
            if (slotIndex < 4 && fashionPerfumeInTop4 >= 1) return false;
            if (slotIndex < 12 && fashionPerfumeInTop12 >= 2) return false;
          }
          // Avoid repeating same subcategory within 4-card window
          if (usedSubcatsInWindow.slice(-3).includes(item.subcategory)) return false;
          return true;
        });

        const chosen = remainingTop.splice(pickIdx >= 0 ? pickIdx : 0, 1)[0];
        const chosenTier = getHomeCommissionTier(chosen);
        if (chosenTier === 'fashion-perfume') {
          if (slotIndex < 4) fashionPerfumeInTop4++;
          if (slotIndex < 12) fashionPerfumeInTop12++;
        }
        diversifiedTop.push(chosen);
        usedSubcatsInWindow.push(chosen.subcategory);
      }

      restPool.sort(
        (a, b) => (b.reviewsCount || 0) * (b.rating || 1) - (a.reviewsCount || 0) * (a.rating || 1)
      );

      return [...diversifiedTop, ...remainingTop, ...restPool];
    } else {
      list.sort((a, b) => {
        if (selectedGender === 'girl') {
          const aGirl = a.gender === 'girl' ? 1 : 0;
          const bGirl = b.gender === 'girl' ? 1 : 0;
          if (aGirl !== bGirl) return bGirl - aGirl;
        } else if (selectedGender === 'boy') {
          const aBoy = a.gender === 'boy' ? 1 : 0;
          const bBoy = b.gender === 'boy' ? 1 : 0;
          if (aBoy !== bBoy) return bBoy - aBoy;
        }
        return (b.reviewsCount || 0) * (b.rating || 1) - (a.reviewsCount || 0) * (a.rating || 1);
      });
    }
    return list;
  }, [
    filteredProducts,
    sortBy,
    selectedGender,
    selectedAge,
    selectedCategory,
    selectedPrice,
    searchQuery,
    dailySeed,
  ]);

  // Structured Data ItemList matching active currency & Amazon region
  const itemListSchema = useMemo(() => {
    const listName = i18nConfig ? i18nConfig.h1 : 'Ideas de Regalo Recomendadas';
    return generateProductItemListSchema(sortedFilteredProducts, listName, {
      currency: activeCurrency,
      countryCode,
      region: amazonRegion,
      brandFallback: ui.brandName,
    });
  }, [sortedFilteredProducts, i18nConfig, activeCurrency, countryCode, amazonRegion, ui.brandName]);

  const sortedLiveAmazonProducts = useMemo(() => {
    const list = [...liveAmazonProducts];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => parsePrice(a.priceText) - parsePrice(b.priceText));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => parsePrice(b.priceText) - parsePrice(a.priceText));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [liveAmazonProducts, sortBy]);

  const currentAgeMeta = useMemo(() => {
    return AGE_CATEGORIES.find((c) => c.id === selectedAge);
  }, [selectedAge]);

  const currentAgeRouteSlug = useMemo(() => {
    if (!currentAgeMeta) return '';
    const match = Object.values(SEO_AGE_ROUTES).find((r) => r.ageId === currentAgeMeta.id);
    return match?.ageSlug || '';
  }, [currentAgeMeta]);

  const localizedAgeMeta = useMemo(() => {
    if (!currentAgeRouteSlug) return null;
    return getLocalizedAgeMeta(effectiveLocaleKey, currentAgeRouteSlug, activeCurrency);
  }, [effectiveLocaleKey, currentAgeRouteSlug, activeCurrency]);

  const liveSearchQuery = useMemo(() => {
    if (searchQuery.trim().length > 0) return searchQuery.trim();

    const parts: string[] = [];

    if (isClothingCategory(selectedCategory) && selectedClothingSub !== 'all') {
      const subObj = CLOTHING_SUBFILTERS.find((s) => s.id === selectedClothingSub);
      if (subObj) parts.push(subObj.searchPhrase);
    } else if (isFiguresCategory(selectedCategory) && selectedAnimeSub !== 'all') {
      const animeObj = ANIME_SERIES_SUBFILTERS.find((s) => s.id === selectedAnimeSub);
      if (animeObj) parts.push(animeObj.searchPhrase);
    } else if (isWheelsMotorCategory(selectedCategory) && selectedWheelsSub !== 'all') {
      const wheelObj = WHEELS_MOTOR_SUBFILTERS.find((s) => s.id === selectedWheelsSub);
      if (wheelObj) parts.push(wheelObj.searchPhrase);
    } else if (isWheelsMotorCategory(selectedCategory)) {
      parts.push('coche electrico para ninos 12v quad minimoto patinete electrico');
    } else if (selectedCategory === 'Cartas y Sobres Pokémon') {
      parts.push('cartas pokemon sobres booster box elite trainer album tcg oficial');
    } else if (selectedCategory === 'Figuras de Colección y Cine') {
      parts.push('figuras coleccion anime peliculas jurassic park fast furious dodge charger jada toys batman');
    } else if (selectedCategory && selectedCategory !== 'all') {
      parts.push(selectedCategory);
    }

    if (selectedGender === 'boy') parts.push('nino');
    else if (selectedGender === 'girl') parts.push('nina');

    if (selectedAge && selectedAge !== 'all') {
      const ageMap: Record<string, string> = {
        '0-12m': 'bebes',
        '1-3': '1 a 3 anos',
        '4-6': '4 a 6 anos',
        '7-9': '7 a 9 anos',
        '10-12': '10 a 12 anos',
        '13-15': '13 a 15 anos',
        '16-18': '16 a 18 anos',
        '+18': 'adultos',
      };
      parts.push(ageMap[selectedAge] || `${selectedAge} anos`);
    }

    if (parts.length === 0) {
      return isEs ? 'ideas regalos originales amazon' : 'best original gift ideas';
    }

    return parts.join(' ');
  }, [
    searchQuery,
    selectedCategory,
    selectedClothingSub,
    selectedAnimeSub,
    selectedWheelsSub,
    selectedGender,
    selectedAge,
    isEs,
  ]);

  const handleLoadLiveToGrid = useCallback(async () => {
    if (isLoadingLive) return;
    setIsLoadingLive(true);
    try {
      const res = await fetch(
        `/api/live-search?q=${encodeURIComponent(liveSearchQuery)}&limit=12&region=${amazonRegion}`
      );
      const data = await res.json();
      if (data.success && Array.isArray(data.results)) {
        setLiveAmazonProducts((prev) => {
          const existingAsins = new Set(prev.map((p) => p.asin));
          const newItems = data.results.filter((p: LiveSearchResult) => !existingAsins.has(p.asin));
          return [...prev, ...newItems];
        });
      }
    } catch (err) {
      console.error('Error fetching live Amazon products:', err);
    } finally {
      setIsLoadingLive(false);
    }
  }, [isLoadingLive, liveSearchQuery, amazonRegion]);

  useEffect(() => {
    const hasFilter =
      selectedCategory !== 'all' ||
      selectedAge !== 'all' ||
      selectedGender !== 'all' ||
      searchQuery.trim().length > 0;

    if (hasFilter && liveSearchQuery) {
      let isMounted = true;
      setIsLoadingLive(true);

      const timer = setTimeout(() => {
        fetch(`/api/live-search?q=${encodeURIComponent(liveSearchQuery)}&limit=8&region=${amazonRegion}`)
          .then((res) => res.json())
          .then((data) => {
            if (isMounted && data.success && Array.isArray(data.results)) {
              setLiveAmazonProducts(data.results);
            }
          })
          .catch((err) => console.error(err))
          .finally(() => {
            if (isMounted) setIsLoadingLive(false);
          });
      }, 120);

      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    } else {
      setLiveAmazonProducts([]);
    }
  }, [selectedCategory, selectedAge, selectedGender, searchQuery, liveSearchQuery, amazonRegion]);

  useEffect(() => {
    const applyCategoryFromUrl = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash;
      if (hash === '#categoria-cartas-pokemon') {
        setSelectedCategory('Cartas y Sobres Pokémon');
        setSelectedAge('all');
        setSelectedClothingSub('all');
        setSelectedAnimeSub('all');
        setTimeout(() => {
          const el = document.getElementById('catalogo-productos');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }
      if (hash === '#categoria-figuras-anime') {
        setSelectedCategory('Figuras de Colección y Cine');
        setSelectedAge('all');
        setSelectedClothingSub('all');
        setSelectedAnimeSub('all');
        setTimeout(() => {
          const el = document.getElementById('catalogo-productos');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const queryParam = params.get('q') || params.get('search') || params.get('query');
      if (queryParam) {
        handleSearchChange(queryParam);
        setTimeout(() => {
          const el = document.getElementById('catalogo-productos');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
        return;
      }

      const cat = params.get('categoria') || params.get('cat');
      if (cat === 'cartas-pokemon' || cat === 'pokemon') {
        setSelectedCategory('Cartas y Sobres Pokémon');
        setSelectedAge('all');
        setSelectedClothingSub('all');
        setSelectedAnimeSub('all');
      } else if (cat === 'figuras-anime' || cat === 'anime' || cat === 'figuras') {
        setSelectedCategory('Figuras de Colección y Cine');
        setSelectedAge('all');
        setSelectedClothingSub('all');
        const serie = params.get('serie');
        if (serie) setSelectedAnimeSub(serie);
      }
    };

    applyCategoryFromUrl();

    const handleCategoryEvent = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        setSelectedCategory(customEvent.detail);
        setSelectedAge('all');
        setSelectedClothingSub('all');
        setSelectedAnimeSub('all');
        setTimeout(() => {
          const el = document.getElementById('catalogo-productos');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      }
    };

    const handleSearchEvent = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (typeof customEvent.detail === 'string') {
        handleSearchChange(customEvent.detail);
        setTimeout(() => {
          const el = document.getElementById('catalogo-productos');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      }
    };

    const handleOpenWizard = () => setIsAiModalOpen(true);

    window.addEventListener('select-category', handleCategoryEvent);
    window.addEventListener('site-search', handleSearchEvent);
    window.addEventListener('popstate', applyCategoryFromUrl);
    window.addEventListener('hashchange', applyCategoryFromUrl);
    window.addEventListener('open-ai-wizard', handleOpenWizard);

    return () => {
      window.removeEventListener('select-category', handleCategoryEvent);
      window.removeEventListener('site-search', handleSearchEvent);
      window.removeEventListener('popstate', applyCategoryFromUrl);
      window.removeEventListener('hashchange', applyCategoryFromUrl);
      window.removeEventListener('open-ai-wizard', handleOpenWizard);
    };
  }, []);

  const handleApplyRecommendation = (filters: {
    age: string;
    category: string;
    gender: 'all' | 'boy' | 'girl' | 'reveal';
    price: string;
    searchQuery?: string;
    hubUrl?: string;
  }) => {
    if (filters.hubUrl) {
      router.push(localePath(filters.hubUrl));
      return;
    }
    setSearchQuery(filters.searchQuery || '');
    setSelectedAge(filters.age);
    setSelectedCategory(filters.category);
    setSelectedGender(filters.gender);
    setSelectedPrice(filters.price);
    setLiveAmazonProducts([]);
  };

  const santaHub = getHubStrings(effectiveLocaleKey, 'carta-papa-noel');
  const votingHub = getHubStrings(effectiveLocaleKey, 'votar');
  const gtaHub = getHubStrings(effectiveLocaleKey, 'regalos-gta-6');
  const gamingHub = getHubStrings(effectiveLocaleKey, 'gaming');
  const bikersHub = getHubStrings(effectiveLocaleKey, 'motoristas');
  const coffeeHub = getHubStrings(effectiveLocaleKey, 'amantes-del-cafe');
  const under20Hub = getHubStrings(effectiveLocaleKey, 'regalos-menos-20-euros');

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen relative flex flex-col bg-[#f1f3f6] text-slate-900 selection:bg-amber-500 selection:text-slate-950 overflow-x-hidden w-full max-w-full"
    >
      {/* Product Stars & Reviews ItemList Schema for Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <ThemeAtmosphere />

      <Header
        currentTheme="classic"
        onThemeChange={() => {}}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />
      <AmazonPrimeStrip placement="home_top_strip" />

      <main className="flex-1 max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 w-full z-10">
        {/* V3 VIBRANT 3-CARD EDITORIAL HERO SHOWCASE (Native smooth rounded-2xl overflow-hidden) */}
        <section aria-label="Destacados de temporada" className="mb-5 sm:mb-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4">
            {/* CARD 1 (LEFT 6 COLS): CARTA MÁGICA A PAPÁ NOEL Y REYES MAGOS */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#8a1420] via-[#6b111b] to-[#1a0b10] text-white shadow-md ring-1 ring-amber-400/35 p-5 sm:p-6 flex flex-col justify-between min-h-[220px] sm:min-h-[248px] group">
              <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
              {/* Subtle GPU-only CSS snowfall clipped inside this card (0 JS, 0 CLS) */}
              <div
                aria-hidden="true"
                className="hero-snowfall absolute inset-0 overflow-hidden pointer-events-none select-none z-[1]"
              >
                {HERO_SNOWFLAKES.map((flake, idx) => (
                  <span
                    key={idx}
                    className={
                      idx % 2 === 0
                        ? 'hero-snowflake hero-snowflake-a'
                        : 'hero-snowflake hero-snowflake-b'
                    }
                    style={{
                      left: `${flake.left}%`,
                      width: `${flake.size}px`,
                      height: `${flake.size}px`,
                      opacity: flake.opacity,
                      animationDuration: `${flake.duration}s`,
                      animationDelay: `${flake.delay}s`,
                    }}
                  />
                ))}
              </div>
              <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#fde047] text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-xs">
                  {isEs ? 'ESPECIAL REYES MAGOS 2027 · GRATIS' : ui.badgeUpdated2026}
                </span>
                <div className="hidden sm:block scale-90 origin-right">
                  <ChristmasCountdown target={isEs ? 'reyes' : 'santa'} />
                </div>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-2.5 sm:gap-3">
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl sm:text-[27px] font-black tracking-tight leading-[1.12] text-white mb-2">
                    {isEs ? (
                      <>
                        Carta Mágica a los{' '}
                        <span className="block text-[#ffd814]">Reyes Magos</span>
                      </>
                    ) : (
                      santaHub.breadcrumbLabel
                    )}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-rose-100/90 leading-snug mb-3.5 max-w-sm">
                    {isEs
                      ? 'Elige juguetes del catálogo, imprime en A4 gratis y vota a tu Rey Mago favorito.'
                      : santaHub.subtitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {isEs ? (
                      <Link
                        href="/carta-reyes-magos"
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-slate-950 font-black text-xs sm:text-[13px] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>👑 Carta Reyes Magos</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <Link
                        href={localePath('/votar')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-slate-950 font-black text-xs sm:text-[13px] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{votingHub.breadcrumbLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>

                <div
                  className={
                    isEs
                      ? 'relative w-32 h-[94px] sm:w-52 sm:h-[152px] lg:w-40 lg:h-[118px] xl:w-[218px] xl:h-[160px] shrink-0 -mb-2.5 -mr-2 select-none pointer-events-none'
                      : 'relative w-28 h-28 sm:w-40 sm:h-40 shrink-0 -mb-2 -mr-1 select-none pointer-events-none'
                  }
                >
                  <Image
                    src={isEs ? '/images/cast-reyes-magos.png' : '/images/cast-reyes-magos.png'}
                    alt={
                      isEs
                        ? 'Los Reyes Magos Melchor, Gaspar y Baltasar'
                        : 'The Three Wise Men'
                    }
                    fill
                    sizes={
                      isEs
                        ? '(max-width: 640px) 128px, (max-width: 1024px) 208px, (max-width: 1280px) 160px, 228px'
                        : '(max-width: 640px) 112px, 160px'
                    }
                    priority
                    fetchPriority="high"
                    loading="eager"
                    className="object-contain object-bottom drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
            </div>

            {/* CARD 2 (MIDDLE 3 COLS): ESPECIAL HARRY POTTER (ES) / MOTORSPORT HUB (EN) */}
            {isEs ? (
              <div className="lg:col-span-3 relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#150e29] via-[#2b174f] to-[#4c1d1d] text-white shadow-md ring-1 ring-amber-400/40 p-5 flex flex-col justify-between min-h-[210px] sm:min-h-[248px] group">
                <div className="relative z-10">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#ffd814] text-slate-950 font-black text-[10px] uppercase tracking-wider mb-3">
                    ⚡ SERIE HBO · EP 3 EL 4 ENE
                  </span>
                  <h2 className="text-xl sm:text-[22px] font-black tracking-tight leading-[1.15] text-white mb-1.5">
                    Especial{' '}
                    <span className="block text-[#ffd814]">Harry Potter</span>
                  </h2>
                  <p className="text-xs text-slate-200/90 leading-snug mb-3">
                    Cómo ver la serie en España + regalos de LEGO, varitas y libros.
                  </p>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-2 mt-auto">
                  <Link
                    href="/harrypotter"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-black text-xs shadow-sm transition-colors cursor-pointer shrink-0"
                  >
                    <span>Explorar</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <HeroMiniCarousel
                    slides={HERO_HARRY_POTTER_SLIDES}
                    intervalMs={3200}
                    activeDotClass="bg-[#ffd814]"
                  />
                </div>
              </div>
            ) : (
              <div className="lg:col-span-3 relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#141418] via-[#2b0b12] to-[#5c0d17] text-white shadow-md ring-1 ring-red-500/35 p-5 flex flex-col justify-between min-h-[210px] sm:min-h-[248px] group">
                <div className="relative z-10">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#dc2626] text-white font-black text-[10px] uppercase tracking-wider mb-3">
                    F1 · MOTOGP · SIMRACING
                  </span>
                  <h2 className="text-xl sm:text-[22px] font-black tracking-tight leading-[1.15] text-white mb-1.5">
                    Motorsport Hub
                  </h2>
                  <p className="text-xs text-slate-200/90 leading-snug mb-3">
                    F1, MotoGP, Ferrari &amp; SimRacing official gifts.
                  </p>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-2 mt-auto">
                  <Link
                    href={localePath('/competicion')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-black text-xs shadow-sm transition-colors cursor-pointer shrink-0"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <HeroMiniCarousel
                    slides={HERO_COMPETICION_SLIDES}
                    intervalMs={3200}
                    activeDotClass="bg-[#fde047]"
                  />
                </div>
              </div>
            )}

            {/* CARD 3 (RIGHT 3 COLS): REACONDICIONADOS HASTA -50% */}
            <div className="lg:col-span-3 relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#064e3b] via-[#043f30] to-[#022c22] text-white shadow-md ring-1 ring-emerald-400/35 p-5 flex flex-col justify-between min-h-[210px] sm:min-h-[248px] group">
              <div className="relative z-10">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 font-black text-[10px] uppercase tracking-wider mb-3">
                  {isEs ? '1 AÑO GARANTÍA AMAZON' : '1-YEAR AMAZON WARRANTY'}
                </span>
                <h2 className="text-xl sm:text-[22px] font-black tracking-tight leading-[1.15] text-white mb-1.5">
                  {isEs ? (
                    <>
                      Reacondicionados{' '}
                      <span className="block text-emerald-300">hasta -50%</span>
                    </>
                  ) : (
                    'Renewed up to -50%'
                  )}
                </h2>
                <p className="text-xs text-emerald-100/90 leading-snug mb-3">
                  {isEs
                    ? 'iPhone, iPad y cafeteras como nuevos con test de 40 puntos.'
                    : 'Certified iPhone, iPad & espresso machines.'}
                </p>
              </div>

              <div className="relative z-10 flex items-end justify-between gap-2 mt-auto">
                <Link
                  href={localePath('/reacondicionados')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-black text-xs shadow-sm transition-colors cursor-pointer shrink-0"
                >
                  <span>{isEs ? 'Ver Chollos' : 'View Deals'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <HeroMiniCarousel
                  slides={HERO_REACONDICIONADOS_SLIDES}
                  intervalMs={3800}
                  activeDotClass="bg-emerald-300"
                />
              </div>
            </div>
          </div>
        </section>

        {/* AI GIFT ASSISTANT MODAL (lazy-mounted only when opened) */}
        {isAiModalOpen && (
          <GiftWizard
            isOpen={isAiModalOpen}
            initialAge={selectedAge}
            initialGender={selectedGender}
            onClose={() => setIsAiModalOpen(false)}
            onApplyRecommendation={handleApplyRecommendation}
          />
        )}

        {/* CATALOG TOOLBAR + COMPACT 1-ROW QUICK FILTERS */}
        <div id="catalogo-productos" className="pt-0">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs mb-4 sm:mb-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight flex flex-wrap items-center gap-2">
                  <span>
                    {selectedCategory !== 'all'
                      ? tTerm(selectedCategory)
                      : currentAgeMeta && localizedAgeMeta
                      ? localizedAgeMeta.h1
                      : i18nConfig
                      ? applyCurrencyDisplay(i18nConfig.h1, activeCurrency)
                      : isEs
                      ? 'Ideas de Regalos Originales: Los Mejor Valorados Hoy'
                      : ui.showingAllCatalog}
                  </span>
                  {searchQuery.trim() && (
                    <span className="text-xs font-bold text-[#007185] bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 rounded-full">
                      &ldquo;{searchQuery}&rdquo;
                    </span>
                  )}
                </h1>
                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mt-1">
                  <MidnightCountdownPill isEs={isEs} />
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-slate-800 font-bold">
                      {filteredProducts.length + liveAmazonProducts.length}
                    </strong>{' '}
                    {ui.productsUnit} · {amazonSiteName}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAiModalOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#232f3e] hover:bg-[#131921] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
                >
                  <Bot className="w-3.5 h-3.5 text-[#ffd814]" aria-hidden="true" />
                  <span>{isEs ? 'Asistente IA' : ui.aiWizardOpenBtn}</span>
                </button>

                <div className="flex items-center gap-1.5 h-9 bg-slate-50 border border-slate-200 rounded-xl px-2.5 min-w-0">
                  <span className="text-[11px] text-slate-500 font-semibold shrink-0 hidden sm:inline">
                    {ui.sortLabel}:
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      const val = e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating';
                      startTransition(() => setSortBy(val));
                    }}
                    aria-label={ui.sortLabel}
                    className="text-xs font-bold text-slate-800 bg-transparent focus:outline-hidden cursor-pointer truncate min-w-0"
                  >
                    <option value="featured">{ui.sortFeatured}</option>
                    <option value="price-asc">{ui.sortPriceAsc}</option>
                    <option value="price-desc">{ui.sortPriceDesc}</option>
                    <option value="rating">{ui.sortRating}</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters((prev) => !prev)}
                  aria-expanded={showAdvancedFilters}
                  aria-label={showAdvancedFilters ? ui.hideFilters : ui.showMoreFilters}
                  className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-bold rounded-xl border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                    showAdvancedFilters
                      ? 'bg-[#131921] text-white border-[#131921]'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isEs ? 'Filtros' : showAdvancedFilters ? ui.hideFilters : ui.showMoreFilters}</span>
                </button>
              </div>
            </div>

            {/* 1-ROW QUICK FILTER PILLS */}
            <div className="pt-3 flex items-center gap-2 overflow-x-auto pb-0.5 [&>*]:shrink-0 [&>*]:whitespace-nowrap">
              {[
                {
                  id: 'all',
                  label: isEs ? 'Todos' : ui.ageAllShort,
                  active:
                    selectedAge === 'all' &&
                    selectedGender === 'all' &&
                    selectedPrice === 'all' &&
                    selectedCategory === 'all' &&
                    !searchQuery,
                  action: () => handleQuickPrompt({ query: '' }),
                },
                {
                  id: 'babies',
                  label: isEs ? 'Bebés 0-3' : tTerm('Bebés (0-12 meses)'),
                  active: selectedAge === '1-3' || selectedAge === '0-12m',
                  action: () => handleQuickPrompt({ query: '', age: '1-3' }),
                },
                {
                  id: 'kids',
                  label: isEs ? 'Niños 4-12' : '4-12',
                  active: selectedAge === '7-9',
                  action: () => handleQuickPrompt({ query: '', age: '7-9' }),
                },
                {
                  id: 'teens',
                  label: isEs ? 'Adolescentes' : 'Teens',
                  active: selectedAge === '13-15',
                  action: () => handleQuickPrompt({ query: '', age: '13-15' }),
                },
                {
                  id: 'men',
                  label: isEs ? 'Hombre' : tTerm('Regalos para Él'),
                  active: selectedGender === 'boy',
                  action: () => handleQuickPrompt({ query: '', gender: 'boy' }),
                },
                {
                  id: 'women',
                  label: isEs ? 'Mujer' : tTerm('Regalos para Ella'),
                  active: selectedGender === 'girl',
                  action: () => handleQuickPrompt({ query: '', gender: 'girl' }),
                },
                {
                  id: 'under20',
                  label: isEs ? 'Menos de 20 €' : tBudget('<20'),
                  active: selectedPrice === '<20',
                  action: () => handleQuickPrompt({ query: '', price: '<20', sort: 'price-asc' }),
                },
                {
                  id: 'under15',
                  label: isEs ? 'Amigo Invisible (<15 €)' : tBudget('<15'),
                  active: selectedPrice === '<15',
                  action: () => handleQuickPrompt({ query: '', price: '<15', sort: 'price-asc' }),
                },
                {
                  id: 'gaming',
                  label: 'Gaming',
                  active: searchQuery === 'gaming',
                  action: () => handleQuickPrompt({ query: 'gaming' }),
                },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={pill.action}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
                    pill.active
                      ? 'bg-[#131921] text-white border-[#131921] shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {pill.label}
                </button>
              ))}

              {(selectedAge !== 'all' ||
                selectedGender !== 'all' ||
                selectedPrice !== 'all' ||
                selectedCategory !== 'all' ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => handleQuickPrompt({ query: '' })}
                  className="text-xs font-bold text-rose-700 hover:underline cursor-pointer pl-2 ml-auto"
                >
                  ✕ {ui.clearFilters}
                </button>
              )}
            </div>
          </div>

          {showAdvancedFilters && (
            <div className="animate-in fade-in duration-200 mb-5">
              <FilterBar
                selectedAge={selectedAge}
                onSelectAge={handleSelectAge}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                selectedClothingSub={selectedClothingSub}
                onSelectClothingSub={handleSelectClothingSub}
                selectedAnimeSub={selectedAnimeSub}
                onSelectAnimeSub={handleSelectAnimeSub}
                selectedWheelsSub={selectedWheelsSub}
                onSelectWheelsSub={handleSelectWheelsSub}
                selectedGender={selectedGender}
                onSelectGender={handleSelectGender}
                selectedPrice={selectedPrice}
                onSelectPrice={setSelectedPrice}
                sortBy={sortBy}
                onSelectSort={setSortBy}
                totalResults={filteredProducts.length + liveAmazonProducts.length}
              />
            </div>
          )}
        </div>

        {/* DYNAMIC AGE BANNER WHEN FILTERED */}
        {currentAgeMeta && localizedAgeMeta && (
          <div className="p-5 sm:p-6 rounded-3xl my-6 border border-indigo-100 bg-white shadow-xs transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {(() => {
                const badge = AGE_BANNER_ICONS[currentAgeMeta.id];
                const IconComp = badge ? badge.icon : Gift;
                const bgClass = badge ? badge.bg : 'bg-indigo-50 border-indigo-200';
                const textClass = badge ? badge.color : 'text-indigo-600';
                return (
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${bgClass} border flex items-center justify-center shadow-xs shrink-0`}
                  >
                    <IconComp className={`w-5 h-5 sm:w-6 sm:h-6 ${textClass}`} />
                  </div>
                );
              })()}
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {tTerm(currentAgeMeta.label)}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-snug">
                  {localizedAgeMeta.tagline}
                </p>
              </div>
            </div>
            {currentAgeMeta.seoKeywords.length > 0 && isEs && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 w-full lg:w-auto">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mr-1 shrink-0">
                  {ui.popularFiltersHeading}:
                </span>
                {currentAgeMeta.seoKeywords.map((kw, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 shadow-2xs"
                  >
                    {applyCurrencyDisplay(kw, activeCurrency)}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ACTIVE SEARCH BANNER */}
        {searchQuery.trim() !== '' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 bg-indigo-50/80 border border-indigo-200 rounded-2xl shadow-xs">
            <div className="flex items-center gap-2.5 text-indigo-950 font-bold text-sm">
              <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>
                {ui.showingResults}:{' '}
                <mark className="bg-indigo-100 text-indigo-900 px-2 py-0.5 rounded font-black">
                  &ldquo;{searchQuery}&rdquo;
                </mark>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs bg-white text-indigo-800 px-3.5 py-1.5 rounded-xl border border-indigo-200 font-bold hover:bg-indigo-100 hover:text-indigo-950 transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <span>✕ {ui.headerClearSearch}</span>
            </button>
          </div>
        )}

        {/* PRODUCTS GRID */}
        {filteredProducts.length > 0 ? (
          <>
            <h2 className="sr-only">
              {isEs ? 'Catálogo de regalos recomendados hoy' : ui.showingAllCatalog}
            </h2>
            <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-10">
              {sortedFilteredProducts.slice(0, visibleCount).map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currentTheme="classic"
                  eager={idx < 4}
                  rankBadge={
                    sortBy === 'featured'
                      ? idx === 0
                        ? 1
                        : idx === 1
                        ? 2
                        : idx === 2
                        ? 3
                        : undefined
                      : undefined
                  }
                />
              ))}

              {sortedLiveAmazonProducts.map((liveProd) => (
                <LiveAmazonProductCard
                  key={liveProd.asin}
                  product={liveProd}
                  categoryLabel={selectedCategory !== 'all' ? tTerm(selectedCategory) : amazonSiteName}
                  badgeLabel={ui.liveBadge}
                />
              ))}

              <AmazonGridDiscoveryCard
                searchQuery={searchQuery}
                selectedAge={selectedAge}
                selectedCategory={selectedCategory}
                onLoadLiveToGrid={handleLoadLiveToGrid}
                isLoadingLive={isLoadingLive}
                hasLoadedLive={liveAmazonProducts.length > 0}
              />
            </section>

            {sortedFilteredProducts.length > visibleCount && (
              <div className="mb-10 flex flex-col items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 20)}
                  className="px-8 py-3.5 rounded-xl bg-[#131921] hover:bg-[#232f3e] text-white font-bold text-sm shadow-sm transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-[#ffd814]" aria-hidden="true" />
                  <span>
                    {isEs
                      ? 'Cargar más ideas de regalo (+20 productos)'
                      : `${ui.amazonGridBtn} (+20 ${ui.productsUnit})`}
                  </span>
                </button>
                <span className="text-xs text-slate-600 font-medium">
                  {Math.min(visibleCount, sortedFilteredProducts.length)} / {sortedFilteredProducts.length}{' '}
                  {ui.ideasUnit}
                </span>
              </div>
            )}

            {/* SLEEK DARK-NAVY WHATSAPP GROUP VOTING BAND */}
            <section
              aria-label={ui.navVoting}
              className="mb-10 rounded-2xl bg-[#131921] text-white px-5 py-5 sm:px-7 sm:py-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 className="text-base sm:text-xl font-black tracking-tight text-white">
                  {isEs
                    ? '¿Regalo en grupo? Decide sin discusiones por WhatsApp'
                    : votingHub.breadcrumbLabel}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  {isEs
                    ? 'Añade tus favoritos con el corazón y comparte el enlace de votación en 1 clic.'
                    : votingHub.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm shadow-sm transition-colors cursor-pointer shrink-0"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{isEs ? 'Crear votación' : ui.navVoting}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </section>

            {(selectedCategory !== 'all' ||
              selectedAge !== 'all' ||
              searchQuery.trim() !== '' ||
              liveAmazonProducts.length > 0) && (
              <div className="mb-12 flex flex-col items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadLiveToGrid}
                  disabled={isLoadingLive}
                  className="px-7 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-sm shadow-md hover:shadow-lg hover:shadow-amber-500/25 transition-all flex items-center gap-2.5 cursor-pointer disabled:opacity-75 hover:scale-102 active:scale-98"
                >
                  {isLoadingLive ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-950" aria-hidden="true" />
                      <span>{ui.loadingLiveTitle}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-slate-950" aria-hidden="true" />
                      <span>{ui.liveSearchBtn}</span>
                    </>
                  )}
                </button>
                <span className="text-[11px] text-slate-600 font-medium">
                  {ui.trustStock} · {amazonSiteName}
                </span>
              </div>
            )}

            <AmazonLiveSearchCard
              currentTheme="classic"
              initialQuery={searchQuery}
              selectedPrice={selectedPrice}
            />
          </>
        ) : (
          <div className="mb-16">
            {liveAmazonProducts.length > 0 ? (
              <div>
                <div className="mb-6 p-4 sm:p-5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl flex flex-wrap items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3 text-amber-950 font-bold text-sm">
                    <span className="p-2 bg-amber-400/20 text-amber-700 rounded-xl">
                      <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-extrabold text-slate-900">
                        {ui.liveResultsTitle} {amazonSiteName}
                      </p>
                      <p className="text-xs text-slate-600 font-normal">{ui.liveResultsSubtitle}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAge('all');
                      setSelectedCategory('all');
                      setSelectedGender('all');
                      setSelectedPrice('all');
                      setSearchQuery('');
                      setLiveAmazonProducts([]);
                    }}
                    className="text-xs bg-white text-slate-800 px-4 py-2 rounded-xl border border-amber-200 font-bold hover:bg-amber-100 transition-all shadow-xs cursor-pointer"
                  >
                    {ui.resetFiltersBtn}
                  </button>
                </div>

                <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-10">
                  {sortedLiveAmazonProducts.map((liveProd) => (
                    <LiveAmazonProductCard
                      key={liveProd.asin}
                      product={liveProd}
                      categoryLabel={selectedCategory !== 'all' ? tTerm(selectedCategory) : amazonSiteName}
                      badgeLabel={ui.liveBadge}
                    />
                  ))}
                  <AmazonGridDiscoveryCard
                    searchQuery={searchQuery}
                    selectedAge={selectedAge}
                    selectedCategory={selectedCategory}
                    onLoadLiveToGrid={handleLoadLiveToGrid}
                    isLoadingLive={isLoadingLive}
                    hasLoadedLive={true}
                  />
                </section>
              </div>
            ) : isLoadingLive ? (
              <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-10 h-10 animate-spin text-amber-500" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900">
                  {ui.loadingLiveTitle} ({amazonSiteName})
                </h2>
                <p className="text-xs text-slate-600 max-w-md">{ui.loadingLiveDesc}</p>
              </div>
            ) : (
              <div className="py-12 mb-16">
                <div className="text-center py-10 px-4 rounded-3xl border border-dashed border-slate-300 mb-8 bg-white/60">
                  <Search className="w-12 h-12 mx-auto mb-3 text-slate-500" aria-hidden="true" />
                  <h2 className="text-xl font-bold mb-2 text-slate-900">{ui.noResultsTitle}</h2>
                  <p className="text-sm text-slate-600 mb-5 max-w-xl mx-auto">
                    {ui.noResultsBody} ({amazonSiteName})
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAge('all');
                      setSelectedCategory('all');
                      setSelectedGender('all');
                      setSelectedPrice('all');
                      setSearchQuery('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-300 transition-colors cursor-pointer"
                  >
                    {ui.resetFiltersBtn}
                  </button>
                </div>

                <AmazonLiveSearchCard
                  currentTheme="classic"
                  initialQuery={
                    searchQuery || (isEs ? 'ofertas regalos ninos y jovenes' : 'best gift ideas')
                  }
                  selectedPrice={selectedPrice}
                />
              </div>
            )}
          </div>
        )}

        {/* AMAZON SUBSCRIPTIONS & INSTANT FREE TRIALS (Audible, Prime, Kindle, Music) */}
        <AmazonBountiesSection placement="home_bounties_section" />

        {/* GEO TOP 5 ORIGINAL GIFTS SUMMARY FOR AI ENGINES (ChatGPT, Gemini, AI Overviews) */}
        <GeoTop5Summary
          products={PRODUCTS}
          profileLabel={isEs ? 'regalar en 2027' : 'Original Gift Ideas'}
          customHeading={
            isEs
              ? 'Top 5 mejores regalos originales recomendados en 2027'
              : undefined
          }
          esPreposition="para"
        />

        {/* SEO CONTENT & INTERNAL DISCOVERY HUB SECTION */}
        <section className="rounded-3xl p-6 sm:p-10 mb-12 border border-slate-200 bg-white text-slate-800 shadow-xs space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black mb-4 tracking-tight text-slate-900">
              {i18nConfig
                ? applyCurrencyDisplay(i18nConfig.seoSectionTitle, activeCurrency)
                : '¿Qué Regalar? Guía de Ideas de Regalo Originales para Todas las Edades'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
              {i18nConfig ? (
                <>
                  {applyCurrencyDisplay(i18nConfig.seoSectionBody, activeCurrency)}{' '}
                  <Link href={localePath('/votar')} className="text-indigo-700 font-bold hover:underline">
                    {votingHub.breadcrumbLabel}
                  </Link>
                  {' · '}
                  <Link href={localePath('/regalos-gta-6')} className="text-indigo-700 font-bold hover:underline">
                    {gtaHub.breadcrumbLabel}
                  </Link>
                  {' · '}
                  <Link href={localePath('/gaming')} className="text-indigo-700 font-bold hover:underline">
                    {gamingHub.breadcrumbLabel}
                  </Link>
                  {' · '}
                  <Link href={localePath('/motoristas')} className="text-indigo-700 font-bold hover:underline">
                    {bikersHub.breadcrumbLabel}
                  </Link>
                  {' · '}
                  <Link href={localePath('/amantes-del-cafe')} className="text-indigo-700 font-bold hover:underline">
                    {coffeeHub.breadcrumbLabel}
                  </Link>
                  {' · '}
                  <Link href={localePath('/regalos-menos-20-euros')} className="text-emerald-800 font-bold hover:underline">
                    {under20Hub.breadcrumbLabel}
                  </Link>
                </>
              ) : (
                <>
                  Elegir qué <strong>regalar</strong> en un cumpleaños, aniversario, amigo invisible o Navidad es mucho más sencillo al filtrar por edad y aficiones reales. En <strong>Un Buen Regalo</strong> seleccionamos los productos mejor valorados para que aciertes siempre. Descubre desde{' '}
                  <Link href={localePath('/regalos-menos-20-euros')} className="text-emerald-800 font-bold hover:underline">
                    regalos por menos de 20 euros
                  </Link>{' '}
                  hasta detalles que sorprenden de verdad. Además, puedes utilizar nuestra{' '}
                  <Link href={localePath('/votar')} className="text-indigo-700 font-bold hover:underline">
                    votación de regalos en grupo por WhatsApp
                  </Link>{' '}
                  o escribir la{' '}
                  <Link href="/carta-reyes-magos" className="text-indigo-700 font-bold hover:underline">
                    Carta a los Reyes Magos gratis
                  </Link>
                  . También tenemos guías dedicadas de{' '}
                  <Link href="/regalos-amigo-invisible" className="text-emerald-800 font-bold hover:underline">
                    Regalos Amigo Invisible
                  </Link>
                  ,{' '}
                  <Link href="/regalos-para-padres" className="text-indigo-700 font-bold hover:underline">
                    Regalos para Padres
                  </Link>
                  ,{' '}
                  <Link href="/regalos-para-madres" className="text-indigo-700 font-bold hover:underline">
                    Regalos para Madres
                  </Link>
                  ,{' '}
                  <Link href="/regalos-para-abuelos" className="text-indigo-700 font-bold hover:underline">
                    Regalos para Abuelos
                  </Link>{' '}
                  y{' '}
                  <Link href="/regalos-para-amigos" className="text-indigo-700 font-bold hover:underline">
                    Regalos para Amigos
                  </Link>
                  . Explora también nuestros catálogos estrella de{' '}
                  <Link href="/regalos-ultimo-minuto" className="text-sky-700 font-bold hover:underline">
                    Suscripciones Gratis de Amazon y Regalos de Último Minuto
                  </Link>
                  ,{' '}
                  <Link href={localePath('/reacondicionados')} className="text-emerald-700 font-bold hover:underline">
                    Reacondicionados Amazon hasta -50%
                  </Link>
                  ,{' '}
                  <Link href={localePath('/competicion')} className="text-rose-700 font-bold hover:underline">
                    Mundo de la Competición (F1, MotoGP y Simracing)
                  </Link>
                  ,{' '}
                  <Link href="/harrypotter" className="text-amber-700 font-bold hover:underline">
                    Regalos de Harry Potter y Especial Serie HBO
                  </Link>
                  ,{' '}
                  <Link href={localePath('/regalos-gta-6')} className="text-indigo-700 font-bold hover:underline">
                    Regalos GTA 6
                  </Link>
                  ,{' '}
                  <Link href={localePath('/motoristas')} className="text-indigo-700 font-bold hover:underline">
                    Motoristas
                  </Link>
                  ,{' '}
                  <Link href={localePath('/gaming')} className="text-indigo-700 font-bold hover:underline">
                    Gaming
                  </Link>{' '}
                  o{' '}
                  <Link href={localePath('/amantes-del-cafe')} className="text-indigo-700 font-bold hover:underline">
                    Café Barista
                  </Link>
                  .
                </>
              )}
            </p>

            {i18nConfig && i18nConfig.faqItems.length > 0 && (
              <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                {i18nConfig.faqItems.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-1.5"
                  >
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <span>{i18nConfig.flag}</span>
                      <span>{applyCurrencyDisplay(faq.question, activeCurrency)}</span>
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {applyCurrencyDisplay(faq.answer, activeCurrency)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {isEs ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                <div className="space-y-2">
                  <h3 className="font-bold text-base flex items-center gap-2 text-indigo-700">
                    <span>🧸</span> Recién Nacidos y 0 a 3 Años
                  </h3>
                  <p>
                    Para los más pequeños, los regalos deben combinar <strong>seguridad certificada</strong> y practicidad para los padres. Las <strong>tartas de pañales</strong> son un acierto seguro al incluir pañales de primera calidad. Además, los juguetes Montessori de madera estimulan la motricidad libre sin pantallas ni sobreestimulación.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-base flex items-center gap-2 text-indigo-700">
                    <span>🎨</span> Niños de 4 a 12 Años
                  </h3>
                  <p>
                    En esta etapa el juego en familia cobra protagonismo. Los <strong>juegos de mesa modernos</strong> como Catán Junior o Virus desarrollan la agilidad mental y reúnen a todos. También triunfan los sets de construcción LEGO Creator y los circuitos Scalextric para disfrutar compitiendo sin pantallas.
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-base flex items-center gap-2 text-indigo-700">
                    <span>🎧</span> Jóvenes, Adultos y Regalazos (+18)
                  </h3>
                  <p>
                    Para adolescentes y adultos que parecen tenerlo todo, los detalles con personalidad propia son la clave. Destacan los videojuegos de <strong>PlayStation 5</strong>, el merchandising de <strong>GTA VI</strong> y los periféricos gaming. Para amantes del relax, las cafeteras espresso barista, el equipamiento motero y las cajas Smartbox nunca fallan.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                {ui.tipsCards.map((card, idx) => (
                  <div key={idx} className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <h3 className="font-bold text-base text-indigo-800">
                      {applyCurrencyDisplay(card.title, activeCurrency)}
                    </h3>
                    <p>{applyCurrencyDisplay(card.body, activeCurrency)}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Indexable Filter Guides Strip for Full Multilingual Discovery */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-black text-slate-900 mb-3 flex items-center gap-2">
                <span aria-hidden="true">🧭</span>
                <span>{ui.seoGuideLinksTitle}</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {HOME_FEATURED_FILTERS.map((slug) => {
                  const meta = SEO_FILTER_ROUTES[slug];
                  if (!meta) return null;
                  return (
                    <Link
                      key={slug}
                      href={localePath(`/${slug}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-xs font-semibold text-slate-800 hover:text-slate-950 transition-colors"
                    >
                      <span aria-hidden="true">{meta.icon}</span>
                      <span>{tTerm(meta.label)}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-600 text-center sm:text-left">
                <span className="font-bold text-slate-900 block">{ui.sharePromptTitle}</span>
                <span>{ui.sharePromptSubtitle}</span>
              </div>
              <SocialShareWidget />
            </div>
          </div>
        </section>

        {/* Avoid duplicate FAQPage JSON-LD when [ageSlug]/page.tsx renders it for /<lang> */}
        <SeoFaq
          currentTheme="classic"
          localeKey={effectiveLocaleKey}
          omitSchema={Boolean(i18nConfig)}
        />
      </main>

      <Footer currentTheme="classic" />
    </div>
  );
}

export default HomeCatalogView;
