(() => {
  'use strict';
  const D = window.MIJ, I = window.I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const byId = arr => Object.fromEntries(arr.map(x => [x.id, x]));
  const P = byId(D.products), F = byId(D.factories), S = byId(D.sectors), E = byId(D.estates);
  const LANGS = D.languages.map(l => l[0]).filter(c => I[c]);
  const FEATURED = ['p07', 'p01', 'p11', 'p18', 'p09', 'p05', 'p03', 'p16'];
  const SECTOR_PHOTO = { food: 'p01', pharma: 'p03', chemicals: 'p27', mining: 'p24', machinery: 'p09', electrical: 'p13', plastics: 'p14', textiles: 'p16', building: 'p18', furniture: 'p21', cosmetics: 'p05', paper: 'p22' };
  const OPP_PHOTO = { o1: 'p24', o2: 'p13', o3: 'p03', o4: 'p04', o5: 'p16', o6: 'p09' };
  const TOUR = [['home', '.hero-inner'], ['search', '.filters'], ['p07', '.p-head'], ['f02', '.f-stats'], ['requests', '.rq-layout'], ['network', '.net-body', 0], ['invest', '.opps'], ['insights', '.kpis'], ['join', '.plans'], ['admin', '.queue-panel'], ['model', '.flow'], ['model', '.sides']];
  const TOUR_TEXT = [1, 2, 3, 4, 10, 11, 5, 6, 7, 8, 9].map(n => 'tour.s' + n).concat('home.partner.line');
  const PAGES = ['home', 'search', 'factories', 'requests', 'network', 'invest', 'insights', 'join', 'admin', 'model'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const store = {
    get(k) { try { return localStorage.getItem('mij.' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('mij.' + k, v); } catch (e) { /* storage blocked */ } }
  };

  const blankFilters = () => ({ sector: '', estate: '', cert: '', priced: false });
  const state = {
    lang: initialLang(),
    cur: store.get('cur') === 'USD' ? 'USD' : 'JOD',
    route: 'home',
    q: '', qKey: '', qMatch: '',
    f: blankFilters(), sort: 'relevance', filtersOpen: false, menuOpen: false,
    tour: -1,
    queue: D.queue.map(q => q.id),
    calc: { starter: 720, growth: 410, export: 110, disc: false },
    estate: 'sahab', factorySector: '',
    rq: { sector: 'building', to: 'SA', cert: 'CE', brand: false, qty: '', open: 'r1', mine: [] },
    net: 'links', link: 'l1', asked: {}, pooled: {},
    sent: {}, requested: {}, joined: false, joinPlan: 'growth'
  };

  function initialLang() {
    const saved = store.get('lang');
    if (saved && I[saved]) return saved;
    const prefs = (navigator.languages || [navigator.language || 'en']).map(l => String(l).slice(0, 2).toLowerCase());
    return prefs.find(l => I[l]) || 'en';
  }

  // ---------- text and numbers ----------
  function t(key, vars) {
    let s = I[state.lang] && I[state.lang][key];
    if (s == null) s = I.en[key];
    if (s == null) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
    return vars && state.lang === 'ar' ? arabicCount(s) : s;
  }
  // Arabic nouns change with the number before them: 9 أيام, but 14 يومًا. [as written, after 3-10, after 11-99, one, two]
  const AR_NOUNS = [['يومًا', 'أيام', 'يومًا'], ['شهرًا', 'أشهر', 'شهرًا'], ['سنوات', 'سنوات', 'سنة'], ['دقيقة', 'دقائق', 'دقيقة', 'دقيقة', 'دقيقتين'], ['ساعة', 'ساعات', 'ساعة', 'ساعة', 'ساعتين'], ['مصانع', 'مصانع', 'مصنعًا'], ['مصنع', 'مصانع', 'مصنعًا', 'مصنع واحد', 'مصنعان'], ['شركة', 'شركات', 'شركة'], ['منتج', 'منتجات', 'منتجًا', 'منتج واحد', 'منتجان']];
  function arabicCount(s) {
    return s.replace(/(\d[\d,]*) ([\u0600-\u06ff]+)(?! مُدرج)/g, (m, d, w) => {
      const noun = AR_NOUNS.find(x => x[0] === w), all = +d.replace(/,/g, ''), n = all % 100;
      if (noun && (all === 1 || all === 2) && noun[2 + all]) return noun[2 + all];
      return !noun || n < 3 ? m : `${d} ${n <= 10 ? noun[1] : noun[2]}`;
    });
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const loc = () => t('meta.locale');
  const nf = (n, o) => { try { return new Intl.NumberFormat(loc(), o).format(n); } catch (e) { return String(n); } };
  const num = n => nf(n);
  // 3 ملايين, but 18 مليون and 8.89 مليار
  const arBig = s => (state.lang !== 'ar' ? s : s.replace(/^(\d+)(\s)(ألف|مليون|مليار)$/, (m, d, sp, w) => (+d >= 3 && +d <= 10 ? d + sp + { 'ألف': 'آلاف', 'مليون': 'ملايين', 'مليار': 'مليارات' }[w] : m)));
  const compact = n => arBig(nf(n, { notation: 'compact', maximumFractionDigits: 1 }));
  // Arabic versions of certificate names, trade agreements and sources (data.js); other languages keep the original.
  const lab = s => (state.lang === 'ar' && D.arText[s]) || s;
  const labHTML = s => (lab(s) === s ? `<bdi dir="ltr">${esc(s)}</bdi>` : `<bdi>${esc(lab(s))}</bdi>`);
  const tn = (key, n) => t(n === 1 && I[state.lang] && I[state.lang][key + '1'] ? key + '1' : key, { n: num(n) });
  const NBSP = ' ';
  const isolate = s => '⁨' + s + '⁩';
  const dn = {};
  function country(code) {
    if (code === 'other') return t('ins.other');
    const l = loc();
    try { dn[l] = dn[l] || new Intl.DisplayNames([l], { type: 'region' }); return dn[l].of(code) || code; } catch (e) { return code; }
  }

  function moneyParts(jd, isCompact) {
    const usd = state.cur === 'USD';
    const v = usd ? jd * D.usdPerJod : jd;
    const o = { style: 'currency', currency: usd ? 'USD' : 'JOD', currencyDisplay: 'code' };
    if (isCompact) { o.notation = 'compact'; o.maximumSignificantDigits = 3; }
    else { const d = v >= 100 || v === 0 ? 0 : 2; o.minimumFractionDigits = d; o.maximumFractionDigits = v > 0 && v < 1 ? 3 : d; }
    let parts;
    try { parts = new Intl.NumberFormat(loc(), o).formatToParts(v); } catch (e) { parts = [{ type: 'integer', value: String(v) }]; }
    const ci = parts.findIndex(p => p.type === 'currency');
    const ni = parts.findIndex(p => p.type === 'integer');
    const n = parts.filter(p => p.type !== 'currency').map(p => (p.type === 'literal' ? p.value.replace(/[‎‏]/g, '').replace(/[\s  ]+/g, NBSP) : p.value)).join('').replace(/^ +| +$/g, '');
    return { n: arBig(n), cur: t(usd ? 'cur.USD' : 'cur.JOD'), prefix: ci !== -1 && ci < ni };
  }
  function joinMoney(cur, n, prefix) {
    const tight = prefix && cur.length === 1;
    return prefix ? cur + (tight ? '' : NBSP) + isolate(n) : isolate(n) + NBSP + cur;
  }
  function money(jd, isCompact) { const p = moneyParts(jd, isCompact); return joinMoney(p.cur, p.n, p.prefix); }
  function range(a, b) { const pa = moneyParts(a), pb = moneyParts(b); return joinMoney(pa.cur, pa.n + '–' + pb.n, pa.prefix); }

  const pName = p => t(p.id + '.n');
  const pDesc = p => t(p.id + '.d');
  const fName = f => (state.lang === 'ar' ? f.name.ar : f.name.en);
  const secName = id => t('sec.' + id);
  const estName = id => t('est.' + id);
  const city = id => t('city.' + id);
  const unitName = u => t('u.' + u);
  // [one, two, 3-10, 11-99, hundreds]
  const AR_UNITS = { l: ['لتر واحد', 'لتران', 'لترات', 'لترًا', 'لتر'], t: ['طن واحد', 'طنان', 'أطنان', 'طنًا', 'طن'], pc: ['قطعة واحدة', 'قطعتان', 'قطع', 'قطعة', 'قطعة'], unit: ['وحدة واحدة', 'وحدتان', 'وحدات', 'وحدة', 'وحدة'], set: ['طقم واحد', 'طقمان', 'أطقم', 'طقمًا', 'طقم'], m: ['متر واحد', 'متران', 'أمتار', 'مترًا', 'متر'], board: ['لوح واحد', 'لوحان', 'ألواح', 'لوحًا', 'لوح'], room: ['غرفة واحدة', 'غرفتان', 'غرف', 'غرفة', 'غرفة'] };
  function arQty(q, u) {
    const w = AR_UNITS[u], r = q % 100;
    return q <= 2 ? w[q - 1] : num(q) + NBSP + (r >= 3 && r <= 10 ? w[2] : r > 10 ? w[3] : w[4]);
  }
  const qty = ([q, u]) => state.lang === 'ar' && AR_UNITS[u] && q >= 1 && q % 1 === 0 ? arQty(q, u) : num(q) + NBSP + (q === 1 ? unitName(u) : t('us.' + u));
  const qtyCompact = ([q, u]) => (q >= 1e6 ? compact(q) + NBSP + t('us.' + u) : qty([q, u]));
  function specVal(v) {
    if (typeof v === 'object') return t(v.k, { n: num(v.n) });
    if (v[0] === '@') return t(v.slice(1));
    return labHTML(v);
  }
  function splitTitle(s) {
    const m = s.match(/^(.*[,،，、])\s*(.+)$/);
    return m ? [m[1], m[2]] : [s, ''];
  }

  // Animated numbers: the final value is in the markup; it counts up when it comes into view.
  const FMT = { num: v => num(Math.round(v)), compact: v => compact(v), money: v => money(v), moneyc: v => money(v, true), pct: v => nf(v / 100, { style: 'percent' }) };
  const counter = (value, kind) => `<span data-count="${value}" data-kind="${kind}">${FMT[kind](value)}</span>`;

  // ---------- icons ----------
  const ICONS = {
    food: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    pharma: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.9 9.9l4.2 4.2"/>',
    chemicals: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
    mining: '<path d="M3 20l6-11 4 6 2-3 6 8z"/><path d="M9 9l2 3.5"/>',
    machinery: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    electrical: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    plastics: '<path d="M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3z"/><path d="M8 12h8"/>',
    textiles: '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
    building: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19"/>',
    furniture: '<path d="M7 3v9h10V3M5 12h14v3H5zM7 15v6M17 15v6"/>',
    cosmetics: '<rect x="5" y="9" width="14" height="11" rx="2"/><rect x="6" y="4" width="12" height="5" rx="1"/><path d="M9 14h6"/>',
    paper: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    fwd: '<path d="M9 6l6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    factory: '<path d="M3 21V10l6 3.5V10l6 3.5V5h4v16z"/><path d="M7 17h2M12 17h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z"/>',
    trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .6 3.3 2.4 3.5 5.2"/>',
    cart: '<path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    signal: '<path d="M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7"/><circle cx="12" cy="12" r="1.5"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    estate: '<path d="M4 21V8l8-5 8 5v13"/><path d="M9 21v-6h6v6M4 21h16"/>',
    alert: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.5v.01"/>',
    minus: '<path d="M6 12h12"/>',
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'
  };
  const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  function starPoints(cx, cy, R, r, n = 7) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n, rad = i % 2 ? r : R;
      pts.push((cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2));
    }
    return pts.join(' ');
  }
  const STAR = starPoints(12, 12, 11, 4.9);
  const starMark = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="${starPoints(12, 12, 10.5, 4.6)}" fill="#fff"/></svg>`;
  const ratingStars = r => `<span class="stars" aria-hidden="true">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" style="opacity:${i <= Math.round(r) ? 1 : 0.3}"><polygon points="${starPoints(12, 12.5, 11, 4.6, 5)}"/></svg>`).join('')}</span>`;
  const ring = p => `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle class="ring-bg" cx="20" cy="20" r="15" pathLength="100"/><circle class="ring-fg" cx="20" cy="20" r="15" pathLength="100" style="--p:${p.toFixed(3)}"/></svg>`;

  // ---------- photos ----------
  const photoSrc = id => `img/${id}.jpg`;
  function photo(p, { cls = '', chips = true, eager = false, src = null } = {}) {
    return `<div class="photo ${cls}" style="--h:${S[p.sector].hue}">${icon(p.sector)}<img src="${src || photoSrc(p.id)}" alt="${esc(pName(p))}" ${eager ? '' : 'loading="lazy"'} decoding="async">${chips ? `<span class="photo-chip hs"><bdi dir="ltr">HS ${p.hs}</bdi></span><span class="photo-chip sample">${t('ui.sample')}</span>` : ''}</div>`;
  }

  // ---------- map of Jordan ----------
  const MX = lon => (lon - 34.8) * 85.26, MY = lat => (33.5 - lat) * 100;
  const DEAD_SEA = [[35.47, 31.76], [35.585, 31.72], [35.6, 31.45], [35.55, 31.1], [35.42, 31.12], [35.4, 31.45]];
  const pointsOf = arr => arr.map(([lon, lat]) => MX(lon).toFixed(1) + ',' + MY(lat).toFixed(1)).join(' ');
  function mapSVG({ sel = null, pulse = false, interactive = false, under = '', over = '', marks = [] } = {}) {
    const dots = D.estates.map((e, i) => {
      const x = MX(e.lon).toFixed(1), y = MY(e.lat).toFixed(1), on = e.id === sel || marks.includes(e.id);
      return `<g ${interactive ? `data-estate="${e.id}" style="cursor:pointer"` : ''}>${pulse ? `<circle class="jo-pulse" cx="${x}" cy="${y}" r="5" style="animation-delay:${(i * 0.32).toFixed(2)}s"/>` : ''}<circle class="jo-dot${on ? ' sel' : ''}" cx="${x}" cy="${y}" r="${on ? 7.5 : 5.5}"><title>${esc(estName(e.id))}</title></circle></g>`;
    }).join('');
    let label = '';
    if (sel && E[sel]) {
      const rtl = t('meta.dir') === 'rtl', dir = rtl ? 'rtl' : 'ltr';
      const e = E[sel], left = rtl && MX(e.lon) > 110, y = MY(e.lat);
      const x = (MX(e.lon) + (left ? -13 : 13)).toFixed(1), anchor = rtl && !left ? 'end' : 'start';
      label = `<text class="jo-label" x="${x}" y="${(y + 1).toFixed(1)}" direction="${dir}" text-anchor="${anchor}">${esc(city(e.id))}</text><text class="jo-label-sub" x="${x}" y="${(y + 16).toFixed(1)}" direction="${dir}" text-anchor="${anchor}">${esc(e.cos ? t('map.cos', { n: num(e.cos) }) : t('map.new'))}</text>`;
    }
    return `<svg viewBox="0 0 390 445" role="img" aria-label="${esc(t('inv.map.title'))}"><polygon class="jo-land" points="${pointsOf(D.outline)}"/><polygon class="jo-sea" points="${pointsOf(DEAD_SEA)}"/>${under}${dots}${label}${over}</svg>`;
  }

  // ---------- shared pieces ----------
  function priceLine(p) {
    if (!p.price) return `<div class="pcard-price req">${t('p.priceOnRequest')}</div>`;
    const [a, b, u] = p.price;
    return `<div class="pcard-price">${range(a, b)} <small>${t('p.perUnit', { unit: unitName(u) })}</small></div>`;
  }
  function priceBig(p) {
    if (!p.price) return `<div class="price-big req grad">${t('p.priceOnRequest')}</div>`;
    const [a, b, u] = p.price;
    return `<div class="price-big">${range(a, b)} <small>${t('p.perUnit', { unit: unitName(u) })}</small></div>`;
  }
  const rv = i => `data-reveal style="--d:${Math.min(i, 8) * 70}ms"`;

  function productCard(p, i = 0) {
    const f = F[p.f];
    return `<a class="pcard glass tilt" href="#${p.id}" data-go="${p.id}" ${rv(i)}>
      ${photo(p)}
      <div class="pcard-body">
        <span class="pcard-sector">${secName(p.sector)}</span>
        <span class="pcard-name">${pName(p)}</span>
        <span class="pcard-factory">${icon('shield')}<span>${esc(fName(f))} · ${city(f.estate)}</span></span>
        ${priceLine(p)}
        <div class="pcard-meta"><span class="chip">${t('p.moq')}: ${qty(p.moq)}</span></div>
      </div>
    </a>`;
  }

  function factoryCard(f, i = 0) {
    const prods = D.products.filter(p => p.f === f.id);
    return `<a class="fcard glass tilt" href="#${f.id}" data-go="${f.id}" ${rv(i)}>
      ${photo(prods[0], { chips: false })}
      <div class="fcard-in">
        <div class="fcard-top"><span class="f-avatar" style="--h:${S[f.sector].hue}">${icon(f.sector)}</span>
          <div style="min-width:0"><h3>${esc(fName(f))}</h3><span class="small muted">${secName(f.sector)} · ${city(f.estate)}</span></div></div>
        <p class="small" style="color:var(--ink-2)">${t(f.id + '.d')}</p>
        <div class="fcard-stats"><span>${t('f.employees')} <b>${num(f.employees)}</b></span><span>${t('f.founded')} <b>${nf(f.founded, { useGrouping: false })}</b></span><span>${t('f.products')} <b>${num(prods.length)}</b></span></div>
        <div class="f-tags"><span class="badge">${icon('shield')}${t('p.verified')}</span>${f.open ? `<span class="pill pill-sand">${t('f.open.' + f.open)}</span>` : ''}</div>
      </div>
    </a>`;
  }

  const sectionHead = (title, sub, extra = '', center = false) => `<div class="section-head${center ? ' center' : ''}" data-reveal><div><h2>${title}</h2>${sub ? `<p class="lead">${sub}</p>` : ''}</div>${extra}</div>`;
  const pageHead = (kicker, title, sub, center = true) => `<div class="page-head${center ? ' center' : ''}">${kicker ? `<span class="kicker">${kicker}</span>` : ''}<h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div>`;

  function nationalBento() {
    const n = D.national;
    return `<div class="bento">
      <div class="tile glass t-map tilt" ${rv(0)}>
        <div class="grid" style="gap:6px"><span class="tile-label">${t('stat.estates')}</span><span class="tile-num">${counter(n.estates, 'num')}</span></div>
        ${mapSVG({ pulse: true })}
      </div>
      <div class="tile glass t-wide tilt" ${rv(1)}><span class="tile-label">${t('stat.exports')}</span><span class="tile-num xl grad">${counter(n.exports, 'moneyc')}</span></div>
      <div class="tile glass t-ring tilt" ${rv(2)}>${ring(n.exportsShare / 100)}<div class="grid" style="gap:6px"><span class="tile-num" style="font-size:clamp(32px,3.4vw,44px)">${counter(n.exportsShare, 'pct')}</span><span class="tile-label">${t('stat.exportsShare')}</span></div></div>
      <div class="tile glass tilt" ${rv(3)}><span class="tile-label">${t('stat.establishments')}</span><span class="tile-num">${counter(n.establishments, 'compact')}</span></div>
      <div class="tile glass t-wide tilt" ${rv(4)}><span class="tile-label">${t('stat.workers')}</span><span class="tile-num">${counter(n.workers, 'compact')}</span></div>
      <div class="tile glass t-wide tilt" ${rv(5)}><span class="tile-label">${t('stat.estateCos')}</span><span class="tile-num">${counter(n.estateCompanies, 'num')}</span></div>
    </div><p class="source">${t('stat.source')}</p>`;
  }

  // ---------- header, footer, tour ----------
  function group() {
    const r = state.route;
    if (P[r]) return 'search';
    if (F[r]) return 'factories';
    return r;
  }
  const NAV = [['search', 'nav.products'], ['factories', 'nav.factories'], ['requests', 'nav.requests'], ['network', 'nav.network'], ['invest', 'nav.invest'], ['insights', 'nav.insights'], ['join', 'nav.join']];

  function header() {
    const g = group();
    const cur = r => (g === r ? 'aria-current="page"' : '');
    return `<div class="ribbon"><div class="wrap">
        <span>${t('demo.banner')}</span>
        <button data-go="model" ${cur('model')}>${t('nav.model')}</button>
        <button data-go="admin" ${cur('admin')}>${t('nav.admin')}</button>
      </div></div>
      <header class="nav"><div class="wrap">
        <a class="brand" href="#home" data-go="home"><span class="brand-mark">${starMark()}</span><span class="brand-name">${t('brand')}</span></a>
        <nav class="nav-links" aria-label="${t('nav.menu')}">${NAV.map(([r, k]) => `<button data-go="${r}" ${cur(r)}>${t(k)}</button>`).join('')}</nav>
        <div class="controls">
          <select class="select" id="lang" aria-label="${t('ui.language')}">${D.languages.filter(([c]) => I[c]).map(([c, n]) => `<option value="${c}" ${c === state.lang ? 'selected' : ''}>${n}</option>`).join('')}</select>
          <div class="seg" role="group" aria-label="${t('ui.currency')}"><button data-cur="JOD" aria-pressed="${state.cur === 'JOD'}">JOD</button><button data-cur="USD" aria-pressed="${state.cur === 'USD'}">USD</button></div>
          <button class="btn btn-primary tour-btn" data-tour="start" aria-label="${t('nav.tour')}">${icon('play')}<span>${t('nav.tour')}</span></button>
          <button class="menu-btn" data-menu aria-label="${t('nav.menu')}" aria-expanded="${state.menuOpen}">${icon(state.menuOpen ? 'x' : 'menu')}</button>
        </div>
      </div>
      <div class="sheet" data-open="${state.menuOpen}"><div class="wrap">
        ${[...NAV, ['model', 'nav.model'], ['admin', 'nav.admin']].map(([r, k]) => `<button data-go="${r}" ${cur(r)}>${t(k)}</button>`).join('')}
        <button data-cur="JOD" aria-pressed="${state.cur === 'JOD'}">${t('ui.currency')}: JOD</button>
        <button data-cur="USD" aria-pressed="${state.cur === 'USD'}">${t('ui.currency')}: USD</button>
      </div></div>
      </header>`;
  }

  function footer() {
    return `<footer class="footer"><div class="wrap">
      <strong>${t('brand')}</strong>
      <p>${t('foot.text')}</p>
      <p>${t('foot.sample')}</p>
      <p>${t('foot.photos')}</p>
      <details class="credits" id="credits"><summary>${t('foot.credits')}</summary><ul id="credits-list"></ul></details>
      <p>${t('ui.sources')}: ${[
        ['Jordan Chamber of Industry, 2025 results (Mar 2026)', 'https://jci.org.jo/?p=16396'],
        ['JCI industrial exports report, Jan–Nov 2025', 'https://jci.org.jo/'],
        ['Department of Statistics, external trade (Mar 2026)', 'https://dosweb.dos.gov.jo/DataBank/News/External_trade/2026/EXT_Feb.pdf'],
        ['UN Comtrade, Jordan 2024', 'https://comtradeplus.un.org/'],
        ['JIEC Annual Report 2024', 'https://jiec.fra1.digitaloceanspaces.com/1696/jiec-new_2024_AR.pdf'],
        ['JIEC figures, Al Rai (28 Jul 2026)', 'https://alrai.com/article/10968903'],
        ['JCI, January–September 2026 (Jo24, 29 Nov 2026)', 'https://jo24.net/article/584382'],
        ['Jordan Times (18 Jul 2026)', 'https://jordantimes.com/news/local/industrial-exports-reach-record-jd89b-in-2025-jci']
      ].map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${lab(l)}</a>`).join(' · ')}</p>
    </div></footer>`;
  }

  function tourPanel() {
    if (state.tour < 0) return '';
    const i = state.tour, n = TOUR.length, last = i === n - 1;
    return `<div class="tour glass" role="dialog" aria-label="${t('tour.title')}">
      <div class="tour-top"><span class="kicker">${icon('play')}${t('tour.title')} · ${t('tour.step', { a: num(i + 1), b: num(n) })}</span><button class="tour-x" data-tour="exit" aria-label="${t('tour.exit')}">${icon('x')}</button></div>
      <p class="tour-text">${t(TOUR_TEXT[i])}</p>
      <div class="tour-bar"><i style="width:${(((i + 1) / n) * 100).toFixed(1)}%"></i></div>
      <div class="tour-btns">${i > 0 ? `<button class="btn btn-glass btn-sm" data-tour="back">${t('tour.back')}</button>` : ''}<button class="btn btn-primary btn-sm" data-tour="${last ? 'exit' : 'next'}">${last ? t('tour.end') : t('tour.next')}</button></div>
    </div>`;
  }

  // ---------- views ----------
  function viewHome() {
    const [ta, tb] = splitTitle(t('home.title'));
    const chips = D.chips.map(([k]) => `<button class="chip chip-btn" data-chip="${k}">${t('q.' + k)}</button>`).join('');
    const mcards = D.products.map(p => { const f = F[p.f]; return `<a class="mcard" href="#${p.id}" data-go="${p.id}" style="--h:${S[p.sector].hue}">${icon(p.sector)}<img src="${photoSrc(p.id)}" alt="" loading="lazy" decoding="async"><span class="mcard-label"><b>${pName(p)}</b><span>${esc(fName(f))} · ${city(f.estate)}</span></span></a>`; }).join('');
    const who = [['cart', 'buyers', ''], ['trend', 'investors', 'gold'], ['factory', 'factories', 'teal']];
    return `<section class="hero">
        <svg class="hero-star" viewBox="0 0 24 24" aria-hidden="true"><polygon points="${STAR}" fill="none" stroke="var(--line-2)" stroke-width=".05"/><polygon points="${starPoints(12, 12, 7.5, 3.3)}" fill="none" stroke="var(--line)" stroke-width=".05"/></svg>
        <div class="wrap hero-inner">
          <span class="pill-glass" style="animation:rise 1s var(--ease) both"><i class="dot"></i>${t('home.eyebrow')}</span>
          <h1 class="hero-title"><span class="hl a">${ta}</span>${tb ? ` <span class="hl b grad">${tb}</span>` : ''}</h1>
          <p class="lead hero-sub">${t('home.sub')}</p>
          <form class="search glass" id="hero-search" role="search">${icon('search')}<input id="hero-q" type="search" placeholder="${t('search.placeholder')}" autocomplete="off" aria-label="${t('search.button')}"><button class="btn btn-primary" type="submit">${t('search.button')}</button></form>
          <div class="popular"><span>${t('home.popular')}</span>${chips}</div>
        </div>
        <div class="marquee" dir="ltr"><div class="marquee-track">${mcards}${mcards.replace(/href="#/g, 'tabindex="-1" aria-hidden="true" href="#')}</div></div>
      </section>

      <section class="section"><div class="wrap">
        ${sectionHead(t('home.stats.title'), t('home.map.caption'), '', true)}
        ${nationalBento()}
      </div></section>

      <section class="section" style="padding-top:0">
        <div class="wrap">${sectionHead(t('home.sectors.title'), t('home.sectors.sub'), `<div class="shelf-nav"><button class="btn-glass" data-shelf="prev" aria-label="${t('tour.back')}">${icon('back', 'flip-rtl')}</button><button class="btn-glass" data-shelf="next" aria-label="${t('tour.next')}">${icon('fwd', 'flip-rtl')}</button></div>`)}</div>
        <div class="shelf" id="shelf">${D.sectors.map((s, i) => `<button class="scard tilt" data-sector="${s.id}" style="--h:${s.hue}" ${rv(i)}>${icon(s.id)}<img src="${photoSrc(SECTOR_PHOTO[s.id])}" alt="" loading="lazy" decoding="async"><span class="scard-top"><b>${secName(s.id)}</b><span>${t('home.listings', { n: num(s.listings) })}</span></span><span class="scard-go">${icon('fwd', 'flip-rtl')}</span></button>`).join('')}</div>
      </section>

      <section class="section" style="padding-top:0"><div class="wrap">
        ${sectionHead(t('hub.title'), t('hub.sub'), '', true)}
        ${hubTiles()}
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        ${sectionHead(t('home.featured.title'), '', `<button class="link-more" data-go="search">${t('home.featured.all')} ${icon('fwd', 'flip-rtl')}</button>`)}
        <div class="products">${FEATURED.map((id, i) => productCard(P[id], i)).join('')}</div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        ${sectionHead(t('home.who.title'), '', '', true)}
        <div class="grid g3">${who.map(([ic, k, tone], i) => `<div class="who glass tilt" ${rv(i)}><span class="ico-ball ${tone}">${icon(ic)}</span><h3>${t('who.' + k + '.title')}</h3><p>${t('who.' + k + '.text')}</p></div>`).join('')}</div>
      </div></section>

      <section class="band section"><img class="band-photo" src="img/hero.jpg" alt="" loading="lazy" decoding="async"><div class="wrap">
        ${sectionHead(t('home.partner.line'), t('home.partner.title'), '', true)}
        <div class="partner">
          <div class="card band-glass tilt" ${rv(0)}><span class="ico-ball ink">${icon('lock')}</span><h3>${t('home.partner.us.title')}</h3><p class="muted">${t('home.partner.us.text')}</p></div>
          <div class="card band-glass tilt" ${rv(1)}><span class="ico-ball gold">${icon('estate')}</span><h3>${t('home.partner.jiec.title')}</h3><p class="muted">${t('home.partner.jiec.text')}</p></div>
          <div class="card band-glass hl-card tilt" ${rv(2)}><span class="ico-ball">${icon('eye')}</span><h3>${t('home.partner.gets.title')}</h3><p class="muted">${t('home.partner.gets.text')}</p></div>
        </div>
        <div class="cta-row center" data-reveal><button class="btn btn-primary" data-tour="start">${icon('play')}${t('home.cta.tour')}</button><button class="btn btn-glass" data-go="join">${t('home.cta.join')}</button></div>
      </div></section>`;
  }

  const allCerts = () => [...new Set(D.products.flatMap(p => p.certs))].sort();
  function filtersHTML() {
    const opt = (v, label, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${label}</option>`;
    return `<h3>${t('filter.title')}</h3>
      <div class="field"><label for="f-sector">${t('filter.sector')}</label><select id="f-sector">${opt('', t('filter.all'), state.f.sector)}${D.sectors.map(s => opt(s.id, secName(s.id), state.f.sector)).join('')}</select></div>
      <div class="field"><label for="f-estate">${t('filter.estate')}</label><select id="f-estate">${opt('', t('filter.all'), state.f.estate)}${D.estates.map(e => opt(e.id, city(e.id), state.f.estate)).join('')}</select></div>
      <div class="field"><label for="f-cert">${t('filter.cert')}</label><select id="f-cert">${opt('', t('filter.all'), state.f.cert)}${allCerts().map(c => opt(c, esc(lab(c)), state.f.cert)).join('')}</select></div>
      <label class="check"><input type="checkbox" id="f-priced" ${state.f.priced ? 'checked' : ''}>${t('filter.priceOnly')}</label>
      <button class="btn btn-glass btn-sm" data-clear>${t('filter.clear')}</button>`;
  }

  function viewSearch() {
    return `<div class="wrap">
      ${pageHead('', t('search.title'), t('search.demoNote'), false)}
      <div class="search-layout">
        <aside class="filters glass" data-open="${state.filtersOpen}">${filtersHTML()}</aside>
        <section style="min-width:0">
          <div class="results-bar">
            <form class="search glass" id="search-form" role="search">${icon('search')}<input id="q" type="search" value="${esc(state.q)}" placeholder="${t('search.placeholder')}" autocomplete="off" aria-label="${t('search.button')}"></form>
            <div class="results-tools">
              <button class="btn btn-glass btn-sm filter-toggle" data-filters aria-expanded="${state.filtersOpen}">${t('filter.show')}</button>
              <select class="select" id="sort" aria-label="${t('sort.label')}">${['relevance', 'priceLow', 'lead', 'rating'].map(s => `<option value="${s}" ${state.sort === s ? 'selected' : ''}>${t('sort.' + s)}</option>`).join('')}</select>
            </div>
          </div>
          <p class="results-count" id="count" aria-live="polite"></p>
          <div id="results"></div>
        </section>
      </div>
    </div>`;
  }

  const norm = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ًͯ-ٰٟ]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  function haystack(p) {
    if (!p._hay) {
      const f = F[p.f];
      const parts = [p.tags, D.arWords[p.id], p.hs, f.name.en, f.name.ar];
      LANGS.forEach(l => { const d = I[l]; parts.push(d[p.id + '.n'], d['sec.' + p.sector], d['city.' + f.estate]); });
      p._hay = norm(parts.join(' '));
    }
    return p._hay;
  }
  function searchResults() {
    const q = norm(state.q.trim()), qm = norm(state.qMatch);
    const toks = q.split(/\s+/).filter(Boolean);
    const list = D.products.filter(p => {
      const f = F[p.f];
      if (state.f.sector && p.sector !== state.f.sector) return false;
      if (state.f.estate && f.estate !== state.f.estate) return false;
      if (state.f.cert && !p.certs.includes(state.f.cert)) return false;
      if (state.f.priced && !p.price) return false;
      if (!toks.length) return true;
      const h = haystack(p);
      return toks.every(tk => h.includes(tk)) || (qm && h.includes(qm));
    });
    const score = p => (q ? (norm(pName(p)).includes(q) ? 2 : 0) + (p.tags.includes(q) ? 1 : 0) : 0);
    const sorts = {
      relevance: (a, b) => score(b) - score(a),
      priceLow: (a, b) => (a.price ? a.price[0] : Infinity) - (b.price ? b.price[0] : Infinity),
      lead: (a, b) => a.lead - b.lead,
      rating: (a, b) => b.rating[0] - a.rating[0]
    };
    return list.slice().sort(sorts[state.sort] || sorts.relevance);
  }
  function fillResults() {
    const box = $('#results'), count = $('#count');
    if (!box) return;
    const list = searchResults();
    count.textContent = tn('search.results', list.length);
    if (list.length) {
      box.innerHTML = `<div class="products">${list.map((p, i) => productCard(p, i)).join('')}</div>`;
      setupMotion(box);
      return;
    }
    const q = state.q.trim();
    box.innerHTML = q
      ? `<div class="empty glass"><span class="ico-ball gold">${icon('signal')}</span><h3>${t('search.empty.title', { q: esc(q) })}</h3><p class="muted">${t('search.empty.text')}</p><span class="pill pill-green">${icon('check')}${t('search.empty.logged')}</span><div class="cta-row" style="margin-top:4px"><button class="btn btn-primary btn-sm" data-go="requests">${t('rq.post')}</button><button class="btn btn-glass btn-sm" data-go="invest">${t('search.empty.invest')}</button><button class="btn btn-glass btn-sm" data-clear>${t('search.empty.reset')}</button></div></div>`
      : `<div class="empty glass"><span class="ico-ball">${icon('search')}</span><button class="btn btn-glass btn-sm" data-clear>${t('search.empty.reset')}</button></div>`;
  }

  const COUNTRY_CODES = ['SA', 'AE', 'IQ', 'KW', 'QA', 'OM', 'BH', 'EG', 'PS', 'LB', 'US', 'CA', 'GB', 'DE', 'FR', 'IT', 'ES', 'NL', 'TR', 'RU', 'CN', 'JP', 'IN'];
  function quoteForm(p) {
    const f = F[p.f];
    if (state.sent[p.id]) return `<h2 style="font-size:28px">${t('p.quote.title')}</h2><div class="success">${icon('check')}<div><b>${t('p.quote.sent', { f: esc(fName(f)) })}</b><p class="small muted">${t('p.quote.demo')}</p></div></div>`;
    let coll;
    try { coll = new Intl.Collator(loc()); } catch (e) { coll = new Intl.Collator('en'); }
    const countries = COUNTRY_CODES.map(c => [c, country(c)]).sort((a, b) => coll.compare(a[1], b[1]));
    return `<h2 style="font-size:28px">${t('p.quote.title')}</h2>
      <form id="quote-form" class="form-grid">
        <div class="field"><label for="qf-name">${t('p.quote.name')}</label><input class="input" id="qf-name" required value="Sara Haddad"></div>
        <div class="field"><label for="qf-company">${t('p.quote.company')}</label><input class="input" id="qf-company" value="Gulf Build Supply"></div>
        <div class="field"><label for="qf-country">${t('p.quote.country')}</label><select id="qf-country">${countries.map(([c, n]) => `<option value="${c}" ${c === 'SA' ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="field"><label for="qf-qty">${t('p.quote.qty')}</label><input class="input" id="qf-qty" value="${qty(p.moq)}"></div>
        <div class="field full"><label for="qf-msg">${t('p.quote.msg')}</label><textarea id="qf-msg" placeholder="${t('p.quote.msgPh')}"></textarea></div>
        <div class="full" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><button class="btn btn-primary" type="submit">${t('p.quote.send')}</button><span class="small muted">${t('p.quote.demo')}</span></div>
      </form>`;
  }

  function viewProduct(p) {
    const f = F[p.f];
    const facts = [
      [t('p.moq'), qty(p.moq)],
      [t('p.lead'), t('p.days', { n: num(p.lead) })],
      [t('p.capacity'), qtyCompact(p.cap)],
      [t('p.hs'), `<bdi dir="ltr" class="mono">${p.hs}</bdi>`]
    ];
    let sim = D.products.filter(x => x.sector === p.sector && x.id !== p.id);
    FEATURED.map(id => P[id]).forEach(x => { if (x.id !== p.id && !sim.includes(x)) sim.push(x); });
    sim = sim.slice(0, 4);
    return `<div class="wrap">
      <div class="page-head" style="padding-bottom:0;padding-top:28px"><button class="back" data-go="search">${icon('back', 'flip-rtl')}${t('p.back')}</button></div>
      <div class="p-top">
        <div class="p-photo glass">${photo(p, { eager: true })}</div>
        <div class="p-head">
          <div class="chips"><span class="chip">${secName(p.sector)}</span><span class="chip">${icon('pin')}${city(f.estate)}</span></div>
          <h1>${pName(p)}</h1>
          <div class="p-factory"><span class="muted">${t('p.madeBy')}</span><a href="#${f.id}" data-go="${f.id}">${esc(fName(f))}</a><span class="badge">${icon('shield')}${t('p.verified')}</span></div>
          <div class="rating">${ratingStars(p.rating[0])}<span>${t('p.rating', { r: nf(p.rating[0], { minimumFractionDigits: 1 }), n: num(p.rating[1]) })}</span></div>
          <p style="color:var(--ink-2);font-size:18px;max-width:52ch">${pDesc(p)}</p>
          <div class="price-box glass">${priceBig(p)}${p.price ? `<span class="small muted">${t('p.priceNote')}</span>` : ''}</div>
          <div class="facts">${facts.map(([k, v]) => `<div class="fact glass"><span class="fact-k">${k}</span><span class="fact-v">${v}</span></div>`).join('')}</div>
          <div class="p-actions"><button class="btn btn-primary" data-scroll="quote">${t('p.quote.title')}</button><button class="btn btn-glass" data-go="${f.id}">${t('p.viewFactory')}</button></div>
        </div>
      </div>
      <div class="p-detail">
        <section class="glass panel" data-reveal><h2>${t('p.specs')}</h2>
          <table class="specs"><tbody>${p.specs.map(([k, v]) => `<tr><th scope="row">${t('spec.' + k)}</th><td>${specVal(v)}</td></tr>`).join('')}</tbody></table>
        </section>
        <section class="glass panel" ${rv(1)}><h2>${t('p.quality')}</h2>
          <div class="verified">${icon('shield')}<div><b>${t('p.verified')}</b><p class="small muted">${t('p.verifiedText')}</p></div></div>
          <div class="field"><span class="label">${t('p.certs')}</span><div class="certs">${p.certs.map(c => `<span class="cert">${icon('check')}${labHTML(c)}</span>`).join('')}</div></div>
          <div class="field"><span class="label">${t('p.trade')}</span><div class="chips">${p.trade.map(x => `<span class="chip">${labHTML(x)}</span>`).join('')}</div></div>
          <div class="field"><span class="label">${t('p.exportsTo')}</span><div class="chips">${p.markets.map(c => `<span class="chip">${country(c)}</span>`).join('')}</div></div>
        </section>
      </div>
      <section class="glass quote" id="quote" data-reveal>${quoteForm(p)}</section>
      <section class="section">${sectionHead(t('p.similar'))}<div class="products">${sim.map((x, i) => productCard(x, i)).join('')}</div></section>
    </div>`;
  }

  function viewFactory(f) {
    const prods = D.products.filter(p => p.f === f.id);
    const stats = [
      [t('f.founded'), `<span>${nf(f.founded, { useGrouping: false })}</span>`],
      [t('f.employees'), counter(f.employees, 'num')],
      [t('f.area'), t('f.m2', { n: counter(f.area, 'num') })],
      [t('f.lines'), counter(f.lines, 'num')]
    ];
    return `<div class="wrap">
      <div class="page-head" style="padding-bottom:0;padding-top:28px"><button class="back" data-go="factories">${icon('back', 'flip-rtl')}${t('f.back')}</button></div>
      <div class="f-cover" style="--h:${S[f.sector].hue}"><img src="${photoSrc(prods[0].id)}" alt="" decoding="async"></div>
      <section class="f-head glass">
        <span class="f-avatar" style="--h:${S[f.sector].hue}">${icon(f.sector)}</span>
        <div class="f-title">
          <h1>${esc(fName(f))}</h1>
          <span class="f-loc">${icon('pin')}${estName(f.estate)}</span>
          <div class="f-tags"><span class="badge">${icon('shield')}${t('p.verified')}</span><span class="chip">${secName(f.sector)}</span>${f.open ? `<span class="pill pill-sand">${icon('trend')}${t('f.open.' + f.open)}</span>` : ''}</div>
        </div>
        <button class="btn btn-primary" data-scroll="contact">${t('f.contact')}</button>
      </section>
      <p class="lead" style="margin-block:30px 24px;max-width:60ch;color:var(--ink-2)">${t(f.id + '.d')}</p>
      <div class="f-stats">
        ${stats.map(([k, v], i) => `<div class="glass kpi tilt" ${rv(i)}><span class="kpi-label">${k}</span><span class="kpi-val">${v}</span></div>`).join('')}
        <div class="glass kpi ring-kpi tilt" ${rv(4)}>${ring(f.use / 100)}<div class="grid" style="gap:4px"><span class="kpi-label">${t('f.use')}</span><span class="kpi-val">${counter(f.use, 'pct')}</span><span class="small muted">${t('f.free', { n: num(100 - f.use) })}</span></div></div>
      </div>
      <div class="f-body section">
        <section style="min-width:0">${sectionHead(t('f.products'))}<div class="products">${prods.map((p, i) => productCard(p, i)).join('')}</div></section>
        <aside class="grid">
          <div class="glass panel" data-reveal id="contact"><h3>${t('f.contact')}</h3><p class="small muted">${t('f.contactNote')}</p><button class="btn btn-primary btn-sm" data-go="${prods[0].id}" style="justify-self:start">${t('p.quote.title')}</button></div>
          <div class="glass panel" data-reveal><h3>${t('f.certs')}</h3><div class="certs">${f.certs.map(c => `<span class="cert">${icon('check')}${labHTML(c)}</span>`).join('')}</div></div>
          <div class="glass panel" data-reveal><h3>${t('f.markets')}</h3><div class="chips">${f.markets.map(c => `<span class="chip">${country(c)}</span>`).join('')}</div></div>
          <div class="glass panel" data-reveal><h3>${t('f.location')}</h3><p class="small muted">${estName(f.estate)}</p>${mapSVG({ sel: f.estate })}</div>
        </aside>
      </div>
    </div>`;
  }

  function viewFactories() {
    const list = D.factories.filter(f => !state.factorySector || f.sector === state.factorySector);
    const used = D.sectors.filter(s => D.factories.some(f => f.sector === s.id));
    return `<div class="wrap">
      ${pageHead('', t('f.title'), t('f.sub'))}
      <div class="chips" style="margin-block:18px 22px;justify-content:center"><button class="chip chip-btn" data-fsector="" aria-pressed="${!state.factorySector}">${t('filter.all')}</button>${used.map(s => `<button class="chip chip-btn" data-fsector="${s.id}" aria-pressed="${state.factorySector === s.id}">${secName(s.id)}</button>`).join('')}</div>
      <p class="results-count" style="text-align:center">${tn('f.count', list.length)}</p>
      <div class="grid g3" style="margin-top:12px;padding-bottom:40px">${list.map((f, i) => factoryCard(f, i)).join('')}</div>
    </div>`;
  }

  // ---------- buying requests ----------
  const rqTitle = r => (r.p ? pName(P[r.p]) : r.q ? t('q.' + r.q) : secName(r.sector));
  const serves = (f, sector) => f.sector === sector || (D.also[f.id] || []).includes(sector);
  const holds = (f, cert) => f.certs.includes(cert) || D.products.some(p => p.f === f.id && p.certs.includes(cert));
  const sectorCerts = sector => [...new Set(D.factories.filter(f => serves(f, sector)).flatMap(f => [...f.certs, ...D.products.filter(p => p.f === f.id).flatMap(p => p.certs)]))].sort();
  // Score out of 100: what it makes 50, certificate 20, sells to that country 15, free capacity 15.
  function matchFactories({ sector, to, cert, brand }) {
    return D.factories.filter(f => serves(f, sector) && (!brand || f.open === 'oem')).map(f => {
      const own = f.sector === sector, free = 100 - f.use, why = [[t(own ? 'rq.m.makes' : 'rq.m.related'), own]];
      let score = own ? 50 : 25;
      if (!cert) score += 20;
      else { const ok = holds(f, cert), c = labHTML(cert); score += ok ? 20 : 0; why.push([t(ok ? 'rq.m.cert' : 'rq.m.nocert', { c }), ok]); }
      if (to === 'JO') score += 15;
      else if (f.markets.includes(to)) { score += 15; why.push([t('rq.m.exports', { c: country(to) }), true]); }
      score += Math.min(15, free * 0.3);
      why.push([t('f.free', { n: num(free) }), free >= 20]);
      return { f, score: Math.round(score), why };
    }).sort((a, b) => b.score - a.score);
  }
  function matchesHTML() {
    const list = matchFactories(state.rq);
    if (!list.length && state.rq.brand && matchFactories({ ...state.rq, brand: false }).length) return `<p class="muted">${t('rq.nobrand')}</p>`;
    if (!list.length) return `<div class="empty" style="padding:0"><span class="ico-ball gold">${icon('signal')}</span><p class="muted">${t('rq.gap')}</p><button class="link-more" data-go="invest">${t('search.empty.invest')} ${icon('fwd', 'flip-rtl')}</button></div>`;
    return list.map(({ f, score, why }) => `<a class="match" href="#${f.id}" data-go="${f.id}">
      <span class="match-score">${ring(score / 100)}<b>${num(score)}</b></span>
      <span class="match-body"><b>${esc(fName(f))}</b><span class="small muted">${city(f.estate)}</span><span class="chips">${why.map(([w, ok]) => `<span class="chip${ok ? '' : ' chip-off'}"><span>${w}</span></span>`).join('')}</span></span>
    </a>`).join('');
  }
  const certOptions = () => `<option value="">${t('rq.anyCert')}</option>${sectorCerts(state.rq.sector).map(c => `<option value="${esc(c)}" ${c === state.rq.cert ? 'selected' : ''}>${esc(lab(c))}</option>`).join('')}`;
  function updateMatches(certsToo) {
    if (certsToo) { if (!sectorCerts(state.rq.sector).includes(state.rq.cert)) state.rq.cert = ''; $('#rq-cert').innerHTML = certOptions(); }
    $('#rq-matches').innerHTML = matchesHTML();
  }

  function requestCard(r) {
    const open = state.rq.open === r.id, offers = r.offers || [];
    const minPrice = Math.min(...offers.map(o => o[1])), minLead = Math.min(...offers.map(o => o[2]));
    const thumb = r.p ? `<span class="rq-thumb" style="--h:${S[r.sector].hue}"><img src="${photoSrc(r.p)}" alt="" loading="lazy" decoding="async"></span>` : `<span class="rq-thumb" style="--h:${S[r.sector].hue}">${icon(r.gap ? 'signal' : r.sector)}</span>`;
    const status = r.gap ? '' : offers.length ? `<button class="btn btn-glass btn-sm" data-offers="${r.id}" aria-expanded="${open}">${t(open ? 'rq.hide' : 'rq.see')}</button>` : '';
    return `<article class="rq glass">
      ${thumb}
      <div class="rq-main">
        <h3>${rqTitle(r)}</h3>
        <span class="small muted">${r.mine ? t('rq.yours') : t('buyer.' + r.buyer)} · ${country(r.from)}</span>
        <div class="chips">${r.qty ? `<span class="chip">${Array.isArray(r.qty) ? qty(r.qty) : esc(r.qty)}</span>` : ''}${r.cert ? `<span class="chip">${labHTML(r.cert)}</span>` : ''}${r.brand ? `<span class="chip">${t('nw.brand.t')}</span>` : ''}<span class="chip">${t('rq.closes', { n: num(r.days) })}</span></div>
      </div>
      <div class="rq-side"><span class="pill ${offers.length ? 'pill-green' : r.gap ? 'pill-gap' : 'pill-ink'}">${offers.length ? tn('rq.offers', offers.length) : r.gap ? t('ins.status.gap') : t('rq.none')}</span>${status}</div>
      ${r.gap ? `<p class="rq-more small muted">${t('rq.gap')} <button class="link-more" data-go="invest" style="font-size:14px">${t('search.empty.invest')}</button></p>` : ''}
      ${open ? `<div class="rq-more table-wrap"><table class="table"><thead><tr><th>${t('adm.col.factory')}</th><th class="n">${t('rq.price')}</th><th class="n">${t('p.lead')}</th></tr></thead><tbody>${offers.map(([c, price, lead, rate]) => `<tr><td><b style="font-weight:600">${t('rq.from', { c: city(c) })}</b><br><span class="rating">${ratingStars(rate)}${nf(rate, { minimumFractionDigits: 1 })}</span></td><td class="n">${money(price)} <small class="muted">${t('p.perUnit', { unit: unitName(r.qty[1]) })}</small>${offers.length > 1 && price === minPrice ? `<br><span class="pill pill-green">${t('rq.low')}</span>` : ''}</td><td class="n">${t('p.days', { n: num(lead) })}${offers.length > 1 && lead === minLead ? `<br><span class="pill pill-sand">${t('rq.fast')}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}
    </article>`;
  }
  const boardHTML = () => [...state.rq.mine, ...D.requests].map(requestCard).join('');

  function viewRequests() {
    const q = state.rq, opt = (v, l, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`;
    const countries = ['JO', ...COUNTRY_CODES].map(c => [c, country(c)]);
    return `<div class="wrap">
      ${pageHead(t('rq.kicker'), t('rq.title'), t('rq.sub'))}
      <div class="rq-layout">
        <section class="panel glass rq-form" data-reveal><h2>${t('rq.new')}</h2>
          <form id="rq-form" class="form-grid">
            <div class="field full"><label for="rq-sector">${t('rq.what')}</label><select id="rq-sector">${D.sectors.map(s => opt(s.id, secName(s.id), q.sector)).join('')}</select></div>
            <div class="field"><label for="rq-qty">${t('p.quote.qty')}</label><input class="input" id="rq-qty" value="${esc(q.qty)}" placeholder="${qty([1000, 'pc'])}"></div>
            <div class="field"><label for="rq-to">${t('p.quote.country')}</label><select id="rq-to">${countries.map(([c, n]) => opt(c, n, q.to)).join('')}</select></div>
            <div class="field full"><label for="rq-cert">${t('filter.cert')}</label><select id="rq-cert">${certOptions()}</select></div>
            <label class="check full"><input type="checkbox" id="rq-brand" ${q.brand ? 'checked' : ''}>${t('rq.brand')}</label>
            <div class="full" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><button class="btn btn-primary" type="submit">${t('rq.post')}</button><span class="small muted">${t('p.quote.demo')}</span></div>
          </form>
        </section>
        <section class="panel glass" ${rv(1)}><div class="grid" style="gap:4px"><h2>${t('rq.matches')}</h2><p class="small muted">${t('rq.matchSub')}</p></div><div id="rq-matches" class="matches" aria-live="polite">${matchesHTML()}</div></section>
      </div>
      <section class="section">${sectionHead(t('rq.open'), t('rq.openSub'))}<div class="rq-board" id="rq-board">${boardHTML()}</div></section>
    </div>`;
  }

  // ---------- factory network ----------
  const NET = [['links', 'signal', ''], ['brand', 'tag', 'gold'], ['surplus', 'machinery', 'teal'], ['group', 'users', 'ink']];
  // the four with the most free capacity
  const oemFactories = () => D.factories.filter(f => f.open === 'oem').sort((a, b) => a.use - b.use).slice(0, 4);

  function linksMap() {
    const at = id => { const e = E[F[id].estate]; return [MX(e.lon), MY(e.lat)]; };
    const sel = D.links.find(l => l.id === state.link);
    const arcs = [...D.links.filter(l => l !== sel), sel].map(l => {
      const [x1, y1] = at(l.from), [x2, y2] = at(l.to), bend = Math.max(38, Math.hypot(x2 - x1, y2 - y1) * 0.42);
      return `<path class="jo-arc${l === sel ? ' on' : ''}" d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${((x1 + x2) / 2 + bend).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
    }).join('');
    const rtl = t('meta.dir') === 'rtl', ends = [F[sel.from].estate, F[sel.to].estate];
    const [a, b] = ends.map(id => [MX(E[id].lon), MY(E[id].lat)]);
    const labels = ends.map((id, i) => {
      const [x, y] = i ? b : a, [ox, oy] = i ? a : b, left = Math.abs(y - oy) < 40 && x < ox;
      const anchor = left === rtl ? 'start' : 'end';
      return `<text class="jo-label" x="${(x + (left ? -13 : 13)).toFixed(1)}" y="${(y + 5).toFixed(1)}" direction="${rtl ? 'rtl' : 'ltr'}" text-anchor="${anchor}">${esc(city(id))}</text>`;
    }).join('');
    return mapSVG({ under: arcs, marks: ends, over: labels });
  }
  function linksHTML() {
    return `<div class="mapbox glass"><div id="links-map">${linksMap()}</div>
      <div class="estate-list">${D.links.map(l => `<button class="estate-btn link-btn" data-link="${l.id}" aria-pressed="${state.link === l.id}"><i></i><span>${pName(P[l.p])}<small>${t('nw.links.row', { a: esc(fName(F[l.from])), b: esc(fName(F[l.to])) })}</small></span></button>`).join('')}
        <div class="link-gap"><span class="pill pill-gap">${icon('alert')}${t('ins.status.gap')}</span><b class="cap">${t('q.' + D.linkGap.q)}</b><p class="small muted">${t('nw.links.gap', { n: num(D.linkGap.need.length) })}</p><button class="link-more" data-go="invest" style="font-size:15px">${t('search.empty.invest')} ${icon('fwd', 'flip-rtl')}</button></div>
      </div></div>`;
  }
  function brandHTML() {
    return `<div class="products">${oemFactories().map(f => { const prods = D.products.filter(p => p.f === f.id); return `<article class="pcard glass">
      ${photo(prods[0], { chips: false })}
      <div class="pcard-body"><span class="pcard-sector">${secName(f.sector)}</span><a class="pcard-name" href="#${f.id}" data-go="${f.id}">${esc(fName(f))}</a>
        <span class="small muted">${prods.map(pName).join(' · ')}</span>
        <div class="cap-row">${ring((100 - f.use) / 100)}<b>${t('f.free', { n: num(100 - f.use) })}</b></div>
        <button class="btn btn-glass btn-sm" data-brand="${f.sector}" style="justify-self:start">${t('nw.brand.cta')}</button></div></article>`; }).join('')}</div>`;
  }
  function surplusHTML() {
    return `<div class="grid g4">${D.surplus.map(s => `<article class="card glass"><span class="ico-ball ${{ recycle: '', machine: 'teal', material: 'gold' }[s.type]}">${icon(s.sector)}</span>
      <span class="pcard-sector">${t('nw.type.' + s.type)}</span><h3>${t(s.id)}</h3><span class="small muted">${qty(s.qty)} · ${city(s.city)}</span>
      <div class="pcard-price">${money(s.price[0])} <small>${t('p.perUnit', { unit: unitName(s.price[1]) })}</small></div>
      ${state.asked[s.id] ? `<span class="badge">${icon('check')}${t('nw.surplus.sent')}</span>` : `<button class="btn btn-glass btn-sm" data-ask="${s.id}" style="justify-self:start">${t('nw.surplus.ask')}</button>`}</article>`).join('')}</div>`;
  }
  function groupHTML() {
    return `<div class="grid g3">${D.pools.map(g => { const me = state.pooled[g.id], n = g.joined + (me ? 1 : 0); return `<article class="card glass">
      <div class="pool-top">${ring(Math.min(1, n / g.goal))}<div><h3>${t(g.id)}</h3><span class="small muted">${t('nw.group.prog', { a: num(n), b: num(g.goal) })}</span></div></div>
      <p class="small" style="color:var(--ink-2)">${t('nw.group.save', { n: num(g.save), b: num(g.goal) })}</p>
      ${me ? `<span class="badge">${icon('check')}${t('nw.group.joined')}</span>` : `<button class="btn btn-glass btn-sm" data-pool="${g.id}" style="justify-self:start">${t('nw.group.join')}</button>`}</article>`; }).join('')}</div>`;
  }
  const NET_BODY = { links: linksHTML, brand: brandHTML, surplus: surplusHTML, group: groupHTML };
  const netBody = () => `<div class="net-head"><h2>${t(`nw.${state.net}.t`)}</h2><p class="lead">${t(`nw.${state.net}.d`)}</p></div>${NET_BODY[state.net]()}`;
  function viewNetwork() {
    return `<div class="wrap">
      ${pageHead(t('nw.kicker'), t('nw.title'), t('nw.sub'))}
      <div class="tabs" role="tablist">${NET.map(([k, ic]) => `<button role="tab" data-net="${k}" aria-selected="${state.net === k}">${icon(ic)}${t(`nw.${k}.t`)}</button>`).join('')}</div>
      <section id="net-body" class="net-body" role="tabpanel">${netBody()}</section>
    </div>`;
  }
  function hubTiles() {
    const tiles = [['requests', '', 'cart', '', t('rq.short'), t('rq.tile')], ...NET.map(([k, ic, tone]) => ['network', k, ic, tone, t(`nw.${k}.t`), t(`nw.${k}.d`)])].slice(0, 4);
    return `<div class="grid g4">${tiles.map(([r, net, ic, tone, h, d], i) => `<button class="card glass tilt hub-tile" data-go="${r}" ${net ? `data-tab="${net}"` : ''} ${rv(i)}><span class="ico-ball ${tone}">${icon(ic)}</span><h3>${h}</h3><p class="small muted">${d}</p><span class="scard-go hub-go">${icon('fwd', 'flip-rtl')}</span></button>`).join('')}</div>`;
  }

  function oppCard(o, i) {
    const f = o.f ? F[o.f] : null;
    const typeCls = { new: 'pill-green', expansion: 'pill-sand', jv: 'pill-ink' }[o.type];
    return `<article class="opp glass tilt" ${rv(i)}>
      ${photo(P[OPP_PHOTO[o.id]], { chips: false })}
      <div class="opp-in">
        <div class="opp-top"><span class="pill ${typeCls}">${t('inv.type.' + o.type)}</span><span class="small muted">${secName(o.sector)} · ${city(o.estate)}</span></div>
        <h3>${t(o.id + '.t')}</h3>
        <p class="small" style="color:var(--ink-2)">${t(o.id + '.d', { f: f ? esc(fName(f)) : '' })}</p>
        <div class="opp-nums"><div><span class="small muted">${t('inv.ticket')}</span><b>${counter(o.ticket, 'moneyc')}</b></div><div><span class="small muted">${t('inv.jobs')}</span><b>${counter(o.jobs, 'num')}</b></div></div>
        <div class="opp-signal">${icon('signal')}<span><b>${t('inv.signal')}:</b> ${t(o.id + '.s')}</span></div>
        <div data-opp-slot="${o.id}">${state.requested[o.id] ? `<div class="success">${icon('check')}<span>${t('inv.requested')}</span></div>` : `<button class="btn btn-glass btn-sm" data-request="${o.id}">${icon('doc')}${t('inv.request')}</button>`}</div>
      </div>
    </article>`;
  }

  function estateList() {
    return D.estates.map(e => `<button class="estate-btn" data-estate="${e.id}" aria-pressed="${state.estate === e.id}"><i></i><span>${estName(e.id)}</span><small>${e.cos ? t('map.cos', { n: num(e.cos) }) : t('map.new')}</small></button>`).join('');
  }

  function viewInvest() {
    const n = D.national;
    const agreements = ['US FTA', 'EU', 'UK', 'Canada', 'EFTA', 'GAFTA', 'Agadir', 'Singapore', 'UAE CEPA'];
    const why = [['globe', 'access', ''], ['estate', 'estates', 'gold'], ['users', 'skills', 'teal'], ['pin', 'location', 'ink']];
    return `<div class="wrap">
      ${pageHead(t('inv.eyebrow'), t('inv.title'), t('inv.sub'))}
      <section class="section-tight">
        ${sectionHead(t('inv.why.title'))}
        <div class="why">${why.map(([ic, k, tone], i) => `<div class="card glass tilt" ${rv(i)}><span class="ico-ball ${tone}">${icon(ic)}</span><h3>${t('inv.why.' + k)}</h3><p class="small muted">${t('inv.why.' + k + 'Text')}</p>${k === 'access' ? `<div class="agreements">${agreements.map(a => `<span class="chip">${labHTML(a)}</span>`).join('')}</div>` : ''}</div>`).join('')}</div>
      </section>
      <section class="section-tight">
        ${sectionHead(t('inv.opps.title'), t('inv.opps.sub'))}
        <div class="opps">${D.opportunities.map(oppCard).join('')}</div>
      </section>
      <section class="section-tight" style="padding-bottom:80px">
        ${sectionHead(t('inv.map.title'), t('inv.map.sub'))}
        <div class="mapbox glass" data-reveal>
          <div id="estate-map">${mapSVG({ sel: state.estate, interactive: true })}</div>
          <div class="grid" style="gap:12px"><div class="estate-list">${estateList()}</div><p class="source">${t('inv.estateCos', { a: num(n.estateCompanies), b: money(n.estateInvestment, true), c: num(n.estateJobs) })}</p></div>
        </div>
      </section>
    </div>`;
  }

  // Charts
  const M = 1e6;
  const fromUsd = usdMillions => usdMillions * D.real.usdToJod * M;
  function barList(rows, max, fmt = num) {
    return `<div class="bars">${rows.map(([label, v, muted], i) => `<div class="bar-row"><span class="bar-label" title="${esc(label)}">${label}</span><span class="bar-track"><i class="bar${muted ? ' muted-bar' : ''}" style="--i:${i};width:calc((100% - 84px) * ${(v / max).toFixed(4)})"></i><span class="bar-val">${fmt(v)}</span></span></div>`).join('')}</div>`;
  }
  const G = { W: 960, H: 260, pl: 70, pr: 92, pt: 18, pb: 34 };
  const CHARTS = {};
  const gx = (i, n) => G.pl + (i * (G.W - G.pl - G.pr)) / (n - 1);
  const gy = (v, max) => G.pt + (G.H - G.pt - G.pb) * (1 - v / max);
  function lineChart(id, points, { max, ticks, fmt, label }) {
    const n = points.length;
    CHARTS[id] = { points, fmt, max };
    const lbl = v => (t('meta.dir') === 'rtl' ? '\u2067' + esc(fmt(v)) + '\u2069' : esc(fmt(v))); // the chart runs left to right, its labels don't
    const grid = ticks.map(g => `<line class="grid-line" x1="${G.pl}" x2="${G.W - G.pr}" y1="${gy(g, max)}" y2="${gy(g, max)}"/><text class="axis-text" x="${G.pl - 10}" y="${gy(g, max) + 4}" text-anchor="end">${lbl(g)}</text>`).join('');
    const pts = points.map(([, v], i) => `${gx(i, n).toFixed(1)},${gy(v, max).toFixed(1)}`);
    const xs = points.map(([l], i) => `<text class="axis-text" x="${gx(i, n)}" y="${G.H - 8}" text-anchor="middle">${esc(l)}</text>`).join('');
    const lx = gx(n - 1, n), ly = gy(points[n - 1][1], max);
    return `<svg id="${id}" class="line-chart" viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="${esc(label)}" style="direction:ltr">
      ${grid}
      <path class="area" d="M${pts.join(' L')} L${lx},${gy(0, max)} L${G.pl},${gy(0, max)} Z"/>
      <path class="line" pathLength="1" d="M${pts.join(' L')}"/>
      <line class="cross" x1="0" x2="0" y1="${G.pt}" y2="${gy(0, max)}" visibility="hidden"/>
      ${points.map(([, v], i) => `<circle class="dot" cx="${gx(i, n)}" cy="${gy(v, max)}" r="3.5"/>`).join('')}
      <circle class="end" cx="${lx}" cy="${ly}" r="6"/>
      <text class="end-text" x="${lx + 12}" y="${ly + 5}">${lbl(points[n - 1][1])}</text>
      ${xs}
      <rect class="hit" x="${G.pl}" y="0" width="${G.W - G.pl - G.pr}" height="${G.H}" fill="transparent"/>
    </svg>`;
  }
  const src = s => `<p class="source">${t('ins.src', { s: lab(s) })}</p>`;

  function viewInsights() {
    const R = D.real, N = D.national;
    Object.assign(G, window.innerWidth < 640 ? { W: 520, pl: 78, pr: 96 } : { W: 960, pl: 70, pr: 92 });
    const kpis = [
      [counter(N.exports, 'moneyc'), 'ins.k.exports', t('ins.k.growth', { n: nf(R.growth2025, { maximumFractionDigits: 1 }) })],
      [counter(N.exportsShare, 'pct'), 'ins.k.share', ''],
      [counter(R.gdpShare, 'pct'), 'ins.k.gdp', ''],
      [counter(N.workers, 'num'), 'ins.k.workers', ''],
      [counter(N.estateCompanies, 'num'), 'ins.k.jiec', lab('JIEC, 07/2026')]
    ];
    const yearly = R.exportsYearly.map(([y, v]) => [nf(y, { useGrouping: false }), v]);
    const moneyM = v => money(v * M, true);
    const dest = R.exportsByDest.usd.map(([c, v]) => [country(c), v * R.usdToJod, c === 'other']);
    const sectors = R.exportsBySector.map(([k, v]) => [t('jci.' + k), v]);
    const share = R.localShare.slice().sort((a, b) => a[1] - b[1]).map(([k, v]) => [t('jci.' + k), v]);
    const estates = D.estates.filter(e => e.cos).sort((a, b) => b.cos - a.cos);
    const tot = D.estatesTotal;
    const estRow = (e, bold) => `<tr${bold ? ' class="total"' : ''}><td>${bold ? `<b>${t('ins.total')}</b>` : `<b style="font-weight:600">${city(e.id)}</b><br><span class="small muted">${estName(e.id)}</span>`}</td><td class="n">${num(e.cos)}</td><td class="n">${money(e.inv * M, true)}</td><td class="n">${num(e.jobs)}</td></tr>`;
    return `<div class="wrap">
      ${pageHead(t('ins.eyebrow'), t('ins.title'), t('ins.sub'))}
      <div class="kpis" style="margin-top:28px">${kpis.map(([v, k, sub], i) => `<div class="kpi glass tilt" ${rv(i)}><span class="kpi-label">${t(k)}</span><span class="kpi-val">${v}</span>${sub ? `<span class="small muted">${sub}</span>` : ''}</div>`).join('')}</div>
      <p class="source">${t('ins.src', { s: lab('JCI (Mar–Jul 2026); JIEC (Al Rai, 28 Jul 2026)') })}</p>

      <section class="panel glass" style="margin-top:20px" data-reveal>
        <div class="panel-head"><h3>${t('ins.now.title')}</h3><span class="pill pill-green">${icon('trend')}${t('ins.now.vs', { n: nf(R.latest.growth) })}</span></div>
        <div class="now-grid">
          <div class="now-nums">
            <div><span class="kpi-label">${t('ins.now.exp')}</span><span class="kpi-val grad">${counter(R.latest.exports * M, 'moneyc')}</span></div>
            <div><span class="kpi-label">${t('ins.k.share')}</span><span class="kpi-val">${counter(R.latest.share, 'pct')}</span></div>
            <div><span class="kpi-label">${t('jci.chem')}</span><span class="kpi-val">${counter(R.latest.chem * M, 'moneyc')}</span><span class="small muted"><bdi dir="ltr">+${nf(R.latest.chemGrowth)}%</bdi></span></div>
          </div>
          <div class="table-wrap"><table class="table"><thead><tr><th>${t('ins.now.grow')}</th><th class="n">${t('ins.col.value')}</th><th class="n">${t('ins.col.growth')}</th></tr></thead><tbody>${R.latest.markets.map(([c, v, g]) => `<tr><td>${country(c)}</td><td class="n">${moneyM(v)}</td><td class="n"><b class="up"><bdi dir="ltr">+${num(g)}%</bdi></b></td></tr>`).join('')}</tbody></table></div>
        </div>
        ${src('JCI (Jo24, 29 Nov 2026)')}
      </section>

      <section class="panel glass trend" style="margin-top:20px" data-reveal>
        <div class="panel-head"><h3>${t('ins.ch.yearly')}</h3><span class="pill pill-green">${icon('trend')}${t('ins.trendDelta', { n: nf(R.exportsYearly[6][1] / R.exportsYearly[0][1], { maximumFractionDigits: 1 }) })}</span></div>
        ${lineChart('chart-yearly', yearly, { max: 10000, ticks: [0, 2500, 5000, 7500, 10000], fmt: moneyM, label: t('ins.ch.yearly') })}
        <p class="source">${t('ins.ch.yearlyNote')} ${t('ins.src', { s: lab('JCI') })}</p>
      </section>

      <div class="ins-grid" style="margin-top:20px">
        <section class="panel glass" data-reveal><h3>${t('ins.ch.dest')}</h3>${barList(dest, dest[0][1], moneyM)}${src('UN Comtrade (domestic exports, released Feb 2026)')}<p class="source" style="margin-top:0">${t('ins.usd')}</p></section>
        <section class="panel glass" ${rv(1)}><h3>${t('ins.ch.sector')}</h3>${barList(sectors, sectors[0][1], moneyM)}${src('JCI, industrial exports report (Feb 2026)')}</section>
      </div>

      <div class="ins-grid" style="margin-top:20px">
        <section class="panel glass" data-reveal><h3>${t('ins.ch.estates')}</h3><div class="table-wrap"><table class="table"><thead><tr><th>${t('ins.estate')}</th><th class="n">${t('ins.col.cos')}</th><th class="n">${t('ins.col.inv')}</th><th class="n">${t('ins.col.jobs')}</th></tr></thead><tbody>
          ${estates.map(e => estRow(e)).join('')}${estRow(tot, true)}
        </tbody></table></div><p class="source">${t('ins.ch.estatesNote')}</p>${src('JIEC Annual Report 2024')}</section>
        <div class="grid" style="gap:20px;align-content:start">
          <section class="panel glass" ${rv(1)}><h3>${t('ins.ch.newInv')}</h3>
            <div class="opp-nums" style="border:0;padding:0"><div><span class="small muted">${t('ins.col.contracts')}</span><b>${counter(N.newContracts2025, 'num')}</b></div><div><span class="small muted">${t('ins.col.inv')}</span><b>${counter(N.newInvestment2025, 'moneyc')}</b></div></div>
            <p class="small muted">${t('ins.newInv.jobs', { n: num(N.newJobs2025) })}</p>${src('JIEC, “Latest achievements 2025”')}</section>
          <section class="panel glass" ${rv(2)}><h3>${t('ins.ch.share')}</h3><p class="small muted">${t('ins.ch.shareSub')}</p>${barList(share, 100, v => nf(v / 100, { style: 'percent', maximumFractionDigits: 1 }))}${src('JCI, self-sufficiency report (Apr 2026)')}</section>
        </div>
      </div>

      <div class="ins-grid" style="margin-top:20px">
        <section class="panel glass" data-reveal><div class="grid" style="gap:4px"><h3>${t('ins.ch.imports')}</h3><p class="small muted">${t('ins.ch.importsSub')}</p></div><div class="table-wrap"><table class="table"><thead><tr><th>${t('ins.col.group')}</th><th class="n">HS</th><th class="n">${t('ins.col.value')}</th></tr></thead><tbody>
          ${R.imports.map(([k, hs, v]) => `<tr><td>${t('imp.' + k)}</td><td class="n mono">${hs}</td><td class="n">${money(fromUsd(v), true)}</td></tr>`).join('')}
        </tbody></table></div>${src('UN Comtrade, 2024')}<p class="source" style="margin-top:0">${t('ins.usd')}</p><button class="link-more" data-go="invest" style="justify-self:start">${t('search.empty.invest')} ${icon('fwd', 'flip-rtl')}</button></section>
        <section class="panel glass" ${rv(1)}><div class="grid" style="gap:4px"><h3>${t('ins.ch.sectors')}</h3><p class="small muted">${t('ins.ch.sectorsNote')}</p></div><div class="table-wrap"><table class="table"><thead><tr><th>${t('ins.col.sector')}</th><th class="n">${t('ins.col.estab')}</th><th class="n">${t('ins.col.jobs')}</th></tr></thead><tbody>
          ${R.sectorBase.map(([k, e, w]) => `<tr><td>${t('jci.' + k)}</td><td class="n">${num(e)}</td><td class="n">${num(w)}</td></tr>`).join('')}
        </tbody></table></div>${src('JCI sector pages (Aug 2026)')}</section>
      </div>

      <section class="section">
        ${sectionHead(t('ins.proj.title'), t('ins.proj.sub'), `<span class="pill pill-sand">${t('ins.proj.badge')}</span>`)}
        <div class="grid g4">${[['factories', 'num'], ['products', 'num'], ['quotes', 'num'], ['countries', 'num']].map(([k, kind], i) => `<div class="kpi glass tilt" ${rv(i)}><span class="kpi-label">${t(k === 'factories' ? 'adm.kpi.subs' : 'ins.kpi.' + k)}</span><span class="kpi-val">${counter(D.insights[k], kind)}</span><span class="small muted">${t('ins.proj.badge')}</span></div>`).join('')}</div>
      </section>
    </div>`;
  }

  const PLANS = [{ id: 'basic', price: 0 }, ...D.plans];
  const planPrice = p => (p.price ? `${money(p.price)} ${t('plan.perYear')}` : t('plan.free'));
  const PLAN_FEATS = {
    basic: ['profile', 'products3', 'lang2', 'found'],
    starter: ['profile', 'products10', 'lang2', 'quotes', 'requests'],
    growth: ['profile', 'products100', 'lang10', 'quotes', 'requests', 'analytics', 'verified'],
    export: ['profile', 'productsAll', 'lang10', 'quotes', 'requests', 'analytics', 'verified', 'featured', 'investor', 'manager']
  };
  function joinForm() {
    if (state.joined) return `<div class="success">${icon('check')}<div><b>${t('join.form.done')}</b><p class="small muted">${t('p.quote.demo')}</p></div></div>`;
    const opt = (v, l, sel) => `<option value="${v}" ${v === sel ? 'selected' : ''}>${l}</option>`;
    return `<form id="join-form" class="form-grid">
      <div class="field"><label for="j-company">${t('join.form.company')}</label><input class="input" id="j-company" required value="Petra Valley Foods"></div>
      <div class="field"><label for="j-reg">${t('join.form.reg')}</label><input class="input" id="j-reg" value="200145873" inputmode="numeric"></div>
      <div class="field"><label for="j-sector">${t('join.form.sector')}</label><select id="j-sector">${D.sectors.map(s => opt(s.id, secName(s.id), 'food')).join('')}</select></div>
      <div class="field"><label for="j-estate">${t('join.form.estate')}</label><select id="j-estate">${D.estates.map(e => opt(e.id, estName(e.id), 'sahab')).join('')}${opt('outside', t('ins.outside'), '')}</select></div>
      <div class="field"><label for="j-contact">${t('join.form.contact')}</label><input class="input" id="j-contact" value="Omar Khalil"></div>
      <div class="field"><label for="j-phone">${t('join.form.phone')}</label><input class="input" id="j-phone" value="+962 7X XXX XXXX" dir="ltr"></div>
      <div class="field full"><label for="j-plan">${t('join.form.plan')}</label><select id="j-plan">${PLANS.map(p => opt(p.id, `${t('plan.' + p.id)} · ${planPrice(p)}`, state.joinPlan)).join('')}</select></div>
      <div class="full" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap"><button class="btn btn-primary" type="submit">${t('join.form.submit')}</button><span class="small muted">${t('p.quote.demo')}</span></div>
    </form>`;
  }
  function viewJoin() {
    return `<div class="wrap">
      ${pageHead(t('join.eyebrow'), t('join.title'), t('join.sub'))}
      <section class="section-tight">
        <div class="plans">${PLANS.map((p, i) => `<article class="plan glass tilt${p.id === 'growth' ? ' pop' : ''}" ${rv(i)}>
          ${p.id === 'growth' ? `<span class="plan-pop">${t('plan.popular')}</span>` : ''}
          <h3>${t('plan.' + p.id)}</h3>
          <div class="plan-price">${p.price ? `${money(p.price)} <small>${t('plan.perYear')}</small>` : t('plan.free')}</div>
          <p class="small muted">${t('plan.' + p.id + '.d')}</p>
          <ul class="feats">${PLAN_FEATS[p.id].map(k => `<li>${icon('check')}<span>${t('feat.' + k)}</span></li>`).join('')}</ul>
          <button class="btn ${p.id === 'growth' ? 'btn-primary' : 'btn-glass'}" data-plan="${p.id}">${p.price ? t('plan.choose', { plan: t('plan.' + p.id) }) : t('join.startFree')}</button>
        </article>`).join('')}</div>
        <div class="offer glass" data-reveal>${icon('tag')}<span>${t('join.jiecOffer')}</span></div>
        <p class="source">${t('join.priceNote')}</p>
      </section>
      <section class="section-tight">
        ${sectionHead(t('join.steps.title'))}
        <div class="steps">${[1, 2, 3, 4].map(i => `<div class="step glass tilt" ${rv(i)}><span class="step-n">${num(i)}</span><h3>${t('step' + i + '.t')}</h3><p class="small muted">${t('step' + i + '.d')}</p></div>`).join('')}</div>
      </section>
      <section class="glass quote" data-reveal style="margin-bottom:60px"><h2 style="font-size:28px">${t('join.form.title')}</h2><div id="join-form-wrap">${joinForm()}</div></section>
    </div>`;
  }

  function ago(mins) { return mins < 60 ? t('adm.ago.min', { n: num(mins) }) : t('adm.ago.h', { n: num(Math.round(mins / 60)) }); }
  function queueHTML() {
    if (!state.queue.length) return `<div class="success">${icon('check')}<span>${t('adm.queue.empty')}</span></div>`;
    return state.queue.map(id => {
      const q = D.queue.find(x => x.id === id);
      const what = q.what.startsWith('est.') ? estName(q.what.slice(4)) : t(q.what);
      return `<div class="qitem" data-id="${q.id}"><div style="min-width:0"><span class="pill pill-ink" style="margin-bottom:6px">${t('adm.type.' + q.type)}</span><div class="qitem-who">${esc((x => (x ? fName(x) : lab(q.who)))(D.factories.find(x => x.name.en === q.who)))}</div><div class="qitem-what">${what} · ${ago(q.mins)}</div></div>
        <div class="qitem-actions"><button class="btn btn-sm btn-ok" data-approve>${icon('check')}${t('adm.approve')}</button><button class="btn btn-sm btn-no" data-reject>${t('adm.reject')}</button></div></div>`;
    }).join('');
  }
  function viewAdmin() {
    const subs = D.plans.reduce((s, p) => s + p.subs, 0);
    const arr = D.plans.reduce((s, p) => s + p.subs * p.price, 0);
    const seq = { starter: 'var(--seq-1)', growth: 'var(--seq-2)', export: 'var(--seq-3)' };
    const kpis = [[counter(subs, 'num'), 'adm.kpi.subs', ''], [counter(arr, 'money'), 'adm.kpi.arr', ''], [num(state.queue.length), 'adm.kpi.pending', 'adm-pending'], [counter(86, 'num'), 'adm.kpi.renewals', '']];
    const roles = [['owner', 'lock', 'ink'], ['jiec', 'estate', 'gold'], ['factory', 'factory', 'teal'], ['public', 'globe', '']];
    return `<div class="wrap">
      ${pageHead(t('adm.eyebrow'), t('adm.title'), t('adm.sub'))}
      <div class="grid g4" style="margin-top:28px">${kpis.map(([v, k, id], i) => `<div class="kpi glass tilt" ${rv(i)}><span class="kpi-label">${t(k)}</span><span class="kpi-val" ${id ? `id="${id}"` : ''}>${v}</span></div>`).join('')}</div>
      <div class="adm-grid" style="margin-top:20px">
        <section class="panel glass queue-panel" data-reveal><div class="grid" style="gap:4px"><h3>${t('adm.queue.title')}</h3><p class="small muted">${t('adm.queue.sub')}</p></div><div class="queue" id="queue">${queueHTML()}</div></section>
        <aside class="grid">
          <section class="panel glass" ${rv(1)}><div class="panel-head"><h3>${t('adm.plans.title')}</h3><span class="chip">${t('ui.sample')}</span></div>
            <div class="stack" role="img" aria-label="${esc(t('adm.plans.title'))}">${D.plans.map(p => `<i style="width:${((p.subs / subs) * 100).toFixed(1)}%;background:${seq[p.id]}"></i>`).join('')}</div>
            <div class="legend">${D.plans.map(p => `<div class="legend-row"><i style="background:${seq[p.id]}"></i><span>${t('plan.' + p.id)} · <b>${num(p.subs)}</b></span><span class="small muted">${t('adm.plans.share', { n: num(Math.round((p.subs * p.price * 100) / arr)) })}</span></div>`).join('')}</div>
          </section>
          <section class="panel glass" ${rv(2)}><h3>${t('adm.roles.title')}</h3><div class="roles">${roles.map(([k, ic, tone]) => `<div class="role"><span class="ico-ball ${tone}">${icon(ic)}</span><div><b>${t('role.' + k)}</b><p class="small muted">${t('role.' + k + '.d')}</p></div></div>`).join('')}</div></section>
        </aside>
      </div>
      <section class="section-tight"><div class="panel glass" data-reveal><h3>${t('adm.activity.title')}</h3><div class="table-wrap"><table class="table"><thead><tr><th>${t('adm.col.item')}</th><th>${t('adm.col.factory')}</th><th>${t('adm.col.from')}</th><th class="n">${t('adm.col.when')}</th></tr></thead><tbody>
        ${D.recentQuotes.map(r => { const p = P[r.p]; return `<tr><td><a href="#${p.id}" data-go="${p.id}" style="font-weight:600">${pName(p)}</a></td><td>${esc(fName(F[p.f]))}</td><td>${country(r.from)}</td><td class="n">${ago(r.mins)}</td></tr>`; }).join('')}
      </tbody></table></div></div></section>
    </div>`;
  }

  function calcValues() {
    const c = state.calc, price = Object.fromEntries(D.plans.map(p => [p.id, p.price]));
    const subs = c.starter + c.growth + c.export;
    let rev = c.starter * price.starter + c.growth * price.growth + c.export * price.export;
    if (c.disc) rev *= 0.9;
    return { subs, rev, avg: subs ? rev / subs : 0 };
  }
  function calcOut() {
    const v = calcValues();
    return `<span class="small muted">${t('calc.total')}</span><span class="calc-total grad" id="calc-total">${money(v.rev)}</span>
      <div class="calc-sub"><div><span class="small muted">${t('calc.factories')}</span><b>${num(v.subs)}</b></div><div><span class="small muted">${t('calc.avg')}</span><b>${money(v.avg)}</b></div></div>`;
  }
  let calcShown = null, calcRaf = 0;
  function updateCalc() {
    const out = $('#calc-out');
    if (!out) return;
    const to = calcValues().rev, from = calcShown == null ? to : calcShown;
    out.innerHTML = calcOut();
    const el = $('#calc-total');
    cancelAnimationFrame(calcRaf);
    if (reduced || from === to) { calcShown = to; return; }
    const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3);
      calcShown = from + (to - from) * e;
      el.textContent = money(Math.round(calcShown));
      if (k < 1) calcRaf = requestAnimationFrame(step);
    };
    calcRaf = requestAnimationFrame(step);
  }
  function viewModel() {
    const path = cls => `<path class="${cls}" d="M2 9h98" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M92 3l8 6-8 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const arrow = (cls, label, reverse = false) => `<div class="arrow ${cls}"><svg viewBox="0 0 104 18" class="flip-rtl" aria-hidden="true"><g ${reverse ? 'transform="translate(104 0) scale(-1 1)"' : ''}>${path('flowing')}</g></svg><span>${label}</span></div>`;
    const max = { starter: 3000, growth: 1500, export: 500 };
    calcShown = null;
    return `<div class="wrap">
      ${pageHead(t('mdl.eyebrow'), t('mdl.title'), t('mdl.sub'))}
      <section class="section-tight">
        <div class="flow glass" data-reveal>
          <div class="node fac"><span class="ico-ball teal">${icon('factory')}</span><b>${t('flow.factories')}</b><span class="small muted">${t('flow.factories.d')}</span></div>
          ${arrow('a1', range(D.plans[0].price, D.plans[2].price) + ' ' + t('plan.perYear'))}
          <div class="node core plat"><span class="ico-ball">${starMark()}</span><b style="font-size:19px">${t('flow.platform')}</b><span class="small muted">${t('flow.platform.d')}</span></div>
          ${arrow('a2', t('flow.buyers.gets'), true)}
          <div class="node buy"><span class="ico-ball gold">${icon('cart')}</span><b>${t('flow.buyers')}</b><span class="small muted">${t('flow.buyers.d')}</span></div>
          <div class="arrow v a3"><svg viewBox="0 0 18 44" aria-hidden="true"><path class="flowing" d="M9 4v36" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M3 10l6-7 6 7M3 34l6 7 6-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span style="text-align:start">${t('flow.jiec.gets')}</span></div>
          <div class="node jiec"><span class="ico-ball ink">${icon('estate')}</span><b>${t('flow.jiec')}</b><span class="small muted">${t('flow.jiec.d')}</span></div>
        </div>
      </section>
      <section class="section-tight">
        ${sectionHead(t('calc.title'), t('calc.sub'))}
        <div class="calc glass" data-reveal>
          <div class="grid" style="gap:20px">
            ${D.plans.map(p => `<div class="slider"><div class="slider-top"><label for="calc-${p.id}">${t('calc.subs', { plan: t('plan.' + p.id) })} · <span class="muted">${money(p.price)} ${t('plan.perYear')}</span></label><b id="calc-${p.id}-v">${num(state.calc[p.id])}</b></div><input type="range" id="calc-${p.id}" data-plan="${p.id}" min="0" max="${max[p.id]}" step="10" value="${state.calc[p.id]}"></div>`).join('')}
            <label class="check"><input type="checkbox" id="calc-disc" ${state.calc.disc ? 'checked' : ''}>${t('calc.discount')}</label>
            <p class="small muted">${t('mdl.free')}</p>
          </div>
          <div class="calc-out" id="calc-out" aria-live="polite">${calcOut()}</div>
        </div>
      </section>
      <section class="section-tight" style="padding-bottom:80px">
        <div class="grid g3 sides" style="margin-bottom:56px">
          ${[[t('home.partner.us.title'), 'mdl.us', 'lock', 'ink'], [t('home.partner.jiec.title'), 'mdl.jiec', 'estate', 'gold'], [t('home.partner.gets.title'), 'mdl.gain', 'trend', '']].map(([h, k, ic, tone], i) => `<div class="card glass" ${rv(i)}><span class="ico-ball ${tone}">${icon(ic)}</span><h3>${h}</h3><ul class="feats">${[1, 2, 3, 4].map(n => `<li>${icon('check')}<span>${t(`${k}.${n}`)}</span></li>`).join('')}</ul></div>`).join('')}
        </div>
        ${sectionHead(t('road.title'))}
        <div class="road">${[1, 2, 3].map(i => `<div class="step glass tilt" ${rv(i)}><span class="step-n">${num(i)}</span><h3>${t('road.' + i + '.t')}</h3><p class="small muted">${t('road.' + i + '.d')}</p></div>`).join('')}</div>
        <p class="source" style="margin-top:18px">${t('mdl.more')} ${t('mdl.terms')}</p>
      </section>
    </div>`;
  }

  function view() {
    const r = state.route;
    if (P[r]) return viewProduct(P[r]);
    if (F[r]) return viewFactory(F[r]);
    return ({ home: viewHome, search: viewSearch, factories: viewFactories, requests: viewRequests, network: viewNetwork, invest: viewInvest, insights: viewInsights, join: viewJoin, admin: viewAdmin, model: viewModel }[r] || viewHome)();
  }

  // ---------- motion ----------
  let io;
  function runCounters(root) {
    if (reduced) return;
    const els = root.matches && root.matches('[data-count]') ? [root] : [];
    els.push(...root.querySelectorAll('[data-count]'));
    els.forEach(el => {
      if (el._ran) return;
      el._ran = true;
      const to = +el.dataset.count, f = FMT[el.dataset.kind], t0 = performance.now(), dur = 1600;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k);
        el.textContent = f(to * e);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }
  function setupMotion(scope = document) {
    const els = $$('[data-reveal]', scope).filter(el => !el.classList.contains('in'));
    if (reduced || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    if (!io) {
      io = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.remove('pre');
        en.target.classList.add('in');
        runCounters(en.target);
        io.unobserve(en.target);
      }), { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
    }
    const vh = window.innerHeight;
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94) { el.classList.add('in'); runCounters(el); }
      else { el.classList.add('pre'); io.observe(el); }
    });
  }

  let tiltEl = null;
  function resetTilt(el) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); }
  if (fineHover && !reduced) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.tilt');
      if (el !== tiltEl) { if (tiltEl) resetTilt(tiltEl); tiltEl = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg');
    }, { passive: true });
    document.addEventListener('pointerleave', () => { if (tiltEl) resetTilt(tiltEl); tiltEl = null; });
  }

  // ---------- render and routing ----------
  function fitNav() {
    const nav = $('.nav'), bar = nav && $('.wrap', nav);
    if (!bar) return;
    nav.classList.remove('wide', 'compact');
    const tight = () => bar.scrollWidth > bar.clientWidth + 1;
    if (tight()) nav.classList.add('wide');
    if (tight()) { nav.classList.remove('wide'); nav.classList.add('compact'); }
  }
  window.addEventListener('resize', fitNav);
  function render() {
    const html = document.documentElement;
    html.lang = state.lang;
    html.dir = t('meta.dir');
    document.title = t('brand');
    const oldTip = $('.tip');
    if (oldTip) oldTip.hidden = true;
    $('#app').innerHTML = header() + `<main id="view">${view()}</main>` + footer() + tourPanel();
    document.body.classList.toggle('touring', state.tour >= 0);
    fitNav();
    if (state.route === 'search') fillResults();
    if (state.route === 'insights') bindCharts();
    setupMotion();
  }
  function go(route) {
    const update = () => {
      state.route = route;
      state.menuOpen = false;
      window.scrollTo(0, 0);
      render();
    };
    try { history.replaceState(null, '', '#' + route); } catch (e) { /* sandboxed */ }
    if (document.startViewTransition && !reduced) {
      try {
        const vt = document.startViewTransition(update);
        vt.ready.catch(() => {});
        vt.finished.catch(() => {});
        return vt.updateCallbackDone.catch(() => {});
      } catch (e) { /* fall through */ }
    }
    update();
    const v = $('#view');
    if (v && !reduced) v.classList.add('view-enter');
    return Promise.resolve();
  }
  const validRoute = r => PAGES.includes(r) || !!P[r] || !!F[r];

  function tourGo(i) {
    if (i < 0 || i >= TOUR.length) { state.tour = -1; render(); return; }
    state.tour = i;
    const [route, sel, gap = 14] = TOUR[i];
    if (route === 'search') { state.q = ''; state.qKey = ''; state.qMatch = ''; state.f = blankFilters(); state.filtersOpen = true; }
    go(route).then(() => requestAnimationFrame(() => {
      const el = $(sel);
      if (!el) return;
      el.classList.remove('tour-glow');
      void el.offsetWidth;
      el.classList.add('tour-glow');
      // Show the subject with the page title when both fit above the caption; otherwise bring the subject (and its heading) up under the menu.
      const yOf = n => { let y = 0; for (; n; n = n.offsetParent) y += n.offsetTop; return y; };
      const prev = el.previousElementSibling, lead = prev && prev.matches('.section-head') ? prev : el;
      const panel = $('.tour'), nav = $('.nav'), h1 = $('#view h1');
      const navH = nav ? nav.offsetHeight : 56;
      const need = yOf(el) + el.offsetHeight - (window.innerHeight - (panel ? panel.offsetHeight : 0) - 32);
      if (need <= 0) return;
      const top = h1 && yOf(h1) - need >= navH + 10 ? need : yOf(lead) - navH - gap;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }));
  }

  let toastTimer;
  function toast(msg) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = icon('check') + `<span>${msg}</span>`;
    el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
  }

  let tip;
  function bindCharts() {
    $$('.line-chart').forEach(svg => {
      const c = CHARTS[svg.id]; if (!c) return;
      const hit = $('.hit', svg), cross = $('.cross', svg), n = c.points.length;
      if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; document.body.appendChild(tip); }
      hit.addEventListener('pointermove', e => {
        const r = svg.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * G.W;
        const i = Math.max(0, Math.min(n - 1, Math.round(((x - G.pl) / (G.W - G.pl - G.pr)) * (n - 1))));
        cross.setAttribute('x1', gx(i, n)); cross.setAttribute('x2', gx(i, n)); cross.setAttribute('visibility', 'visible');
        tip.innerHTML = `${esc(c.points[i][0])}<br><b>${esc(c.fmt(c.points[i][1]))}</b>`;
        tip.hidden = false;
        tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, Math.max(8, e.clientX + 14)) + 'px';
        tip.style.top = (e.clientY - 56) + 'px';
      });
      hit.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); });
    });
  }

  function setLang(l) {
    if (!I[l]) return;
    state.lang = l;
    store.set('lang', l);
    if (state.qKey) state.q = t('q.' + state.qKey);
    render();
  }

  // ---------- events ----------
  document.addEventListener('error', e => { const el = e.target; if (el && el.tagName === 'IMG') el.classList.add('broken'); }, true);

  let credits = null;
  document.addEventListener('toggle', e => {
    if (e.target.id !== 'credits' || !e.target.open) return;
    const list = $('#credits-list');
    const fill = rows => { list.innerHTML = rows.map(c => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title || c.file)}</a>, ${esc(c.creator || '')} · ${esc(c.license || '')}</li>`).join(''); };
    if (credits) { fill(credits); return; }
    fetch('img/credits.json').then(r => r.json()).then(rows => { credits = rows; fill(rows); }).catch(() => { list.innerHTML = '<li>Openverse</li>'; });
  }, true);

  document.addEventListener('click', e => {
    const el = e.target.closest('button, a, [data-estate]');
    if (!el) return;
    const d = el.dataset;
    if (d.go) { e.preventDefault(); if (d.tab) state.net = d.tab; go(d.go); return; }
    if (d.net) {
      state.net = d.net;
      $$('.tabs [data-net]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.net === d.net)));
      $('#net-body').innerHTML = netBody();
      setupMotion($('#net-body'));
      return;
    }
    if (d.link) {
      state.link = d.link;
      $('#links-map').innerHTML = linksMap();
      $$('.link-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.link === d.link)));
      return;
    }
    if (d.brand) { Object.assign(state.rq, { sector: d.brand, brand: true, cert: '' }); go('requests'); return; }
    if (d.ask) { state.asked[d.ask] = true; $('#net-body').innerHTML = netBody(); return; }
    if (d.pool) { state.pooled[d.pool] = true; $('#net-body').innerHTML = netBody(); return; }
    if (d.offers) { state.rq.open = state.rq.open === d.offers ? null : d.offers; $('#rq-board').innerHTML = boardHTML(); return; }
    if (d.tour) {
      const a = d.tour;
      tourGo(a === 'start' ? 0 : a === 'next' ? state.tour + 1 : a === 'back' ? state.tour - 1 : -1);
      return;
    }
    if (d.cur) { state.cur = d.cur; store.set('cur', state.cur); state.menuOpen = false; render(); return; }
    if (d.chip) {
      const chip = D.chips.find(c => c[0] === d.chip);
      state.qKey = chip[0]; state.q = t('q.' + chip[0]); state.qMatch = chip[1]; state.f = blankFilters();
      go('search'); return;
    }
    if (d.sector) { state.q = ''; state.qKey = ''; state.qMatch = ''; state.f = { ...blankFilters(), sector: d.sector }; go('search'); return; }
    if (d.shelf) {
      const s = $('#shelf'); if (!s) return;
      const dir = (d.shelf === 'next' ? 1 : -1) * (t('meta.dir') === 'rtl' ? -1 : 1);
      s.scrollBy({ left: dir * s.clientWidth * 0.75, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    if ('menu' in d) {
      state.menuOpen = !state.menuOpen;
      $('.sheet').dataset.open = state.menuOpen;
      el.setAttribute('aria-expanded', state.menuOpen);
      el.innerHTML = icon(state.menuOpen ? 'x' : 'menu');
      return;
    }
    if ('filters' in d) { state.filtersOpen = !state.filtersOpen; $('.filters').dataset.open = state.filtersOpen; el.setAttribute('aria-expanded', state.filtersOpen); return; }
    if ('clear' in d) { state.f = blankFilters(); state.q = ''; state.qKey = ''; state.qMatch = ''; render(); return; }
    if (d.scroll) { const target = document.getElementById(d.scroll); if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return; }
    if (d.estate) {
      state.estate = d.estate;
      const box = $('#estate-map');
      if (box) box.innerHTML = mapSVG({ sel: state.estate, interactive: true });
      $$('.estate-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.estate === state.estate)));
      return;
    }
    if (d.request) {
      state.requested[d.request] = true;
      const slot = document.querySelector(`[data-opp-slot="${d.request}"]`);
      if (slot) slot.innerHTML = `<div class="success">${icon('check')}<span>${t('inv.requested')}</span></div>`;
      return;
    }
    if ('approve' in d || 'reject' in d) {
      const item = el.closest('.qitem'), ok = 'approve' in d;
      item.classList.add('leaving');
      setTimeout(() => {
        state.queue = state.queue.filter(x => x !== item.dataset.id);
        const list = $('#queue'); if (list) list.innerHTML = queueHTML();
        const pend = $('#adm-pending'); if (pend) pend.textContent = num(state.queue.length);
      }, 380);
      toast(t(ok ? 'adm.approved' : 'adm.rejected'));
      return;
    }
    if (d.plan && el.tagName === 'BUTTON') {
      state.joinPlan = d.plan;
      const sel = $('#j-plan'); if (sel) sel.value = d.plan;
      const form = $('#join-form-wrap'); if (form) form.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      return;
    }
    if ('fsector' in d) { state.factorySector = d.fsector; render(); return; }
  });

  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'lang') setLang(el.value);
    else if (el.id === 'sort') { state.sort = el.value; fillResults(); }
    else if (el.id === 'f-sector') { state.f.sector = el.value; fillResults(); }
    else if (el.id === 'f-estate') { state.f.estate = el.value; fillResults(); }
    else if (el.id === 'f-cert') { state.f.cert = el.value; fillResults(); }
    else if (el.id === 'f-priced') { state.f.priced = el.checked; fillResults(); }
    else if (el.id === 'calc-disc') { state.calc.disc = el.checked; updateCalc(); }
    else if (el.id === 'j-plan') state.joinPlan = el.value;
    else if (el.id === 'rq-sector') { state.rq.sector = el.value; updateMatches(true); }
    else if (el.id === 'rq-to') { state.rq.to = el.value; updateMatches(); }
    else if (el.id === 'rq-cert') { state.rq.cert = el.value; updateMatches(); }
    else if (el.id === 'rq-brand') { state.rq.brand = el.checked; updateMatches(); }
  });

  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'rq-qty') state.rq.qty = el.value;
    else if (el.id === 'q') { state.q = el.value; state.qKey = ''; state.qMatch = ''; fillResults(); }
    else if (el.type === 'range' && el.dataset.plan) {
      state.calc[el.dataset.plan] = +el.value;
      $('#calc-' + el.dataset.plan + '-v').textContent = num(+el.value);
      updateCalc();
    }
  });

  document.addEventListener('submit', e => {
    e.preventDefault();
    const id = e.target.id;
    if (id === 'hero-search') { state.q = $('#hero-q').value; state.qKey = ''; state.qMatch = ''; state.f = blankFilters(); go('search'); }
    else if (id === 'search-form') { const q = $('#q'); if (q) q.blur(); }
    else if (id === 'quote-form') { state.sent[state.route] = true; $('#quote').innerHTML = quoteForm(P[state.route]); toast(t('p.quote.sent', { f: esc(fName(F[P[state.route].f])) })); }
    else if (id === 'rq-form') {
      const q = state.rq, n = matchFactories(q).length;
      q.mine.unshift({ id: 'm' + (q.mine.length + 1), mine: true, sector: q.sector, qty: q.qty.trim(), from: q.to, cert: q.cert, brand: q.brand, days: 14, offers: [], gap: !matchFactories({ ...q, brand: false }).length });
      $('#rq-board').innerHTML = boardHTML();
      toast(tn('rq.posted', n));
      $('#rq-board').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }
    else if (id === 'join-form') { state.joined = true; $('#join-form-wrap').innerHTML = joinForm(); toast(t('join.form.done')); }
  });

  document.addEventListener('keydown', e => {
    if (state.tour < 0 || /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) return;
    const rtl = t('meta.dir') === 'rtl';
    if (e.key === 'Escape') tourGo(-1);
    else if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || e.key === 'PageDown') tourGo(state.tour + 1 < TOUR.length ? state.tour + 1 : -1);
    else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft') || e.key === 'PageUp') { if (state.tour > 0) tourGo(state.tour - 1); }
  });

  window.addEventListener('hashchange', () => {
    const r = location.hash.replace('#', '');
    if (validRoute(r) && r !== state.route) go(r);
  });

  // ---------- start ----------
  const start = location.hash.replace('#', '');
  if (validRoute(start)) state.route = start;
  render();
  // On claude.ai an update reloads open pages: hand the visitor's place and entries to the new version
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot && hot.ready) {
    hot.snapshot(() => ({ ...state, menuOpen: false }));
    hot.ready(d => { if (d && validRoute(d.route)) { Object.assign(state, d); render(); } });
  }
})();
