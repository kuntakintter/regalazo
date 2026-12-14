'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import TopPodium from '@/components/TopPodium';
import GeoTop5Summary from '@/components/GeoTop5Summary';
import ContextualBountyBanner from '@/components/ContextualBountyBanner';
import SeoFaq from '@/components/SeoFaq';
import { ALL_SITE_PRODUCTS } from '@/data/allCatalogProducts';
import { parsePrice } from '@/lib/amazon';
import { matchesPriceFilter } from '@/lib/filterUtils';
import { GOLDEN_LANDINGS, GoldenLandingSlug } from '@/lib/goldenLandings';
import { generateProductItemListSchema } from '@/lib/schemaProduct';
import { useVoting } from '@/context/VotingContext';
import {
  ChevronRight,
  ArrowRight,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';

export default function GoldenGiftLandingView({ slug }: { slug: GoldenLandingSlug }) {
  const config = GOLDEN_LANDINGS[slug];
  const { setIsDrawerOpen } = useVoting();
  const [selectedPrice, setSelectedPrice] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(20);

  const baseProducts = useMemo(
    () => config.filterProducts(ALL_SITE_PRODUCTS),
    [config]
  );

  const filteredProducts = useMemo(() => {
    const filtered = baseProducts.filter((p) => {
      if (selectedPrice === 'all') return true;
      if (selectedPrice === '<10') {
        const price = parsePrice(p.priceText);
        return price > 0 && price <= 10;
      }
      return matchesPriceFilter(p.priceText, selectedPrice);
    });

    const list = [...filtered];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => parsePrice(a.priceText) - parsePrice(b.priceText));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => parsePrice(b.priceText) - parsePrice(a.priceText));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [baseProducts, selectedPrice, sortBy]);

  const pageUrl = `https://www.unbuenregalo.es/${config.slug}`;

  const itemListSchema = useMemo(
    () =>
      generateProductItemListSchema(filteredProducts.slice(0, 24), config.h1, {
        currency: 'EUR',
        countryCode: 'ES',
        region: 'es',
        brandFallback: 'Un Buen Regalo',
      }),
    [filteredProducts, config.h1]
  );

  const breadcrumbSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Inicio',
          item: 'https://www.unbuenregalo.es',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: config.breadcrumbLabel,
          item: pageUrl,
        },
      ],
    }),
    [config.breadcrumbLabel, pageUrl]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f3f6] text-slate-900 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <Header currentTheme="classic" />

      <main className="flex-1 max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 w-full">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-600 mb-3.5">
          <Link href="/" className="hover:text-[#007185] font-medium py-1">
            Inicio
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          <span className="font-bold text-slate-900">{config.breadcrumbLabel}</span>
        </nav>

        {/* Clean V3 Editorial Hero */}
        <section
          className={`rounded-2xl overflow-hidden bg-gradient-to-br ${config.accentGradient} text-white p-5 sm:p-8 shadow-md mb-5`}
        >
          <div className="max-w-3xl space-y-2.5">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full font-black text-[10px] uppercase tracking-wider ${config.accentPill}`}
            >
              {config.badge}
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
              {config.h1}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
              {config.subtitle}
            </p>
          </div>
        </section>

        {/* GEO TOP 5 SUMMARY TABLE (AI citation-ready + instant buyer overview) */}
        {baseProducts.length >= 3 && (
          <GeoTop5Summary
            products={baseProducts}
            profileLabel={
              slug === 'regalos-amigo-invisible'
                ? 'Amigo Invisible'
                : slug === 'regalos-para-madres'
                ? 'madres'
                : slug === 'regalos-para-padres'
                ? 'padres'
                : slug === 'regalos-para-amigos'
                ? 'amigos'
                : slug === 'regalos-para-abuelos'
                ? 'abuelos'
                : config.breadcrumbLabel
            }
          />
        )}

        {/* Top 3 Podium */}
        {baseProducts.length >= 3 && (
          <div className="mb-6">
            <TopPodium
              products={baseProducts}
              filterLabel={config.breadcrumbLabel}
              showTable={false}
              omitSchema={true}
            />
          </div>
        )}

        {/* Compact 1-Row Filter Toolbar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [&>*]:shrink-0 [&>*]:whitespace-nowrap">
            {config.priceChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setSelectedPrice(chip.id);
                  setVisibleCount(20);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
                  selectedPrice === chip.id
                    ? 'bg-[#131921] text-white border-[#131921]'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span className="text-xs text-slate-500">
              <strong className="text-slate-900 font-bold">{filteredProducts.length}</strong> ideas
            </span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'rating')
              }
              aria-label="Ordenar productos"
              className="h-9 bg-slate-50 border border-slate-200 rounded-xl px-2.5 text-xs font-bold text-slate-800 cursor-pointer"
            >
              <option value="featured">Recomendados</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="rating">Mejor valorados</option>
            </select>
          </div>
        </div>

        {/* 4-Column Product Grid */}
        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-10">
          {filteredProducts.slice(0, visibleCount).map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              currentTheme="classic"
              rankBadge={idx === 0 ? 1 : idx === 1 ? 2 : idx === 2 ? 3 : undefined}
            />
          ))}
        </section>

        {filteredProducts.length > visibleCount && (
          <div className="mb-10 flex flex-col items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 20)}
              className="px-7 py-3.5 rounded-xl bg-[#131921] hover:bg-[#232f3e] text-white font-bold text-sm shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-[#ffd814]" aria-hidden="true" />
              <span>Ver más regalos (+20 ideas)</span>
            </button>
            <span className="text-xs text-slate-600">
              {Math.min(visibleCount, filteredProducts.length)} / {filteredProducts.length} ideas
            </span>
          </div>
        )}

        {/* Contextual Amazon Bounty Banner */}
        <ContextualBountyBanner
          variant={
            slug === 'regalos-amigo-invisible' || slug === 'regalos-para-amigos'
              ? 'office'
              : 'adults'
          }
          placement={`golden_landing_${slug}`}
        />

        {/* Group Voting Banner */}
        <section className="mb-10 rounded-2xl bg-[#131921] text-white px-5 py-5 sm:px-7 sm:py-6 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base sm:text-xl font-black text-white">
              ¿Regalo entre varios? Elegid juntos en 1 clic por WhatsApp
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Pulsa el corazón en 2 a 6 ideas y comparte la encuesta gratuita en el grupo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Crear votación</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>

        {/* Editorial Guide + Internal SEO Pyramid Links */}
        <section className="rounded-2xl p-6 sm:p-8 mb-8 border border-slate-200 bg-white shadow-xs space-y-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {config.guideTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm leading-relaxed text-slate-600">
            {config.guideBlocks.map((block, idx) => (
              <div
                key={idx}
                className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
              >
                <h3 className="font-bold text-sm sm:text-base text-slate-900">{block.title}</h3>
                <p>{block.body}</p>
              </div>
            ))}
          </div>

          <div className="pt-5 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Sigue explorando ideas de regalo
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/"
                className="px-3.5 py-1.5 rounded-full bg-[#131921] text-white text-xs font-bold hover:bg-[#232f3e] transition-colors"
              >
                Todas las Ideas de Regalo
              </Link>
              {config.relatedSlugs.map((rel) => (
                <Link
                  key={rel.href}
                  href={rel.href}
                  className="px-3.5 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
                >
                  {rel.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <SeoFaq
          currentTheme="classic"
          localeKey="es"
          hubSlug={config.slug}
          customFaqs={config.faqs}
        />
      </main>

      <Footer currentTheme="classic" />
    </div>
  );
}
