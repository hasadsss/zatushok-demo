// Applies accent colour and font set from config.js. Loaded in <head> so the page never flashes the defaults.
(function () {
  const S = window.SITE || {};
  const root = document.documentElement.style;

  // Accent colour + readable text colour on top of it
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(S.accent || '').trim());
  if (m) {
    let hex = m[1];
    if (hex.length === 3) hex = hex.replace(/./g, c => c + c);
    const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    root.setProperty('--accent', '#' + hex);
    // pick the text colour with better contrast against the accent
    root.setProperty('--accent-ink', (lum + 0.05) / 0.05 > 1.05 / (lum + 0.05) ? '#1a120b' : '#ffffff');
  }
  // Optional explicit overrides
  const isHex = v => /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(String(v || '').trim());
  if (isHex(S.accentInk)) root.setProperty('--accent-ink', S.accentInk.trim());
  if (isHex(S.accentHover)) root.setProperty('--accent-hover', S.accentHover.trim());

  // Font sets (all support Cyrillic)
  const sys = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  const sets = {
    modern: { body: sys, head: sys },
    elegant: {
      url: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Manrope:wght@400;600;700;800&display=swap',
      body: '"Manrope", ' + sys,
      head: '"Playfair Display", Georgia, "Times New Roman", serif',
    },
    forest: {
      url: 'https://fonts.googleapis.com/css2?family=Lora:wght@600;700&family=Nunito:wght@400;600;700;800&display=swap',
      body: '"Nunito", ' + sys,
      head: '"Lora", Georgia, "Times New Roman", serif',
    },
    bold: {
      url: 'https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Rubik:wght@400;500;600;700&display=swap',
      body: '"Rubik", ' + sys,
      head: '"Unbounded", ' + sys,
    },
  };
  const f = sets[S.fonts] || sets.modern;
  root.setProperty('--font-body', f.body);
  root.setProperty('--font-head', f.head);
  document.documentElement.dataset.fonts = sets[S.fonts] ? S.fonts : 'modern';
  if (f.url) {
    for (const [rel, href, cors] of [['preconnect', 'https://fonts.googleapis.com'], ['preconnect', 'https://fonts.gstatic.com', true], ['stylesheet', f.url]]) {
      const l = document.createElement('link');
      l.rel = rel; l.href = href;
      if (cors) l.crossOrigin = '';
      document.head.appendChild(l);
    }
  }
})();
