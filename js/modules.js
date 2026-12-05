/* ==========================================================================
   Teenieping 5 Worksheet Module Generators + Cover + Sticker Chart + Answer Key
   - Designed for A4 Portrait (210mm x 297mm), right-handed left->right layout,
     3+ year-old friendly sizing (28mm tracing boxes, 3 scaffolding levels).
   - Special Teenieping modules:
       * 꾸미기 (renderDecorPage): prop tracing + coloring/decorating + name tracing
       * 짝짓기 (renderMatchPage): same friend / name / heart count / magic prop matching
       * 규칙 찾기 (renderPatternDrawPage): Teenieping friend patterns + number patterns
   ========================================================================== */
(function () {
  window.TP = window.TP || {};

  function createRng(seed) {
    let a = (seed >>> 0) || 123456;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function childOf(cfg) {
    return String((cfg && cfg.childName) || '').trim();
  }

  function ownerOf(cfg) {
    const n = childOf(cfg);
    return n ? `${n}의` : '나의';
  }

  function mainId(cfg) {
    return window.TP.resolveCharId(cfg && cfg.mainChar);
  }

  function mainMeta(cfg) {
    return window.TP.CHARACTER_META[mainId(cfg)] || window.TP.CHARACTER_LIST[0];
  }

  function mainName(cfg) {
    const m = mainMeta(cfg);
    return m ? m.nameKo : '하츄핑';
  }

  function josa(name, pair) {
    const str = String(name || '');
    if (!str) return '';
    const last = str.charAt(str.length - 1);
    if (/[0-9]/.test(last)) {
      const hasB = /0$/.test(str) ? true : '13678'.includes(last);
      const [w, wo] = pair.split('/');
      return str + (hasB ? w : wo);
    }
    const code = str.charCodeAt(str.length - 1) - 0xac00;
    const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
    const [withBatchim, withoutBatchim] = pair.split('/');
    return str + (hasBatchim ? withBatchim : withoutBatchim);
  }

  // Pick a distinct partner Teenieping (never the same as excludeId)
  function partnerOf(excludeId, offset = 0) {
    const ids = window.TP.CHARACTER_IDS.filter((id) => id !== excludeId);
    return ids[((offset % ids.length) + ids.length) % ids.length] || window.TP.DEFAULT_CHAR_ID;
  }

  window.TP.josa = josa;
  window.TP.childOf = childOf;
  window.TP.ownerOf = ownerOf;
  window.TP.mainId = mainId;
  window.TP.mainMeta = mainMeta;
  window.TP.mainName = mainName;
  window.TP.createRng = createRng;

  // 따라 쓰기 칸 기본 크기: 28mm (96dpi 기준 106px)
  const BOX = 106;

  function levelBadgeText(level) {
    if (level === 1) return '1단계 입문 (굵은 길)';
    if (level === 2) return '2단계 연습 (점선)';
    return '3단계 도전 (연한 점선)';
  }

  function pageAccentStyle(cfg) {
    const m = mainMeta(cfg);
    if (!m || cfg.bw) return '';
    return ` style="--page-accent: ${m.color}; --page-accent-dark: ${m.stroke}; --page-accent-soft: ${m.soft};"`;
  }

  /* ========================================================================
     STANDARD A4 WORKSHEET FRAME
     ======================================================================== */
  function wrapPage(cfg, opts, bodyHtml) {
    const childName = esc(childOf(cfg));
    const bw = !!cfg.bw;
    const meta = mainMeta(cfg);
    const defCheer = childOf(cfg)
      ? `${josa(childOf(cfg), '아/야')}, ${josa(mainName(cfg), '이랑/랑')} 같이 그려 보자.`
      : (meta && meta.cheer) || `${josa(mainName(cfg), '이랑/랑')} 같이 그려 보자.`;
    const bwText = (t) => (bw ? String(t).replace(/빨간 점/g, '까만 동그라미') : t);
    const cheer = esc(bwText(opts.cheer || defCheer));
    const moduleTag = String(opts.moduleTag || '');
    const title = esc(opts.title || '티니핑 그리기 놀이');
    const subtitle = esc(bwText(opts.subtitle || ''));
    const pageLabel = esc(opts.pageLabel || '');
    const buddyHtml = window.TP.renderCharacter(mainId(cfg), { height: 68, bw, showName: false });

    const circled = '①②③④⑤';
    const areaNo = Math.max(0, circled.indexOf(moduleTag.charAt(0)) + 1);
    const areaName = esc(moduleTag.replace(/^[①-⑤]\s*/, ''));
    const strip = [1, 2, 3, 4, 5].map((i) => {
      const on = i <= areaNo;
      return `<span class="strip-heart ${on ? 'on' : ''}">${window.TP.renderSymbolIcon('heart', {
        size: 16,
        bw,
        outline: !on,
        fill: bw ? '#1E293B' : (meta ? meta.color : '#EC4899'),
        stroke: bw ? '#1E293B' : (meta ? meta.stroke : '#BE185D'),
        strokeWidth: 2
      })}</span>`;
    }).join('');

    return `
      <section class="a4-page grid-page ${bw ? 'mode-bw' : 'mode-color'}"${pageAccentStyle(cfg)}>
        <header class="sheet-header">
          <div class="header-left">
            <div class="area-strip" aria-label="${areaName}">${strip}<span class="area-name">${areaName}</span>${cfg.dayLabel ? `<span class="day-tag">${esc(cfg.dayLabel)}</span>` : ''}</div>
            <h1 class="sheet-title">${title}</h1>
          </div>
          <div class="header-right">
            <div class="cheer-line">${cheer}</div>
            <div class="mascot-mini">${buddyHtml}</div>
          </div>
        </header>

        <main class="sheet-body ${opts.bodyClass || ''}">
          ${bwText(bodyHtml)}
        </main>

        <footer class="sheet-footer">
          <div class="parent-note">
            ${subtitle ? `<span class="parent-label">부모님</span><span class="parent-text">${subtitle}</span>` : ''}
            <span class="page-num">${childName ? `${childName} · ` : ''}${pageLabel}</span>
          </div>
        </footer>
      </section>
    `;
  }

  /* ========================================================================
     P01: COVER PAGE
     ======================================================================== */
  function renderCoverPage(cfg) {
    const childName = childOf(cfg);
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const main = mainId(cfg);
    const meta = mainMeta(cfg);
    const buddy = mainName(cfg);

    // 10 surrounding popular Teenieping friends (5 top + 5 bottom)
    const friends = window.TP.CHARACTER_IDS.filter((id) => id !== main).slice(0, 10);
    const topRow = friends.slice(0, 5).map((id) =>
      `<div class="cover-friend">${window.TP.renderCharacter(id, { height: 78, bw, showName: false })}</div>`
    ).join('');
    const botRow = friends.slice(5, 10).map((id) =>
      `<div class="cover-friend">${window.TP.renderCharacter(id, { height: 82, bw, showName: false })}</div>`
    ).join('');
    const heroChar = window.TP.renderCharacter(main, { height: 205, bw, hero: true, showName: false });

    const accentColor = bw ? '#1E293B' : (meta ? meta.stroke : '#BE185D');
    const nameChars = Array.from(childName).slice(0, 5);
    const nameBoxes = nameChars.length
      ? nameChars.map((ch) => window.TP.renderFontTraceBox(ch, { level, size: 78, bw, accentColor })).join('')
      : [0, 1, 2].map(() => window.TP.renderFontTraceBox('가', { level, size: 78, bw, accentColor, isBlankChallenge: true })).join('');

    return `
      <section class="a4-page cover-page ${bw ? 'mode-bw' : 'mode-color'}"${pageAccentStyle(cfg)}>
        <div class="cover-border">

          <div class="cover-title-block">
            <h1 class="cover-title">
              <span class="ct-sub">${esc(ownerOf(cfg))} 티니핑</span>
              <span class="ct-main">그리기 놀이책</span>
            </h1>
            <p class="cover-subtitle">${josa(buddy, '과/와')} 친구들이 함께하는 선·꾸미기·짝짓기·숫자·글자 놀이</p>
          </div>

          <div class="cover-hero-stage">
            <div class="cover-friends-row">${topRow}</div>
            <div class="cover-four-spotlight">
              <div class="spotlight-badge">♥ ${esc(ownerOf(cfg))} 단짝 친구 ${esc(buddy)} ♥</div>
              ${heroChar}
              <div class="spotlight-quote">"안녕${childName ? ` ${josa(esc(childName), '아/야')}` : ''}! ${josa(buddy, '이랑/랑')} 매일 즐겁게 그려 보자."</div>
            </div>
            <div class="cover-friends-row">${botRow}</div>
          </div>

          <div class="cover-name-card">
            <div class="cover-name-label">${nameChars.length ? '내 이름을 따라 써 봐요.' : '내 이름을 써 봐요.'}</div>
            <div class="cover-name-boxes">${nameBoxes}</div>
          </div>

          <div class="cover-footer-note">
            <span>__TOTAL__장 워크북 세트</span>
            <span>•</span>
            <span>${levelBadgeText(level)}</span>
            <span>•</span>
            <span>${bw ? '흑백 색칠 놀이용' : '컬러 인쇄용'}</span>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     P02: REWARD STICKER CHART (칭찬 스티커판)
     ======================================================================== */
  function renderStickerPage(cfg) {
    const childName = childOf(cfg);
    const bw = !!cfg.bw;
    const plan = Array.isArray(cfg.stickerPlan) && cfg.stickerPlan.length
      ? cfg.stickerPlan.slice(0, 80)
      : Array.from({ length: 20 }, () => ({}));
    const n = plan.length;
    const cols = n <= 12 ? 3 : n <= 20 ? 4 : n <= 30 ? 5 : n <= 42 ? 6 : n <= 56 ? 7 : 8;
    const rows = Math.max(4, Math.ceil(n / cols));
    const scale = Math.max(0.42, Math.min(1.25, 4 / cols, 5 / rows));
    const charH = Math.round(74 * scale);

    const slots = plan.map((p, k) => {
      const i = k + 1;
      const isMilestone = i === n;
      const miniChar = isMilestone
        ? window.TP.renderCharacter(mainId(cfg), { height: charH, bw, showName: false })
        : `<span class="slot-num-big">${i}</span>`;
      const caption = isMilestone
        ? '♥ 다 했어요!'
        : (p.day ? `DAY-${i} · ${esc(p.day)}` : `DAY-${i}`);
      return `
        <div class="sticker-slot ${isMilestone ? 'milestone-slot' : ''}">
          <div class="slot-corner-num">${isMilestone ? `DAY-${i}` : ''}</div>
          <div class="slot-center">${miniChar}</div>
          <div class="slot-caption">${caption}</div>
        </div>
      `;
    });

    const ruleText = `마지막 칸을 채우면 ${josa(mainName(cfg), '이/가')} 기다려요.`;
    const buddyChar = window.TP.renderCharacter(mainId(cfg), { height: 74, bw, showName: false });

    return `
      <section class="a4-page sticker-page ${bw ? 'mode-bw' : 'mode-color'}"${pageAccentStyle(cfg)}>
        <div class="sticker-border">
          <header class="sticker-header">
            <h1 class="sticker-title">
              <span class="st-sub">${esc(ownerOf(cfg))} 티니핑</span>
              <span class="st-main">${n}칸 칭찬 스티커판</span>
            </h1>
            <div class="sticker-intro-pill">
              <div class="sticker-intro-char">${buddyChar}</div>
              <div class="sticker-intro-text">
                <strong>한 장 끝낼 때마다 스티커를 붙이거나 하트 칸을 색칠해 봐요.</strong><br />
                ${ruleText} ${n}칸을 차곡차곡 채워 보자!
              </div>
            </div>
          </header>

          <div class="sticker-grid" style="--cols:${cols};--rows:${rows};--s:${scale.toFixed(2)}">${slots.join('')}</div>

          <footer class="sticker-footer">
            <span class="sticker-footer-pill">하루에 1~2장씩 끝내고 스티커를 모아 봐요${childName ? ` · ${esc(childName)}` : ''} · __PAGE__</span>
          </footer>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     MODULE 1A: LINE TRACING (선 긋기 워밍업)
     ======================================================================== */
  function renderLineTracingPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const tracks = opts.tracks || [
      { left: 'hachuping', right: 'raraping', type: 'straight' },
      { left: 'chachaping', right: 'joaping', type: 'straight' },
      { left: 'bangleping', right: 'mideoping', type: 'gentle-wave' },
      { left: 'haengunping', right: 'kkuraeping', type: 'zigzag' },
      { left: 'shashaping', right: 'bitnaping', type: 'stairs' }
    ];

    const rowsHtml = tracks.map((t) => {
      const leftId = window.TP.resolveCharId(t.left);
      const rightId = window.TP.resolveCharId(t.right);
      const leftMeta = window.TP.CHARACTER_META[leftId];
      const rightMeta = window.TP.CHARACTER_META[rightId];
      const leftSvg = window.TP.renderCharacter(leftId, { height: 78, bw, showName: false });
      const rightSvg = window.TP.renderCharacter(rightId, { height: 78, bw, showName: false });
      const trackSvg = window.TP.renderLineTrack(t.type, { level, bw, width: 420, height: 72 });
      return `
        <div class="line-row">
          <div class="line-char-box">
            ${leftSvg}
            <span class="char-mini-name">${esc(leftMeta.nameKo)}</span>
          </div>
          <div class="line-track-wrap">${trackSvg}</div>
          <div class="line-char-box">
            ${rightSvg}
            <span class="char-mini-name">${esc(rightMeta.nameKo)}</span>
          </div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '① 손 풀기',
      title: opts.title || '티니핑 친구 만나러 선 긋기',
      subtitle: opts.subtitle || '빨간 점에서 출발해 오른쪽 친구까지 길을 따라 그려 봐요.',
      cheer: opts.cheer || '끝까지 쭉 이어 보자.',
      pageLabel: opts.pageLabel || '선 긋기',
      bodyClass: 'body-lines'
    }, `<div class="line-rows">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 1B: TEENIEPING MAZE (티니핑 미로 길 찾기)
     ======================================================================== */
  function generateMazeGrid(cols, rows, seed) {
    const rng = createRng(seed);
    const cells = [];
    for (let r = 0; r < rows; r++) {
      cells[r] = [];
      for (let c = 0; c < cols; c++) {
        cells[r][c] = { visited: false, N: true, S: true, E: true, W: true };
      }
    }
    const dirs = [
      { key: 'N', opp: 'S', dr: -1, dc: 0 },
      { key: 'S', opp: 'N', dr: 1, dc: 0 },
      { key: 'E', opp: 'W', dr: 0, dc: 1 },
      { key: 'W', opp: 'E', dr: 0, dc: -1 }
    ];

    function carve(r, c) {
      cells[r][c].visited = true;
      const order = dirs.slice().sort(() => rng() - 0.5);
      for (const d of order) {
        const nr = r + d.dr;
        const nc = c + d.dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !cells[nr][nc].visited) {
          cells[r][c][d.key] = false;
          cells[nr][nc][d.opp] = false;
          carve(nr, nc);
        }
      }
    }
    carve(0, 0);
    cells[0][0].W = false;
    cells[rows - 1][cols - 1].E = false;
    return cells;
  }

  function renderMazePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const seed = opts.seed || cfg.seed || 404;
    const cols = level === 1 ? 6 : (level === 2 ? 7 : 8);
    const rows = level === 1 ? 6 : (level === 2 ? 7 : 8);
    const cells = generateMazeGrid(cols, rows, seed);

    const startId = mainId(cfg);
    const startMeta = mainMeta(cfg);
    const goalId = opts.goalId ? window.TP.resolveCharId(opts.goalId) : partnerOf(startId, seed % 14);
    const goalMeta = window.TP.CHARACTER_META[goalId];

    const cellSize = Math.floor(468 / Math.max(cols, rows));
    const pad = 22;
    const w = cols * cellSize + pad * 2;
    const h = rows * cellSize + pad * 2;
    const wallColor = bw ? '#1E293B' : (startMeta ? startMeta.stroke : '#BE185D');
    const floorFill = bw ? '#FFFFFF' : (startMeta ? startMeta.soft : '#FDF2F8');
    const dotFill = bw ? '#CBD5E1' : '#FBCFE8';

    let floorDots = [];
    let walls = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = pad + c * cellSize + cellSize / 2;
        const cy = pad + r * cellSize + cellSize / 2;
        floorDots.push(`<circle cx="${cx}" cy="${cy}" r="3" fill="${dotFill}" />`);
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = pad + c * cellSize;
        const y = pad + r * cellSize;
        const cell = cells[r][c];
        if (cell.N) walls.push(`<line x1="${x}" y1="${y}" x2="${x + cellSize}" y2="${y}" />`);
        if (cell.S) walls.push(`<line x1="${x}" y1="${y + cellSize}" x2="${x + cellSize}" y2="${y + cellSize}" />`);
        if (cell.W) walls.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + cellSize}" />`);
        if (cell.E) walls.push(`<line x1="${x + cellSize}" y1="${y}" x2="${x + cellSize}" y2="${y + cellSize}" />`);
      }
    }

    const startY = pad + cellSize / 2;
    const endY = pad + (rows - 1) * cellSize + cellSize / 2;

    const mazeSvg = `
      <svg class="maze-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
        <rect x="${pad}" y="${pad}" width="${cols * cellSize}" height="${rows * cellSize}" rx="6" fill="${floorFill}" />
        <g>${floorDots.join('')}</g>
        <g stroke="${wallColor}" stroke-width="6.5" stroke-linecap="round">${walls.join('')}</g>
        <circle cx="${pad - 6}" cy="${startY}" r="8" fill="${bw ? '#1E293B' : '#E11D48'}" />
        <polygon points="${pad + cols * cellSize + 15},${endY} ${pad + cols * cellSize + 2},${endY - 8} ${pad + cols * cellSize + 2},${endY + 8}" fill="${bw ? '#1E293B' : '#EC4899'}" />
      </svg>
    `;

    const startChar = window.TP.renderCharacter(startId, { height: 124, bw, showName: false });
    const goalChar = window.TP.renderCharacter(goalId, { height: 124, bw, showName: false });
    const bonusWord = Array.from(startMeta.nameKo);

    const bodyHtml = `
      <div class="maze-stage">
        <div class="maze-side maze-start">
          <div class="maze-badge start-badge">출발</div>
          ${startChar}
          <div class="maze-side-text">${esc(startMeta.nameKo)}</div>
        </div>
        <div class="maze-board-wrap">
          ${mazeSvg}
        </div>
        <div class="maze-side maze-goal">
          <div class="maze-badge goal-badge">도착</div>
          ${goalChar}
          <div class="maze-side-text">${esc(goalMeta.nameKo)}</div>
        </div>
      </div>
      <div class="maze-bonus-strip">
        <div class="maze-bonus-label">도착한 기념으로 <strong>${esc(startMeta.nameKo)}</strong> 이름을 따라 써 봐요.</div>
        <div class="maze-bonus-boxes">
          ${bonusWord.map((ch) =>
            window.TP.renderFontTraceBox(ch, { level, size: 68, bw, accentColor: startMeta.stroke })
          ).join('')}
        </div>
      </div>
    `;

    return wrapPage(cfg, {
      moduleTag: '① 미로 찾기',
      title: opts.title || `${startMeta.nameKo}의 미로 길 찾기`,
      subtitle: `벽에 닿지 않게 길을 따라 ${josa(startMeta.nameKo, '을/를')} ${goalMeta.nameKo}에게 데려다 줘요.`,
      cheer: `어느 길로 가면 ${josa(goalMeta.nameKo, '을/를')} 만날까?`,
      pageLabel: opts.pageLabel || '미로 찾기',
      bodyClass: 'body-maze'
    }, bodyHtml);
  }

  /* ========================================================================
     MODULE 2A: TEENIEPING DECORATING (② 티니핑 꾸미기 — replaces block)
     - Top left: Model card (color Teenieping + info)
     - Top right: Signature magic prop tracing (heart/crown/ribbon/star/wand...)
     - Middle stage: Big coloring & free decorating canvas (coloring line-art)
     - Bottom strip: Target Teenieping 3-syllable Korean name tracing
     ======================================================================== */
  function renderDecorPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const targetId = window.TP.resolveCharId(opts.targetId || mainId(cfg));
    const meta = window.TP.CHARACTER_META[targetId];
    const hero = window.TP.renderCharacter(targetId, { height: 130, bw, showName: false });
    const coloringHero = window.TP.renderCharacter(targetId, { height: 420, bw: true, coloring: true, showName: false, className: 'decor-coloring-img' });
    const propTrace = window.TP.renderShapeTrace(meta.propShape || 'mirror', { level, bw, size: 136 });
    const nameChars = Array.from(meta.nameKo);
    const accent = bw ? '#1E293B' : meta.stroke;

    const modelNameBoxes = nameChars.map((ch) =>
      window.TP.renderFontTraceBox(ch, { level, size: 60, bw, isModel: true, accentColor: accent })
    ).join('');
    const traceNameBoxes = nameChars.map((ch, ci) =>
      window.TP.renderFontTraceBox(ch, {
        level, size: 60, bw, accentColor: accent,
        isBlankChallenge: level === 3 && ci === nameChars.length - 1
      })
    ).join('');

    // Decorative corner mini-stamps in coloring stage (light dotted symbols to trace/color)
    const decoStamp = (sym) => window.TP.renderSymbolIcon(sym, { size: 28, bw: true, outline: true, stroke: '#94A3B8', strokeWidth: 1.6 });

    const bodyHtml = `
      <div class="decor-top-row">
        <div class="decor-card decor-model-card">
          <div class="card-mini-tag">보기 · ${esc(meta.role)}</div>
          <div class="decor-model-figure">${hero}</div>
          <div class="decor-caption"><strong>${esc(meta.nameKo)}</strong> (${esc(meta.nameEn)})</div>
        </div>
        <div class="decor-card decor-prop-card">
          <div class="card-mini-tag">① 마법 소품 따라 그리기 · ${esc(meta.propLabel)}</div>
          <div class="decor-prop-canvas">${propTrace}</div>
          <div class="decor-caption">빨간 점에서 시작해 ${josa(esc(meta.propLabel), '을/를')} 그려 봐요.</div>
        </div>
      </div>

      <div class="decor-stage-card">
        <div class="decor-stage-top">
          <span class="card-mini-tag">② 나만의 ${esc(meta.nameKo)} 꾸미고 색칠하기</span>
          <span class="decor-stage-tip">예쁘게 색칠하고 주변에 하트·별·왕관도 그려 넣어 봐요.</span>
        </div>
        <div class="decor-canvas-area">
          <div class="decor-corner tl">${decoStamp(meta.symbol)}</div>
          <div class="decor-corner tr">${decoStamp('star')}</div>
          <div class="decor-coloring-center">${coloringHero}</div>
          <div class="decor-corner bl">${decoStamp('heart')}</div>
          <div class="decor-corner br">${decoStamp(meta.symbol)}</div>
        </div>
      </div>

      <div class="decor-name-strip">
        <span class="strip-label">③ <strong>${esc(meta.nameKo)}</strong> 이름 쓰기</span>
        <div class="decor-name-groups">
          <div class="word-group">${modelNameBoxes}</div>
          <div class="word-group">${traceNameBoxes}</div>
        </div>
      </div>
    `;

    return wrapPage(cfg, {
      moduleTag: '② 티니핑 꾸미기',
      title: opts.title || `${meta.nameKo} 꾸미기와 마법 소품 그리기`,
      subtitle: `${meta.propLabel} 선을 따라 그린 뒤, 큰 ${josa(meta.nameKo, '을/를')} 크레파스로 색칠하고 꾸며 봐요.`,
      cheer: meta.tagline || `${josa(meta.nameKo, '을/를')} 멋지게 꾸며 보자.`,
      pageLabel: opts.pageLabel || '티니핑 꾸미기',
      bodyClass: 'body-decor'
    }, bodyHtml);
  }

  /* ========================================================================
     MODULE 2B: BASIC & MAGIC SHAPES TRACING (도형 그리기)
     ======================================================================== */
  function renderShapeDrawPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const items = opts.items || [
      { shape: 'heart', char: 'hachuping' },
      { shape: 'star', char: 'bitnaping' },
      { shape: 'crown', char: 'kkuraeping' },
      { shape: 'ribbon', char: 'joaping' }
    ];

    const cards = items.map((it) => {
      const info = window.TP.SHAPE_PATHS[it.shape] || window.TP.SHAPE_PATHS.heart;
      const charId = window.TP.resolveCharId(it.char);
      const charSvg = window.TP.renderCharacter(charId, { height: 112, bw, showName: false });
      const shapeSvg = window.TP.renderShapeTrace(it.shape, { level, bw, size: 174 });
      return `
        <div class="shape-card">
          <div class="shape-card-top">
            <span class="shape-name">${esc(info.label)}</span>
            <div class="shape-buddy">${charSvg}</div>
          </div>
          <div class="shape-canvas">${shapeSvg}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '② 도형 그리기',
      title: opts.title || '티니핑 마법 도형 크게 따라 그리기',
      subtitle: '빨간 점에서 화살표 따라 모양을 그리고 안도 예쁘게 색칠해 봐요.',
      cheer: '어떤 모양부터 그려 볼까?',
      pageLabel: opts.pageLabel || '도형 그리기',
      bodyClass: 'body-shapes'
    }, `<div class="shape-grid">${cards}</div>`);
  }

  /* ========================================================================
     MODULE 2C: TEENIEPING MATCHING (② 티니핑 짝짓기 — replaces stairs)
     Modes:
       - 'same'   : 컬러 티니핑 ↔ 색칠 선화 티니핑 (같은 친구 찾기)
       - 'name'   : 티니핑 캐릭터 ↔ 한글 이름 카드 (이름 읽기 짝짓기)
       - 'count'  : 티니핑 + 하트 개수(1~10) ↔ 숫자 카드 (수 세기 짝짓기)
       - 'symbol' : 티니핑 캐릭터 ↔ 대표 마법 소품/모양 카드 (소품 짝짓기)
     ======================================================================== */
  function derangedOrder(n, seed) {
    const rng = createRng(seed);
    const arr = Array.from({ length: n }, (_, i) => i);
    for (let tries = 0; tries < 24; tries++) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      // Prefer derangement (no item directly horizontal across)
      if (copy.every((v, idx) => v !== idx)) return copy;
    }
    // Deterministic cyclic shift fallback
    return arr.map((_, i) => (i + 1) % n);
  }

  function renderMatchPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const mode = opts.mode || 'same'; // same | name | count | symbol
    const seed = opts.seed || cfg.seed || 404;
    const count = opts.count || 4;
    const poolIds = Array.isArray(opts.chars) && opts.chars.length
      ? opts.chars.map((id) => window.TP.resolveCharId(id))
      : window.TP.CHARACTER_IDS.slice(0, count);

    let pairs = [];
    if (mode === 'count') {
      const nums = Array.isArray(opts.nums) && opts.nums.length ? opts.nums.slice(0, count) : [2, 4, 5, 3];
      pairs = nums.map((num, idx) => {
        const cid = poolIds[idx % poolIds.length];
        const meta = window.TP.CHARACTER_META[cid];
        return {
          left: `<div class="match-count-box">
            ${window.TP.renderCharacter(cid, { height: 74, bw, showName: false })}
            <div class="match-count-icons">${window.TP.renderCountIcons(num, { bw, symbol: meta.symbol === 'wand' ? 'star' : meta.symbol, size: num <= 5 ? 24 : 18, color: meta.color, stroke: meta.stroke })}</div>
          </div>`,
          right: `<div class="match-big-num" style="color: ${bw ? '#1E293B' : meta.stroke};">${num}</div>`,
          ansText: String(num)
        };
      });
    } else if (mode === 'symbol') {
      // Pick characters with distinct propShapes so every pair is unambiguous
      const chosen = [];
      const usedShapes = new Set();
      const ordered = poolIds.concat(window.TP.CHARACTER_IDS);
      for (const cid of ordered) {
        const m = window.TP.CHARACTER_META[cid];
        if (!m || usedShapes.has(m.propShape)) continue;
        usedShapes.add(m.propShape);
        chosen.push(m);
        if (chosen.length >= count) break;
      }
      pairs = chosen.map((m) => ({
        left: `<div class="match-char-card">
          ${window.TP.renderCharacter(m.id, { height: 96, bw, showName: false })}
          <span class="match-sub-name">${esc(m.nameKo)}</span>
        </div>`,
        right: `<div class="match-symbol-card">
          ${window.TP.renderPropPreview(m.propShape, { size: 64, bw, fill: m.soft, stroke: m.stroke })}
          <span class="match-symbol-label">${esc(m.propLabel)}</span>
        </div>`,
        ansText: m.propLabel
      }));
    } else if (mode === 'name') {
      pairs = poolIds.slice(0, count).map((cid) => {
        const m = window.TP.CHARACTER_META[cid];
        return {
          left: `<div class="match-char-card">
            ${window.TP.renderCharacter(m.id, { height: 102, bw, showName: false })}
          </div>`,
          right: `<div class="match-name-pill" style="border-color: ${bw ? '#1E293B' : m.stroke}; color: ${bw ? '#1E293B' : m.stroke};">${esc(m.nameKo)}</div>`,
          ansText: m.nameKo
        };
      });
    } else {
      // 'same': color Teenieping <-> coloring outline Teenieping
      pairs = poolIds.slice(0, count).map((cid) => {
        const m = window.TP.CHARACTER_META[cid];
        return {
          left: `<div class="match-char-card">
            ${window.TP.renderCharacter(m.id, { height: 102, bw, showName: false })}
            <span class="match-sub-name">${esc(m.nameKo)}</span>
          </div>`,
          right: `<div class="match-char-card">
            ${window.TP.renderCharacter(m.id, { height: 102, bw: true, coloring: true, showName: false })}
          </div>`,
          ansText: m.nameKo
        };
      });
    }

    const perm = derangedOrder(pairs.length, seed + pairs.length * 17);
    const koreanOrder = ['가', '나', '다', '라', '마'];
    if (Array.isArray(cfg.__answers)) {
      pairs.forEach((_, leftIdx) => {
        const rightPos = perm.indexOf(leftIdx);
        cfg.__answers.push(`${leftIdx + 1}→${koreanOrder[rightPos] || rightPos + 1}`);
      });
    }

    const leftCol = pairs.map((p, idx) => `
      <div class="match-slot match-left">
        <span class="match-idx">${idx + 1}</span>
        <div class="match-content">${p.left}</div>
        <span class="match-dot" aria-hidden="true"></span>
      </div>
    `).join('');

    const rightCol = perm.map((origIdx, rowPos) => `
      <div class="match-slot match-right">
        <span class="match-dot" aria-hidden="true"></span>
        <div class="match-content">${pairs[origIdx].right}</div>
        <span class="match-idx match-idx-r">${koreanOrder[rowPos] || rowPos + 1}</span>
      </div>
    `).join('');

    const defaults = {
      same: {
        title: '똑같은 티니핑 친구 짝짓기',
        subtitle: '왼쪽 티니핑과 똑같이 생긴 오른쪽 그림자 선화 친구를 선으로 이어 봐요.',
        cheer: '똑같은 친구를 찾아 이어 보자!'
      },
      name: {
        title: '티니핑 친구와 이름 짝짓기',
        subtitle: '왼쪽 티니핑의 이름을 소리 내어 읽고, 오른쪽 이름 카드와 선으로 이어 봐요.',
        cheer: '내 이름은 어디 있을까?'
      },
      count: {
        title: '티니핑 하트 개수 짝짓기',
        subtitle: '왼쪽 하트와 별을 하나씩 세어 보고, 알맞은 숫자와 선으로 이어 봐요.',
        cheer: '하나, 둘, 셋! 몇 개일까?'
      },
      symbol: {
        title: '티니핑과 마법 소품 짝짓기',
        subtitle: '티니핑 친구가 좋아하는 마법 소품을 찾아 선으로 이어 봐요.',
        cheer: '누구의 마법 소품일까?'
      }
    }[mode] || {};

    const bodyHtml = `
      <div class="match-board">
        <div class="match-col">${leftCol}</div>
        <div class="match-lane" aria-hidden="true">
          <span class="match-lane-hint">선으로 이어 봐요</span>
        </div>
        <div class="match-col">${rightCol}</div>
      </div>
    `;

    return wrapPage(cfg, {
      moduleTag: '② 티니핑 짝짓기',
      title: opts.title || defaults.title || '티니핑 짝짓기 놀이',
      subtitle: opts.subtitle || defaults.subtitle || '짝꿍을 찾아 점과 점을 선으로 이어 봐요.',
      cheer: opts.cheer || defaults.cheer || '짝꿍을 찾아 선으로 이어 보자!',
      pageLabel: opts.pageLabel || '짝짓기',
      bodyClass: 'body-match'
    }, bodyHtml);
  }

  /* ========================================================================
     MODULE 2D: PATTERN COMPLETION (규칙 찾기 — 티니핑 친구 규칙 + 숫자 규칙)
     ======================================================================== */
  function renderPatternDrawPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const patterns = opts.patterns || [
      { kind: 'char', seq: ['hachuping', 'raraping', 'hachuping', 'raraping'], ans: 'hachuping', choices: ['hachuping', 'raraping'] },
      { kind: 'char', seq: ['joaping', 'bangleping', 'joaping', 'bangleping'], ans: 'joaping', choices: ['bangleping', 'joaping'] },
      { kind: 'char', seq: ['hachuping', 'hachuping', 'bitnaping', 'hachuping', 'hachuping'], ans: 'bitnaping', choices: ['hachuping', 'bitnaping'] },
      { kind: 'char', seq: ['shashaping', 'posilping', 'mallangping', 'shashaping', 'posilping'], ans: 'mallangping', choices: ['shashaping', 'mallangping'] }
    ];

    const isCharMode = patterns.some((p) => p.kind === 'char');
    if (Array.isArray(cfg.__answers)) {
      cfg.__answers.push(...patterns.map((p) => {
        if (p.kind === 'char') {
          const m = window.TP.CHARACTER_META[window.TP.resolveCharId(p.ans)];
          return m ? m.nameKo : String(p.ans);
        }
        return p.ans;
      }));
    }

    const accent = bw ? '#1E293B' : (mainMeta(cfg) ? mainMeta(cfg).stroke : '#BE185D');
    const rowsHtml = patterns.map((p, idx) => {
      if (p.kind === 'char') {
        const seqHtml = p.seq.map((cid) => `
          <div class="pattern-item">
            ${window.TP.renderCharacter(cid, { height: p.seq.length >= 5 ? 56 : 70, bw, showName: false })}
          </div>
        `).join('<span class="pattern-arrow">→</span>');

        const choices = Array.isArray(p.choices) && p.choices.length
          ? p.choices
          : [p.ans, partnerOf(p.ans, idx + 1)];
        const choiceHtml = choices.map((cid) => {
          const m = window.TP.CHARACTER_META[window.TP.resolveCharId(cid)];
          return `<div class="pattern-choice-card">
            ${window.TP.renderCharacter(cid, { height: 50, bw, showName: false })}
            <span class="pattern-choice-name">${esc(m.nameKo)}</span>
          </div>`;
        }).join('');

        return `
          <div class="pattern-row pattern-row-char">
            <div class="pattern-num-tag">규칙 ${idx + 1}</div>
            <div class="pattern-seq">${seqHtml}</div>
            <span class="pattern-arrow">→</span>
            <div class="pattern-answer-slot pattern-choice-slot">
              <div class="pattern-q-label">다음 친구에 ○ 표해요</div>
              <div class="pattern-choices">${choiceHtml}</div>
            </div>
          </div>
        `;
      }

      // Numeric pattern row: same number always keeps the same accent color for visual pattern clarity
      const seqHtml = p.seq.map((n) => {
        const cid = window.TP.CHARACTER_IDS[Math.abs(Number(n)) % window.TP.CHARACTER_IDS.length];
        const m = window.TP.CHARACTER_META[cid];
        return `
          <div class="pattern-item pattern-num-pill" style="border-color: ${bw ? '#1E293B' : m.color};">
            <span class="pattern-num-val">${esc(n)}</span>
          </div>
        `;
      }).join('<span class="pattern-arrow">→</span>');

      const ansBoxes = window.TP.renderAnswerTraceBoxes(p.ans, {
        level,
        size: String(p.ans).length > 1 ? 84 : 100,
        bw,
        accentColor: accent,
        hideAnswer: !!cfg.hideAnswers
      });

      return `
        <div class="pattern-row">
          <div class="pattern-num-tag">규칙 ${idx + 1}</div>
          <div class="pattern-seq">${seqHtml}</div>
          <span class="pattern-arrow">→</span>
          <div class="pattern-answer-slot">
            <div class="pattern-q-label">다음 숫자는?</div>
            ${ansBoxes}
          </div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '② 규칙 찾기',
      title: opts.title || (isCharMode ? '다음 티니핑 친구는 누구일까요?' : '규칙을 찾아 다음 숫자를 써 봐요'),
      subtitle: opts.subtitle || (isCharMode
        ? '어떤 순서로 친구들이 나오는지 소리 내어 읽고, 다음에 올 친구에 동그라미를 쳐 봐요.'
        : '어떤 순서로 이어지는지 보고, 빈칸에 알맞은 숫자를 써 봐요.'),
      cheer: opts.cheer || '어떤 규칙이 숨어 있을까?',
      pageLabel: opts.pageLabel || '규칙 찾기',
      bodyClass: 'body-patterns'
    }, `<div class="pattern-list">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 3A: NUMBER TRACING (0~20 따라 쓰기 + 티니핑 하트 세기)
     ======================================================================== */
  function renderNumberPractice(num, opts) {
    const digits = String(num).split('');
    const reps = digits.length === 1 ? [true, false, false, false, false] : [true, false, false];
    return reps.map((isModel, index) => {
      const boxes = digits.map((digit) => window.TP.renderVectorTraceBox(digit, {
        ...opts,
        isModel,
        isBlankChallenge: opts.level === 3 && index === reps.length - 1
      })).join('');
      return digits.length === 1 ? boxes : `<span class="answer-trace-group">${boxes}</span>`;
    }).join('');
  }

  function renderNumberTracePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const digits = opts.digits || [1, 2, 3, 4, 5];

    const rowsHtml = digits.map((d, idx) => {
      const charId = window.TP.CHARACTER_IDS[(d === 0 ? 0 : d - 1) % window.TP.CHARACTER_IDS.length];
      const meta = window.TP.CHARACTER_META[charId];
      const accent = d === 0 ? '#64748B' : meta.stroke;
      const leftGraphic = d === 0
        ? `<div class="zero-badge"><span class="zero-circle">0</span><span class="zero-sub">영 (ZERO)</span></div>`
        : `<div class="num-buddy-wrap">
            ${window.TP.renderCharacter(charId, { height: 54, bw, showName: false })}
            <div class="num-buddy-icons">${window.TP.renderCountIcons(d, { bw, symbol: meta.symbol === 'wand' ? 'star' : meta.symbol, size: d <= 5 ? 16 : (d <= 10 ? 14 : 11), gap: 2, color: meta.color, stroke: meta.stroke })}</div>
          </div>`;

      return `
        <div class="trace-row">
          <div class="trace-row-buddy num-trace-buddy">${leftGraphic}</div>
          <div class="trace-row-boxes">
            ${renderNumberPractice(d, { level, size: d < 10 ? BOX : 86, bw, accentColor: accent })}
          </div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '③ 숫자 따라 쓰기',
      title: opts.title || `숫자 ${digits.join(', ')} 따라 쓰기`,
      subtitle: '왼쪽 하트와 별을 세어 보고, 빨간 점 1번에서 화살표 방향대로 숫자를 써 봐요.',
      cheer: '1번부터 차근차근 써 보자.',
      pageLabel: opts.pageLabel || '숫자 쓰기',
      bodyClass: 'body-trace-rows'
    }, `<div class="trace-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 3B: ARITHMETIC PUZZLES (티니핑 하트·별 연산 놀이)
     ======================================================================== */
  function generateMathProblems(opts = {}) {
    if (opts.problems && opts.problems.length) return opts.problems;

    const rng = createRng(opts.seed || 42);
    const opMode = opts.op || 'add';
    const range = opts.range || '10';
    const count = opts.count || 5;
    const list = [];

    function pickOp() {
      if (opMode !== 'mix') return opMode;
      const pool = range === '10' ? ['add', 'sub'] : ['add', 'sub', 'mul', 'div'];
      return pool[Math.floor(rng() * pool.length)];
    }

    function randInt(min, max) {
      return Math.floor(rng() * (max - min + 1)) + min;
    }

    for (let i = 0; i < count; i++) {
      const op = pickOp();
      let a, b, ans, sym;
      if (op === 'add') {
        sym = '+';
        if (range === '10') {
          a = randInt(1, 6);
          b = randInt(1, Math.min(9 - a, 6));
        } else if (range === '20') {
          a = randInt(4, 15);
          b = randInt(2, Math.min(9, 20 - a));
        } else if (range === '2digit') {
          a = randInt(12, 65);
          b = randInt(11, 34);
        } else {
          a = randInt(110, 480);
          b = randInt(105, 410);
        }
        ans = a + b;
      } else if (op === 'sub') {
        sym = '−';
        if (range === '10') {
          a = randInt(4, 10);
          b = randInt(1, a - 1);
        } else if (range === '20') {
          a = randInt(10, 20);
          b = randInt(2, 9);
        } else if (range === '2digit') {
          a = randInt(35, 98);
          b = randInt(11, a - 10);
        } else {
          a = randInt(300, 950);
          b = randInt(100, a - 100);
        }
        ans = a - b;
      } else if (op === 'mul') {
        sym = '×';
        if (range === '10' || range === '20') {
          a = randInt(2, 5);
          b = randInt(2, 5);
        } else if (range === '2digit') {
          a = randInt(2, 9);
          b = randInt(2, 9);
        } else {
          a = randInt(10, 25);
          b = randInt(2, 9);
        }
        ans = a * b;
      } else {
        sym = '÷';
        b = randInt(2, range === '10' ? 4 : 9);
        ans = randInt(2, range === '3digit' ? 20 : 9);
        a = b * ans;
      }
      list.push({ a, b, sym, ans });
    }
    return list;
  }

  function renderMathPuzzlePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const problems = generateMathProblems(opts);
    if (Array.isArray(cfg.__answers)) cfg.__answers.push(...problems.map((p) => p.ans));

    const hostPool = [mainId(cfg), ...window.TP.CHARACTER_IDS.filter((id) => id !== mainId(cfg))];
    const accent = bw ? '#1E293B' : (mainMeta(cfg) ? mainMeta(cfg).stroke : '#BE185D');

    const cardsHtml = problems.map((p, idx) => {
      const hostId = hostPool[idx % hostPool.length];
      const hostMeta = window.TP.CHARACTER_META[hostId];
      const showIcons = p.a <= 20 && p.b <= 20 && (p.sym === '+' || p.sym === '−');
      const iconSym = hostMeta.symbol === 'wand' ? 'star' : hostMeta.symbol;

      const leftVisual = showIcons
        ? window.TP.renderCountIcons(p.a, { bw, symbol: iconSym, size: p.a <= 5 ? 20 : (p.a <= 10 ? 16 : 13), gap: 2, color: hostMeta.color, stroke: hostMeta.stroke })
        : '';
      const rightVisual = showIcons
        ? window.TP.renderCountIcons(p.b, { bw, symbol: iconSym, size: p.b <= 5 ? 20 : (p.b <= 10 ? 16 : 13), gap: 2, color: hostMeta.accent, stroke: hostMeta.stroke })
        : '';

      const ansHtml = window.TP.renderAnswerTraceBoxes(p.ans, {
        level,
        hideAnswer: !!cfg.hideAnswers,
        size: String(p.ans).length <= 2 ? 96 : (String(p.ans).length === 3 ? 84 : 70),
        bw,
        accentColor: accent
      });

      return `
        <div class="math-card">
          <div class="math-index">${idx + 1}</div>
          <div class="math-host">${window.TP.renderCharacter(hostId, { height: 82, bw, showName: false })}</div>
          <div class="math-expr">
            <div class="math-term">
              ${leftVisual ? `<div class="math-vis">${leftVisual}</div>` : ''}
              <span class="math-num">${p.a}</span>
            </div>
            <span class="math-op">${p.sym}</span>
            <div class="math-term">
              ${rightVisual ? `<div class="math-vis">${rightVisual}</div>` : ''}
              <span class="math-num">${p.b}</span>
            </div>
            <span class="math-op">=</span>
          </div>
          <div class="math-ans-wrap">${ansHtml}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '③ 연산 놀이',
      title: opts.title || '티니핑 하트 모으기 연산 놀이',
      subtitle: opts.subtitle || '하트와 별을 세어 답을 생각해 보고, 오른쪽 큰 칸에 숫자를 써 봐요.',
      cheer: opts.cheer || '하나씩 세어 보니 참 쉽네!',
      pageLabel: opts.pageLabel || '연산 놀이',
      bodyClass: 'body-math'
    }, `<div class="math-list">${cardsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 4: HANGUL TRACING (한글 따라 쓰기 — 티니핑 이름 + 프리셋 + 직접 입력)
     ======================================================================== */
  const HANGUL_PRESETS = {
    'name-tp': {
      title: '내 이름과 티니핑 한글 따라 쓰기',
      words: (name, cfg) => {
        const buddy = mainName(cfg);
        return name ? [name, buddy, '티니핑', '하트'] : [buddy, '티니핑', '하트', '반짝'];
      },
      chars: (cfg) => [mainId(cfg), 'raraping', 'joaping', 'bitnaping']
    },
    'tp-group-1': {
      title: '티니핑 친구 이름 쓰기 1 (하츄핑~방글핑)',
      words: () => ['하츄핑', '라라핑', '차차핑', '조아핑', '방글핑'],
      chars: () => ['hachuping', 'raraping', 'chachaping', 'joaping', 'bangleping']
    },
    'tp-group-2': {
      title: '티니핑 친구 이름 쓰기 2 (믿어핑~샤샤핑)',
      words: () => ['믿어핑', '행운핑', '꾸래핑', '나나핑', '샤샤핑'],
      chars: () => ['mideoping', 'haengunping', 'kkuraeping', 'nanaping', 'shashaping']
    },
    'tp-group-3': {
      title: '티니핑 친구 이름 쓰기 3 (포실핑~빤짝핑)',
      words: () => ['포실핑', '말랑핑', '빛나핑', '초롱핑', '빤짝핑'],
      chars: () => ['posilping', 'mallangping', 'bitnaping', 'chorongping', 'ppanjjakping']
    },
    'korean-numbers': {
      title: '한글 숫자 따라 쓰기 (하나~다섯)',
      words: () => ['하나', '둘', '셋', '넷', '다섯'],
      chars: () => ['hachuping', 'raraping', 'chachaping', 'joaping', 'bangleping']
    },
    'korean-numbers-2': {
      title: '한글 숫자 따라 쓰기 (여섯~열)',
      words: () => ['여섯', '일곱', '여덟', '아홉', '열'],
      chars: () => ['mideoping', 'haengunping', 'kkuraeping', 'nanaping', 'shashaping']
    },
    'easy-words': {
      title: '재미있는 한글 낱말 따라 쓰기',
      words: () => ['하트', '왕관', '리본', '보석', '별빛'],
      chars: () => ['hachuping', 'kkuraeping', 'joaping', 'haengunping', 'bitnaping']
    },
    'jamo-consonants': {
      title: '기초 한글 자음 따라 쓰기 (ㄱ~ㅁ)',
      words: () => ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ']
    },
    'jamo-consonants-2': {
      title: '기초 한글 자음 따라 쓰기 (ㅂ~ㅎ)',
      words: () => ['ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅎ']
    },
    'jamo-vowels': {
      title: '기초 한글 모음 따라 쓰기 (ㅏ~ㅣ)',
      words: () => ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ']
    }
  };

  function renderHangulPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    let words = opts.words;
    let title = opts.title;
    let rowChars = opts.chars;

    if (!words || !words.length) {
      const preset = HANGUL_PRESETS[opts.preset || 'name-tp'] || HANGUL_PRESETS['name-tp'];
      words = preset.words(childOf(cfg), cfg);
      title = title || preset.title;
      rowChars = rowChars || (preset.chars ? preset.chars(cfg) : null);
    }

    const cleanWords = words.map((w) => String(w).trim()).filter(Boolean).slice(0, 5);
    const fallbackChars = [mainId(cfg), ...window.TP.CHARACTER_IDS.filter((id) => id !== mainId(cfg))];
    // 낱말은 4글자까지. 보기 1번 + 따라 쓰기: 1글자 4번, 2글자 2번, 3·4글자 1번
    const wordChars = cleanWords.map((w) => Array.from(w).slice(0, 4));

    const rowsHtml = wordChars.map((chars, idx) => {
      // Match Teenieping character automatically if word equals a character name!
      const rawWord = cleanWords[idx];
      const matched = window.TP.CHARACTER_LIST.find((c) => c.nameKo === rawWord);
      const cid = matched ? matched.id : ((rowChars && rowChars[idx]) || fallbackChars[idx % fallbackChars.length]);
      const meta = window.TP.CHARACTER_META[window.TP.resolveCharId(cid)];
      const accent = bw ? '#1E293B' : (meta ? meta.stroke : '#BE185D');

      const four = chars.length === 4;
      const single = chars.length === 1;
      const boxSize = single ? BOX : four ? 68 : 88;
      const buddy = window.TP.renderCharacter(cid, { height: four ? 76 : 90, bw, showName: false });
      const totalReps = single ? 4 : chars.length >= 3 ? 1 : 2;

      const modelGroup = chars.map((ch) =>
        window.TP.renderFontTraceBox(ch, { level, size: boxSize, bw, isModel: true, accentColor: accent })
      ).join('');

      const traceGroups = [];
      for (let r = 0; r < totalReps; r++) {
        const isLastRep = r === totalReps - 1;
        const grp = chars.map((ch, ci) =>
          window.TP.renderFontTraceBox(ch, {
            level, size: boxSize, bw, accentColor: accent,
            isBlankChallenge: level === 3 && isLastRep && (single || ci === chars.length - 1)
          })
        ).join('');
        traceGroups.push(single ? grp : `<div class="word-group">${grp}</div>`);
      }
      const groups = single
        ? `<div class="word-group word-model-group">${modelGroup}</div><div class="word-group">${traceGroups.join('')}</div>`
        : `<div class="word-group word-model-group">${modelGroup}</div>${traceGroups.join('')}`;

      return `
        <div class="word-row ${four ? 'word-row-3' : ''}">
          <div class="word-buddy">${buddy}</div>
          <div class="word-groups-wrap">${groups}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '④ 한글 따라 쓰기',
      title: title || '재미있는 티니핑 한글 따라 쓰기',
      subtitle: '왼쪽 글자를 소리 내어 읽고, 오른쪽 칸에 따라 써 봐요.',
      cheer: '또박또박 써 보자.',
      pageLabel: opts.pageLabel || '한글 쓰기',
      bodyClass: 'body-words'
    }, `<div class="word-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 4B: 한글 자음·모음 획순 따라 쓰기 & 글자 만들기
     ======================================================================== */
  const JAMO_WORDS = {
    'ㄱ': '기차', 'ㄴ': '나비', 'ㄷ': '다리', 'ㄹ': '라라핑', 'ㅁ': '모자',
    'ㅂ': '반짝', 'ㅅ': '사과', 'ㅇ': '우유', 'ㅈ': '조아핑', 'ㅎ': '하츄핑',
    'ㅏ': '아기', 'ㅓ': '거미', 'ㅗ': '오이', 'ㅜ': '우산', 'ㅣ': '이마',
    'ㅊ': '차차핑', 'ㅋ': '키위', 'ㅌ': '티니핑', 'ㅍ': '포실핑',
    'ㅑ': '야구', 'ㅕ': '여우', 'ㅛ': '요리', 'ㅠ': '유리', 'ㅡ': '그네'
  };

  function renderJamoTracePage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const letters = opts.letters || ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'];
    const accent = bw ? '#1E293B' : (mainMeta(cfg) ? mainMeta(cfg).stroke : '#BE185D');

    const rowsHtml = letters.map((ch) => {
      const word = JAMO_WORDS[ch] || '';
      const wordHtml = word ? `<div class="jamo-word"><span class="jamo-word-text">${esc(word)}</span></div>` : '';
      const modelBox = window.TP.renderVectorTraceBox(ch, { level, size: BOX, bw, isModel: true, accentColor: accent });
      const traceBoxes = [0, 1, 2, 3].map((i) =>
        window.TP.renderVectorTraceBox(ch, {
          level, size: BOX, bw, accentColor: accent,
          isBlankChallenge: level === 3 && i === 3
        })
      ).join('');
      return `
        <div class="trace-row">
          <div class="trace-row-buddy jamo-buddy">${wordHtml}</div>
          <div class="trace-row-boxes">${modelBox}${traceBoxes}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '④ 한글 따라 쓰기',
      title: opts.title || `한글 ${letters.join(' ')} 따라 쓰기`,
      subtitle: '빨간 점 1번부터 화살표 방향으로 써요. 왼쪽 낱말을 함께 읽어 주세요.',
      cheer: '1번부터 차근차근 써 보자.',
      pageLabel: opts.pageLabel || '자음·모음',
      bodyClass: 'body-trace-rows'
    }, `<div class="trace-rows-stack">${rowsHtml}</div>`);
  }

  function renderSyllableBuildPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    const rows = opts.rows || [['ㄱ', 'ㅏ', '가'], ['ㄴ', 'ㅏ', '나'], ['ㄷ', 'ㅏ', '다'], ['ㄹ', 'ㅏ', '라'], ['ㅁ', 'ㅏ', '마']];
    const accent = bw ? '#1E293B' : (mainMeta(cfg) ? mainMeta(cfg).stroke : '#BE185D');

    const rowsHtml = rows.map(([c, v, syl]) => `
      <div class="trace-row syll-row">
        <div class="syll-parts">
          ${window.TP.renderVectorTraceBox(c, { level, size: 74, bw, isModel: true, accentColor: '#3A4A40' })}
          <span class="syll-op">+</span>
          ${window.TP.renderVectorTraceBox(v, { level, size: 74, bw, isModel: true, accentColor: '#3A4A40' })}
          <span class="syll-op">=</span>
        </div>
        <div class="trace-row-boxes">
          ${window.TP.renderFontTraceBox(syl, { level, size: 96, bw, isModel: true, accentColor: accent })}
          ${[0, 1].map((i) => window.TP.renderFontTraceBox(syl, { level, size: 96, bw, accentColor: accent, isBlankChallenge: level === 3 && i === 1 })).join('')}
        </div>
      </div>`).join('');

    return wrapPage(cfg, {
      moduleTag: '④ 한글 따라 쓰기',
      title: opts.title || '자음과 모음이 만나면 글자가 돼요',
      subtitle: '자음과 모음을 손가락으로 짚으며 소리를 합쳐 읽고, 만든 글자를 따라 써요.',
      cheer: '그, 아, 가!',
      pageLabel: opts.pageLabel || '글자 만들기',
      bodyClass: 'body-trace-rows'
    }, `<div class="trace-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     MODULE 5: ENGLISH & ALPHABET TRACING (티니핑 테마 영어 단어 + 알파벳)
     ======================================================================== */
  const ENGLISH_PRESETS = {
    'tp-magic': {
      title: '티니핑 마법 영어 (HEART · PINK · STAR)',
      items: [
        { word: 'HEART', char: 'hachuping' },
        { word: 'PINK', char: 'bangleping' },
        { word: 'STAR', char: 'bitnaping' },
        { word: 'CROWN', char: 'kkuraeping' },
        { word: 'MAGIC', char: 'chorongping' }
      ]
    },
    'tp-feelings': {
      title: '티니핑 기분 영어 (SMILE · HAPPY · WISH)',
      items: [
        { word: 'SMILE', char: 'bangleping' },
        { word: 'HAPPY', char: 'shashaping' },
        { word: 'LUCKY', char: 'haengunping' },
        { word: 'SWEET', char: 'mallangping' },
        { word: 'WISH', char: 'chorongping' }
      ]
    },
    'num-1-5': {
      title: '영어 숫자 쓰기 (ONE ~ FIVE)',
      items: [
        { word: 'ONE', char: 'hachuping' },
        { word: 'TWO', char: 'raraping' },
        { word: 'THREE', char: 'chachaping' },
        { word: 'FOUR', char: 'joaping' },
        { word: 'FIVE', char: 'bangleping' }
      ]
    },
    'num-6-10': {
      title: '영어 숫자 쓰기 (SIX ~ TEN)',
      items: [
        { word: 'SIX', char: 'mideoping' },
        { word: 'SEVEN', char: 'haengunping' },
        { word: 'EIGHT', char: 'kkuraeping' },
        { word: 'NINE', char: 'nanaping' },
        { word: 'TEN', char: 'bitnaping' }
      ]
    },
    'alpha-straight': {
      title: '곧은 선 알파벳 쓰기 (E · F · H · L · T)',
      items: ['E', 'F', 'H', 'L', 'T'].map((w, i) => ({ word: w, char: window.TP.CHARACTER_IDS[i] }))
    },
    'alpha-1': {
      title: '알파벳 대문자 따라 쓰기 (A ~ E)',
      items: ['A', 'B', 'C', 'D', 'E'].map((w, i) => ({ word: w, char: window.TP.CHARACTER_IDS[i] }))
    },
    'alpha-2': {
      title: '알파벳 대문자 따라 쓰기 (F ~ J)',
      items: ['F', 'G', 'H', 'I', 'J'].map((w, i) => ({ word: w, char: window.TP.CHARACTER_IDS[i + 5] }))
    }
  };

  function renderEnglishPage(cfg, opts = {}) {
    const bw = !!cfg.bw;
    const level = cfg.level || 1;
    let items = opts.items;
    let title = opts.title;

    if (opts.words && opts.words.length) {
      items = opts.words
        .map((w, i) => ({ word: String(w).trim().toUpperCase().slice(0, 7), char: window.TP.CHARACTER_IDS[i % window.TP.CHARACTER_IDS.length] }))
        .filter((x) => x.word);
    } else if (!items) {
      const preset = ENGLISH_PRESETS[opts.preset || 'tp-magic'] || ENGLISH_PRESETS['tp-magic'];
      items = preset.items;
      title = title || preset.title;
    }

    const cleanItems = items.slice(0, 5);

    const rowsHtml = cleanItems.map((it) => {
      const word = String(it.word);
      const chars = Array.from(word);
      const charId = window.TP.resolveCharId(it.char);
      const meta = window.TP.CHARACTER_META[charId];
      const accent = bw ? '#1E293B' : meta.stroke;
      const buddy = window.TP.renderCharacter(charId, { height: 88, bw, showName: false });

      if (chars.length === 1) {
        const modelBox = window.TP.renderVectorTraceBox(chars[0], { level, size: BOX, bw, isModel: true, accentColor: accent });
        const boxes = [0, 1, 2, 3].map((i) =>
          window.TP.renderVectorTraceBox(chars[0], {
            level, size: BOX, bw, accentColor: accent,
            isBlankChallenge: level === 3 && i === 3
          })
        ).join('');
        return `
          <div class="word-row">
            <div class="word-buddy">${buddy}</div>
            <div class="word-groups-wrap">${modelBox}${boxes}</div>
          </div>
        `;
      }

      const traceWidth = chars.length > 7 ? 424 : 460;
      const boxSize = Math.min(BOX, Math.floor(traceWidth / chars.length) - 6);
      const traceBoxes = chars.map((ch, idx) =>
        window.TP.renderVectorTraceBox(ch, {
          level, size: boxSize, bw, accentColor: accent,
          isBlankChallenge: level === 3 && idx === chars.length - 1
        })
      ).join('');

      return `
        <div class="word-row english-word-row">
          <div class="word-buddy">${buddy}</div>
          <div class="eng-model-pill" style="border-color: ${accent}; color: ${accent};">${esc(word)}</div>
          <div class="word-groups-wrap">${traceBoxes}</div>
        </div>
      `;
    }).join('');

    return wrapPage(cfg, {
      moduleTag: '⑤ 영어 따라 쓰기',
      title: title || '티니핑 알파벳·영어 따라 쓰기',
      subtitle: '영어로 소리 내어 읽고, 빨간 점에서 화살표 따라 써 봐요.',
      cheer: opts.cheer || '영어로 읽고 써 보자.',
      pageLabel: opts.pageLabel || '영어 쓰기',
      bodyClass: 'body-words'
    }, `<div class="word-rows-stack">${rowsHtml}</div>`);
  }

  /* ========================================================================
     PATTERN GENERATORS (티니핑 캐릭터 규칙 & 숫자 규칙)
     ======================================================================== */
  function generateCharPatterns(opts = {}) {
    const rng = createRng(opts.seed || 19);
    const ids = window.TP.CHARACTER_IDS;
    const count = opts.count || 4;
    const kinds = ['ab', 'aab', 'abb', 'abc'];
    const out = [];
    const pick = () => ids[Math.floor(rng() * ids.length)];

    for (let i = 0; i < count; i++) {
      const a = pick();
      let b = pick();
      while (b === a) b = pick();
      let c = pick();
      while (c === a || c === b) c = pick();

      const kind = kinds[(i + Math.floor(rng() * kinds.length)) % kinds.length];
      let seq, ans, distractor;
      if (kind === 'ab') { seq = [a, b, a, b]; ans = a; distractor = b; }
      else if (kind === 'aab') { seq = [a, a, b, a, a]; ans = b; distractor = a; }
      else if (kind === 'abb') { seq = [a, b, b, a, b]; ans = b; distractor = a; }
      else { seq = [a, b, c, a, b]; ans = c; distractor = a; }

      const choices = rng() < 0.5 ? [ans, distractor] : [distractor, ans];
      out.push({ kind: 'char', seq, ans, choices });
    }
    return out;
  }

  function generatePatterns(opts = {}) {
    const rng = createRng(opts.seed || 7);
    const max = opts.max || 10;
    const count = opts.count || 4;
    const pick = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
    const kinds = ['ab', 'up', 'abb', 'down', 'aab', 'abc', 'up2'];
    const out = [];
    const seen = new Set();
    let guard = 0;
    while (out.length < count && guard < 200) {
      guard += 1;
      const kind = kinds[(out.length + pick(0, kinds.length - 1)) % kinds.length];
      let seq, ans;
      if (kind === 'ab') { const a = pick(1, max); let b = pick(1, max); if (b === a) b = (a % max) + 1; seq = [a, b, a, b]; ans = a; }
      else if (kind === 'abb') { const a = pick(1, max); let b = pick(1, max); if (b === a) b = (a % max) + 1; seq = [a, b, b, a, b]; ans = b; }
      else if (kind === 'aab') { const a = pick(1, max); let b = pick(1, max); if (b === a) b = (a % max) + 1; seq = [a, a, b, a, a]; ans = b; }
      else if (kind === 'abc') { const a = pick(1, max - 2); seq = [a, a + 1, a + 2, a, a + 1]; ans = a + 2; }
      else if (kind === 'up') { const a = pick(1, max - 4); seq = [a, a + 1, a + 2, a + 3]; ans = a + 4; }
      else if (kind === 'up2') { const st = max > 10 ? pick(2, 3) : 2; const a = pick(1, Math.max(1, max - st * 4)); seq = [a, a + st, a + st * 2, a + st * 3]; ans = a + st * 4; }
      else { const st = pick(1, 2); const a = pick(1 + st * 4, max); seq = [a, a - st, a - st * 2, a - st * 3]; ans = a - st * 4; }
      if (ans < 1 || ans > max) continue;
      const key = seq.join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ kind: 'num', seq, ans });
    }
    return out;
  }

  /* ========================================================================
     ANSWER KEY PAGE (부모님용 정답지)
     ======================================================================== */
  function renderAnswerKeyPage(cfg, entries, opts = {}) {
    const circled = '①②③④⑤⑥⑦⑧';
    const rows = entries.map((e) => `
      <div class="ak-row">
        <span class="ak-page">${esc(e.page)}</span>
        <span class="ak-title">${esc(e.title)}</span>
        <span class="ak-ans">${e.answers.map((a, i) => `<span>${circled[i] || i + 1} <b>${esc(a)}</b></span>`).join('')}</span>
      </div>`).join('');

    return wrapPage(cfg, {
      moduleTag: '',
      title: opts.title || '부모님용 정답',
      subtitle: `이 장은 부모님용이에요. ${childOf(cfg) ? josa(childOf(cfg), '이가/가') : '아이가'} 다 푼 뒤에 함께 맞춰 보세요.`,
      cheer: '오늘도 잘했어!',
      pageLabel: opts.pageLabel || '정답',
      bodyClass: 'body-answer-key'
    }, `<div class="ak-list">${rows || '<p class="ak-empty">이번 묶음에는 정답이 있는 장이 없어요.</p>'}</div>`);
  }

  window.TP.HANGUL_PRESETS = HANGUL_PRESETS;
  window.TP.ENGLISH_PRESETS = ENGLISH_PRESETS;
  window.TP.renderCoverPage = renderCoverPage;
  window.TP.renderStickerPage = renderStickerPage;
  window.TP.renderLineTracingPage = renderLineTracingPage;
  window.TP.renderMazePage = renderMazePage;
  window.TP.renderDecorPage = renderDecorPage;
  window.TP.renderShapeDrawPage = renderShapeDrawPage;
  window.TP.renderMatchPage = renderMatchPage;
  window.TP.renderPatternDrawPage = renderPatternDrawPage;
  window.TP.renderNumberTracePage = renderNumberTracePage;
  window.TP.renderMathPuzzlePage = renderMathPuzzlePage;
  window.TP.renderHangulPage = renderHangulPage;
  window.TP.renderJamoTracePage = renderJamoTracePage;
  window.TP.renderSyllableBuildPage = renderSyllableBuildPage;
  window.TP.renderEnglishPage = renderEnglishPage;
  window.TP.generateCharPatterns = generateCharPatterns;
  window.TP.generatePatterns = generatePatterns;
  window.TP.renderAnswerKeyPage = renderAnswerKeyPage;
})();
