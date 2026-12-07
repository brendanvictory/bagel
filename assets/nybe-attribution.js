/* New York Bagel Express — remembers where a shopper came from, so the order says so.
   When a visit arrives with ad/campaign parameters (utm_*, fbclid, gclid, …) they are kept in this browser for
   30 days: the first visit ("first_*") and the latest tagged visit (utm_* and click ids). They are copied onto the
   cart as cart attributes, which Shopify carries onto the order (Order → Additional details), so an order is
   attributed even after browsing other pages or coming back later in the same browser.
   Separate from the ad pixels, the box builder and checkout: it only reads the URL and writes cart attributes,
   only when they changed, and never throws (shopping must never depend on it). */
(() => {
  try {
    const KEY = 'nybe_attr_v1';
    const DAYS = 30;
    const MAX = 200; // keep attribute values short
    const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'ttclid', 'msclkid'];
    const root = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '/';
    const cut = (v) => String(v == null ? '' : v).slice(0, MAX);
    const now = Date.now();

    // Respect an explicit "no" from Shopify's consent banner (when one is in use); otherwise this is first-party only.
    const cp = window.Shopify && window.Shopify.customerPrivacy;
    if (cp && typeof cp.marketingAllowed === 'function' && cp.marketingAllowed() === false) return;

    let saved = null;
    try { saved = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && (!saved.at || now - saved.at > DAYS * 864e5)) saved = null; // expired

    // This visit: campaign parameters in the URL, and an outside referrer
    const q = new URL(window.location.href).searchParams;
    const hit = {};
    PARAMS.forEach((k) => { if (q.get(k)) hit[k] = cut(q.get(k)); });
    let ref = '';
    try { if (document.referrer && new URL(document.referrer).host !== window.location.host) ref = new URL(document.referrer).host; } catch (e) { ref = ''; }
    const tagged = Object.keys(hit).length > 0;
    const page = cut(window.location.pathname);

    const data = saved || {};
    let changed = false;
    if (!data.first && (tagged || ref)) {
      data.first = { source: hit.utm_source || ref || '', medium: hit.utm_medium || (ref ? 'referral' : ''), campaign: hit.utm_campaign || '', landing: page, referrer: ref, at: new Date(now).toISOString() };
      changed = true;
    }
    if (tagged) { data.last = Object.assign({ landing: page, at: new Date(now).toISOString() }, hit); changed = true; }
    if (changed) { data.at = now; try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode */ } }
    if (!data.first && !data.last) return;

    // Cart attributes (names chosen so Flow / reports can read them). Every field is always sent: one this visit
    // doesn't have is sent empty, which removes it from the cart, so a cart never mixes two visits (e.g. an email
    // link's utm_* next to an older ad's fbclid).
    const attrs = {};
    PARAMS.concat(['last_landing_page', 'last_campaign_visit', 'first_source', 'first_medium', 'first_campaign', 'first_landing_page', 'first_referrer', 'first_visit']).forEach((k) => (attrs[k] = ''));
    const put = (k, v) => { attrs[k] = v ? cut(v) : ''; };
    if (data.last) {
      PARAMS.forEach((k) => put(k, data.last[k]));
      put('last_landing_page', data.last.landing);
      put('last_campaign_visit', data.last.at);
    }
    if (data.first) {
      put('first_source', data.first.source);
      put('first_medium', data.first.medium);
      put('first_campaign', data.first.campaign);
      put('first_landing_page', data.first.landing);
      put('first_referrer', data.first.referrer);
      put('first_visit', data.first.at);
    }

    const sync = async () => {
      try {
        const cart = await (await fetch(`${root}cart.js`, { headers: { Accept: 'application/json' } })).json();
        const have = (cart && cart.attributes) || {};
        const diff = Object.keys(attrs).some((k) => String(have[k] || '') !== attrs[k]);
        if (!diff) return;
        await fetch(`${root}cart/update.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ attributes: attrs }),
        });
      } catch (e) { /* never block shopping on this */ }
    };
    // After the page and its own scripts have settled
    const later = () => window.setTimeout(sync, 1200);
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
  } catch (e) { /* never block shopping on this */ }
})();
