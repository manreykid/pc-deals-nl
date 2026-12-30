/* Laadt data/deals.json (elk uur bijgewerkt door de dealbot) en toont de deals. */
(() => {
  'use strict';

  const DATA_URL = 'data/deals.json';
  const euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
  const dateTime = new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam',
  });
  const relative = new Intl.RelativeTimeFormat('nl', { numeric: 'auto' });

  const grid = document.getElementById('deal-grid');
  const empty = document.getElementById('empty');
  const error = document.getElementById('error');
  const updated = document.getElementById('updated');
  const filterButtons = [...document.querySelectorAll('.filter')];

  let deals = [];
  let activeFilter = 'all';

  // Alleen http(s)-links accepteren; de data komt van externe bronnen.
  function safeUrl(value) {
    if (!value) return null;
    try {
      const url = new URL(value, location.href);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch {
      return null;
    }
  }

  function timeAgo(iso) {
    const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
    for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]]) {
      if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
    }
    return 'zojuist';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function link(url, className, text, sponsored) {
    const a = el('a', className, text);
    a.href = url;
    a.target = '_blank';
    a.rel = sponsored ? 'sponsored nofollow noopener' : 'nofollow noopener';
    return a;
  }

  function card(deal) {
    const url = safeUrl(deal.url);
    if (!url || !deal.title) return null;
    const isFree = deal.kind === 'free';
    const sponsored = !isFree;

    const article = el('article', `card ${isFree ? 'card-free' : 'card-deal'}`);

    const media = link(url, 'card-media', null, sponsored);
    media.tabIndex = -1;
    media.setAttribute('aria-hidden', 'true');
    const image = safeUrl(deal.image);
    if (image) {
      const img = el('img');
      img.src = image;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => {
        media.classList.add('no-image');
        img.className = 'placeholder';
        img.src = 'assets/icon-512.png';
      }, { once: true });
      media.append(img);
    } else {
      media.classList.add('no-image');
      const ph = el('img', 'placeholder');
      ph.src = 'assets/icon-512.png';
      ph.alt = '';
      media.append(ph);
    }
    article.append(media);

    const body = el('div', 'card-body');
    const tags = el('div', 'card-tags');
    if (isFree) {
      tags.append(el('span', 'badge badge-free', 'GRATIS'));
    } else if (typeof deal.discount_pct === 'number' && deal.discount_pct >= 1) {
      tags.append(el('span', 'badge badge-deal', `-${Math.round(deal.discount_pct)}%`));
    }
    if (deal.category) tags.append(el('span', 'tag', deal.category));
    body.append(tags);

    const title = el('h3', 'card-title');
    title.append(link(url, null, deal.title, sponsored));
    body.append(title);

    const priceRow = el('div', 'price-row');
    if (isFree) {
      priceRow.append(el('span', 'price free', 'Gratis'));
      if (deal.free_until) priceRow.append(el('span', 'ref', `t/m ${dateTime.format(new Date(deal.free_until))}`));
    } else {
      priceRow.append(el('span', 'price', euro.format(deal.price)));
      if (typeof deal.reference_price === 'number') {
        priceRow.append(el('span', 'ref', `gem. ${euro.format(deal.reference_price)}`));
      }
    }
    body.append(priceRow);

    if (deal.reason) {
      const reason = deal.reason.charAt(0).toUpperCase() + deal.reason.slice(1);
      body.append(el('p', 'reason', reason));
    }

    const foot = el('div', 'card-foot');
    const meta = [deal.shop, deal.posted_at ? timeAgo(deal.posted_at) : null].filter(Boolean).join(' · ');
    foot.append(el('span', 'shop', meta));
    foot.append(link(url, 'btn btn-deal btn-small', isFree ? 'Claim gratis' : 'Bekijk deal', sponsored));
    body.append(foot);

    article.append(body);
    return article;
  }

  function render() {
    const visible = deals.filter((d) => activeFilter === 'all' || d.kind === activeFilter);
    const cards = visible.map(card).filter(Boolean);
    grid.replaceChildren(...cards);
    empty.hidden = cards.length > 0;
    for (const kind of ['all', 'deal', 'free']) {
      const n = kind === 'all' ? deals.length : deals.filter((d) => d.kind === kind).length;
      const counter = document.querySelector(`[data-count="${kind}"]`);
      if (counter) counter.textContent = n ? ` ${n}` : '';
    }
  }

  function stillValid(deal) {
    // Verlopen gratis games meteen verbergen, ook als de data nog niet is bijgewerkt.
    return !(deal.free_until && new Date(deal.free_until).getTime() <= Date.now());
  }

  async function load() {
    try {
      const response = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      deals = (Array.isArray(data.deals) ? data.deals : []).filter(stillValid);
      updated.textContent = data.updated_at
        ? `Laatst bijgewerkt ${timeAgo(data.updated_at)}`
        : 'Nieuwe deals verschijnen hier automatisch.';
      render();
    } catch (err) {
      updated.textContent = '';
      error.hidden = false;
      empty.hidden = true;
      console.error('Deals laden mislukt:', err);
    }
  }

  for (const button of filterButtons) {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      for (const b of filterButtons) b.setAttribute('aria-pressed', String(b === button));
      render();
    });
  }

  load();
})();
