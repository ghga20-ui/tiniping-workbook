/* ==========================================================================
   Teenieping Workbook Local Generator UI Controller + URL Print Parameter Support
   ========================================================================== */
(function () {
  const state = {
    view: 'workbook', // 'workbook' | 'custom'
    childName: '',
    level: 1,         // 1 | 2 | 3
    bw: false,
    mainChar: 'hachuping',
    hideAnswers: true,
    wb: {
      counts: null,
      order: null,
      round: 1,
      bump: {},
      levels: {},
      edits: {},
      progressive: false,
      week: 0,
      answerKey: false,
      patternMode: 'fixed', // 'fixed' | 'char' | 'new10' | 'new20'
      patternMax: 10,
      patternNew: false,
      lastPrinted: null,
      decorChar: 'hachuping',
      math: 'fixed',
      tpNameGroup: 'tp-group-1',
      hangulWords: '',
      englishWords: ''
    },
    seed: 404,
    // Custom sheet options
    module: 'decor',
    lineStyle: 'mixed',
    decorChar: 'hachuping',
    shapeSet: 'magic',
    matchMode: 'same',
    patternKind: 'char',
    numberSet: '1-5',
    mathOp: 'add',
    mathRange: '10',
    hangulPreset: 'tp-group-1',
    hangulCustom: '',
    englishPreset: 'tp-magic',
    englishCustom: ''
  };

  function parseCharId(value) {
    return window.TP.resolveCharId(value);
  }

  function charOptions(selected) {
    return window.TP.CHARACTER_LIST.map((c) =>
      `<option value="${c.id}" ${selected === c.id ? 'selected' : ''}>${c.nameKo} (${c.season}기 · ${c.propLabel})</option>`
    ).join('');
  }

  function syncThemeColor() {
    const meta = window.TP.CHARACTER_META[parseCharId(state.mainChar)];
    if (!meta) return;
    const root = document.documentElement;
    root.style.setProperty('--tp-primary', meta.color);
    root.style.setProperty('--tp-dark', meta.stroke);
    root.style.setProperty('--tp-soft', meta.soft);
    root.style.setProperty('--tp-accent', meta.accent);
  }

  // ---------------- 설정 기억 · 구성 저장 (티니핑 전용 키) ----------------
  const STORE_KEY = 'tpw.settings.v1';
  const PRESET_KEY = 'tpw.presets.v1';
  const isPrintMode = () => new URLSearchParams(window.location.search).has('print');
  const readJson = (key, fallback) => {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fallback : v; } catch (e) { return fallback; }
  };
  const writeJson = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } };
  const snapshot = () => JSON.parse(JSON.stringify(state));
  function applySnapshot(snap) {
    if (!snap || typeof snap !== 'object') return;
    const wb = Object.assign({}, state.wb, snap.wb || {});
    Object.assign(state, snap);
    state.wb = wb;
    state.mainChar = parseCharId(state.mainChar);
    state.decorChar = parseCharId(state.decorChar);
    state.wb.decorChar = parseCharId(state.wb.decorChar);
  }
  function loadSettings() { applySnapshot(readJson(STORE_KEY, null)); }
  function saveSettings() { if (!isPrintMode()) writeJson(STORE_KEY, snapshot()); }

  function parseQueryParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('print') === 'workbook') {
      document.body.classList.add('print-only');
      state.view = 'workbook';
    } else if (params.get('print') === 'custom') {
      document.body.classList.add('print-only');
      state.view = 'custom';
    }
    if (params.get('mode') === 'bw') state.bw = true;
    if (params.get('mode') === 'color') state.bw = false;
    if (params.get('answers') === 'trace') state.hideAnswers = false;
    if (params.get('answers') === 'blank') state.hideAnswers = true;
    if (params.get('level')) state.level = Math.max(1, Math.min(3, parseInt(params.get('level'), 10) || 1));
    if (params.get('name')) state.childName = params.get('name');
    if (params.get('seed')) state.seed = parseInt(params.get('seed'), 10) || 404;
    if (params.get('module')) state.module = params.get('module');
    if (params.has('decor')) state.decorChar = parseCharId(params.get('decor'));
    if (params.get('counts')) {
      state.wb.counts = {};
      params.get('counts').split(',').forEach((kv) => {
        const [k, v] = kv.split(':');
        if (k && v !== undefined) state.wb.counts[k.trim()] = parseInt(v, 10) || 0;
      });
    }
    if (params.get('order')) state.wb.order = params.get('order').split(',').map((k) => k.trim()).filter(Boolean);
    if (params.has('main')) {
      state.mainChar = parseCharId(params.get('main'));
      if (!params.has('wbDecor')) state.wb.decorChar = state.mainChar;
    }
    if (params.has('wbDecor')) state.wb.decorChar = parseCharId(params.get('wbDecor'));
    if (params.get('wbMath')) state.wb.math = params.get('wbMath');
    if (params.get('wbTpName')) state.wb.tpNameGroup = params.get('wbTpName');
    if (params.get('wbHangul')) state.wb.hangulWords = params.get('wbHangul');
    if (params.get('wbEnglish')) state.wb.englishWords = params.get('wbEnglish');
    if (params.get('round')) state.wb.round = Math.max(1, parseInt(params.get('round'), 10) || 1);
    if (params.get('week')) state.wb.week = [5, 7].includes(parseInt(params.get('week'), 10)) ? parseInt(params.get('week'), 10) : 0;
    if (params.has('progressive')) state.wb.progressive = params.get('progressive') !== '0';
    if (params.has('answerKey')) state.wb.answerKey = params.get('answerKey') !== '0';
    if (params.get('patternMax')) state.wb.patternMax = parseInt(params.get('patternMax'), 10) === 20 ? 20 : 10;
    if (params.has('patternNew')) state.wb.patternNew = params.get('patternNew') !== '0';
    if (params.get('levels')) {
      state.wb.levels = {};
      params.get('levels').split(',').forEach((kv) => {
        const [k, v] = kv.split(':');
        const n = parseInt(v, 10);
        if (k && n >= 1 && n <= 3) state.wb.levels[k.trim()] = n;
      });
    }
  }

  function renderSubOptions() {
    const container = document.getElementById('module-sub-options');
    const m = state.module;
    let html = '';

    if (m === 'line') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-line-style">선 종류</label>
          <select id="sub-line-style" class="control-select">
            <option value="mixed" ${state.lineStyle === 'mixed' ? 'selected' : ''}>골고루 (곧은 선·파도·지그재그·계단)</option>
            <option value="straight" ${state.lineStyle === 'straight' ? 'selected' : ''}>곧은 선 집중 연습</option>
            <option value="waves" ${state.lineStyle === 'waves' ? 'selected' : ''}>파도·리본 선 집중 연습</option>
            <option value="angles" ${state.lineStyle === 'angles' ? 'selected' : ''}>지그재그·성벽 집중 연습</option>
          </select>
        </div>
      `;
    } else if (m === 'decor') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-decor-char">꾸밀 티니핑 친구</label>
          <select id="sub-decor-char" class="control-select">
            ${charOptions(state.decorChar)}
          </select>
        </div>
      `;
    } else if (m === 'shape') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-shape-set">도형 세트</label>
          <select id="sub-shape-set" class="control-select">
            <option value="magic" ${state.shapeSet === 'magic' ? 'selected' : ''}>마법 도형 (하트 · 별 · 왕관 · 리본)</option>
            <option value="basic" ${state.shapeSet === 'basic' ? 'selected' : ''}>기초 도형 (동그라미 · 네모 · 세모 · 별)</option>
            <option value="jewel" ${state.shapeSet === 'jewel' ? 'selected' : ''}>보석 세트 (보석 · 마법봉 · 하트 · 왕관)</option>
          </select>
        </div>
      `;
    } else if (m === 'match') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-match-mode">짝짓기 방식</label>
          <select id="sub-match-mode" class="control-select">
            <option value="same" ${state.matchMode === 'same' ? 'selected' : ''}>똑같은 티니핑 친구 찾기</option>
            <option value="name" ${state.matchMode === 'name' ? 'selected' : ''}>티니핑과 이름 짝짓기</option>
            <option value="count" ${state.matchMode === 'count' ? 'selected' : ''}>하트 개수와 숫자 짝짓기</option>
            <option value="symbol" ${state.matchMode === 'symbol' ? 'selected' : ''}>티니핑과 마법 소품 짝짓기</option>
          </select>
        </div>
      `;
    } else if (m === 'pattern') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-pattern-kind">규칙 종류</label>
          <select id="sub-pattern-kind" class="control-select">
            <option value="char" ${state.patternKind === 'char' ? 'selected' : ''}>티니핑 친구 반복 규칙 (동그라미)</option>
            <option value="num10" ${state.patternKind === 'num10' ? 'selected' : ''}>숫자 규칙 찾기 (1~10)</option>
            <option value="num20" ${state.patternKind === 'num20' ? 'selected' : ''}>숫자 규칙 찾기 (1~20)</option>
          </select>
        </div>
      `;
    } else if (m === 'number') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-number-set">숫자 범위</label>
          <select id="sub-number-set" class="control-select">
            <option value="1-5" ${state.numberSet === '1-5' ? 'selected' : ''}>1, 2, 3, 4, 5</option>
            <option value="6-0" ${state.numberSet === '6-0' ? 'selected' : ''}>6, 7, 8, 9, 0</option>
            <option value="11-15" ${state.numberSet === '11-15' ? 'selected' : ''}>11~15</option>
            <option value="16-20" ${state.numberSet === '16-20' ? 'selected' : ''}>16~20</option>
            <option value="even" ${state.numberSet === 'even' ? 'selected' : ''}>짝수 (2, 4, 6, 8, 0)</option>
            <option value="odd" ${state.numberSet === 'odd' ? 'selected' : ''}>홀수 (1, 3, 5, 7, 9)</option>
          </select>
        </div>
      `;
    } else if (m === 'math') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-math-op">연산 종류</label>
          <select id="sub-math-op" class="control-select">
            <option value="add" ${state.mathOp === 'add' ? 'selected' : ''}>덧셈 (+)</option>
            <option value="sub" ${state.mathOp === 'sub' ? 'selected' : ''}>뺄셈 (−)</option>
            <option value="mul" ${state.mathOp === 'mul' ? 'selected' : ''}>곱셈 (×)</option>
            <option value="div" ${state.mathOp === 'div' ? 'selected' : ''}>나눗셈 (÷)</option>
            <option value="mix" ${state.mathOp === 'mix' ? 'selected' : ''}>여러 연산 섞기</option>
          </select>
        </div>
        <div class="control-group">
          <label class="control-label" for="sub-math-range">문제 난이도</label>
          <select id="sub-math-range" class="control-select">
            <option value="10" ${state.mathRange === '10' ? 'selected' : ''}>1~10 기초 (하트 세기)</option>
            <option value="20" ${state.mathRange === '20' ? 'selected' : ''}>1~20 기본 (추천)</option>
            <option value="2digit" ${state.mathRange === '2digit' ? 'selected' : ''}>두 자릿수·구구단 (심화)</option>
            <option value="3digit" ${state.mathRange === '3digit' ? 'selected' : ''}>세 자릿수 도전</option>
          </select>
        </div>
      `;
    } else if (m === 'hangul') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-hangul-preset">한글 낱말 묶음</label>
          <select id="sub-hangul-preset" class="control-select">
            <option value="tp-group-1" ${state.hangulPreset === 'tp-group-1' ? 'selected' : ''}>티니핑 이름 1 (하츄핑~방글핑)</option>
            <option value="tp-group-2" ${state.hangulPreset === 'tp-group-2' ? 'selected' : ''}>티니핑 이름 2 (믿어핑~샤샤핑)</option>
            <option value="tp-group-3" ${state.hangulPreset === 'tp-group-3' ? 'selected' : ''}>티니핑 이름 3 (포실핑~빤짝핑)</option>
            <option value="name-tp" ${state.hangulPreset === 'name-tp' ? 'selected' : ''}>아이 이름 + 티니핑·하트</option>
            <option value="easy-words" ${state.hangulPreset === 'easy-words' ? 'selected' : ''}>마법 낱말 (하트·왕관·리본·보석)</option>
            <option value="korean-numbers" ${state.hangulPreset === 'korean-numbers' ? 'selected' : ''}>한글 숫자 (하나~다섯)</option>
            <option value="korean-numbers-2" ${state.hangulPreset === 'korean-numbers-2' ? 'selected' : ''}>한글 숫자 (여섯~열)</option>
            <option value="jamo-consonants" ${state.hangulPreset === 'jamo-consonants' ? 'selected' : ''}>기초 자음 (ㄱ~ㅁ)</option>
            <option value="jamo-consonants-2" ${state.hangulPreset === 'jamo-consonants-2' ? 'selected' : ''}>기초 자음 (ㅂ~ㅎ)</option>
            <option value="jamo-vowels" ${state.hangulPreset === 'jamo-vowels' ? 'selected' : ''}>기초 모음 (ㅏ~ㅣ)</option>
          </select>
        </div>
        <div class="control-group">
          <label class="control-label" for="sub-hangul-custom">직접 낱말 입력</label>
          <textarea id="sub-hangul-custom" class="control-textarea" placeholder="비워 두면 위 묶음을 써요&#10;예: 하츄핑, 빛나핑, 아빠, 엄마, 하트">${state.hangulCustom}</textarea>
          <p class="control-hint">낱말은 4글자까지, 쉼표나 줄바꿈으로 나눠 5개까지 써요.</p>
        </div>
      `;
    } else if (m === 'english') {
      html = `
        <div class="control-group">
          <label class="control-label" for="sub-eng-preset">영어 단어 묶음</label>
          <select id="sub-eng-preset" class="control-select">
            <option value="tp-magic" ${state.englishPreset === 'tp-magic' ? 'selected' : ''}>HEART · PINK · STAR · CROWN</option>
            <option value="tp-feelings" ${state.englishPreset === 'tp-feelings' ? 'selected' : ''}>SMILE · HAPPY · LUCKY · WISH</option>
            <option value="num-1-5" ${state.englishPreset === 'num-1-5' ? 'selected' : ''}>ONE ~ FIVE</option>
            <option value="num-6-10" ${state.englishPreset === 'num-6-10' ? 'selected' : ''}>SIX ~ TEN</option>
            <option value="alpha-straight" ${state.englishPreset === 'alpha-straight' ? 'selected' : ''}>곧은 선 알파벳 (E·F·H·L·T)</option>
            <option value="alpha-1" ${state.englishPreset === 'alpha-1' ? 'selected' : ''}>대문자 A ~ E</option>
            <option value="alpha-2" ${state.englishPreset === 'alpha-2' ? 'selected' : ''}>대문자 F ~ J</option>
          </select>
        </div>
        <div class="control-group">
          <label class="control-label" for="sub-eng-custom">직접 영어 단어 입력</label>
          <textarea id="sub-eng-custom" class="control-textarea" placeholder="비워 두면 위 묶음을 써요&#10;예: HEART, PINK, STAR, LOVE, ROMI">${state.englishCustom}</textarea>
          <p class="control-hint">쉼표나 줄바꿈으로 나눠 5개까지 써요.</p>
        </div>
      `;
    } else {
      html = `<p class="control-hint">아래 '새 문제 뽑기'를 누르면 다른 문제로 바뀌어요.</p>`;
    }

    container.innerHTML = html;

    const bind = (id, key, transform) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        state[key] = transform ? transform(el.value) : el.value;
        renderPreview();
      });
    };
    bind('sub-line-style', 'lineStyle');
    bind('sub-decor-char', 'decorChar', parseCharId);
    bind('sub-shape-set', 'shapeSet');
    bind('sub-match-mode', 'matchMode');
    bind('sub-pattern-kind', 'patternKind');
    bind('sub-number-set', 'numberSet');
    bind('sub-math-op', 'mathOp');
    bind('sub-math-range', 'mathRange');
    bind('sub-hangul-preset', 'hangulPreset');
    bind('sub-hangul-custom', 'hangulCustom');
    bind('sub-eng-preset', 'englishPreset');
    bind('sub-eng-custom', 'englishCustom');
  }

  function renderCustomSheet(cfg) {
    const TP = window.TP;
    const m = state.module;

    if (m === 'line') {
      const trackSets = {
        mixed: [
          { left: 'hachuping', right: 'raraping', type: 'straight' },
          { left: 'chachaping', right: 'joaping', type: 'gentle-wave' },
          { left: 'bangleping', right: 'mideoping', type: 'big-bumps' },
          { left: 'haengunping', right: 'kkuraeping', type: 'zigzag' },
          { left: 'bitnaping', right: 'chorongping', type: 'stairs' }
        ],
        straight: [
          { left: 'hachuping', right: 'raraping', type: 'straight' },
          { left: 'chachaping', right: 'joaping', type: 'straight' },
          { left: 'bangleping', right: 'mideoping', type: 'straight' },
          { left: 'shashaping', right: 'posilping', type: 'straight' },
          { left: 'bitnaping', right: 'ppanjjakping', type: 'straight' }
        ],
        waves: [
          { left: 'hachuping', right: 'joaping', type: 'gentle-wave' },
          { left: 'bangleping', right: 'shashaping', type: 'big-bumps' },
          { left: 'posilping', right: 'mallangping', type: 'loops' },
          { left: 'haengunping', right: 'chorongping', type: 'gentle-wave' },
          { left: 'bitnaping', right: 'ppanjjakping', type: 'big-bumps' }
        ],
        angles: [
          { left: 'hachuping', right: 'kkuraeping', type: 'zigzag' },
          { left: 'nanaping', right: 'mideoping', type: 'stairs' },
          { left: 'raraping', right: 'bitnaping', type: 'castle' },
          { left: 'chachaping', right: 'chorongping', type: 'zigzag' },
          { left: 'haengunping', right: 'ppanjjakping', type: 'castle' }
        ]
      };
      return TP.renderLineTracingPage(cfg, {
        tracks: trackSets[state.lineStyle] || trackSets.mixed,
        pageLabel: '맞춤 선 긋기'
      });
    }
    if (m === 'maze') {
      return TP.renderMazePage(cfg, { seed: state.seed, pageLabel: '맞춤 미로' });
    }
    if (m === 'decor') {
      return TP.renderDecorPage(cfg, { targetId: state.decorChar, pageLabel: '맞춤 꾸미기' });
    }
    if (m === 'shape') {
      const items = state.shapeSet === 'basic'
        ? [{ shape: 'circle', char: 'posilping' }, { shape: 'square', char: 'mideoping' }, { shape: 'triangle', char: 'chachaping' }, { shape: 'star', char: 'raraping' }]
        : (state.shapeSet === 'jewel'
            ? [{ shape: 'diamond', char: 'haengunping' }, { shape: 'wand', char: 'chorongping' }, { shape: 'heart', char: 'shashaping' }, { shape: 'crown', char: 'nanaping' }]
            : [{ shape: 'heart', char: 'hachuping' }, { shape: 'star', char: 'bitnaping' }, { shape: 'crown', char: 'kkuraeping' }, { shape: 'ribbon', char: 'joaping' }]);
      return TP.renderShapeDrawPage(cfg, { items, pageLabel: '맞춤 도형' });
    }
    if (m === 'match') {
      const rng = TP.createRng(state.seed);
      const shuffled = TP.CHARACTER_IDS.slice().sort(() => rng() - 0.5).slice(0, 4);
      const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => rng() - 0.5).slice(0, 4);
      return TP.renderMatchPage(cfg, { mode: state.matchMode, chars: shuffled, nums, seed: state.seed, pageLabel: '맞춤 짝짓기' });
    }
    if (m === 'pattern') {
      if (state.patternKind === 'char') {
        return TP.renderPatternDrawPage(cfg, {
          patterns: TP.generateCharPatterns({ seed: state.seed }),
          pageLabel: '맞춤 규칙'
        });
      }
      const max = state.patternKind === 'num20' ? 20 : 10;
      return TP.renderPatternDrawPage(cfg, {
        title: `규칙 찾기 (1~${max})`,
        patterns: TP.generatePatterns({ seed: state.seed, max }),
        pageLabel: '맞춤 규칙'
      });
    }
    if (m === 'number') {
      const sets = {
        '1-5': [1, 2, 3, 4, 5],
        '6-0': [6, 7, 8, 9, 0],
        '11-15': [11, 12, 13, 14, 15],
        '16-20': [16, 17, 18, 19, 20],
        even: [2, 4, 6, 8, 0],
        odd: [1, 3, 5, 7, 9]
      };
      return TP.renderNumberTracePage(cfg, { digits: sets[state.numberSet] || sets['1-5'], pageLabel: '맞춤 숫자' });
    }
    if (m === 'math') {
      const opNames = { add: '덧셈', sub: '뺄셈', mul: '곱셈', div: '나눗셈', mix: '여러 연산' };
      const rangeNames = { '10': '1~10', '20': '1~20', '2digit': '두 자릿수', '3digit': '세 자릿수 도전' };
      return TP.renderMathPuzzlePage(cfg, {
        op: state.mathOp,
        range: state.mathRange,
        seed: state.seed,
        title: `티니핑 ${opNames[state.mathOp]} 놀이 (${rangeNames[state.mathRange]})`,
        pageLabel: '맞춤 연산'
      });
    }
    if (m === 'hangul') {
      const customWords = state.hangulCustom.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
      return TP.renderHangulPage(cfg, {
        preset: state.hangulPreset,
        words: customWords.length ? customWords : null,
        title: customWords.length ? `${TP.ownerOf(cfg)} 맞춤 한글 따라 쓰기` : undefined,
        pageLabel: '맞춤 한글'
      });
    }
    if (m === 'english') {
      const customWords = state.englishCustom.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
      return TP.renderEnglishPage(cfg, {
        preset: state.englishPreset,
        words: customWords.length ? customWords : null,
        title: customWords.length ? `${TP.ownerOf(cfg)} 맞춤 영어 따라 쓰기` : undefined,
        pageLabel: '맞춤 영어'
      });
    }
    return TP.renderCoverPage(cfg);
  }

  let renderTimer = null;
  let prevPages = [];
  function renderPreview() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderNow, 90);
  }

  const NO_RESHUFFLE = { cover: 1, sticker: 1, hname: 1, answers: 1 };
  let pageActions = null;
  let selectedKey = null;
  let pendingFocus = null;
  const svgIcon = (d) => `<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PT_ICON = {
    up: 'M4 10l4-4 4 4', down: 'M4 6l4 4 4-4', minus: 'M4 8h8', plus: 'M4 8h8M8 4v8',
    again: 'M13 8a5 5 0 1 1-1.5-3.6M13 3v2.6h-2.6', close: 'M4.5 4.5l7 7M11.5 4.5l-7 7',
    edit: 'M10.5 3.5l2 2-6.5 6.5H4v-2.5zM9 5l2 2'
  };
  let openEditor = null;
  const EDITABLE = {
    line: 'set', shape: 'set', match: 'set', pattern: 'pattern', jamo: 'set', syll: 'set',
    decor: 'decor', number: 'digits', math: 'math', tpname: 'tpname', hname: 'words', hword: 'words', english: 'words'
  };
  const escAttr = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function editorHtml(wbKey) {
    const key = wbKey.split(':')[0];
    const kind = EDITABLE[key];
    const e = (state.wb.edits || {})[wbKey] || {};
    const sets = (window.TP.WORKBOOK_EDIT_SETS || {})[key] || [];
    const opt = (v, label, cur) => `<option value="${escAttr(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${escAttr(label)}</option>`;
    const field = (label, inner) => `<label class="pp-field"><span class="pp-label">${label}</span>${inner}</label>`;
    let body = '';
    if (kind === 'set') {
      body = field('세트', `<select class="control-select" data-ef="set">${opt('', '이 장 기본', e.set ?? '')}${sets.map((t, k) => opt(k, t, e.set ?? '')).join('')}</select>`);
    } else if (kind === 'pattern') {
      const cur = e.gen ? `g${e.gen}` : (Number.isInteger(e.set) ? e.set : '');
      body = field('문제', `<select class="control-select" data-ef="pattern">${opt('', '이 장 기본', cur)}${sets.map((t, k) => opt(k, t, cur)).join('')}${opt('gchar', '새로 뽑기 · 티니핑 친구 규칙', cur)}${opt('g10', '새로 뽑기 · 숫자 1~10', cur)}${opt('g20', '새로 뽑기 · 숫자 1~20', cur)}</select>`);
    } else if (kind === 'decor') {
      body = field('꾸밀 티니핑', `<select class="control-select" data-ef="charId">${opt('', '이 장 기본', e.charId || '')}${window.TP.CHARACTER_LIST.map((c) => opt(c.id, `${c.nameKo} (${c.propLabel})`, e.charId || '')).join('')}</select>`);
    } else if (kind === 'digits') {
      body = field('쓸 숫자', `<input class="control-input" data-ef="digits" type="text" inputmode="numeric" value="${escAttr((e.digits || []).join(', '))}" placeholder="예: 3, 7, 12 (0~20, 5개까지)" />`);
    } else if (kind === 'math') {
      body = field('연산', `<select class="control-select" data-ef="op">${opt('', '이 장 기본', e.op || '')}${opt('add', '덧셈', e.op)}${opt('sub', '뺄셈', e.op)}${opt('mul', '곱셈', e.op)}${opt('mix', '섞어 풀기', e.op)}</select>`)
        + field('숫자 범위', `<select class="control-select" data-ef="range">${opt('', '이 장 기본', e.range || '')}${opt('10', '1~10', e.range)}${opt('20', '1~20', e.range)}${opt('2digit', '두 자릿수', e.range)}${opt('3digit', '세 자릿수', e.range)}</select>`);
    } else if (kind === 'tpname') {
      body = field('티니핑 묶음', `<select class="control-select" data-ef="preset">${opt('', '이 장 기본', e.preset || '')}${opt('tp-group-1', '1묶음 (하츄핑~방글핑)', e.preset)}${opt('tp-group-2', '2묶음 (믿어핑~샤샤핑)', e.preset)}${opt('tp-group-3', '3묶음 (포실핑~빤짝핑)', e.preset)}</select>`);
    } else if (kind === 'words') {
      const en = key === 'english';
      body = field(en ? '영어 단어' : '낱말', `<input class="control-input" data-ef="words" type="text" value="${escAttr((e.words || []).join(', '))}" placeholder="${en ? '예: HEART, PINK, STAR (5개까지)' : '예: 하츄핑, 빛나핑, 하트 (4글자, 5개까지)'}" />`)
        + '<p class="pp-hint">쉼표로 나눠 쓰고 Enter를 누르면 바뀌어요.</p>';
    }
    const changed = Object.keys(e).length > 0;
    return `<div class="pt-pop" role="group" aria-label="이 장 내용 바꾸기">
      ${body}
      <div class="pp-actions">
        <button type="button" class="link-btn" data-pt="edit-reset" ${changed ? '' : 'disabled'}>원래대로</button>
        <button type="button" class="mini-btn" data-pt="edit">닫기</button>
      </div>
    </div>`;
  }

  function decoratePage(el) {
    const wbKey = el.dataset && el.dataset.wb;
    if (!wbKey || isPrintMode()) return;
    const tools = document.createElement('div');
    tools.className = 'page-tools';
    el.appendChild(tools);
  }

  function toolHtml(wbKey) {
    const key = wbKey.split(':')[0];
    if (key === 'answers') {
      return `<div class="pt-bar" role="toolbar" aria-label="정답지 고치기">
        <span class="pt-name">부모님용 정답</span>
        <button type="button" class="pt-btn pt-text" data-pt="nokey">${svgIcon(PT_ICON.close)}<span>정답지 빼기</span></button>
      </div>`;
    }
    if (!pageActions) return '';
    const t = pageActions.typeOf(key);
    const n = state.wb.counts[key] || 0;
    const oi = state.wb.order.indexOf(key);
    const lv = state.wb.levels[key];
    const lvl = pageActions.LEVELLESS[key] ? ''
      : `<button type="button" class="pt-chip ${lv ? 'set' : ''}" data-pt="lvl" aria-label="${t.label} 단계: ${lv ? lv + '단계' : '기본'} (누르면 바뀜)">${lv ? `${lv}단계` : '단계 기본'}</button>`;
    const editBtn = EDITABLE[key]
      ? `<button type="button" class="pt-btn pt-text ${openEditor === wbKey ? 'on' : ''}" data-pt="edit" aria-expanded="${openEditor === wbKey}">${svgIcon(PT_ICON.edit)}<span>내용 바꾸기</span></button>`
      : '';
    const again = NO_RESHUFFLE[key] ? ''
      : `<button type="button" class="pt-btn pt-text" data-pt="again" aria-label="이 장만 다시 뽑기">${svgIcon(PT_ICON.again)}<span>다시 뽑기</span></button>`;
    return `<div class="pt-bar" role="toolbar" aria-label="${t.label} 고치기">
      <span class="pt-name">${t.label}</span>
      <span class="pt-step" role="group" aria-label="${t.label} 장 수 (최대 ${t.max}장)">
        <button type="button" class="pt-btn" data-pt="step" data-d="-1" ${n <= 0 ? 'disabled' : ''} aria-label="${t.label} 한 장 빼기">${svgIcon(PT_ICON.minus)}</button>
        <output class="pt-num">${n}장</output>
        <button type="button" class="pt-btn" data-pt="step" data-d="1" ${n >= t.max ? 'disabled' : ''} aria-label="${t.label} 한 장 더하기">${svgIcon(PT_ICON.plus)}</button>
      </span>
      ${lvl}
      <span class="pt-move" role="group" aria-label="유형 순서">
        <button type="button" class="pt-btn" data-pt="move" data-d="-1" ${oi <= 0 ? 'disabled' : ''} aria-label="${t.label} 유형을 앞으로">${svgIcon(PT_ICON.up)}</button>
        <button type="button" class="pt-btn" data-pt="move" data-d="1" ${oi >= state.wb.order.length - 1 ? 'disabled' : ''} aria-label="${t.label} 유형을 뒤로">${svgIcon(PT_ICON.down)}</button>
      </span>
      ${editBtn}
      ${again}
    </div>${openEditor === wbKey && EDITABLE[key] ? editorHtml(wbKey) : ''}`;
  }

  function refreshTools(root) {
    let focusEl = null;
    root.querySelectorAll('.a4-page').forEach((el) => {
      const tools = el.querySelector('.page-tools');
      if (!tools) return;
      tools.innerHTML = toolHtml(el.dataset.wb);
      el.classList.toggle('is-selected', el.dataset.wb === selectedKey);
      if (pendingFocus && el.dataset.wb === pendingFocus.wb) {
        focusEl = tools.querySelector(pendingFocus.sel);
      }
    });
    if (pendingFocus && pendingFocus.scroll) {
      const sel = root.querySelector('.a4-page.is-selected');
      if (sel) sel.scrollIntoView({ block: 'center' });
    }
    if (focusEl && !focusEl.disabled) focusEl.focus({ preventScroll: true });
    pendingFocus = null;
  }

  function patchPages(root, pages) {
    const changed = [];
    pages.forEach((html, i) => {
      const cur = root.children[i];
      if (cur && prevPages[i] === html) return;
      changed.push(i);
      const tpl = document.createElement('template');
      tpl.innerHTML = html.trim();
      const el = tpl.content.firstElementChild;
      if (!el) return;
      el.id = `page-${i + 1}`;
      decoratePage(el);
      if (cur) root.replaceChild(el, cur); else root.appendChild(el);
    });
    while (root.children.length > pages.length) root.lastElementChild.remove();
    prevPages = pages.slice();
    return changed;
  }

  const THUMB_W = 104;
  let pageObserver = null;
  function renderThumbs(root, changed) {
    const grid = document.getElementById('thumb-grid');
    if (!grid || isPrintMode()) return;
    const pages = Array.from(root.children);
    const scale = THUMB_W / (210 * 96 / 25.4);
    changed.forEach((i) => {
      const el = pages[i];
      const page = el.cloneNode(true);
      page.removeAttribute('id');
      page.removeAttribute('data-wb');
      page.classList.remove('is-selected');
      page.querySelectorAll('.page-tools').forEach((n) => n.remove());
      page.style.transform = `scale(${scale})`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb';
      btn.dataset.goto = el.id;
      const t = el.dataset.title || '';
      const lb = el.dataset.label || `${i + 1}`;
      btn.setAttribute('aria-label', `${lb} ${t}`);
      btn.title = t;
      btn.innerHTML = `<span class="thumb-paper" aria-hidden="true"></span><span class="thumb-label"><b>${lb}</b></span>`;
      btn.firstElementChild.appendChild(page);
      const cur = grid.children[i];
      if (cur) grid.replaceChild(btn, cur); else grid.appendChild(btn);
    });
    while (grid.children.length > pages.length) grid.lastElementChild.remove();
    const cnt = document.getElementById('thumb-count');
    if (cnt) cnt.textContent = `${pages.length}장`;

    if (pageObserver) pageObserver.disconnect();
    if ('IntersectionObserver' in window) {
      pageObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          grid.querySelectorAll('.thumb.on').forEach((b) => b.classList.remove('on'));
          const b = grid.querySelector(`.thumb[data-goto="${en.target.id}"]`);
          if (b) {
            b.classList.add('on');
            const rail = grid.closest('.right-rail');
            if (rail && rail.scrollHeight > rail.clientHeight) b.scrollIntoView({ block: 'nearest' });
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      pages.forEach((el) => pageObserver.observe(el));
    }
  }

  function renderPageNav(root) {
    const nav = document.getElementById('page-nav');
    if (!nav) return;
    const items = Array.from(root.children);
    if (items.length < 2) { nav.innerHTML = ''; return; }
    nav.innerHTML = items.map((el, i) => {
      const t = el.dataset.title || `${i + 1}장`;
      return `<button type="button" class="page-chip" data-goto="${el.id}" title="${t}"><b>${el.dataset.label || i + 1}</b>${t && t !== el.dataset.label && !(el.dataset.label === '칭찬판' && /칭찬/.test(t)) ? ` ${t}` : ''}</button>`;
    }).join('');
  }

  function renderNow() {
    clearTimeout(renderTimer);
    syncThemeColor();
    const cfg = {
      childName: state.childName.trim(),
      level: state.level,
      bw: state.bw,
      hideAnswers: state.hideAnswers,
      wb: state.wb,
      mainChar: state.mainChar,
      seed: state.seed
    };

    const root = document.getElementById('pages-root');
    const pages = state.view === 'workbook' ? window.TP.buildWorkbookPages(cfg) : [renderCustomSheet(cfg)];
    const changed = patchPages(root, pages);
    renderPageNav(root);
    renderThumbs(root, changed);
    if (selectedKey && !root.querySelector(`.a4-page[data-wb="${selectedKey}"]`)) selectedKey = null;
    if (openEditor && !root.querySelector(`.a4-page[data-wb="${openEditor}"]`)) openEditor = null;
    refreshTools(root);
    saveSettings();

    const summary = document.getElementById('status-summary');
    if (summary) {
      const pageCount = root.querySelectorAll('.a4-page').length;
      const modeText = state.view === 'workbook' ? `워크북 ${pageCount}장` : '맞춤 1장';
      const colorText = state.bw ? '흑백 (색칠 놀이용)' : '컬러 인쇄';
      const lvlText = state.view === 'workbook' && state.wb.progressive ? `${state.level}→3단계` : `${state.level}단계`;
      const extra = state.view === 'workbook'
        ? ` · ${state.wb.round}회차${state.wb.week ? ` · ${state.wb.week}일 세트` : ''}${state.wb.answerKey ? ' · 정답지' : ''}`
        : '';
      summary.innerHTML = `<strong>${modeText}</strong> · ${colorText} · ${lvlText}${extra} · 아이 이름: <strong>${cfg.childName ? cfg.childName.replace(/</g, '&lt;') : '비워 둠'}</strong>`;
    }
  }

  function init() {
    if (!isPrintMode()) loadSettings();
    parseQueryParams();
    syncThemeColor();

    const brandIcon = document.getElementById('brand-main-icon');
    if (brandIcon) {
      brandIcon.innerHTML = window.TP.renderCharacter(state.mainChar, { height: 40, bw: false, showName: false });
    }

    const mainSel = document.getElementById('main-char');
    if (mainSel) {
      mainSel.innerHTML = charOptions(state.mainChar);
      mainSel.addEventListener('change', () => {
        const prev = state.mainChar;
        state.mainChar = parseCharId(mainSel.value);
        if (state.wb.decorChar === prev) {
          state.wb.decorChar = state.mainChar;
          const ds = document.getElementById('wb-decor-char');
          if (ds) ds.value = state.mainChar;
        }
        if (brandIcon) brandIcon.innerHTML = window.TP.renderCharacter(state.mainChar, { height: 40, bw: false, showName: false });
        renderPreview();
      });
    }

    const nameInput = document.getElementById('input-name');
    if (nameInput) {
      nameInput.value = state.childName;
      nameInput.addEventListener('input', () => {
        state.childName = nameInput.value;
        renderPreview();
      });
    }

    function wireSegmented(containerId, onSelect, initialVal) {
      const el = document.getElementById(containerId);
      if (!el) return;
      const btns = Array.from(el.querySelectorAll('.seg-btn'));
      btns.forEach((btn) => {
        if (String(btn.dataset.val) === String(initialVal)) {
          btns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        }
        btn.addEventListener('click', () => {
          btns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          onSelect(btn.dataset.val);
          renderPreview();
        });
      });
    }

    const customPanel = document.getElementById('custom-panel');
    const workbookPanel = document.getElementById('workbook-panel');
    const syncPanels = () => {
      if (customPanel) customPanel.style.display = state.view === 'custom' ? 'flex' : 'none';
      if (workbookPanel) workbookPanel.style.display = state.view === 'workbook' ? 'flex' : 'none';
      const off = state.view !== 'workbook';
      const studyOff = document.getElementById('study-off');
      if (studyOff) studyOff.hidden = !off;
      const study = document.getElementById('panel-study');
      if (study) study.classList.toggle('is-off', off);
      const tabCount = document.getElementById('tab-book-count');
      if (tabCount && off) tabCount.textContent = '1';
      else if (tabCount && state.wb.counts) tabCount.textContent = String(Object.values(state.wb.counts).reduce((a, b) => a + (b || 0), 0));
    };
    wireSegmented('mode-view', (val) => {
      state.view = val;
      syncPanels();
    }, state.view);
    syncPanels();

    const wbDecor = document.getElementById('wb-decor-char');
    if (wbDecor) wbDecor.innerHTML = charOptions(state.wb.decorChar);
    const wbBind = (id, key, transform) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = state.wb[key];
      const evt = el.tagName === 'TEXTAREA' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        state.wb[key] = transform ? transform(el.value) : el.value;
        renderPreview();
      });
    };

    const types = window.TP.WORKBOOK_TYPES || [];
    const allKeys = types.map((t) => t.key);
    const defCounts = () => Object.fromEntries(types.map((t) => [t.key, t.def]));
    state.wb.counts = Object.assign(defCounts(), state.wb.counts || {});
    state.wb.order = (state.wb.order || []).filter((k) => allKeys.includes(k))
      .concat(allKeys.filter((k) => !(state.wb.order || []).includes(k)));
    const listEl = document.getElementById('wb-page-list');
    const typeOf = (k) => types.find((t) => t.key === k) || { label: k, max: 1 };
    const icon = (d) => `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const I = { up: 'M4 10l4-4 4 4', down: 'M4 6l4 4 4-4', minus: 'M4 8h8', plus: 'M4 8h8M8 4v8' };
    const LEVELLESS = { cover: 1, sticker: 1, maze: 1, match: 1 };
    state.wb.levels = state.wb.levels || {};
    state.wb.bump = state.wb.bump || {};

    const renderPageList = () => {
      if (!listEl) return;
      const order = state.wb.order;
      listEl.innerHTML = order.map((k, i) => {
        const t = typeOf(k);
        const n = state.wb.counts[k];
        return `
        <li class="type-row ${n ? '' : 'off'}">
          <span class="type-move">
            <button type="button" data-move="-1" data-idx="${i}" ${i === 0 ? 'disabled' : ''} aria-label="${t.label} 위로">${icon(I.up)}</button>
            <button type="button" data-move="1" data-idx="${i}" ${i === order.length - 1 ? 'disabled' : ''} aria-label="${t.label} 아래로">${icon(I.down)}</button>
          </span>
          <span class="type-label">${t.label}</span>
          ${LEVELLESS[k] ? '<span></span>' : `<button type="button" class="lvl-chip ${state.wb.levels[k] ? 'set' : ''}" data-lvl="${k}" aria-label="${t.label} 단계: ${state.wb.levels[k] ? state.wb.levels[k] + '단계' : '기본'} (누르면 바뀜)">${state.wb.levels[k] ? state.wb.levels[k] + '단계' : '기본'}</button>`}
          <span class="stepper" role="group" aria-label="${t.label} 장 수 (최대 ${t.max}장)" title="최대 ${t.max}장">
            <button type="button" data-step="-1" data-key="${k}" ${n <= 0 ? 'disabled' : ''} aria-label="${t.label} 한 장 빼기">${icon(I.minus)}</button>
            <output class="stepper-num" aria-live="polite">${n}</output>
            <button type="button" data-step="1" data-key="${k}" ${n >= t.max ? 'disabled' : ''} aria-label="${t.label} 한 장 더하기">${icon(I.plus)}</button>
          </span>
        </li>`;
      }).join('');
      const total = order.reduce((sum, k) => sum + (state.wb.counts[k] || 0), 0);
      const countEl = document.getElementById('wb-page-count');
      if (countEl) countEl.textContent = `모두 ${total}장`;
      const tabCount = document.getElementById('tab-book-count');
      if (tabCount) tabCount.textContent = state.view === 'workbook' ? `${total}` : '1';
    };

    pageActions = {
      typeOf,
      LEVELLESS,
      apply: () => { renderPageList(); renderNow(); }
    };
    const applyPages = (focusSel) => {
      renderPageList();
      renderPreview();
      if (focusSel) {
        const el = listEl.querySelector(focusSel);
        if (el && !el.disabled) el.focus();
      }
    };

    if (listEl) {
      listEl.addEventListener('click', (e) => {
        const lv = e.target.closest('button[data-lvl]');
        if (lv) {
          const k = lv.dataset.lvl;
          const next = ((state.wb.levels[k] || 0) + 1) % 4;
          if (next) state.wb.levels[k] = next; else delete state.wb.levels[k];
          applyPages(`button[data-lvl="${k}"]`);
          return;
        }
        const step = e.target.closest('button[data-step]');
        if (step) {
          const k = step.dataset.key;
          const t = typeOf(k);
          state.wb.counts[k] = Math.max(0, Math.min(t.max, (state.wb.counts[k] || 0) + parseInt(step.dataset.step, 10)));
          applyPages(`button[data-step="${step.dataset.step}"][data-key="${k}"]`);
          return;
        }
        const btn = e.target.closest('button[data-move]');
        if (!btn) return;
        const order = state.wb.order;
        const i = parseInt(btn.dataset.idx, 10);
        const j = i + parseInt(btn.dataset.move, 10);
        if (j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
        applyPages(`button[data-move="${btn.dataset.move}"][data-idx="${j}"]`);
      });
    }

    const resetBtn = document.getElementById('wb-pages-reset');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      state.wb.counts = defCounts();
      state.wb.order = allKeys.slice();
      state.wb.levels = {};
      state.wb.edits = {};
      applyPages();
    });
    const allBtn = document.getElementById('wb-pages-all');
    if (allBtn) allBtn.addEventListener('click', () => {
      types.forEach((t) => { state.wb.counts[t.key] = t.max; });
      applyPages();
    });
    renderPageList();

    wbBind('wb-decor-char', 'decorChar', parseCharId);
    wbBind('wb-math', 'math');
    wbBind('wb-tp-names', 'tpNameGroup');
    wbBind('wb-hangul-words', 'hangulWords');
    wbBind('wb-english-words', 'englishWords');

    const wordCount = (v) => String(v || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean).length;
    const syncWordPages = (id, typeKey, hintId) => {
      const el = document.getElementById(id);
      if (!el) return;
      const update = (grow) => {
        const n = wordCount(el.value);
        const need = Math.ceil(n / 5);
        const t = typeOf(typeKey);
        if (grow && need > (state.wb.counts[typeKey] || 0)) {
          state.wb.counts[typeKey] = Math.min(t.max, need);
          renderPageList();
        }
        const hint = document.getElementById(hintId);
        if (hint) {
          const fit = Math.min(n, (state.wb.counts[typeKey] || 0) * 5);
          hint.textContent = !n ? ''
            : n > fit ? `${n}개 중 ${fit}개만 들어가요 (최대 ${t.max}장).`
              : `${n}개 → ${need}장에 나눠 넣어요.`;
        }
      };
      el.addEventListener('input', () => update(true));
      update(false);
    };
    syncWordPages('wb-hangul-words', 'hword', 'hint-hangul-count');
    syncWordPages('wb-english-words', 'english', 'hint-english-count');

    const bindCheck = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.checked = !!state.wb[key];
      el.addEventListener('change', () => { state.wb[key] = el.checked; renderPreview(); });
    };
    bindCheck('wb-progressive', 'progressive');
    bindCheck('wb-answer-key', 'answerKey');

    const patSel = document.getElementById('wb-pattern-mode');
    if (patSel) {
      patSel.value = state.wb.patternMode || (state.wb.patternNew ? (state.wb.patternMax === 20 ? 'new20' : 'new10') : 'fixed');
      patSel.addEventListener('change', () => {
        state.wb.patternMode = patSel.value;
        state.wb.patternNew = patSel.value !== 'fixed';
        state.wb.patternMax = patSel.value === 'new20' ? 20 : 10;
        renderPreview();
      });
    }

    // 탭 전환 (기억)
    const tabs = Array.from(document.querySelectorAll('.side-tab'));
    const showTab = (name, focus) => {
      tabs.forEach((t) => {
        const on = t.dataset.tab === name;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
        if (on && focus) t.focus();
      });
      try { localStorage.setItem('tpw.tab', name); } catch (e) { /* ignore */ }
      const sc = document.querySelector('.sidebar-scroll');
      if (sc) sc.scrollTop = 0;
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => showTab(t.dataset.tab));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        showTab(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
      });
    });
    let savedTab = 'basic';
    try { savedTab = localStorage.getItem('tpw.tab') || 'basic'; } catch (e) { /* default */ }
    showTab(tabs.some((t) => t.dataset.tab === savedTab) ? savedTab : 'basic');

    wireSegmented('wb-week', (val) => { state.wb.week = parseInt(val, 10) || 0; }, state.wb.week || 0);

    const roundNum = document.getElementById('round-num');
    const roundHint = document.getElementById('round-hint');
    const syncRound = () => {
      if (roundNum) roundNum.textContent = `${state.wb.round}회차`;
      const lp = state.wb.lastPrinted;
      if (roundHint) {
        roundHint.textContent = lp
          ? `지난번 인쇄: ${lp.round}회차 (${lp.date})`
          : '다음 회차는 지난번 다음 문제부터 나와요.';
      }
      const prevBtn = document.getElementById('round-prev');
      if (prevBtn) prevBtn.disabled = state.wb.round <= 1;
    };
    const moveRound = (d) => {
      state.wb.round = Math.max(1, state.wb.round + d);
      state.wb.bump = {};
      syncRound();
      renderPreview();
    };
    const rp = document.getElementById('round-prev');
    const rn = document.getElementById('round-next');
    if (rp) rp.addEventListener('click', () => moveRound(-1));
    if (rn) rn.addEventListener('click', () => moveRound(1));
    syncRound();

    const pagesRoot = document.getElementById('pages-root');
    if (pagesRoot) {
      pagesRoot.addEventListener('click', (e) => {
        const page = e.target.closest('.a4-page[data-wb]');
        if (!page || isPrintMode()) return;
        const wbKey = page.dataset.wb;
        const key = wbKey.split(':')[0];
        const b = e.target.closest('button[data-pt]');
        if (!b) {
          selectedKey = wbKey;
          pagesRoot.querySelectorAll('.a4-page.is-selected').forEach((p) => p.classList.remove('is-selected'));
          page.classList.add('is-selected');
          return;
        }
        selectedKey = wbKey;
        const act = b.dataset.pt;
        const d = parseInt(b.dataset.d || '0', 10);
        pendingFocus = { wb: wbKey, sel: `button[data-pt="${act}"]${b.dataset.d ? `[data-d="${b.dataset.d}"]` : ''}` };
        if (act === 'again') {
          state.wb.bump[wbKey] = (state.wb.bump[wbKey] || 0) + 1;
        } else if (act === 'step') {
          const t = pageActions.typeOf(key);
          state.wb.counts[key] = Math.max(0, Math.min(t.max, (state.wb.counts[key] || 0) + d));
        } else if (act === 'lvl') {
          const next = ((state.wb.levels[key] || 0) + 1) % 4;
          if (next) state.wb.levels[key] = next; else delete state.wb.levels[key];
        } else if (act === 'move') {
          const order = state.wb.order;
          const i = order.indexOf(key);
          const j = i + d;
          if (j < 0 || j >= order.length) return;
          [order[i], order[j]] = [order[j], order[i]];
          pendingFocus.scroll = true;
        } else if (act === 'edit') {
          openEditor = openEditor === wbKey ? null : wbKey;
          refreshTools(pagesRoot);
          const first = openEditor && page.querySelector('.pt-pop [data-ef]');
          if (first) first.focus();
          return;
        } else if (act === 'edit-reset') {
          if (state.wb.edits) delete state.wb.edits[wbKey];
          pendingFocus = { wb: wbKey, sel: '.pt-pop [data-ef]' };
        } else if (act === 'nokey') {
          state.wb.answerKey = false;
          const ak = document.getElementById('wb-answer-key');
          if (ak) ak.checked = false;
          selectedKey = null;
        }
        pageActions.apply();
      });

      const parseEdit = (ef, raw, key) => {
        const v = String(raw).trim();
        if (!v) return undefined;
        if (ef === 'set') return parseInt(v, 10);
        if (ef === 'charId') return parseCharId(v);
        if (ef === 'digits') {
          const ds = v.split(/[^0-9]+/).filter(Boolean).map(Number).filter((n) => n >= 0 && n <= 20).slice(0, 5);
          return ds.length ? ds : undefined;
        }
        if (ef === 'words') {
          const ws = v.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean).slice(0, 5);
          return ws.length ? (key === 'english' ? ws.map((w) => w.toUpperCase()) : ws) : undefined;
        }
        return v;
      };

      pagesRoot.addEventListener('change', (e) => {
        const f = e.target.closest('[data-ef]');
        const page = f && f.closest('.a4-page[data-wb]');
        if (!page) return;
        const wbKey = page.dataset.wb;
        const key = wbKey.split(':')[0];
        state.wb.edits = state.wb.edits || {};
        const ed = Object.assign({}, state.wb.edits[wbKey] || {});
        const ef = f.dataset.ef;
        if (ef === 'pattern') {
          delete ed.set; delete ed.gen;
          if (f.value === 'gchar') ed.gen = 'char';
          else if (f.value === 'g10' || f.value === 'g20') ed.gen = f.value === 'g20' ? 20 : 10;
          else if (f.value !== '') ed.set = parseInt(f.value, 10);
        } else {
          const val = parseEdit(ef, f.value, key);
          if (val === undefined) delete ed[ef]; else ed[ef] = val;
        }
        if (Object.keys(ed).length) state.wb.edits[wbKey] = ed; else delete state.wb.edits[wbKey];
        selectedKey = wbKey;
        pendingFocus = { wb: wbKey, sel: `.pt-pop [data-ef="${ef}"]` };
        pageActions.apply();
      });

      pagesRoot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.matches('input[data-ef]')) { e.preventDefault(); e.target.dispatchEvent(new Event('change', { bubbles: true })); }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !selectedKey) return;
        if (openEditor) { openEditor = null; refreshTools(pagesRoot); return; }
        selectedKey = null;
        pagesRoot.querySelectorAll('.a4-page.is-selected').forEach((p) => p.classList.remove('is-selected'));
      });
    }

    const goTo = (e) => {
      const b = e.target.closest('button[data-goto]');
      if (!b) return;
      const el = document.getElementById(b.dataset.goto);
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    ['page-nav', 'thumb-grid'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', goTo);
    });

    // 저장한 구성
    const presetSel = document.getElementById('preset-select');
    const presetMsg = document.getElementById('preset-msg');
    const presetName = document.getElementById('preset-name');
    const say = (t) => { if (presetMsg) presetMsg.textContent = t; };
    const fillPresets = (selected) => {
      if (!presetSel) return;
      const all = readJson(PRESET_KEY, {});
      const names = Object.keys(all);
      presetSel.innerHTML = names.length
        ? names.map((n) => `<option value="${n.replace(/"/g, '&quot;')}" ${n === selected ? 'selected' : ''}>${n.replace(/</g, '&lt;')}</option>`).join('')
        : '<option value="">저장한 구성이 없어요</option>';
      presetSel.disabled = !names.length;
    };
    fillPresets();
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    on('preset-save', () => {
      const name = (presetName && presetName.value.trim()) || '';
      if (!name) { say('구성 이름을 먼저 써 주세요. 예: 평일 10장'); if (presetName) presetName.focus(); return; }
      const all = readJson(PRESET_KEY, {});
      const existed = Object.hasOwn(all, name);
      all[name] = snapshot();
      if (!writeJson(PRESET_KEY, all)) { say('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.'); return; }
      fillPresets(name);
      if (presetName) presetName.value = '';
      say(existed ? `'${name}' 구성을 지금 설정으로 바꿔 저장했어요.` : `'${name}' 구성을 저장했어요.`);
    });
    on('preset-load', () => {
      const name = presetSel && presetSel.value;
      const all = readJson(PRESET_KEY, {});
      if (!name || !all[name]) { say('불러올 구성을 먼저 골라 주세요.'); return; }
      writeJson(STORE_KEY, all[name]);
      window.location.reload();
    });
    on('preset-delete', () => {
      const name = presetSel && presetSel.value;
      const all = readJson(PRESET_KEY, {});
      if (!name || !all[name]) { say('지울 구성이 없어요.'); return; }
      delete all[name];
      writeJson(PRESET_KEY, all);
      fillPresets();
      say(`'${name}' 구성을 지웠어요.`);
    });
    on('settings-reset', () => {
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      window.location.href = window.location.pathname;
    });

    wireSegmented('mode-level', (val) => { state.level = parseInt(val, 10) || 1; }, state.level);
    wireSegmented('mode-color', (val) => { state.bw = val === 'bw'; }, state.bw ? 'bw' : 'color');
    wireSegmented('mode-answers', (val) => { state.hideAnswers = val === 'blank'; }, state.hideAnswers ? 'blank' : 'trace');

    const moduleSelect = document.getElementById('select-module');
    if (moduleSelect) {
      moduleSelect.value = state.module;
      moduleSelect.addEventListener('change', () => {
        state.module = moduleSelect.value;
        renderSubOptions();
        renderPreview();
      });
    }

    const shuffleBtn = document.getElementById('btn-shuffle');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        state.seed = (state.seed + 7919) % 99999;
        renderPreview();
      });
    }

    const printBtn = document.getElementById('btn-print');
    if (printBtn) {
      printBtn.addEventListener('click', () => { renderNow(); window.print(); });
    }
    window.addEventListener('afterprint', () => {
      if (state.view !== 'workbook') return;
      const d = new Date();
      state.wb.lastPrinted = { round: state.wb.round, date: `${d.getMonth() + 1}월 ${d.getDate()}일` };
      const rh = document.getElementById('round-hint');
      if (rh) rh.textContent = `지난번 인쇄: ${state.wb.round}회차 (${state.wb.lastPrinted.date})`;
      saveSettings();
    });

    const PANEL_KEY = 'tpw.panels';
    const panels = readJson(PANEL_KEY, { left: true, right: true });
    const syncPanelsUI = (focusId) => {
      document.body.classList.toggle('hide-left', !panels.left);
      document.body.classList.toggle('hide-right', !panels.right);
      writeJson(PANEL_KEY, panels);
      const f = focusId && document.getElementById(focusId);
      if (f) f.focus();
    };
    [['hide-left', 'left', false, 'show-left'], ['show-left', 'left', true, 'hide-left'],
      ['hide-right', 'right', false, 'show-right'], ['show-right', 'right', true, 'hide-right']].forEach(([id, side, open, next]) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => { panels[side] = open; syncPanelsUI(next); });
    });
    syncPanelsUI();

    renderSubOptions();
    renderNow();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
