'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SeoFaq from '@/components/SeoFaq';
import { Product } from '@/data/products';
import { findProductById } from '@/data/allCatalogProducts';
import { getAmazonProductUrl, buildAmazonRemoteCartUrl } from '@/lib/amazon';
import { useVoting } from '@/context/VotingContext';
import { useActiveLocale } from '@/hooks/useActiveLocale';
import { getLocalizedStaticHubMeta } from '@/lib/i18nContent';
import { getHubLabels } from '@/lib/hubLabels';
import { trackShareEvent, trackAffiliateClick } from '@/lib/analytics';
import {
  ThumbsUp,
  Check,
  ExternalLink,
  ArrowRight,
  ChevronRight,
  Trash2,
  Trophy,
  Copy,
  Vote,
  ShoppingBag,
  Users,
  Heart,
  MessageCircle,
} from 'lucide-react';

interface HubViewProps {
  omitSchema?: boolean;
}

function VotingContent() {
  const {
    localeKey,
    localePath,
    ui,
    activeCurrency,
    amazonRegion,
    amazonTag,
    amazonSiteName,
    formatPrice,
    tTerm,
  } = useActiveLocale();

  const {
    voteItems,
    isLoaded,
    recipientName,
    setRecipientName,
    removeItem,
    clearList,
    generateShareUrl,
  } = useVoting();

  const labels = getHubLabels(localeKey, activeCurrency);
  const niche = labels.votar;
  const hubMeta = getLocalizedStaticHubMeta(localeKey, 'votar', activeCurrency);

  const [idsParam, setIdsParam] = useState('');
  const [paraParam, setParaParam] = useState('');

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setIdsParam(sp.get('ids') || '');
    setParaParam(sp.get('para') || '');

    const handleUrlSync = (e: Event) => {
      const custom = e as CustomEvent<{ ids: string; para: string }>;
      if (custom.detail) {
        setIdsParam(custom.detail.ids);
        setParaParam(custom.detail.para);
      }
    };
    window.addEventListener('voting-url-sync', handleUrlSync);
    return () => window.removeEventListener('voting-url-sync', handleUrlSync);
  }, []);

  // Automatically reconcile stale ?ids=... URL with live voteItems in the creator's browser
  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;
    if (voteItems.length === 0) return;

    const currentIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const liveIds = voteItems.map((item) => item.id);
    const liveIdsJoined = liveIds.join(',');

    // If URL has no ?ids= yet or overlaps with the creator's active drawer shortlist, keep URL & grid automatically synced with voteItems
    const overlapsWithUrl =
      currentIds.length === 0 ||
      liveIds.some((id) => currentIds.includes(id)) ||
      currentIds.some((id) => liveIds.includes(id));

    if (overlapsWithUrl && liveIdsJoined !== idsParam) {
      setIdsParam(liveIdsJoined);
      const activeName = (recipientName || paraParam).trim();
      if (activeName && activeName !== paraParam) {
        setParaParam(activeName);
      }
      const nameQuery = activeName ? `&para=${encodeURIComponent(activeName)}` : '';
      const nextUrl = `${window.location.pathname}?ids=${encodeURIComponent(liveIdsJoined)}${nameQuery}`;
      window.history.replaceState(null, '', nextUrl);
    }
  }, [isLoaded, voteItems, recipientName, idsParam, paraParam]);

  const handleRemoveCandidateFromPoll = (productId: string) => {
    if (voteItems.some((item) => item.id === productId)) {
      removeItem(productId);
      return;
    }
    const nextIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter((id) => id && id !== productId);
    const nextJoined = nextIds.join(',');
    setIdsParam(nextJoined);
    if (typeof window !== 'undefined') {
      if (nextIds.length === 0) {
        window.history.replaceState(null, '', window.location.pathname);
      } else {
        const activeName = (recipientName || paraParam).trim();
        const nameQuery = activeName ? `&para=${encodeURIComponent(activeName)}` : '';
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}?ids=${encodeURIComponent(nextJoined)}${nameQuery}`
        );
      }
    }
  };

  const matchedProducts = useMemo(() => {
    if (!idsParam) return [];
    const idList = idsParam
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    return idList
      .map((id) => findProductById(id))
      .filter((p): p is Product => Boolean(p));
  }, [idsParam]);

  const pollKey = `poll_vote_${idsParam}`;
  const [userVotedId, setUserVotedId] = useState<string | null>(null);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (matchedProducts.length === 0) return;
    try {
      const savedUserVote = localStorage.getItem(pollKey);
      if (savedUserVote) setUserVotedId(savedUserVote);

      const savedVotesCount = localStorage.getItem(`${pollKey}_counts`);
      if (savedVotesCount) {
        setVotes(JSON.parse(savedVotesCount));
      } else {
        const initial: Record<string, number> = {};
        matchedProducts.forEach((p, idx) => {
          initial[p.id] = idx === 0 ? 3 : idx === 1 ? 2 : 1;
        });
        setVotes(initial);
      }
    } catch {
      // ignore storage failure
    }
  }, [matchedProducts, pollKey]);

  const handleVote = (productId: string) => {
    const newVotes = { ...votes };
    if (userVotedId && userVotedId !== productId) {
      newVotes[userVotedId] = Math.max(0, (newVotes[userVotedId] || 1) - 1);
    }
    newVotes[productId] = (newVotes[productId] || 0) + 1;
    setVotes(newVotes);
    setUserVotedId(productId);
    try {
      localStorage.setItem(pollKey, productId);
      localStorage.setItem(`${pollKey}_counts`, JSON.stringify(newVotes));
    } catch {
      // ignore storage failure
    }
  };

  const totalVotes = Object.values(votes).reduce((sum, c) => sum + c, 0);
  const maxVotes = Math.max(0, ...Object.values(votes));

  const recipientDisplay =
    paraParam.trim() || recipientName.trim() || hubMeta.breadcrumbLabel;

  const activeShareUrl =
    matchedProducts.length > 0
      ? typeof window !== 'undefined'
        ? window.location.href
        : ''
      : generateShareUrl();

  const handleShareWhatsApp = () => {
    if (typeof window === 'undefined') return;
    const url = matchedProducts.length > 0 ? window.location.href : generateShareUrl();
    const message = niche.whatsappInviteTemplate
      .replace('{recipient}', recipientDisplay)
      .replace('{url}', url);
    trackShareEvent('WhatsApp', 'voting_group', {
      recipient: recipientDisplay,
      source_page: matchedProducts.length > 0 ? 'voting_results' : 'voting_creator',
    });
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleCopy = () => {
    if (typeof window === 'undefined' || !navigator.clipboard) return;
    const url = matchedProducts.length > 0 ? window.location.href : generateShareUrl();
    navigator.clipboard.writeText(url);
    setCopied(true);
    trackShareEvent('Copy Link', 'voting_group', {
      recipient: recipientDisplay,
      source_page: matchedProducts.length > 0 ? 'voting_results' : 'voting_creator',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const isEs = localeKey === 'es' || localeKey === 'es-us';

  const handleOpenAmazonCart = (items: Product[]) => {
    const asins = items.map(
      (item) => item.asin || findProductById(item.id)?.asin
    );
    const fallbackTitles = items.map((item) => item.searchQuery || item.title);
    const cartUrl = buildAmazonRemoteCartUrl(asins, amazonTag, fallbackTitles, amazonRegion);
    trackAffiliateClick({
      productId: `votar-multi-${items.length}`,
      productTitle: `Votar Multi-Cart (${items.length} items)`,
      category: 'votar_hub',
      priceText: '',
      destinationUrl: cartUrl,
      placement: 'votar_multi_cart',
    });
    window.open(cartUrl, '_blank', 'noopener,noreferrer');
  };

  // Mode 1: Active poll view (?ids=...)
  if (matchedProducts.length > 0) {
    return (
      <div className="max-w-[1440px] mx-auto py-5 sm:py-8 px-3.5 sm:px-6 lg:px-8">
        {/* V3 DARK NAVY EDITORIAL HERO */}
        <section className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#131921] via-[#1c2633] to-[#0f172a] text-white p-6 sm:p-8 shadow-md mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                <Users className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>{niche.modeVoterBadge}</span>
                <span className="text-emerald-400/60" aria-hidden="true">·</span>
                <span className="text-white">
                  {totalVotes} {niche.totalVotesLabel}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
                {niche.titlePrefixFor}{' '}
                <span className="text-[#ffd814]">{recipientDisplay}</span>
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {hubMeta.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{isEs ? 'Enviar por WhatsApp' : niche.shareWhatsAppBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-300">{niche.copiedBtn}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-300" aria-hidden="true" />
                    <span>{niche.copyLinkBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Candidates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5 mb-10 items-stretch">
          {matchedProducts.map((product) => {
            const directUrl = getAmazonProductUrl(
              product.asin,
              product.searchQuery || product.title,
              amazonRegion
            );
            const productVotes = votes[product.id] || 0;
            const percentage = totalVotes > 0 ? Math.round((productVotes / totalVotes) * 100) : 0;
            const isVoted = userVotedId === product.id;
            const isLeader = maxVotes > 0 && productVotes === maxVotes;

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl bg-white transition-all relative overflow-hidden ${
                  isVoted
                    ? 'border-2 border-emerald-600 shadow-lg ring-2 ring-emerald-500/15'
                    : isLeader
                    ? 'border-2 border-amber-400 shadow-md'
                    : 'border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md'
                }`}
              >
                <div className="p-3.5 sm:p-4 flex flex-col flex-1">
                  <div className="relative aspect-square w-full mb-3.5 bg-[#f8fafc] rounded-xl overflow-hidden p-3 flex items-center justify-center border border-slate-100">
                    {isVoted ? (
                      <div className="absolute top-2.5 left-2.5 bg-emerald-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-md shadow-xs flex items-center gap-1 uppercase tracking-wider z-20">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>{niche.votedBtn}</span>
                      </div>
                    ) : isLeader ? (
                      <div className="absolute top-2.5 left-2.5 bg-[#131921] text-[#ffd814] font-bold text-[10px] px-2.5 py-1 rounded-md shadow-xs flex items-center gap-1 uppercase tracking-wider z-20">
                        <Trophy className="w-3 h-3" aria-hidden="true" />
                        <span>{niche.leaderBadge}</span>
                      </div>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => handleRemoveCandidateFromPoll(product.id)}
                      title={ui.removeFromVote}
                      aria-label={`${ui.removeFromVote}: ${product.title}`}
                      className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-lg bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 shadow-2xs flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <Image
                      src={product.imageUrl}
                      alt={product.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-contain p-3"
                      unoptimized={product.imageUrl.startsWith('http')}
                    />
                  </div>

                  <span className="text-[11px] text-[#007185] font-semibold truncate block mb-1">
                    {tTerm(product.subcategory || product.category)}
                  </span>

                  <h2 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug mb-2.5 min-h-[2.5rem]">
                    {product.title}
                  </h2>

                  <div className="flex items-baseline justify-between mb-3.5">
                    <span className="text-xl font-black text-slate-950 tracking-tight">
                      {formatPrice(product.priceText)}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {ui.podiumPriceLabel}
                    </span>
                  </div>

                  <div className="mt-auto">
                    <div className="mb-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                        <span>
                          {productVotes} {niche.votesWord}
                        </span>
                        <span className="text-slate-950 tabular-nums">{percentage}%</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={percentage}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${product.title}: ${percentage}%`}
                        className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"
                      >
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            isVoted ? 'bg-emerald-600' : isLeader ? 'bg-amber-500' : 'bg-[#131921]'
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => handleVote(product.id)}
                        className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          isVoted
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-[#131921] hover:bg-[#232f3e] text-white'
                        }`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${isVoted ? 'fill-white' : ''}`} aria-hidden="true" />
                        <span>{isVoted ? niche.votedBtn : niche.voteBtn}</span>
                        <span className="sr-only"> — {product.title}</span>
                      </button>

                      <a
                        href={directUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="w-full py-2 px-3 rounded-xl text-xs font-bold text-slate-950 bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] border border-[#fcd200] text-center flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{niche.buyBtn}</span>
                        <span className="sr-only"> — {product.title}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Dark Navy Action Band */}
        <div className="p-6 sm:p-7 rounded-2xl bg-[#131921] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-md mb-8">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-lg sm:text-xl font-black text-white">
              {isEs ? '¿Ya tenéis ganador? Guárdalo o compártelo' : niche.shareWhatsAppBtn}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {isEs
                ? 'Envía esta encuesta al grupo de WhatsApp o guarda todos los finalistas directamente en tu lista de Amazon.'
                : hubMeta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenAmazonCart(matchedProducts)}
              className="px-4 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? `Añadir los ${matchedProducts.length} a ${amazonSiteName}`
                  : `Add all ${matchedProducts.length} to ${amazonSiteName}`}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="px-4 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{niche.shareWhatsAppBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">{niche.copiedBtn}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                  <span>{niche.copyLinkBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="text-center">
          <Link
            href={localePath('/#catalogo-productos')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#007185] hover:underline py-1"
          >
            <span>{niche.createYourOwnBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  // Mode 2: Creator / Empty overview
  return (
    <div className="max-w-5xl mx-auto py-5 sm:py-8 px-3.5 sm:px-6">
      {/* V3 DARK NAVY EDITORIAL HERO */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-br from-[#131921] via-[#1c2633] to-[#0f172a] text-white p-6 sm:p-8 shadow-md mb-6 sm:mb-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-4 bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
            <Users className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>{isEs ? 'Votación en grupo · Gratis · Sin registro' : niche.modeCreatorBadge}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight mb-3">
            {hubMeta.h1}
          </h1>
          <p className="text-xs sm:text-base text-slate-300 leading-relaxed mb-6">
            {hubMeta.subtitle}
          </p>
        </div>

        {/* 3 Clean Steps Inside Hero */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-9 h-9 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-400/25 flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4 fill-rose-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                {isEs ? '1. Selecciona finalistas' : '1. Pick candidates'}
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {isEs ? 'Pulsa el corazón en 2 a 6 regalos del catálogo.' : 'Save 2 to 6 gift ideas from the catalog.'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-400/25 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                {isEs ? '2. Comparte por WhatsApp' : '2. Share on WhatsApp'}
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {isEs ? 'Envía un único enlace al grupo sin crear cuentas.' : 'Send one clean link to the group, no signup.'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-9 h-9 rounded-lg bg-amber-400/15 text-[#ffd814] border border-amber-400/25 flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">
                {isEs ? '3. Gana el más votado' : '3. Winner takes all'}
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {isEs ? 'Todos votan en 1 clic y compráis directo en Amazon.' : 'Everyone votes in 1 click and buys on Amazon.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* User's current draft shortlist from VotingContext */}
      {voteItems.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-xs mb-8 space-y-6">
          <div>
            <label
              htmlFor="voting-recipient-input"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2"
            >
              {niche.titlePrefixFor}
            </label>
            <input
              id="voting-recipient-input"
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder={niche.recipientPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:border-[#131921] focus:bg-white focus:ring-2 focus:ring-slate-200 outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {voteItems.map((item) => {
              const resolvedAsin = item.asin || findProductById(item.id)?.asin;
              const itemAmazonUrl = getAmazonProductUrl(
                resolvedAsin,
                item.searchQuery || item.title,
                amazonRegion
              );
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/90 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <a
                      href={itemAmazonUrl}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="relative w-14 h-14 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="56px"
                        className="object-contain p-1.5"
                        unoptimized={item.imageUrl.startsWith('http')}
                      />
                    </a>
                    <div className="min-w-0">
                      <a
                        href={itemAmazonUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="text-xs font-bold text-slate-900 hover:text-[#007185] truncate block"
                      >
                        {item.title}
                      </a>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-black text-slate-950">{formatPrice(item.priceText)}</p>
                        <a
                          href={itemAmazonUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="text-[11px] font-semibold text-[#007185] hover:underline inline-flex items-center gap-0.5"
                        >
                          <span>{amazonSiteName}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`${ui.removeFromVote} — ${item.title}`}
                    className="min-w-8 min-h-8 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          {voteItems.length < 2 && (
            <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
              {niche.pickMinHint}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2.5">
              {voteItems.length >= 2 && (
                <>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#059669] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{niche.shareWhatsAppBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!activeShareUrl}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                    )}
                    <span>{copied ? niche.copiedBtn : niche.copyLinkBtn}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => handleOpenAmazonCart(voteItems)}
                className="px-4 py-2.5 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer border border-[#fcd200]"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isEs
                    ? voteItems.length > 1
                      ? `Añadir los ${voteItems.length} a ${amazonSiteName}`
                      : `Añadir a ${amazonSiteName}`
                    : voteItems.length > 1
                      ? `Add all ${voteItems.length} to ${amazonSiteName}`
                      : `Add to ${amazonSiteName}`}
                </span>
              </button>

              <Link
                href={localePath('/#catalogo-productos')}
                className="px-4 py-2.5 rounded-xl bg-[#131921] hover:bg-[#232f3e] text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <span>{niche.addFromCatalogBtn}</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={clearList}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 underline cursor-pointer"
            >
              {niche.clearPollBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-7 sm:p-10 text-center shadow-xs mb-8">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4" aria-hidden="true">
            <Vote className="w-6 h-6" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">{niche.emptyTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed">
            {niche.emptyDesc}
          </p>
          <Link
            href={localePath('/#catalogo-productos')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ffd814] hover:bg-[#f7ca00] active:bg-[#f0b800] text-slate-950 font-black text-sm shadow-xs border border-[#fcd200] transition-colors"
          >
            <span>{niche.emptyCta}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          {isEs && (
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Accesos rápidos:</span>
              <Link
                href={localePath('/regalos-menos-20-euros')}
                className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-700 transition-colors"
              >
                Menos de 20 €
              </Link>
              <Link
                href={localePath('/competicion')}
                className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-700 transition-colors"
              >
                Mundo de la Competición
              </Link>
              <Link
                href={localePath('/reacondicionados')}
                className="px-3 py-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-700 transition-colors"
              >
                Reacondicionados -50%
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function VotarView({ omitSchema = false }: HubViewProps) {
  const { localeKey, localePath, ui, activeCurrency, isRtl } = useActiveLocale();
  const labels = getHubLabels(localeKey, activeCurrency);
  const niche = labels.votar;
  const hubMeta = getLocalizedStaticHubMeta(localeKey, 'votar', activeCurrency);

  const pageUrl = `https://www.unbuenregalo.es${localePath('/votar')}`;
  const homeUrl =
    localeKey === 'es'
      ? 'https://www.unbuenregalo.es'
      : `https://www.unbuenregalo.es${localePath('/')}`;

  const webAppSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: hubMeta.h1,
      url: pageUrl,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'All',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: activeCurrency,
      },
      description: hubMeta.description,
    }),
    [hubMeta.h1, hubMeta.description, pageUrl, activeCurrency]
  );

  const breadcrumbSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: ui.breadcrumbHome,
          item: homeUrl,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: hubMeta.breadcrumbLabel,
          item: pageUrl,
        },
      ],
    }),
    [ui.breadcrumbHome, homeUrl, hubMeta.breadcrumbLabel, pageUrl]
  );

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#f1f3f6] flex flex-col">
      {!omitSchema && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
          />
        </>
      )}

      <Header currentTheme="classic" />

      <nav
        aria-label="Breadcrumb"
        className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-4 w-full text-xs text-slate-600 flex items-center gap-1.5"
      >
        <Link href={localePath('/')} className="hover:text-[#007185] font-medium py-1">
          {ui.breadcrumbHome}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="font-bold text-slate-900">{hubMeta.breadcrumbLabel}</span>
      </nav>

      <main className="flex-1">
        <VotingContent />

        {/* Editorial Guide & FAQs */}
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 pb-10 space-y-6">
          <section className="rounded-2xl p-6 sm:p-8 border border-slate-200 bg-white text-slate-800 shadow-xs">
            <h2 className="text-xl sm:text-2xl font-black mb-5 tracking-tight text-slate-900">
              {niche.guideTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm leading-relaxed text-slate-600">
              {niche.guideCards.map((card, idx) => (
                <div key={idx} className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#131921] text-[#ffd814] text-xs font-black shrink-0">
                      {idx + 1}
                    </span>
                    <span>{card.title}</span>
                  </h3>
                  <p>{card.body}</p>
                </div>
              ))}
            </div>
          </section>

          <SeoFaq
            localeKey={localeKey}
            hubSlug="votar"
            customFaqs={niche.faqs}
            omitSchema={omitSchema}
          />
        </div>
      </main>

      <Footer currentTheme="classic" />
    </div>
  );
}
