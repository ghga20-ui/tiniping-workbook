/* ==========================================================================
   Teenieping 15-Character Artwork Renderer & Magic Symbol Counters
   - Automatically loads Codex-generated PNGs:
       assets/characters/<id>.png
       assets/characters/coloring/<id>.png
       assets/characters/<id>-hero.png (optional; falls back to <id>.png)
   - Seamless cute inline SVG fallback when PNGs are not yet generated
   ========================================================================== */
(function () {
  window.TP = window.TP || {};

  const CHARACTER_LIST = Array.isArray(window.TP_CHARACTERS) ? window.TP_CHARACTERS : [];
  const CHARACTER_META = {};
  CHARACTER_LIST.forEach((c) => {
    CHARACTER_META[c.id] = c;
  });
  const CHARACTER_IDS = CHARACTER_LIST.map((c) => c.id);
  const DEFAULT_CHAR_ID = CHARACTER_IDS[0] || 'hachuping';

  function resolveCharId(idOrIndex) {
    if (typeof idOrIndex === 'string' && Object.hasOwn(CHARACTER_META, idOrIndex)) {
      return idOrIndex;
    }
    if (typeof idOrIndex === 'number' && CHARACTER_IDS.length) {
      const idx = ((Math.round(idOrIndex) - 1) % CHARACTER_IDS.length + CHARACTER_IDS.length) % CHARACTER_IDS.length;
      return CHARACTER_IDS[idx];
    }
    return DEFAULT_CHAR_ID;
  }

  function symbolPath(symbol) {
    if (symbol === 'heart') {
      return 'M 12 6.8 C 10.2 3.2 4.5 3.6 4.5 8.4 C 4.5 13 9.2 16.4 12 19.6 C 14.8 16.4 19.5 13 19.5 8.4 C 19.5 3.6 13.8 3.2 12 6.8 Z';
    }
    if (symbol === 'star') {
      return 'M 12 2.4 L 14.7 8.4 L 21.2 9 L 16.2 13.3 L 17.7 19.8 L 12 16.3 L 6.3 19.8 L 7.8 13.3 L 2.8 9 L 9.3 8.4 Z';
    }
    if (symbol === 'crown') {
      return 'M 3.5 18.5 L 3.5 8 L 8 12.2 L 12 5 L 16 12.2 L 20.5 8 L 20.5 18.5 Z';
    }
    if (symbol === 'ribbon') {
      return 'M 12 12 L 4 6.5 Q 2.5 12 4 17.5 L 12 12 L 20 6.5 Q 21.5 12 20 17.5 Z';
    }
    if (symbol === 'flower') {
      return 'M 12 4 C 14.5 4 15.5 6.8 14 8.5 C 16.5 7.5 19.5 9 19 11.8 C 18.5 14 16 14.5 14.5 13.6 C 16 15.8 14.8 19 12 19 C 9.2 19 8 15.8 9.5 13.6 C 8 14.5 5.5 14 5 11.8 C 4.5 9 7.5 7.5 10 8.5 C 8.5 6.8 9.5 4 12 4 Z';
    }
    if (symbol === 'wand') {
      return 'M 12 2.5 L 13.8 6.8 L 18.5 7.2 L 14.9 10.2 L 16 14.8 L 12 12.3 L 8 14.8 L 9.1 10.2 L 5.5 7.2 L 10.2 6.8 Z M 12 13 L 12 21.5';
    }
    // gem (default)
    return 'M 12 2.8 L 19.5 10 L 12 21.2 L 4.5 10 Z';
  }

  /**
   * Render a crisp standalone Teenieping symbol icon (heart, star, crown, ribbon, gem, flower, wand)
   */
  function renderSymbolIcon(symbol, opts = {}) {
    const size = opts.size || 24;
    const bw = !!opts.bw;
    const fill = opts.outline ? '#FFFFFF' : (bw ? '#FFFFFF' : (opts.fill || '#EC4899'));
    const stroke = bw ? '#1E293B' : (opts.stroke || '#BE185D');
    const sw = opts.strokeWidth || 1.9;
    return `<svg class="tp-symbol-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
      <path d="${symbolPath(symbol)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" />
    </svg>`;
  }

  /**
   * Cute inline SVG fallback Teenieping avatar (rendered automatically if PNG asset is missing)
   */
  function renderFallbackSvg(id, opts = {}) {
    const charId = resolveCharId(id);
    const meta = CHARACTER_META[charId] || {
      id: charId, nameKo: '티니핑', color: '#EC4899', stroke: '#BE185D', soft: '#FDF2F8', accent: '#F472B6', symbol: 'heart'
    };
    const bw = !!opts.bw || !!opts.coloring;
    const targetH = Number(opts.height) || 96;
    const widthPx = Math.round(targetH * 0.92);
    const showName = opts.showName !== false && targetH >= 64;

    const line = bw ? '#1E293B' : meta.stroke;
    const bodyFill = bw ? '#FFFFFF' : meta.color;
    const softFill = bw ? '#FFFFFF' : meta.soft;
    const hairFill = bw ? '#FFFFFF' : meta.accent;
    const faceFill = bw ? '#FFFFFF' : '#FFF7ED';
    const blushFill = bw ? 'none' : '#FDA4AF';

    const cls = opts.className ? ` ${opts.className}` : '';
    const headDecor = meta.symbol === 'crown'
      ? `<path d="M 38 25 L 38 14 L 44 19 L 50 10 L 56 19 L 62 14 L 62 25 Z" fill="${bw ? '#FFFFFF' : '#FACC15'}" stroke="${line}" stroke-width="2.2" stroke-linejoin="round" />`
      : meta.symbol === 'ribbon'
        ? `<path d="M 50 22 L 36 14 Q 34 21 38 26 L 50 22 L 64 14 Q 66 21 62 26 Z" fill="${bodyFill}" stroke="${line}" stroke-width="2.2" stroke-linejoin="round" />
           <circle cx="50" cy="22" r="3.5" fill="${softFill}" stroke="${line}" stroke-width="1.8" />`
        : `<g transform="translate(38, 7) scale(1)">
             <path d="${symbolPath(meta.symbol)}" fill="${bodyFill}" stroke="${line}" stroke-width="2" stroke-linejoin="round" />
           </g>`;

    return `<svg class="tp-char-svg${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 108" width="${widthPx}" height="${targetH}" role="img" aria-label="${meta.nameKo}">
      <!-- Cute twin-bun ears / hair puffs -->
      <circle cx="22" cy="40" r="14" fill="${hairFill}" stroke="${line}" stroke-width="2.5" />
      <circle cx="78" cy="40" r="14" fill="${hairFill}" stroke="${line}" stroke-width="2.5" />
      <!-- Fairy dress body -->
      <path d="M 32 76 Q 50 70 68 76 L 75 98 Q 50 104 25 98 Z" fill="${bodyFill}" stroke="${line}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M 41 78 L 50 86 L 59 78" fill="${softFill}" stroke="${line}" stroke-width="2" stroke-linejoin="round" />
      <!-- Head -->
      <circle cx="50" cy="48" r="27" fill="${faceFill}" stroke="${line}" stroke-width="2.6" />
      <!-- Hair bangs -->
      <path d="M 24 44 C 25 22 75 22 76 44 C 68 35 60 35 54 41 C 50 34 44 34 40 41 C 34 35 28 36 24 44 Z"
        fill="${hairFill}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round" />
      <!-- Top magical headpiece -->
      ${headDecor}
      <!-- Sparkly fairy eyes -->
      <ellipse cx="40" cy="52" rx="4.2" ry="5" fill="${line}" />
      <ellipse cx="60" cy="52" rx="4.2" ry="5" fill="${line}" />
      <circle cx="38.8" cy="50" r="1.6" fill="#FFFFFF" />
      <circle cx="58.8" cy="50" r="1.6" fill="#FFFFFF" />
      <circle cx="41.2" cy="54" r="0.9" fill="#FFFFFF" />
      <circle cx="61.2" cy="54" r="0.9" fill="#FFFFFF" />
      <!-- Blush & smile -->
      ${blushFill !== 'none' ? `<ellipse cx="32" cy="58" rx="4" ry="2.2" fill="${blushFill}" opacity="0.65" />
      <ellipse cx="68" cy="58" rx="4" ry="2.2" fill="${blushFill}" opacity="0.65" />` : ''}
      <path d="M 45 60 Q 50 65.5 55 60" fill="none" stroke="${line}" stroke-width="2.2" stroke-linecap="round" />
      ${showName ? `<rect x="20" y="88" width="60" height="16" rx="8" fill="#FFFFFF" stroke="${line}" stroke-width="1.6" />
      <text x="50" y="99.5" text-anchor="middle" font-family="'NanumSquareRound', sans-serif" font-size="10.5" font-weight="800" fill="${line}">${meta.nameKo}</text>` : ''}
    </svg>`;
  }

  /**
   * Called automatically via img onerror when Codex PNG is not present yet.
   * If a -hero.png fails, first retries the regular <id>.png before showing SVG fallback.
   */
  function handleImgError(imgEl) {
    if (!imgEl || !imgEl.parentNode) return;
    const id = imgEl.dataset.charId || DEFAULT_CHAR_ID;
    const coloring = imgEl.dataset.coloring === '1';
    const bw = imgEl.dataset.bw === '1';
    const height = Number(imgEl.dataset.height) || 96;
    const cls = imgEl.dataset.cls || '';

    // If hero PNG is missing, try normal PNG first
    if (imgEl.dataset.hero === '1' && !imgEl.dataset.retriedBase) {
      imgEl.dataset.retriedBase = '1';
      imgEl.src = coloring ? `assets/characters/coloring/${id}.png` : `assets/characters/${id}.png`;
      return;
    }

    const tpl = document.createElement('template');
    tpl.innerHTML = renderFallbackSvg(id, { bw, coloring, height, className: cls, showName: imgEl.dataset.showName !== '0' }).trim();
    const svg = tpl.content.firstElementChild;
    if (svg) imgEl.replaceWith(svg);
  }

  /**
   * Render a Teenieping character (color PNG or B&W coloring line-art PNG with automatic SVG fallback).
   */
  function renderCharacter(idOrIndex, opts = {}) {
    const id = resolveCharId(idOrIndex);
    const meta = CHARACTER_META[id];
    const bw = !!opts.bw;
    const coloring = !!opts.coloring || bw;
    const hero = !!opts.hero;
    const targetH = Math.round(opts.height || 96);
    const cls = opts.className ? ` ${opts.className}` : '';
    const showName = opts.showName === false ? '0' : '1';

    const fileBase = (hero && id === DEFAULT_CHAR_ID) ? `${id}-hero.png` : `${id}.png`;
    const src = coloring ? `assets/characters/coloring/${fileBase}` : `assets/characters/${fileBase}`;

    return `<img class="tp-char-img${coloring ? ' tp-char-coloring' : ''}${cls}" src="${src}" alt="${meta ? meta.nameKo : id}" style="height: ${targetH}px; width: auto; max-width: ${Math.round(targetH * 1.25)}px;" data-char-id="${id}" data-bw="${bw ? '1' : '0'}" data-coloring="${coloring ? '1' : '0'}" data-hero="${hero ? '1' : '0'}" data-height="${targetH}" data-cls="${opts.className || ''}" data-show-name="${showName}" onerror="window.TP&&window.TP.handleImgError(this)" />`;
  }

  /**
   * Countable Teenieping icons (hearts/stars/gems) for math puzzles, number tracing, and matching!
   * Groups into neat 5-per-row clusters (10-frame friendly for 3~6 yr olds).
   */
  function renderCountIcons(count, opts = {}) {
    const n = Math.max(0, Math.min(20, Math.round(count)));
    if (n === 0) return '';
    const bw = !!opts.bw;
    const symbol = opts.symbol || 'heart';
    const size = opts.size || (n <= 5 ? 24 : (n <= 10 ? 20 : 16));
    const gap = opts.gap || 3;
    const color = bw ? '#FFFFFF' : (opts.color || '#EC4899');
    const stroke = bw ? '#1E293B' : (opts.stroke || '#BE185D');
    const altColor = bw ? '#FFFFFF' : (opts.altColor || '#F59E0B');
    const altStroke = bw ? '#1E293B' : (opts.altStroke || '#B45309');

    const perRow = n <= 5 ? n : (n <= 10 ? 5 : 5);
    const rows = Math.ceil(n / perRow);
    const w = perRow * (size + gap) + gap;
    const h = rows * (size + gap) + gap;
    const pathD = symbolPath(symbol);

    const items = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const x = gap + c * (size + gap);
      const y = gap + r * (size + gap);
      const scale = size / 24;
      const isSecondTen = i >= 10;
      items.push(`<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})">
        <path d="${pathD}" fill="${isSecondTen ? altColor : color}" stroke="${isSecondTen ? altStroke : stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      </g>`);
    }

    return `<svg class="tp-count-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-label="${n}개">${items.join('')}</svg>`;
  }

  window.TP.CHARACTER_LIST = CHARACTER_LIST;
  window.TP.CHARACTER_META = CHARACTER_META;
  window.TP.CHARACTER_IDS = CHARACTER_IDS;
  window.TP.DEFAULT_CHAR_ID = DEFAULT_CHAR_ID;
  window.TP.resolveCharId = resolveCharId;
  window.TP.renderCharacter = renderCharacter;
  window.TP.renderFallbackSvg = renderFallbackSvg;
  window.TP.handleImgError = handleImgError;
  window.TP.renderSymbolIcon = renderSymbolIcon;
  window.TP.renderCountIcons = renderCountIcons;
})();
