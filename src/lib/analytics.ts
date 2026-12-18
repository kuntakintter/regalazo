declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function sendPrivatePanelEvent(
  eventType: 'whatsapp_group' | 'letter_created' | 'letter_printed',
  extra?: { letterKind?: 'papa-noel' | 'reyes' }
) {
  if (typeof window === 'undefined' || window.location.hostname === 'localhost') return;
  if (typeof navigator !== 'undefined' && navigator.webdriver === true) return;
  try {
    let sid = localStorage.getItem('ubr_aff_sid');
    if (!sid) {
      sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem('ubr_aff_sid', sid);
    }
    const payload = JSON.stringify({
      eventType,
      letterKind: extra?.letterKind,
      sid,
    });
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/affiliate-clicks', blob);
    } else {
      fetch('/api/affiliate-clicks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // ignore storage/network errors
  }
}

export function trackLetterEvent(
  action: 'created' | 'printed',
  letterKind: 'papa-noel' | 'reyes',
  toysCount: number
) {
  sendPrivatePanelEvent(action === 'printed' ? 'letter_printed' : 'letter_created', { letterKind });
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', `letter_${action}`, {
      letter_kind: letterKind,
      toys_count: toysCount,
    });
  }
}

/**
 * Tracks sharing actions silently into Google Analytics 4 (GA4).
 * Completely transparent to the user (no popups, alerts or UI changes).
 */
export function trackShareEvent(
  method: 'WhatsApp' | 'Telegram' | 'X' | 'Facebook' | 'Copy Link' | 'Native Share',
  contentType: 'voting_group' | 'social_bar' | 'product_card',
  extraData?: Record<string, unknown>
) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    // 1. Standard GA4 recommended share event
    window.gtag('event', 'share', {
      method,
      content_type: contentType,
      ...extraData,
    });

    // 2. Custom dedicated event name (e.g. 'share_whatsapp', 'share_copy_link')
    // This allows it to show up directly as its own row in the GA4 Events table!
    const cleanMethod = method.toLowerCase().replace(/[^a-z0-9]/g, '_');
    window.gtag('event', `share_${cleanMethod}`, {
      content_type: contentType,
      ...extraData,
    });
  }
  if (method === 'WhatsApp' && contentType === 'voting_group') {
    sendPrivatePanelEvent('whatsapp_group');
  }
}

export function trackAffiliateClick(data: {
  productId: string;
  productTitle: string;
  category?: string;
  priceText?: string;
  destinationUrl?: string;
  placement?: string;
}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'affiliate_click', {
      product_id: data.productId,
      product_title: data.productTitle,
      category: data.category || 'general',
      price_text: data.priceText || '',
      destination_url: data.destinationUrl || '',
      placement: data.placement || 'default',
    });
  }
}

export function trackBountyClick(data: {
  bountyId: string;
  bountyTitle: string;
  region: 'es' | 'intl';
  placement: string;
  destinationUrl: string;
}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'amazon_bounty_click', {
      bounty_id: data.bountyId,
      bounty_title: data.bountyTitle,
      region: data.region,
      placement: data.placement,
      destination_url: data.destinationUrl,
    });
    window.gtag('event', 'affiliate_click', {
      product_id: `bounty-${data.bountyId}`,
      product_title: data.bountyTitle,
      category: 'amazon_bounty',
      price_text: '0 € (Prueba gratis)',
      destination_url: data.destinationUrl,
      placement: data.placement,
    });
  }
}
