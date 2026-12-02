'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Product } from '@/data/products';
import { getAmazonProductUrl } from '@/lib/amazon';
import { useVoting } from '@/context/VotingContext';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import {
  Star,
  Heart,
  Share2,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';

interface ProductCardProps {
  product: Product;
  currentTheme?: string;
  rankBadge?: 1 | 2 | 3;
}

export default function ProductCard({ product, rankBadge }: ProductCardProps) {
  const { ui, langCode, amazonRegion, formatPrice, tTerm } = useActiveLocale();
  const { toggleItem, isItemInList } = useVoting();
  const isInVote = isItemInList(product.id);
  const [copied, setCopied] = useState(false);
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  const imagesList =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [];
  const currentImgSrc = imagesList[activeImgIndex] || product.imageUrl || '';
  const [hasImgError, setHasImgError] = useState(false);

  React.useEffect(() => {
    setHasImgError(false);
  }, [currentImgSrc]);

  const directProductUrl = getAmazonProductUrl(
    product.asin,
    product.searchQuery || product.title,
    amazonRegion
  );

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: product.description,
          url: directProductUrl,
        });
      } catch {
        navigator.clipboard.writeText(directProductUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } else {
      navigator.clipboard.writeText(directProductUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImgIndex((prev) => (prev > 0 ? prev - 1 : imagesList.length - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveImgIndex((prev) => (prev < imagesList.length - 1 ? prev + 1 : 0));
  };

  // Refined subtle editorial pill inside image studio box (NO thick gaudy forum borders!)
  const badgeConfig =
    rankBadge === 1
      ? { label: 'TOP VENTAS', cls: 'bg-[#131921] text-[#ffd814]' }
      : rankBadge === 2
      ? { label: 'REGALO ESTRELLA', cls: 'bg-[#007185] text-white' }
      : rankBadge === 3
      ? { label: 'MUY REGALADO', cls: 'bg-amber-700 text-white' }
      : product.priceRange === '<20'
      ? { label: 'MENOS DE 20 €', cls: 'bg-emerald-700 text-white' }
      : null;

  return (
    <article className="group flex flex-col justify-between p-3 sm:p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 shadow-[0_2px_8px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] transition-all duration-200 relative overflow-hidden">
      {/* Product Image Studio Box */}
      <div className="relative aspect-square w-full mb-3 bg-[#f8fafc] rounded-xl overflow-hidden p-3 flex items-center justify-center">
        {badgeConfig && (
          <span
            className={`absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-md text-[10px] font-black tracking-wider uppercase shadow-2xs select-none ${badgeConfig.cls}`}
          >
            {badgeConfig.label}
          </span>
        )}

        <a
          href={directProductUrl}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          aria-label={`${ui.viewOnAmazon}: ${product.title}`}
          className="block w-full h-full cursor-pointer relative"
        >
          {currentImgSrc && !hasImgError ? (
            <Image
              src={currentImgSrc}
              alt={`${product.title} (${activeImgIndex + 1})`}
              fill
              loading={rankBadge === 1 || rankBadge === 2 ? 'eager' : 'lazy'}
              unoptimized={currentImgSrc.startsWith('http')}
              onError={() => setHasImgError(true)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="w-full h-full bg-slate-50 flex flex-col items-center justify-center text-slate-600 p-2 text-center">
              <ShoppingBag className="w-6 h-6 mb-1 text-slate-400" />
              <span className="text-[11px] font-semibold text-slate-700 line-clamp-2">
                {product.title}
              </span>
            </span>
          )}
        </a>

        {/* Multi-image navigation arrows */}
        {imagesList.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Previous image"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Next image"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        {/* Discrete Share button top-right on hover */}
        <button
          type="button"
          onClick={handleShare}
          aria-label={`${ui.shareBtnCopy}: ${product.title}`}
          className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-full bg-white/95 border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-all shadow-2xs cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Product Content */}
      <div className="flex flex-col flex-1 justify-between">
        <div>
          {/* Category Micro-Label in Official Prime Blue */}
          {product.subcategory && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#007185] truncate block mb-1">
              {tTerm(product.subcategory)}
            </span>
          )}

          {/* Crisp 2-Line Title */}
          <h3 className="font-bold text-[13px] sm:text-[15px] leading-snug text-slate-900 group-hover:text-[#007185] transition-colors mb-1.5 min-h-[2.4rem]">
            <a
              href={directProductUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="block line-clamp-2"
            >
              {product.title}
            </a>
          </h3>

          {/* Rating and Reviews */}
          <div className="flex items-center gap-1 text-xs mb-2.5">
            <div className="flex items-center text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.floor(product.rating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-slate-200 text-slate-200'
                  }`}
                />
              ))}
            </div>
            <span className="font-bold text-slate-900 ml-0.5">{product.rating}</span>
            <span className="text-[#007185] font-medium">
              ({product.reviewsCount ? product.reviewsCount.toLocaleString(langCode) : '120'})
            </span>
          </div>
        </div>

        {/* Price, Prime & High-Converting Gold CTA + Heart Vote */}
        <div className="pt-1 mt-auto">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <span className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
              {formatPrice(product.priceText)}
            </span>
            <span className="text-[11px] sm:text-xs font-extrabold text-[#00a8e1] whitespace-nowrap">
              ✓prime
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={directProductUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-[13px] font-extrabold text-slate-950 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] border border-[#f0c14b] shadow-2xs text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span className="truncate">{ui.viewOnAmazon}</span>
              <span className="sr-only">: {product.title}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-900 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleItem(product);
              }}
              aria-label={`${isInVote ? ui.removeFromVote : ui.addToVote}: ${product.title}`}
              title={isInVote ? ui.inVoteList : ui.addToVote}
              className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                isInVote
                  ? 'bg-rose-50 border-rose-300 text-rose-600'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-rose-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${isInVote ? 'fill-rose-500 text-rose-600' : ''}`} />
            </button>
          </div>

          {copied && (
            <div className="text-center text-[10px] text-emerald-700 font-bold mt-1.5">
              ✓ {ui.shareBtnCopied}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
