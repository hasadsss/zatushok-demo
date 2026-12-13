// Fills both pages from config.js. Normally nothing to edit here.
(function () {
  const S = window.SITE;
  if (!S) { document.body.insertAdjacentHTML('afterbegin', '<p style="padding:16px;background:#a33;color:#fff">Не знайдено config.js або в ньому помилка.</p>'); return; }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const all = sel => document.querySelectorAll(sel);
  const photo = f => 'photos/' + String(f).replace(/^photos\//, '');

  const ig = String(S.instagram || '').replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/.*$/, '');
  const address = [S.city, S.street].filter(Boolean).join(', ');
  const mapQ = encodeURIComponent(S.mapQuery || address);

  const derived = {
    name: S.name,
    fullName: S.name + (S.subname ? ' · ' + S.subname : ''),
    phone: S.phone,
    tel: 'tel:+' + String(S.phone || '').replace(/\D/g, '').replace(/^(?!380)0/, '380'),
    igHandle: '@' + ig,
    igUrl: 'https://www.instagram.com/' + ig + '/',
    igDm: 'https://ig.me/m/' + ig,
    address,
    city: S.city,
    hours: S.hours,
    heroTitle: S.heroTitle,
    heroText: S.heroText,
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=' + mapQ,
    mapEmbed: 'https://www.google.com/maps?q=' + mapQ + '&z=15&output=embed',
  };
  window.SITE_DERIVED = derived;

  // data-text="key" -> textContent; data-href="key" -> href; data-src="key" -> src
  all('[data-text]').forEach(el => { el.textContent = derived[el.dataset.text] ?? ''; });
  all('[data-href]').forEach(el => { el.href = derived[el.dataset.href]; });
  all('[data-src]').forEach(el => { el.src = derived[el.dataset.src]; });

  // Second name next to the logo
  if (S.subname) all('.logo').forEach(el => { el.insertAdjacentHTML('beforeend', `<small class="logo-sub">${esc(S.subname)}</small>`); });

  // Title
  // Title, description and og:* are written straight into the HTML (for link previews).
  // JS only fills a template title that still contains {name}.
  const t = document.title;
  if (t.includes('{name}')) document.title = t.replace('{name}', derived.fullName) + (S.demo ? ' (тестовий приклад)' : '');

  // Demo marks
  if (!S.demo) {
    all('.demo-only').forEach(el => el.remove());
    document.querySelector('meta[name="robots"]')?.remove();
  }

  // Hero photos
  const P = S.photos || {};
  const heroImg = document.getElementById('hero-img');
  if (heroImg) {
    if (P.heroMobile || P.heroDesktop) {
      heroImg.src = photo(P.heroMobile || P.heroDesktop);
      heroImg.alt = P.heroAlt || '';
      const src = document.getElementById('hero-src');
      if (P.heroDesktop) src.srcset = photo(P.heroDesktop); else src.remove();
    } else heroImg.remove();
  }
  const sumImg = document.getElementById('summary-img');
  if (sumImg) {
    const f = P.heroDesktop || P.heroMobile;
    if (f) sumImg.src = photo(f); else sumImg.remove();
  }

  // Rating
  const rating = document.getElementById('rating');
  if (rating) {
    const r = S.rating;
    if (r && r.value) {
      rating.href = r.url || ('https://www.google.com/search?q=' + encodeURIComponent(S.name));
      rating.innerHTML = `<span class="star">★</span> <b>${esc(r.value)}</b>` + (r.reviews ? ` · ${esc(r.reviews)} відгуків у Google` : ' у Google');
    } else rating.remove();
  }

  // Features
  const feats = document.getElementById('features');
  if (feats) {
    const list = S.features || [];
    if (list.length) {
      feats.innerHTML = list.map(f => `
        <div class="feature">
          <div class="ico">${esc(f.icon)}</div>
          <div><h3>${esc(f.title)}</h3>${f.text ? `<p>${esc(f.text)}</p>` : ''}</div>
        </div>`).join('');
    } else feats.closest('section').dataset.empty = '1';
  }

  // Gallery
  const gallery = document.getElementById('gallery');
  if (gallery) {
    const items = (P.gallery || []).map(g => typeof g === 'string' ? { file: g, alt: '' } : g);
    gallery.innerHTML = items.map(g =>
      `<figure><img loading="lazy" decoding="async" src="${esc(photo(g.file))}" alt="${esc(g.alt || '')}"></figure>`).join('');
    const checkEmpty = () => {
      if (!gallery.querySelector('figure')) {
        gallery.hidden = true;
        document.getElementById('gallery-empty').hidden = false;
      }
    };
    gallery.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => { img.closest('figure').remove(); checkEmpty(); });
    });
    checkEmpty();
  }

  // Highlight ("фішка")
  const hl = document.getElementById('highlight');
  const H = S.highlight;
  if (hl && H && (H.title || H.text)) {
    const set = (id, v) => { const el = document.getElementById(id); if (v) el.textContent = v; else el.remove(); };
    set('highlight-kicker', H.kicker);
    set('highlight-title', H.title);
    set('highlight-btn', H.button);
    const paras = Array.isArray(H.text) ? H.text : (H.text ? [H.text] : []);
    document.getElementById('highlight-body').innerHTML = paras.map(t => `<p>${esc(t)}</p>`).join('');
    const img = document.getElementById('highlight-img');
    if (H.photo) { img.src = photo(H.photo); img.alt = H.photoAlt || ''; } else img.closest('figure').remove();
    if (H.photoRight) hl.classList.add('flip');
  } else if (hl) hl.closest('section').dataset.empty = '1';

  // Map
  const map = document.getElementById('map-frame');
  if (map) {
    map.src = derived.mapEmbed; map.title = 'Карта: ' + address;
    document.getElementById('map').dataset.label = 'Карта: ' + address;
  }

  // Block order below the hero (config: blocks). Unlisted or empty blocks are removed.
  const blocks = [...document.querySelectorAll('[data-block]')];
  if (blocks.length) {
    const order = Array.isArray(S.blocks) ? S.blocks : blocks.map(b => b.dataset.block);
    const main = blocks[0].parentNode;
    blocks.forEach(b => b.remove());
    order.forEach(name => {
      const b = blocks.find(x => x.dataset.block === name);
      if (b && !b.dataset.empty) main.appendChild(b);
    });
  }
})();
