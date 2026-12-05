/* ==========================================================================
   티니핑 워크북 조합기
   - WORKBOOK_TYPES: 16종 유형 (꾸미기·짝짓기·티니핑 이름·규칙 찾기 등)
   - 부모가 유형별 장 수와 순서를 고르면 자동으로 쪽 번호·칭찬판·정답지 구성
   - 규칙 찾기는 다른 활동 사이사이에 고르게 배치
   ========================================================================== */
(function () {
  window.TP = window.TP || {};

  const WORKBOOK_TYPES = [
    { key: 'cover', label: '표지', def: 1, max: 1 },
    { key: 'sticker', label: '칭찬판', def: 1, max: 1 },
    { key: 'line', label: '손 풀기 · 선 긋기', def: 3, max: 8 },
    { key: 'maze', label: '미로 찾기', def: 1, max: 6 },
    { key: 'decor', label: '티니핑 꾸미기', def: 2, max: window.TP.CHARACTER_IDS.length },
    { key: 'shape', label: '도형 그리기', def: 1, max: 5 },
    { key: 'match', label: '티니핑 짝짓기', def: 2, max: 8 },
    { key: 'pattern', label: '규칙 찾기', def: 3, max: 12 },
    { key: 'number', label: '숫자 쓰기', def: 2, max: 7 },
    { key: 'math', label: '연산 놀이', def: 2, max: 8 },
    { key: 'hname', label: '한글 · 이름 쓰기', def: 1, max: 1 },
    { key: 'tpname', label: '한글 · 티니핑 이름', def: 1, max: 3 },
    { key: 'jamo', label: '한글 · 자음·모음', def: 2, max: 5 },
    { key: 'syll', label: '한글 · 글자 만들기', def: 0, max: 3 },
    { key: 'hword', label: '한글 · 낱말', def: 1, max: 8 },
    { key: 'english', label: '영어 쓰기', def: 2, max: 8 }
  ];

  function buildWorkbookPages(cfg) {
    const TP = window.TP;
    const childName = TP.childOf(cfg);
    const owner = TP.ownerOf(cfg);
    const main = TP.mainId(cfg);
    const seed = cfg.seed || 404;
    const wb = cfg.wb || {};
    const decorChar = TP.resolveCharId(wb.decorChar || main);
    const mathRange = wb.math && wb.math !== 'fixed' ? wb.math : null;
    const rangeName = { '10': '1~10', '20': '1~20', '2digit': '두 자릿수', '3digit': '세 자릿수' }[mathRange] || '';
    const hangulWords = (wb.hangulWords || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const englishWords = (wb.englishWords || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    const P = '__PAGE__';
    const chunk5 = (ws) => Array.from({ length: Math.ceil(ws.length / 5) }, (_, k) => ws.slice(k * 5, k * 5 + 5));
    const hangulChunks = chunk5(hangulWords);
    const englishChunks = chunk5(englishWords);

    const pickSet = (sets, i, e) => sets[(Number.isInteger(e.set) ? e.set : i) % sets.length];

    // 1) 선 긋기 8세트
    const LINE_SETS = [
      { title: '쭉쭉 곧은 선 긋기 (1~2기 로열핑 만나기)', subtitle: '빨간 점에서 출발해 오른쪽 티니핑 친구까지 쭉 이어 봐요.', cheer: '곧게 쭉, 잘 긋네!',
        tracks: [['straight', 'hachuping', 'raraping'], ['straight', 'chachaping', 'joaping'], ['straight', 'bangleping', 'mideoping'], ['straight', 'hachuping', 'bangleping'], ['gentle-wave', 'hachuping', 'joaping']] },
      { title: '출렁출렁 파도 선 긋기 (3~4기 친구들)', subtitle: '파도 길을 따라 손을 부드럽게 움직여 봐요.', cheer: '출렁출렁 파도 타기 출발!',
        tracks: [['gentle-wave', 'haengunping', 'kkuraeping'], ['big-bumps', 'nanaping', 'shashaping'], ['gentle-wave', 'posilping', 'mallangping'], ['big-bumps', 'hachuping', 'haengunping'], ['loops', 'shashaping', 'posilping']] },
      { title: '지그재그·계단 선 긋기 (5기 별빛 친구들)', subtitle: '꺾이는 곳에서 잠깐 멈췄다 방향을 바꿔 봐요.', cheer: '모서리에서 잠깐 멈췄다 가자.',
        tracks: [['zigzag', 'bitnaping', 'chorongping'], ['stairs', 'chorongping', 'ppanjjakping'], ['castle', 'hachuping', 'bitnaping'], ['zigzag', 'raraping', 'ppanjjakping'], ['castle', 'haengunping', 'chorongping']] },
      { title: '빙글빙글 리본 고리 선 긋기', subtitle: '고리에서 손을 멈추지 말고 빙글 돌아 나가요.', cheer: '빙글빙글 리본처럼 돌아 보자.',
        tracks: [['gentle-wave', 'joaping', 'hachuping'], ['loops', 'bangleping', 'hachuping'], ['big-bumps', 'posilping', 'shashaping'], ['loops', 'mallangping', 'bitnaping'], ['loops', 'chorongping', 'hachuping']] },
      { title: '티니핑 성벽과 계단 선 긋기', subtitle: '네모 모서리에서 멈췄다가 위·옆·아래로 꺾어요.', cheer: '반짝반짝 성벽을 그려 보자.',
        tracks: [['stairs', 'kkuraeping', 'nanaping'], ['castle', 'hachuping', 'haengunping'], ['stairs', 'mideoping', 'joaping'], ['castle', 'bitnaping', 'ppanjjakping'], ['stairs', 'raraping', 'chachaping']] },
      { title: '여러 가지 마법 길 섞어 긋기', subtitle: '줄마다 길 모양이 달라요. 먼저 손가락으로 따라가 봐요.', cheer: '어떤 마법 길이 제일 재밌어?',
        tracks: [['straight', 'hachuping', 'bitnaping'], ['zigzag', 'raraping', 'chorongping'], ['loops', 'joaping', 'shashaping'], ['castle', 'bangleping', 'kkuraeping'], ['big-bumps', 'haengunping', 'mallangping']] },
      { title: '곧은 선과 파도 선 번갈아 긋기', subtitle: '곧게 쭉, 출렁출렁. 두 가지 선을 번갈아 그어요.', cheer: '쭉, 출렁, 쭉, 출렁!',
        tracks: [['straight', 'hachuping', 'chachaping'], ['gentle-wave', 'hachuping', 'mideoping'], ['straight', 'hachuping', 'nanaping'], ['big-bumps', 'hachuping', 'posilping'], ['straight', 'hachuping', 'ppanjjakping']] },
      { title: '지그재그 별빛 산 넘기 선 긋기', subtitle: '뾰족한 산을 넘어 친구에게 가요. 꼭짓점에서 잠깐 멈춰요.', cheer: '산을 넘어 친구 만나러 가자.',
        tracks: [['zigzag', 'chachaping', 'joaping'], ['zigzag', 'mideoping', 'kkuraeping'], ['stairs', 'shashaping', 'mallangping'], ['zigzag', 'bitnaping', 'ppanjjakping'], ['castle', 'hachuping', 'chorongping']] }
    ];
    const line = (i, c, e = {}) => {
      const s = pickSet(LINE_SETS, i, e);
      return TP.renderLineTracingPage(c, {
        title: s.title, subtitle: s.subtitle, cheer: s.cheer, pageLabel: P,
        tracks: s.tracks.map(([type, left, right]) => ({ type, left, right }))
      });
    };

    // 2) 미로 찾기
    const maze = (i, c) => TP.renderMazePage(c, {
      title: i === 0 ? `${TP.mainName(cfg)}의 미로 길 찾기` : `${TP.mainName(cfg)}의 미로 ${i + 1}`,
      pageLabel: P,
      seed: seed + i * 97
    });

    // 3) 티니핑 꾸미기 (15명 순회)
    const decorOrder = [decorChar, ...TP.CHARACTER_IDS.filter((id) => id !== decorChar)];
    const decor = (i, c, e = {}) => TP.renderDecorPage(c, {
      targetId: e.charId && TP.CHARACTER_META[e.charId] ? e.charId : decorOrder[i % decorOrder.length],
      pageLabel: P
    });

    // 4) 도형 그리기 5세트 (하트·왕관·리본·마법봉 포함)
    const SHAPE_SETS = [
      { title: '티니핑 마법 도형 따라 그리기 (하트·별·왕관·리본)', items: [['heart', 'hachuping'], ['star', 'bitnaping'], ['crown', 'kkuraeping'], ['ribbon', 'joaping']] },
      { title: '기초 도형 크게 따라 그리기 (동그라미·네모·세모·별)', items: [['circle', 'posilping'], ['square', 'mideoping'], ['triangle', 'chachaping'], ['star', 'raraping']] },
      { title: '보석과 마법봉 따라 그리기', items: [['diamond', 'haengunping'], ['wand', 'chorongping'], ['heart', 'shashaping'], ['crown', 'nanaping']] },
      { title: '리본과 네모·긴 네모 따라 그리기', items: [['ribbon', 'bangleping'], ['square', 'mallangping'], ['rectangle', 'ppanjjakping'], ['diamond', 'haengunping']] },
      { title: '마법 도형 모두 모여라', items: [['heart', 'hachuping'], ['wand', 'chorongping'], ['circle', 'chachaping'], ['triangle', 'mideoping']] }
    ];
    const shape = (i, c, e = {}) => {
      const s = pickSet(SHAPE_SETS, i, e);
      return TP.renderShapeDrawPage(c, { title: s.title, pageLabel: P, items: s.items.map(([sh, char]) => ({ shape: sh, char })) });
    };

    // 5) 티니핑 짝짓기 8세트 (같은 친구 / 이름 / 하트 개수 / 마법 소품)
    const MATCH_SETS = [
      { title: '똑같은 티니핑 친구 짝짓기 1', mode: 'same', chars: ['hachuping', 'joaping', 'kkuraeping', 'bitnaping'] },
      { title: '티니핑 친구와 이름 짝짓기 1', mode: 'name', chars: ['hachuping', 'bangleping', 'mideoping', 'shashaping'] },
      { title: '티니핑 하트 개수 짝짓기 (1~5)', mode: 'count', chars: ['hachuping', 'chachaping', 'posilping', 'chorongping'], nums: [2, 4, 5, 3] },
      { title: '티니핑과 마법 소품 짝짓기', mode: 'symbol', chars: ['hachuping', 'kkuraeping', 'joaping', 'chorongping'] },
      { title: '똑같은 티니핑 친구 짝짓기 2', mode: 'same', chars: ['haengunping', 'chachaping', 'posilping', 'chorongping'] },
      { title: '티니핑 친구와 이름 짝짓기 2', mode: 'name', chars: ['raraping', 'chachaping', 'haengunping', 'bitnaping'] },
      { title: '티니핑 별·하트 개수 짝짓기 (6~10)', mode: 'count', chars: ['bitnaping', 'nanaping', 'mallangping', 'ppanjjakping'], nums: [6, 8, 9, 7] },
      { title: '티니핑 친구와 이름 짝짓기 3', mode: 'name', chars: ['joaping', 'kkuraeping', 'posilping', 'ppanjjakping'] }
    ];
    const match = (i, c, e = {}) => {
      const s = pickSet(MATCH_SETS, i, e);
      return TP.renderMatchPage(c, {
        title: s.title,
        mode: s.mode,
        chars: s.chars,
        nums: s.nums,
        seed: seed + 43 * (i + 1),
        pageLabel: P
      });
    };

    // 6) 규칙 찾기 8세트 (티니핑 친구 규칙 + 숫자 규칙 혼합!)
    const PATTERN_SETS = [
      { title: '다음 티니핑 친구는 누구일까요? 1',
        patterns: [
          { kind: 'char', seq: ['hachuping', 'raraping', 'hachuping', 'raraping'], ans: 'hachuping', choices: ['hachuping', 'raraping'] },
          { kind: 'char', seq: ['joaping', 'bangleping', 'joaping', 'bangleping'], ans: 'joaping', choices: ['bangleping', 'joaping'] },
          { kind: 'char', seq: ['hachuping', 'hachuping', 'bitnaping', 'hachuping', 'hachuping'], ans: 'bitnaping', choices: ['hachuping', 'bitnaping'] },
          { kind: 'char', seq: ['shashaping', 'posilping', 'mallangping', 'shashaping', 'posilping'], ans: 'mallangping', choices: ['shashaping', 'mallangping'] }
        ] },
      { title: '규칙 찾기 2: 숫자가 어떤 순서로 나올까요?',
        patterns: [
          { kind: 'num', seq: [1, 2, 1, 2], ans: 1 },
          { kind: 'num', seq: [2, 4, 2, 4], ans: 2 },
          { kind: 'num', seq: [1, 2, 3, 4], ans: 5 },
          { kind: 'num', seq: [2, 4, 6, 8], ans: 10 }
        ] },
      { title: '다음 티니핑 친구는 누구일까요? 2',
        patterns: [
          { kind: 'char', seq: ['haengunping', 'kkuraeping', 'haengunping', 'kkuraeping'], ans: 'haengunping', choices: ['kkuraeping', 'haengunping'] },
          { kind: 'char', seq: ['bitnaping', 'chorongping', 'chorongping', 'bitnaping', 'chorongping'], ans: 'chorongping', choices: ['bitnaping', 'chorongping'] },
          { kind: 'char', seq: ['chachaping', 'mideoping', 'nanaping', 'chachaping', 'mideoping'], ans: 'nanaping', choices: ['nanaping', 'mideoping'] },
          { kind: 'char', seq: ['ppanjjakping', 'hachuping', 'ppanjjakping', 'hachuping'], ans: 'ppanjjakping', choices: ['hachuping', 'ppanjjakping'] }
        ] },
      { title: '규칙 찾기 4: 몇씩 뛰어 갈까요?', subtitle: '숫자가 몇씩 커지거나 작아지는지 세어 보고, 다음 숫자를 써 봐요.', cheer: '하나 건너뛰면 어떻게 될까?',
        patterns: [
          { kind: 'num', seq: [1, 3, 5, 7], ans: 9 },
          { kind: 'num', seq: [10, 9, 8, 7], ans: 6 },
          { kind: 'num', seq: [9, 7, 5, 3], ans: 1 },
          { kind: 'num', seq: [1, 4, 7], ans: 10 }
        ] },
      { title: '규칙 찾기 5: 짝꿍 묶음 찾기', subtitle: '되풀이되는 묶음을 찾아 손가락으로 짚어 보고, 다음 숫자를 써 봐요.', cheer: '묶음을 찾으면 참 쉬워!',
        patterns: [
          { kind: 'num', seq: [1, 1, 2, 2], ans: 3 },
          { kind: 'num', seq: [3, 3, 4, 4], ans: 5 },
          { kind: 'num', seq: [1, 2, 3, 1], ans: 2 },
          { kind: 'num', seq: [5, 5, 6, 6], ans: 7 }
        ] },
      { title: '다음 티니핑 친구는 누구일까요? 3',
        patterns: [
          { kind: 'char', seq: ['posilping', 'posilping', 'shashaping', 'posilping', 'posilping'], ans: 'shashaping', choices: ['posilping', 'shashaping'] },
          { kind: 'char', seq: ['raraping', 'joaping', 'raraping', 'joaping'], ans: 'raraping', choices: ['raraping', 'joaping'] },
          { kind: 'char', seq: ['mideoping', 'bangleping', 'bangleping', 'mideoping', 'bangleping'], ans: 'bangleping', choices: ['mideoping', 'bangleping'] },
          { kind: 'char', seq: ['bitnaping', 'chorongping', 'ppanjjakping', 'bitnaping', 'chorongping'], ans: 'ppanjjakping', choices: ['bitnaping', 'ppanjjakping'] }
        ] },
      { title: '규칙 찾기 7: 거꾸로 내려가요', subtitle: '숫자가 하나씩, 둘씩 작아져요. 다음에 올 숫자를 써 봐요.', cheer: '거꾸로 세어 보자!',
        patterns: [
          { kind: 'num', seq: [5, 4, 3, 2], ans: 1 },
          { kind: 'num', seq: [10, 8, 6, 4], ans: 2 },
          { kind: 'num', seq: [8, 7, 6, 5], ans: 4 },
          { kind: 'num', seq: [7, 5, 3], ans: 1 }
        ] },
      { title: '규칙 찾기 8: 큰 수로 뛰어 세기', subtitle: '둘씩, 다섯씩, 열씩 뛰어 세요. 소리 내어 세면서 다음 숫자를 써 봐요.', cheer: '껑충껑충 크게 뛰자!',
        patterns: [
          { kind: 'num', seq: [2, 4, 6, 8], ans: 10 },
          { kind: 'num', seq: [5, 10, 15], ans: 20 },
          { kind: 'num', seq: [10, 20, 30], ans: 40 },
          { kind: 'num', seq: [3, 6, 9], ans: 12 }
        ] }
    ];
    const patternMax = wb.patternMax === 20 ? 20 : 10;
    const pattern = (i, c, e = {}) => {
      if (e.gen === 'char') {
        return TP.renderPatternDrawPage(c, {
          title: `규칙 찾기 ${i + 1}: 새로 뽑은 티니핑 친구 규칙`,
          pageLabel: P,
          patterns: TP.generateCharPatterns({ seed: seed + 137 * (i + 1) })
        });
      }
      const gen = e.gen === 10 || e.gen === 20 ? e.gen : null;
      if (gen || (!Number.isInteger(e.set) && (i >= PATTERN_SETS.length || wb.patternNew))) {
        const n = i + 1;
        const max = gen || patternMax;
        if (!gen && wb.patternMode === 'char') {
          return TP.renderPatternDrawPage(c, {
            title: `규칙 찾기 ${n}: 새로 뽑은 티니핑 친구 규칙`,
            pageLabel: P,
            patterns: TP.generateCharPatterns({ seed: seed + 137 * n })
          });
        }
        return TP.renderPatternDrawPage(c, {
          title: `규칙 찾기 ${n}: 새로 뽑은 숫자 규칙 (1~${max})`,
          subtitle: '되풀이·커지기·작아지기 가운데 어떤 규칙인지 찾고, 다음 숫자를 써 봐요.',
          cheer: '어떤 규칙일까? 소리 내어 읽어 보자.',
          pageLabel: P,
          patterns: TP.generatePatterns({ seed: seed + 131 * n, max })
        });
      }
      const s = pickSet(PATTERN_SETS, i, e);
      return TP.renderPatternDrawPage(c, {
        title: s.title, subtitle: s.subtitle, cheer: s.cheer, pageLabel: P,
        patterns: s.patterns
      });
    };

    // 7) 숫자 쓰기 7세트
    const NUMBER_SETS = [
      { digits: [1, 2, 3, 4, 5], title: '숫자 1, 2, 3, 4, 5 따라 쓰기' },
      { digits: [6, 7, 8, 9, 0], title: '숫자 6, 7, 8, 9, 0 따라 쓰기' },
      { digits: [1, 4, 7, 2, 5], title: '곧은 선이 많은 숫자 쓰기 (1·4·7·2·5)' },
      { digits: [0, 3, 6, 8, 9], title: '동글동글 숫자 쓰기 (0·3·6·8·9)' },
      { digits: [2, 5, 6, 9, 3], title: '헷갈리는 숫자 쓰기 (2·5·6·9·3)' },
      { digits: [11, 12, 13, 14, 15], title: '11부터 15까지 따라 쓰기' },
      { digits: [16, 17, 18, 19, 20], title: '16부터 20까지 따라 쓰기' }
    ];
    const number = (i, c, e = {}) => {
      if (Array.isArray(e.digits) && e.digits.length) {
        return TP.renderNumberTracePage(c, { digits: e.digits, title: `숫자 ${e.digits.join(', ')} 따라 쓰기`, pageLabel: P });
      }
      const s = NUMBER_SETS[i % NUMBER_SETS.length];
      return TP.renderNumberTracePage(c, { digits: s.digits, title: s.title, pageLabel: P });
    };

    // 8) 연산 놀이
    const MATH_FIXED = [
      { op: 'add', base: { subtitle: '하트와 별을 모두 모으면 몇 개일까요? 답을 말하고 칸에 써 봐요.', cheer: '하트를 모두 세어 보자!' },
        fixed: { title: '티니핑 하트 모으기 덧셈 놀이 (1~10)',
          problems: [[2, 1, '+', 3], [3, 2, '+', 5], [4, 3, '+', 7], [5, 4, '+', 9], [6, 4, '+', 10]] },
        genTitle: `티니핑 덧셈 놀이 (${rangeName})` },
      { op: 'sub', base: { subtitle: '더하고 뺀 숫자를 말해 보고 칸에 차근차근 써 봐요.', cheer: '더하고 빼기도 차근차근 해 보자.' },
        fixed: { title: '티니핑 뺄셈과 큰 덧셈 놀이 (1~20)',
          problems: [[8, 3, '−', 5], [10, 4, '−', 6], [12, 5, '−', 7], [15, 3, '−', 12], [16, 4, '+', 20]] },
        genTitle: `티니핑 뺄셈 놀이 (${rangeName})` },
      { op: 'mix', base: { subtitle: `${childName ? `${childName}의 ` : ''}보너스 문제예요. 곱셈과 두 자릿수 덧셈의 답을 써 봐요.`, cheer: '우와, 큰 숫자도 잘하네!' },
        fixed: { title: `${TP.josa(TP.mainName(cfg), '과/와')} 함께하는 큰 수·곱셈 놀이`,
          problems: [[3, 2, '×', 6], [4, 3, '×', 12], [5, 3, '×', 15], [24, 12, '+', 36], [100, 24, '+', 124]] },
        genTitle: `${TP.mainName(cfg)}의 섞어 풀기 (${rangeName})` }
    ];
    const OP_NAME = { add: '덧셈', sub: '뺄셈', mul: '곱셈', mix: '섞어 풀기' };
    const RANGE_NAME = { '10': '1~10', '20': '1~20', '2digit': '두 자릿수', '3digit': '세 자릿수' };
    const math = (i, c, e = {}) => {
      if (OP_NAME[e.op] || RANGE_NAME[e.range]) {
        const op = OP_NAME[e.op] ? e.op : (MATH_FIXED[i] ? MATH_FIXED[i].op : 'add');
        const range = RANGE_NAME[e.range] ? e.range : (mathRange || '10');
        return TP.renderMathPuzzlePage(c, {
          op, range, seed: seed + 50 + i * 31, pageLabel: P,
          title: `티니핑 ${OP_NAME[op]} 놀이 (${RANGE_NAME[range]})`,
          subtitle: '하트와 별을 보고 답을 말한 뒤 칸에 써 봐요.',
          cheer: '하나씩 차근차근 풀어 보자.'
        });
      }
      if (i < MATH_FIXED.length) {
        const m = MATH_FIXED[i];
        const body = mathRange
          ? { op: m.op, range: mathRange, seed: seed + 13 + i, title: m.genTitle }
          : { title: m.fixed.title, problems: m.fixed.problems.map(([a, b, sym, ans]) => ({ a, b, sym, ans })) };
        return TP.renderMathPuzzlePage(c, Object.assign({ pageLabel: P }, m.base, body));
      }
      const ops = ['add', 'sub', 'mix'];
      const op = ops[(i - MATH_FIXED.length) % 3];
      const range = mathRange || '10';
      return TP.renderMathPuzzlePage(c, {
        op, range, seed: seed + 50 + i * 31, pageLabel: P,
        title: `티니핑 ${OP_NAME[op]} 더 해 보기 (${RANGE_NAME[range]})`,
        subtitle: '새로 뽑은 문제예요. 답을 말한 뒤 칸에 써 봐요.',
        cheer: '한 장 더, 할 수 있어!'
      });
    };

    // 9) 한글 영역 (이름 쓰기 / 티니핑 이름 / 자음·모음 / 글자 만들기 / 낱말)
    const hasWords = (e) => Array.isArray(e.words) && e.words.length;
    const hname = (i, c, e = {}) => TP.renderHangulPage(c, hasWords(e)
      ? { words: e.words, title: `${owner} 낱말 따라 쓰기`, pageLabel: P }
      : {
          title: childName ? `내 이름은 ${childName}, ${TP.mainName(cfg)}·티니핑 쓰기` : `${TP.mainName(cfg)}·티니핑·하트 따라 쓰기`,
          words: childName ? [childName, TP.mainName(cfg), '티니핑', '하트'] : [TP.mainName(cfg), '티니핑', '하트', '반짝'],
          pageLabel: P
        });

    const tpNamePresets = ['tp-group-1', 'tp-group-2', 'tp-group-3'];
    const firstTpName = tpNamePresets.includes(wb.tpNameGroup) ? wb.tpNameGroup : tpNamePresets[0];
    const tpNameOrder = [firstTpName, ...tpNamePresets.filter((p) => p !== firstTpName)];
    const tpname = (i, c, e = {}) => TP.renderHangulPage(c, {
      preset: tpNamePresets.includes(e.preset) ? e.preset : tpNameOrder[i % tpNameOrder.length],
      pageLabel: P
    });

    const JAMO_SETS = [
      { letters: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ'], title: '자음 ㄱ ㄴ ㄷ ㄹ ㅁ 따라 쓰기' },
      { letters: ['ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅎ'], title: '자음 ㅂ ㅅ ㅇ ㅈ ㅎ 따라 쓰기' },
      { letters: ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅣ'], title: '모음 ㅏ ㅓ ㅗ ㅜ ㅣ 따라 쓰기' },
      { letters: ['ㅊ', 'ㅋ', 'ㅌ', 'ㅍ'], title: '자음 ㅊ ㅋ ㅌ ㅍ 따라 쓰기' },
      { letters: ['ㅑ', 'ㅕ', 'ㅛ', 'ㅠ', 'ㅡ'], title: '모음 ㅑ ㅕ ㅛ ㅠ ㅡ 따라 쓰기' }
    ];
    const jamo = (i, c, e = {}) => TP.renderJamoTracePage(c, Object.assign({ pageLabel: P }, pickSet(JAMO_SETS, i, e)));

    const SYLL_SETS = [
      { title: '자음과 ㅏ가 만나면 (가 나 다 라 마)', rows: [['ㄱ', 'ㅏ', '가'], ['ㄴ', 'ㅏ', '나'], ['ㄷ', 'ㅏ', '다'], ['ㄹ', 'ㅏ', '라'], ['ㅁ', 'ㅏ', '마']] },
      { title: '자음과 ㅗ가 만나면 (고 노 도 로 모)', rows: [['ㄱ', 'ㅗ', '고'], ['ㄴ', 'ㅗ', '노'], ['ㄷ', 'ㅗ', '도'], ['ㄹ', 'ㅗ', '로'], ['ㅁ', 'ㅗ', '모']] },
      { title: '여러 모음과 만나면 (바 서 오 주 히)', rows: [['ㅂ', 'ㅏ', '바'], ['ㅅ', 'ㅓ', '서'], ['ㅇ', 'ㅗ', '오'], ['ㅈ', 'ㅜ', '주'], ['ㅎ', 'ㅣ', '히']] }
    ];
    const syll = (i, c, e = {}) => TP.renderSyllableBuildPage(c, Object.assign({ pageLabel: P }, pickSet(SYLL_SETS, i, e)));

    const WORD_SETS = [
      { title: '티니핑 마법 낱말 따라 쓰기', words: ['하트', '왕관', '리본', '보석', '별빛'] },
      { title: '한글 숫자 따라 쓰기 (하나~다섯)', words: ['하나', '둘', '셋', '넷', '다섯'] },
      { title: '동물 친구 낱말 따라 쓰기', words: ['토끼', '고양이', '나비', '오리', '사자'] },
      { title: '맛있는 간식 낱말 따라 쓰기', words: ['케이크', '딸기', '우유', '쿠키', '사탕'] }
    ];
    const chunkTitle = (base, k, n) => (n > 1 ? `${base} ${k + 1}` : base);
    const hword = (i, c, e = {}, idx = i) => {
      if (hasWords(e)) return TP.renderHangulPage(c, { words: e.words, title: `${owner} 낱말 따라 쓰기`, pageLabel: P });
      if (idx < hangulChunks.length) {
        return TP.renderHangulPage(c, { words: hangulChunks[idx], title: chunkTitle(`${owner} 낱말 따라 쓰기`, idx, hangulChunks.length), pageLabel: P });
      }
      const s = WORD_SETS[Math.max(0, i - hangulChunks.length) % WORD_SETS.length];
      return TP.renderHangulPage(c, { words: s.words, title: s.title, pageLabel: P });
    };

    // 10) 영어 영역
    const ENGLISH_SETS = [
      { preset: 'tp-magic' },
      { preset: 'tp-feelings' },
      { preset: 'num-1-5' },
      { preset: 'num-6-10' },
      { preset: 'alpha-straight' },
      { preset: 'alpha-1' },
      { preset: 'alpha-2' },
      { title: '티니핑 사랑 영어 (LOVE · FAIRY · CAKE)', items: [['LOVE', 'hachuping'], ['FAIRY', 'chorongping'], ['CAKE', 'shashaping'], ['CLOUD', 'posilping'], ['SPARK', 'ppanjjakping']] }
    ];
    const english = (i, c, e = {}, idx = i) => {
      if (hasWords(e)) return TP.renderEnglishPage(c, { words: e.words, title: `${owner} 영어 단어 따라 쓰기`, pageLabel: P });
      if (idx < englishChunks.length) {
        return TP.renderEnglishPage(c, { words: englishChunks[idx], title: chunkTitle(`${owner} 영어 단어 따라 쓰기`, idx, englishChunks.length), pageLabel: P });
      }
      const s = ENGLISH_SETS[Math.max(0, i - englishChunks.length) % ENGLISH_SETS.length];
      return TP.renderEnglishPage(c, s.preset
        ? { preset: s.preset, pageLabel: P }
        : { title: s.title, items: s.items.map(([word, char]) => ({ word, char })), pageLabel: P });
    };

    TP.WORKBOOK_EDIT_SETS = {
      line: LINE_SETS.map((s) => s.title),
      shape: SHAPE_SETS.map((s) => s.title),
      match: MATCH_SETS.map((s) => s.title),
      pattern: PATTERN_SETS.map((s) => s.title),
      jamo: JAMO_SETS.map((s) => s.title),
      syll: SYLL_SETS.map((s) => s.title)
    };

    const MAKERS = {
      cover: (i, c) => TP.renderCoverPage(c),
      sticker: (i, c) => TP.renderStickerPage(c),
      line, maze, decor, shape, match, pattern, number, math, hname, tpname, jamo, syll, hword, english
    };

    // ---------------- 조합 ----------------
    const counts = wb.counts || {};
    const countOf = (t) => {
      const n = counts[t.key];
      return Math.max(0, Math.min(t.max, Number.isFinite(n) ? n : t.def));
    };
    const keys = WORKBOOK_TYPES.map((t) => t.key);
    const order = (Array.isArray(wb.order) ? wb.order.filter((k) => keys.includes(k)) : [])
      .concat(keys.filter((k) => !(wb.order || []).includes(k)));
    const round = Math.max(1, wb.round || 1);
    const edits = wb.edits || {};
    const bump = wb.bump || {};
    const levels = wb.levels || {};
    const FIXED_ONE = { cover: 1, sticker: 1, hname: 1 };

    const front = [];
    const mainList = [];
    const spread = [];
    order.forEach((key) => {
      const t = WORKBOOK_TYPES.find((x) => x.key === key);
      const n = countOf(t);
      for (let i = 0; i < n; i += 1) {
        const v = FIXED_ONE[key] ? 0 : i + (round - 1) * n + (bump[`${key}:${i}`] || 0) * Math.max(1, n);
        const d = { key, i, v };
        if (key === 'cover' || key === 'sticker') front.push(d);
        else if (key === 'pattern') spread.push(d);
        else mainList.push(d);
      }
    });

    const body = mainList.slice();
    spread.forEach((d, k) => {
      const at = mainList.length === 0 ? body.length
        : Math.round(((k + 1) * (mainList.length + 1)) / (spread.length + 1)) + k;
      body.splice(Math.min(at, body.length), 0, d);
    });

    const DAYS = { 5: ['월', '화', '수', '목', '금'], 7: ['월', '화', '수', '목', '금', '토', '일'] }[wb.week] || null;
    if (DAYS && body.length) {
      const per = Math.ceil(body.length / DAYS.length);
      body.forEach((d, k) => {
        const day = Math.floor(k / per);
        const inDay = k - day * per;
        const dayTotal = Math.min(per, body.length - day * per);
        d.day = `${DAYS[day]}요일 ${inDay + 1}/${dayTotal}`;
      });
    }

    const baseLevel = cfg.level || 1;
    const levelFor = (d, pos) => {
      if (levels[d.key]) return levels[d.key];
      if (wb.progressive && body.length > 1) {
        return Math.min(3, baseLevel + Math.floor(((3 - baseLevel + 1) * pos) / body.length));
      }
      return baseLevel;
    };

    const all = front.concat(body);
    const rendered = all.map((d) => {
      const pos = body.indexOf(d);
      const answers = [];
      const c = Object.assign({}, cfg, {
        level: pos >= 0 ? levelFor(d, pos) : baseLevel,
        dayLabel: d.day || '',
        __answers: answers
      });
      if (d.key === 'sticker') {
        c.stickerPlan = body.map((b) => ({ day: b.day ? b.day.split(' ')[0] : '' }));
      }
      const html = MAKERS[d.key](d.v, c, edits[`${d.key}:${d.i}`] || {}, d.i);
      const title = (html.match(/<h1 class="sheet-title">([^<]*)<\/h1>/) || [])[1] || WORKBOOK_TYPES.find((t) => t.key === d.key).label;
      return { d, html, title, answers };
    });

    const FRONT_NAME = { cover: '표지', sticker: '칭찬판', answers: '정답' };
    const dayOf = (d) => body.indexOf(d) + 1;
    const labelOf = (d) => (FRONT_NAME[d.key] || `DAY-${dayOf(d)}`);
    const entries = wb.answerKey ? rendered.map((r, k) => ({ r, k }))
      .filter(({ r }) => r.answers.length)
      .map(({ r }) => ({ page: labelOf(r.d), title: r.title.replace(/&amp;/g, '&'), answers: r.answers })) : [];
    const KEY_PER = 16;
    const keyPages = wb.answerKey ? Math.max(1, Math.ceil(entries.length / KEY_PER)) : 0;
    const total = rendered.length + keyPages;
    for (let q = 0; q < keyPages; q += 1) {
      rendered.push({
        d: { key: 'answers', i: q },
        title: keyPages > 1 ? `부모님용 정답 ${q + 1}` : '부모님용 정답',
        html: TP.renderAnswerKeyPage(Object.assign({}, cfg, { dayLabel: '' }), entries.slice(q * KEY_PER, (q + 1) * KEY_PER),
          { pageLabel: P, title: keyPages > 1 ? `부모님용 정답 (${q + 1}/${keyPages})` : undefined }),
        answers: []
      });
    }

    return rendered.map((r) => r.html
      .replace('<section class="a4-page', `<section data-wb="${r.d.key}:${r.d.i}" data-label="${labelOf(r.d)}" data-title="${r.title.replace(/"/g, '&quot;')}" class="a4-page`)
      .replace(/__PAGE__/g, r.d.key === 'answers' && keyPages > 1 ? `정답 ${r.d.i + 1}/${keyPages}` : labelOf(r.d))
      .replace(/__TOTAL__/g, String(total)));
  }

  window.TP.WORKBOOK_TYPES = WORKBOOK_TYPES;
  window.TP.buildWorkbookPages = buildWorkbookPages;
})();
