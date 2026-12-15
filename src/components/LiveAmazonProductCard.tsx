'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Star, Heart, Share2, ShoppingBag, ExternalLink } from 'lucide-react';
import { trackShareEvent } from '@/lib/analytics';
import { LiveSearchResult } from '@/app/api/live-search/route';
import { getAmazonProductUrl } from '@/lib/amazon';
import { useVoting } from '@/context/VotingContext';
import { Product } from '@/data/products';
import { useActiveLocale } from '@/hooks/useActiveLocale';

interface LiveAmazonProductCardProps {
  product: LiveSearchResult;
  categoryLabel?: string;
  badgeLabel?: string;
}

export default function LiveAmazonProductCard({
  product,
  categoryLabel = 'Amazon',
  badgeLabel,
}: LiveAmazonProductCardProps) {
  const { ui, langCode, amazonRegion, formatPrice, tTerm } = useActiveLocale();
  const { toggleItem, isItemInList } = useVoting();
  const isInVote = isItemInList(product.asin);
  const [copied, setCopied] = useState(false);
  const [hasImgError, setHasImgError] = useState(false);

  const resolvedBadge = badgeLabel || ui.liveBadge;

  const handleToggleVote = () => {
    const adapted: Product = {
      id: product.asin,
      slug: product.asin.toLowerCase(),
      title: product.title,
      priceText: product.priceText,
      priceRange: '20-50',
      rating: product.rating || 4.5,
      reviewsCount: product.reviewsCount || 100,
      badge: resolvedBadge,
      category: categoryLabel,
      subcategory: categoryLabel,
      imageUrl: product.imageUrl || '',
      description: product.title,
      pros: [],
      idealFor: '',
      searchQuery: product.title,
      gender: 'unisex',
      ageRange: '+18',
      style: 'classic',
      asin: product.asin,
    };
    toggleItem(adapted);
  };

  React.useEffect(() => {
    setHasImgError(false);
  }, [product.imageUrl]);

  const directProductUrl = product.asin
    ? getAmazonProductUrl(product.asin, product.title, amazonRegion)
    : product.url;

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: product.title,
          url: directProductUrl,
        });
        trackShareEvent('Native Share', 'product_card', {
          asin: product.asin,
          product_title: product.title,
        });
      } catch {
        navigator.clipboard.writeText(directProductUrl);
        setCopied(true);
        trackShareEvent('Copy Link', 'product_card', {
          asin: product.asin,
          product_title: product.title,
        });
        setTimeout(() => setCopied(false), 2000);
      }
    } else {
      navigator.clipboard.writeText(directProductUrl);
      setCopied(true);
      trackShareEvent('Copy Link', 'product_card', {
        asin: product.asin,
        product_title: product.title,
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article
      className={`group flex flex-col justify-between p-2.5 sm:p-3 rounded-2xl bg-white transition-all duration-200 relative ${
        product.discountPercent && product.discountPercent >= 25
          ? 'border-2 border-amber-400 hover:border-amber-500 shadow-sm hover:shadow-md'
          : 'border border-slate-300 hover:border-slate-400 shadow-xs hover:shadow-md'
      }`}
    >
      {/* Real Discount & Black Friday Badges (only rendered when Amazon returns real deal data) */}
      {(product.discountPercent || product.dealBadge) && (
        <div className="absolute top-2.5 left-2.5 z-20 flex flex-col items-start gap-1 pointer-events-none">
          {product.discountPercent && product.discountPercent > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-black border border-amber-400 text-amber-300 font-black text-[11px] tracking-tight shadow-md">
              -{product.discountPercent}%
            </span>
          )}
          {product.dealBadge && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-black/95 border border-amber-400/70 text-amber-300 font-bold text-[9px] uppercase tracking-wider shadow-sm max-w-[130px] truncate">
              {product.dealBadge}
            </span>
          )}
        </div>
      )}

      {/* Product Image Viewport */}
      <div className="relative aspect-square w-full mb-2 bg-slate-50/80 rounded-xl overflow-hidden p-2 flex items-center justify-center border border-slate-100">
        <a
          href={directProductUrl}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          aria-label={`${ui.viewOnAmazon}: ${product.title}`}
          className="block w-full h-full cursor-pointer relative"
        >
          {product.imageUrl && !hasImgError ? (
            <Image
              src={product.imageUrl}
              alt={product.title}
              fill
              unoptimized
              onError={() => setHasImgError(true)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 16vw"
              className="object-contain p-1 transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <span className="w-full h-full bg-slate-50 flex flex-col items-center justify-center text-slate-600 p-2 text-center">
              <ShoppingBag className="w-6 h-6 mb-1 text-slate-500 opacity-80" />
              <span className="text-[10px] font-bold text-slate-700 line-clamp-1">
                {product.title}
              </span>
            </span>
          )}
        </a>

        {/* Action icons (Wishlist & Share) */}
        <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleToggleVote();
            }}
            aria-label={`${isInVote ? ui.removeFromVote : ui.addToVote}: ${product.title}`}
            title={isInVote ? ui.inVoteList : ui.addToVote}
            className={`w-7 h-7 rounded-full backdrop-blur-xs flex items-center justify-center transition-transform shadow-2xs cursor-pointer border ${
              isInVote
                ? 'bg-rose-50 border-rose-200 text-rose-600 scale-105'
                : 'bg-white/95 border-slate-200 text-slate-600 hover:text-rose-600 hover:scale-105'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isInVote ? 'fill-rose-500 text-rose-600' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={`${ui.shareBtnCopy}: ${product.title}`}
            className="w-7 h-7 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-slate-600 hover:text-slate-950 hover:scale-105 transition-transform shadow-2xs cursor-pointer border border-slate-200"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Product Content */}
      <div className="flex flex-col flex-1 justify-between">
        <div>
          {categoryLabel && (
            <div className="mb-1">
              <span className="text-[11px] text-slate-600 font-medium truncate block">
                {tTerm(categoryLabel)}
              </span>
            </div>
          )}

          <p className="font-medium text-xs sm:text-[13px] leading-snug text-slate-900 group-hover:text-[#c45500] transition-colors mb-1 min-h-[2rem]">
            <a
              href={directProductUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="block line-clamp-2 hover:underline"
            >
              {product.title}
            </a>
          </p>

          {product.rating > 0 && (
            <div className="flex items-center gap-1 text-[11px] mb-1.5">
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
              <span className="font-bold text-slate-900 text-xs ml-0.5">{product.rating}</span>
              {product.reviewsCount > 0 && (
                <span className="text-[#007185] hover:underline font-medium text-[11px]">
                  ({product.reviewsCount.toLocaleString(langCode)})
                </span>
              )}
            </div>
          )}
        </div>

        <div className="pt-1.5 mt-auto">
          {product.dealBadge && (
            <div className="mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-black border border-amber-400 text-amber-300 font-black text-[10px] uppercase tracking-wider shadow-2xs">
                {product.dealBadge}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-baseline gap-1.5 mb-0.5">
            {product.discountPercent && product.discountPercent > 0 && (
              <span className="text-base sm:text-lg font-black text-rose-600 tracking-tight">
                -{product.discountPercent}%
              </span>
            )}
            <span className="text-base sm:text-lg font-black text-slate-950 tracking-tight">
              {formatPrice(product.priceText)}
            </span>
          </div>

          {product.originalPriceText && (
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="text-[11px] font-medium text-slate-500">
                Antes:{' '}
                <span className="line-through font-semibold text-slate-500">
                  {formatPrice(product.originalPriceText)}
                </span>
              </span>
              {product.savingsText && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-[10px]">
                  Ahorras {formatPrice(product.savingsText)}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-600 font-normal mb-2">
            <span className="text-slate-700 font-medium">
              {product.isPrimeEligible ? 'Envío Prime · ' : ''}
              {ui.amazonPrimeFast}
            </span>
          </div>

          <a
            href={directProductUrl}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl text-xs font-black text-slate-950 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] border border-[#fcd200] shadow-xs text-center flex items-center justify-center gap-1.5 transition-all cursor-pointer hover:scale-101"
          >
            <span>{ui.viewOnAmazon}</span>
            <span className="sr-only">: {product.title}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-900" />
          </a>

          {copied && (
            <div className="text-center text-[9px] text-emerald-700 font-bold mt-1">
              ✓ {ui.shareBtnCopied}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
