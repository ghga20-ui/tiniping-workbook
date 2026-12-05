/* ==========================================================================
   Vector Stroke-Order Engine & 3-Level Fine-Motor Tracing Guides (Teenieping)
   - Accurate stroke paths for digits 0~9, uppercase A~Z, 24 Hangul jamo,
     and 10 shapes (including heart, crown, ribbon, wand)
   - 3 scaffolding levels calibrated for 3+ year-old fine-motor growth:
       Level 1 (입문): Wide soft-gray tracing road + start dot + number + arrow
       Level 2 (연습): Crisp thick dashed guide + start dot + subtle arrow
       Level 3 (도전): Faint dashed guide (or start-dot-only for last box)
   ========================================================================== */
(function () {
  window.TP = window.TP || {};

  const DIGIT_STROKES = {
    '0': [
      { d: 'M 50 14 C 24 14 20 86 50 86 C 80 86 76 14 50 14', start: [50, 14], dir: [-0.95, 0.25] }
    ],
    '1': [
      { d: 'M 36 28 L 52 14 L 52 86', start: [36, 28], dir: [0.75, -0.65] }
    ],
    '2': [
      { d: 'M 26 32 C 26 12 74 12 74 32 C 74 52 26 68 24 85 L 78 85', start: [26, 32], dir: [0.45, -0.88] }
    ],
    '3': [
      { d: 'M 28 24 C 34 12 72 12 72 30 C 72 44 54 48 42 49 C 60 50 76 56 76 72 C 76 88 34 90 26 76', start: [28, 24], dir: [0.75, -0.65] }
    ],
    '4': [
      { d: 'M 54 14 L 22 64 L 80 64', start: [54, 14], dir: [-0.55, 0.83] },
      { d: 'M 64 34 L 64 86', start: [64, 34], dir: [0, 1] }
    ],
    '5': [
      { d: 'M 32 16 L 28 48 C 40 40 74 42 74 64 C 74 86 36 90 26 76', start: [32, 16], dir: [-0.12, 0.99] },
      { d: 'M 32 16 L 74 16', start: [32, 16], dir: [1, 0] }
    ],
    '6': [
      { d: 'M 68 16 C 42 16 24 40 24 64 C 24 84 40 88 52 88 C 68 88 76 76 76 64 C 76 50 64 44 50 44 C 36 44 26 52 24 64', start: [68, 16], dir: [-0.85, 0.5] }
    ],
    '7': [
      { d: 'M 24 18 L 76 18 L 42 86', start: [24, 18], dir: [1, 0] }
    ],
    '8': [
      { d: 'M 50 48 C 30 46 26 16 50 16 C 74 16 70 46 50 48 C 26 50 22 86 50 86 C 78 86 74 50 50 48', start: [50, 16], dir: [-0.95, 0.28] }
    ],
    '9': [
      { d: 'M 74 36 C 74 52 60 56 48 56 C 32 56 24 46 24 34 C 24 20 36 14 50 14 C 66 14 74 24 74 38 L 74 62 C 74 80 58 88 38 84', start: [74, 36], dir: [-0.5, -0.85] }
    ]
  };

  const ALPHA_STROKES = {
    'A': [
      { d: 'M 50 14 L 22 86', start: [50, 14], dir: [-0.36, 0.93] },
      { d: 'M 50 14 L 78 86', start: [50, 14], dir: [0.36, 0.93] },
      { d: 'M 32 62 L 68 62', start: [32, 62], dir: [1, 0] }
    ],
    'B': [
      { d: 'M 28 14 L 28 86', start: [28, 14], dir: [0, 1] },
      { d: 'M 28 14 L 58 14 C 76 14 76 48 56 48 L 28 48', start: [28, 14], dir: [1, 0] },
      { d: 'M 28 48 L 60 48 C 80 48 80 86 58 86 L 28 86', start: [28, 48], dir: [1, 0] }
    ],
    'C': [
      { d: 'M 76 28 C 66 10 24 12 24 50 C 24 88 66 90 76 72', start: [76, 28], dir: [-0.7, -0.7] }
    ],
    'D': [
      { d: 'M 26 14 L 26 86', start: [26, 14], dir: [0, 1] },
      { d: 'M 26 14 L 52 14 C 82 14 82 86 52 86 L 26 86', start: [26, 14], dir: [1, 0] }
    ],
    'E': [
      { d: 'M 28 14 L 28 86', start: [28, 14], dir: [0, 1] },
      { d: 'M 28 14 L 74 14', start: [28, 14], dir: [1, 0] },
      { d: 'M 28 49 L 66 49', start: [28, 49], dir: [1, 0] },
      { d: 'M 28 86 L 74 86', start: [28, 86], dir: [1, 0] }
    ],
    'F': [
      { d: 'M 28 14 L 28 86', start: [28, 14], dir: [0, 1] },
      { d: 'M 28 14 L 74 14', start: [28, 14], dir: [1, 0] },
      { d: 'M 28 49 L 66 49', start: [28, 49], dir: [1, 0] }
    ],
    'G': [
      { d: 'M 76 28 C 66 10 24 12 24 50 C 24 88 66 90 76 74 L 76 52 L 54 52', start: [76, 28], dir: [-0.7, -0.7] }
    ],
    'H': [
      { d: 'M 26 14 L 26 86', start: [26, 14], dir: [0, 1] },
      { d: 'M 74 14 L 74 86', start: [74, 14], dir: [0, 1] },
      { d: 'M 26 50 L 74 50', start: [26, 50], dir: [1, 0] }
    ],
    'I': [
      { d: 'M 50 14 L 50 86', start: [50, 14], dir: [0, 1] },
      { d: 'M 32 14 L 68 14', start: [32, 14], dir: [1, 0] },
      { d: 'M 32 86 L 68 86', start: [32, 86], dir: [1, 0] }
    ],
    'J': [
      { d: 'M 64 14 L 64 66 C 64 88 30 88 26 70', start: [64, 14], dir: [0, 1] },
      { d: 'M 42 14 L 78 14', start: [42, 14], dir: [1, 0] }
    ],
    'K': [
      { d: 'M 28 14 L 28 86', start: [28, 14], dir: [0, 1] },
      { d: 'M 74 14 L 28 54', start: [74, 14], dir: [-0.76, 0.65] },
      { d: 'M 44 42 L 76 86', start: [44, 42], dir: [0.6, 0.8] }
    ],
    'L': [
      { d: 'M 28 14 L 28 86 L 74 86', start: [28, 14], dir: [0, 1] }
    ],
    'M': [
      { d: 'M 20 86 L 20 14 L 50 58 L 80 14 L 80 86', start: [20, 86], dir: [0, -1] }
    ],
    'N': [
      { d: 'M 24 86 L 24 14 L 76 86 L 76 14', start: [24, 86], dir: [0, -1] }
    ],
    'O': [
      { d: 'M 50 14 C 20 14 20 86 50 86 C 80 86 80 14 50 14', start: [50, 14], dir: [-0.95, 0.25] }
    ],
    'P': [
      { d: 'M 28 14 L 28 86', start: [28, 14], dir: [0, 1] },
      { d: 'M 28 14 L 58 14 C 80 14 80 54 58 54 L 28 54', start: [28, 14], dir: [1, 0] }
    ],
    'Q': [
      { d: 'M 50 14 C 20 14 20 84 50 84 C 80 84 80 14 50 14', start: [50, 14], dir: [-0.95, 0.25] },
      { d: 'M 56 64 L 80 88', start: [56, 64], dir: [0.7, 0.7] }
    ],
    'R': [
      { d: 'M 28 14 L 28 86', start: [28, 14], dir: [0, 1] },
      { d: 'M 28 14 L 58 14 C 78 14 78 52 56 52 L 28 52', start: [28, 14], dir: [1, 0] },
      { d: 'M 52 52 L 76 86', start: [52, 52], dir: [0.58, 0.81] }
    ],
    'S': [
      { d: 'M 74 26 C 68 10 26 12 26 32 C 26 50 76 48 76 70 C 76 90 30 90 24 72', start: [74, 26], dir: [-0.7, -0.7] }
    ],
    'T': [
      { d: 'M 18 16 L 82 16', start: [18, 16], dir: [1, 0] },
      { d: 'M 50 16 L 50 86', start: [50, 16], dir: [0, 1] }
    ],
    'U': [
      { d: 'M 26 14 L 26 60 C 26 90 74 90 74 60 L 74 14', start: [26, 14], dir: [0, 1] }
    ],
    'V': [
      { d: 'M 22 14 L 50 86 L 78 14', start: [22, 14], dir: [0.36, 0.93] }
    ],
    'W': [
      { d: 'M 14 14 L 30 86 L 50 38 L 70 86 L 86 14', start: [14, 14], dir: [0.22, 0.97] }
    ],
    'X': [
      { d: 'M 24 14 L 76 86', start: [24, 14], dir: [0.58, 0.81] },
      { d: 'M 76 14 L 24 86', start: [76, 14], dir: [-0.58, 0.81] }
    ],
    'Y': [
      { d: 'M 22 14 L 50 50', start: [22, 14], dir: [0.6, 0.8] },
      { d: 'M 78 14 L 50 50 L 50 86', start: [78, 14], dir: [-0.6, 0.8] }
    ],
    'Z': [
      { d: 'M 22 16 L 78 16 L 22 84 L 78 84', start: [22, 16], dir: [1, 0] }
    ]
  };

  // Shape paths (0..100 box) — includes Teenieping magic shapes!
  const SHAPE_PATHS = {
    heart: {
      label: '하트',
      color: '#EC4899',
      d: 'M 50 30 C 42 12 14 14 14 38 C 14 60 36 74 50 88 C 64 74 86 60 86 38 C 86 14 58 12 50 30 Z',
      start: [50, 30], dir: [-0.78, -0.62]
    },
    crown: {
      label: '왕관',
      color: '#F59E0B',
      d: 'M 14 78 L 14 34 L 34 54 L 50 22 L 66 54 L 86 34 L 86 78 Z',
      start: [14, 78], dir: [0, -1]
    },
    ribbon: {
      label: '리본',
      color: '#F43F5E',
      d: 'M 50 50 L 16 24 Q 10 50 16 76 L 50 50 L 84 24 Q 90 50 84 76 Z',
      start: [50, 50], dir: [-0.8, -0.6]
    },
    wand: {
      label: '별 마법봉',
      color: '#8B5CF6',
      strokes: [
        { d: 'M 50 8 L 58 26 L 78 28 L 63 40 L 68 58 L 50 48 L 32 58 L 37 40 L 22 28 L 42 26 Z', start: [50, 8], dir: [0.42, 0.91] },
        { d: 'M 50 50 L 50 92', start: [50, 50], dir: [0, 1] }
      ]
    },
    mirror: {
      label: '하트 손거울',
      color: '#EC4899',
      strokes: [
        { d: 'M 50 24 C 44 10 20 12 20 32 C 20 49 38 59 50 68 C 62 59 80 49 80 32 C 80 12 56 10 50 24 Z', start: [50, 24], dir: [-0.78, -0.62] },
        { d: 'M 50 68 L 50 92', start: [50, 68], dir: [0, 1] }
      ]
    },
    mic: {
      label: '마법 마이크',
      color: '#9333EA',
      strokes: [
        { d: 'M 50 10 A 21 21 0 1 0 50.01 10 Z', start: [50, 10], dir: [-1, 0] },
        { d: 'M 40 52 L 44 90 L 56 90 L 60 52', start: [40, 52], dir: [0.1, 0.99] }
      ]
    },
    wateringcan: {
      label: '희망 물뿌리개',
      color: '#65A30D',
      strokes: [
        { d: 'M 30 38 L 72 38 L 72 82 L 30 82 Z', start: [30, 38], dir: [1, 0] },
        { d: 'M 30 64 L 10 38', start: [30, 64], dir: [-0.6, -0.8] },
        { d: 'M 72 44 C 92 44 92 76 72 76', start: [72, 44], dir: [0.95, 0.3] }
      ]
    },
    brush: {
      label: '친절 브러시',
      color: '#F59E0B',
      strokes: [
        { d: 'M 50 10 C 26 10 26 62 50 62 C 74 62 74 10 50 10', start: [50, 10], dir: [-0.95, 0.25] },
        { d: 'M 50 62 L 50 92', start: [50, 62], dir: [0, 1] }
      ],
      decorSvg: '<circle cx="43" cy="28" r="2.2" fill="#94A3B8" /><circle cx="57" cy="28" r="2.2" fill="#94A3B8" /><circle cx="43" cy="40" r="2.2" fill="#94A3B8" /><circle cx="57" cy="40" r="2.2" fill="#94A3B8" /><circle cx="50" cy="34" r="2.2" fill="#94A3B8" />'
    },
    popper: {
      label: '웃음 폭죽',
      color: '#F43F5E',
      strokes: [
        { d: 'M 14 84 L 44 26 L 74 56 Z', start: [14, 84], dir: [0.46, -0.89] },
        { d: 'M 62 34 L 84 14', start: [62, 34], dir: [0.74, -0.67] },
        { d: 'M 72 44 L 92 38', start: [72, 44], dir: [0.95, -0.3] }
      ]
    },
    umbrella: {
      label: '믿음 우산',
      color: '#0EA5E9',
      strokes: [
        { d: 'M 12 48 A 38 34 0 0 1 88 48 L 12 48', start: [12, 48], dir: [0.3, -0.95] },
        { d: 'M 50 48 L 50 82 C 50 92 36 92 36 82', start: [50, 48], dir: [0, 1] }
      ]
    },
    clover: {
      label: '행운 네잎클로버',
      color: '#9333EA',
      strokes: [
        { d: 'M 50 44 C 34 26 36 10 50 10 C 64 10 66 26 50 44', start: [50, 10], dir: [-0.9, 0.4] },
        { d: 'M 56 50 C 74 34 90 36 90 50 C 90 64 74 66 56 50', start: [90, 50], dir: [-0.4, 0.9] },
        { d: 'M 50 56 C 66 74 64 90 50 90 C 36 90 34 74 50 56', start: [50, 90], dir: [-0.9, -0.4] },
        { d: 'M 44 50 C 26 66 10 64 10 50 C 10 36 26 34 44 50', start: [10, 50], dir: [0.4, -0.9] }
      ]
    },
    snowman: {
      label: '평화 눈사람',
      color: '#38BDF8',
      strokes: [
        { d: 'M 50 12 A 16 16 0 1 0 50.01 12 Z', start: [50, 12], dir: [-1, 0] },
        { d: 'M 50 44 A 22 22 0 1 0 50.01 44 Z', start: [50, 44], dir: [-1, 0] }
      ],
      decorSvg: '<circle cx="44" cy="25" r="2" fill="#64748B" /><circle cx="56" cy="25" r="2" fill="#64748B" /><circle cx="50" cy="60" r="2" fill="#64748B" /><circle cx="50" cy="70" r="2" fill="#64748B" />'
    },
    sun: {
      label: '열정 태양 거울',
      color: '#E11D48',
      strokes: [
        { d: 'M 50 18 A 22 22 0 1 0 50.01 18 Z', start: [50, 18], dir: [-1, 0] },
        { d: 'M 50 62 L 50 92', start: [50, 62], dir: [0, 1] }
      ],
      decorSvg: '<g stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"><line x1="50" y1="6" x2="50" y2="12" /><line x1="22" y1="16" x2="27" y2="21" /><line x1="78" y1="16" x2="73" y2="21" /><line x1="16" y1="40" x2="22" y2="40" /><line x1="78" y1="40" x2="84" y2="40" /></g>'
    },
    icecream: {
      label: '달콤 아이스크림',
      color: '#38BDF8',
      strokes: [
        { d: 'M 24 44 C 22 14 78 14 76 44', start: [24, 44], dir: [0.15, -0.98] },
        { d: 'M 24 44 L 76 44 L 50 90 Z', start: [24, 44], dir: [1, 0] }
      ]
    },
    cottoncandy: {
      label: '폭신 솜사탕',
      color: '#F472B6',
      strokes: [
        { d: 'M 26 58 C 12 58 12 36 26 34 C 28 14 54 10 64 24 C 82 22 88 46 74 58 Z', start: [26, 58], dir: [-0.8, -0.6] },
        { d: 'M 50 58 L 50 92', start: [50, 58], dir: [0, 1] }
      ]
    },
    ball: {
      label: '말랑 탱탱볼',
      color: '#F97316',
      strokes: [
        { d: 'M 50 14 A 36 36 0 1 0 50.01 14 Z', start: [50, 14], dir: [-1, 0] },
        { d: 'M 15 50 Q 50 32 85 50', start: [15, 50], dir: [0.9, -0.42] }
      ]
    },
    flute: {
      label: '치유 플루트',
      color: '#60A5FA',
      strokes: [
        { d: 'M 12 66 L 80 24 L 88 36 L 20 78 Z', start: [12, 66], dir: [0.85, -0.52] }
      ],
      decorSvg: '<circle cx="36" cy="59" r="3" fill="none" stroke="#64748B" stroke-width="2" /><circle cx="50" cy="50" r="3" fill="none" stroke="#64748B" stroke-width="2" /><circle cx="64" cy="41" r="3" fill="none" stroke="#64748B" stroke-width="2" />'
    },
    witchhat: {
      label: '빤짝 마녀 모자',
      color: '#EAB308',
      strokes: [
        { d: 'M 24 68 L 50 14 L 76 68', start: [24, 68], dir: [0.43, -0.9] },
        { d: 'M 10 68 Q 50 84 90 68', start: [10, 68], dir: [0.95, 0.3] }
      ],
      decorSvg: '<path d="M 46 46 L 50 38 L 54 46 L 62 47 L 56 52 L 58 60 L 50 56 L 42 60 L 44 52 L 38 47 Z" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linejoin="round" />'
    },
    star: {
      label: '별',
      color: '#F59E0B',
      d: 'M 50 10 L 61 36 L 90 38 L 68 56 L 75 86 L 50 70 L 25 86 L 32 56 L 10 38 L 39 36 Z',
      start: [50, 10], dir: [0.4, 0.9]
    },
    diamond: {
      label: '보석 (마름모)',
      color: '#A855F7',
      d: 'M 50 12 L 86 50 L 50 88 L 14 50 Z',
      start: [50, 12], dir: [0.7, 0.7]
    },
    circle: {
      label: '동그라미 (원)',
      color: '#EF4444',
      d: 'M 50 14 A 36 36 0 1 0 50.01 14 Z',
      start: [50, 14], dir: [-1, 0]
    },
    square: {
      label: '네모 (정사각형)',
      color: '#14B8A6',
      d: 'M 16 16 L 84 16 L 84 84 L 16 84 Z',
      start: [16, 16], dir: [1, 0]
    },
    triangle: {
      label: '세모 (삼각형)',
      color: '#0EA5E9',
      d: 'M 50 14 L 86 84 L 14 84 Z',
      start: [50, 14], dir: [0.45, 0.89]
    },
    rectangle: {
      label: '긴 네모 (직사각형)',
      color: '#F97316',
      d: 'M 12 24 L 88 24 L 88 76 L 12 76 Z',
      start: [12, 24], dir: [1, 0]
    }
  };

  // 한글 자음·모음 획순 (교과서 쓰는 순서, 0..100 기준)
  const HANGUL_STROKES = {
    'ㄱ': [{ d: 'M 22 24 L 74 24 L 74 84', start: [22, 24], dir: [1, 0] }],
    'ㄴ': [{ d: 'M 28 18 L 28 78 L 80 78', start: [28, 18], dir: [0, 1] }],
    'ㄷ': [
      { d: 'M 26 22 L 76 22', start: [26, 22], dir: [1, 0] },
      { d: 'M 26 22 L 26 80 L 78 80', start: [26, 22], dir: [0, 1] }
    ],
    'ㄹ': [
      { d: 'M 24 18 L 74 18 L 74 48', start: [24, 18], dir: [1, 0] },
      { d: 'M 26 48 L 74 48', start: [26, 48], dir: [1, 0] },
      { d: 'M 26 48 L 26 82 L 78 82', start: [26, 48], dir: [0, 1] }
    ],
    'ㅁ': [
      { d: 'M 26 20 L 26 80', start: [26, 20], dir: [0, 1] },
      { d: 'M 26 20 L 74 20 L 74 80', start: [26, 20], dir: [1, 0] },
      { d: 'M 26 80 L 74 80', start: [26, 80], dir: [1, 0] }
    ],
    'ㅂ': [
      { d: 'M 28 16 L 28 84', start: [28, 16], dir: [0, 1] },
      { d: 'M 72 16 L 72 84', start: [72, 16], dir: [0, 1] },
      { d: 'M 28 50 L 72 50', start: [28, 50], dir: [1, 0] },
      { d: 'M 28 84 L 72 84', start: [28, 84], dir: [1, 0] }
    ],
    'ㅅ': [
      { d: 'M 50 18 C 46 50 34 70 20 84', start: [50, 18], dir: [-0.3, 0.95] },
      { d: 'M 50 46 C 58 64 70 76 82 84', start: [50, 46], dir: [0.55, 0.83] }
    ],
    'ㅇ': [
      { d: 'M 50 18 C 30 18 18 33 18 51 C 18 70 32 84 50 84 C 68 84 82 70 82 51 C 82 33 70 18 50 18', start: [50, 18], dir: [-0.95, 0.25] }
    ],
    'ㅈ': [
      { d: 'M 22 22 L 74 22 C 62 46 44 68 20 84', start: [22, 22], dir: [1, 0] },
      { d: 'M 50 52 C 60 66 70 76 84 84', start: [50, 52], dir: [0.6, 0.8] }
    ],
    'ㅎ': [
      { d: 'M 40 14 L 60 14', start: [40, 14], dir: [1, 0] },
      { d: 'M 20 30 L 80 30', start: [20, 30], dir: [1, 0] },
      { d: 'M 50 42 C 36 42 30 52 30 62 C 30 74 40 84 50 84 C 60 84 70 74 70 62 C 70 52 64 42 50 42', start: [50, 42], dir: [-0.95, 0.2] }
    ],
    'ㅏ': [
      { d: 'M 38 14 L 38 86', start: [38, 14], dir: [0, 1] },
      { d: 'M 38 50 L 72 50', start: [38, 50], dir: [1, 0] }
    ],
    'ㅓ': [
      { d: 'M 28 50 L 62 50', start: [28, 50], dir: [1, 0] },
      { d: 'M 62 14 L 62 86', start: [62, 14], dir: [0, 1] }
    ],
    'ㅗ': [
      { d: 'M 50 32 L 50 62', start: [50, 32], dir: [0, 1] },
      { d: 'M 16 62 L 84 62', start: [16, 62], dir: [1, 0] }
    ],
    'ㅜ': [
      { d: 'M 16 38 L 84 38', start: [16, 38], dir: [1, 0] },
      { d: 'M 50 38 L 50 78', start: [50, 38], dir: [0, 1] }
    ],
    'ㅣ': [{ d: 'M 50 14 L 50 86', start: [50, 14], dir: [0, 1] }],
    'ㅊ': [
      { d: 'M 40 12 L 60 12', start: [40, 12], dir: [1, 0] },
      { d: 'M 22 30 L 74 30 C 62 52 44 72 20 86', start: [22, 30], dir: [1, 0] },
      { d: 'M 50 58 C 60 70 70 80 84 86', start: [50, 58], dir: [0.6, 0.8] }
    ],
    'ㅋ': [
      { d: 'M 22 22 L 74 22 L 74 84', start: [22, 22], dir: [1, 0] },
      { d: 'M 26 52 L 74 52', start: [26, 52], dir: [1, 0] }
    ],
    'ㅌ': [
      { d: 'M 26 20 L 76 20', start: [26, 20], dir: [1, 0] },
      { d: 'M 28 50 L 72 50', start: [28, 50], dir: [1, 0] },
      { d: 'M 26 22 L 26 82 L 78 82', start: [26, 22], dir: [0, 1] }
    ],
    'ㅍ': [
      { d: 'M 18 22 L 82 22', start: [18, 22], dir: [1, 0] },
      { d: 'M 36 24 L 38 78', start: [36, 24], dir: [0, 1] },
      { d: 'M 64 24 L 62 78', start: [64, 24], dir: [0, 1] },
      { d: 'M 14 80 L 86 80', start: [14, 80], dir: [1, 0] }
    ],
    'ㅑ': [
      { d: 'M 38 14 L 38 86', start: [38, 14], dir: [0, 1] },
      { d: 'M 38 38 L 70 38', start: [38, 38], dir: [1, 0] },
      { d: 'M 38 62 L 70 62', start: [38, 62], dir: [1, 0] }
    ],
    'ㅕ': [
      { d: 'M 26 38 L 60 38', start: [26, 38], dir: [1, 0] },
      { d: 'M 26 62 L 60 62', start: [26, 62], dir: [1, 0] },
      { d: 'M 62 14 L 62 86', start: [62, 14], dir: [0, 1] }
    ],
    'ㅛ': [
      { d: 'M 36 34 L 36 62', start: [36, 34], dir: [0, 1] },
      { d: 'M 64 34 L 64 62', start: [64, 34], dir: [0, 1] },
      { d: 'M 16 62 L 84 62', start: [16, 62], dir: [1, 0] }
    ],
    'ㅠ': [
      { d: 'M 16 38 L 84 38', start: [16, 38], dir: [1, 0] },
      { d: 'M 36 40 L 36 76', start: [36, 40], dir: [0, 1] },
      { d: 'M 64 40 L 64 76', start: [64, 40], dir: [0, 1] }
    ],
    'ㅡ': [{ d: 'M 14 50 L 86 50', start: [14, 50], dir: [1, 0] }]
  };

  function arrowSvg(x, y, dx, dy, color, size = 7) {
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const ax = x + dx * 13;
    const ay = y + dy * 13;
    return `<g transform="translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${angle.toFixed(1)})">
      <polygon points="${size},0 ${-size * 0.7},${-size * 0.65} ${-size * 0.7},${size * 0.65}" fill="${color}" />
    </g>`;
  }

  function placeStrokeBadges(strokes, dotColor, arrowColor, arrowSize, badgeRadius, showNumbers) {
    const placed = [];
    const out = [];
    strokes.forEach((st, idx) => {
      let [sx, sy] = st.start;
      const [dx, dy] = st.dir;
      const collides = placed.some(([px, py]) => Math.hypot(px - sx, py - sy) < 15);
      if (collides) {
        sx = sx + dx * 15;
        sy = sy + dy * 15;
      }
      placed.push([sx, sy]);
      out.push(arrowSvg(sx, sy, dx, dy, arrowColor, arrowSize));
      if (showNumbers) {
        out.push(`
          <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${badgeRadius}" fill="${dotColor}" stroke="#FFFFFF" stroke-width="1.4" />
          <text x="${sx.toFixed(1)}" y="${(sy + 3.9).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF" font-family="'NanumSquareRound', sans-serif">${idx + 1}</text>
        `);
      } else {
        out.push(`<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${badgeRadius}" fill="${dotColor}" opacity="0.85" />`);
      }
    });
    return out;
  }

  function renderVectorTraceBox(ch, opts = {}) {
    const key = String(ch).toUpperCase();
    const strokes = DIGIT_STROKES[key] || ALPHA_STROKES[key] || HANGUL_STROKES[key];
    if (!strokes) {
      return renderFontTraceBox(ch, opts);
    }

    const level = opts.level || 1;
    const size = opts.size || 84;
    const isModel = !!opts.isModel;
    const isBlankChallenge = !!opts.isBlankChallenge;
    const bw = !!opts.bw;
    const modelColor = bw ? '#1E293B' : (opts.accentColor || '#BE185D');
    const dotColor = bw ? '#1E293B' : '#E11D48';
    const arrowColor = bw ? '#475569' : '#3B82F6';

    let inner = [];
    inner.push(`
      <rect x="2" y="2" width="96" height="96" rx="10"
        fill="${isModel ? (bw ? '#F8FAFC' : '#FDF2F8') : '#FFFFFF'}"
        stroke="${isModel ? modelColor : '#CBD5E1'}"
        stroke-width="${isModel ? '2.6' : '2'}" />
      <line x1="50" y1="6" x2="50" y2="94" stroke="#E2E8F0" stroke-width="1.3" stroke-dasharray="4 4" />
      <line x1="6" y1="50" x2="94" y2="50" stroke="#E2E8F0" stroke-width="1.3" stroke-dasharray="4 4" />
    `);

    if (isModel) {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="${modelColor}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />`);
      });
      inner.push(...placeStrokeBadges(strokes, dotColor, arrowColor, 5.5, 8, true));
    } else if (isBlankChallenge) {
      const [sx, sy] = strokes[0].start;
      inner.push(`<circle cx="${sx}" cy="${sy}" r="5.5" fill="${dotColor}" opacity="0.7" />`);
    } else if (level === 1) {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="#CBD5E1" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />`);
        inner.push(`<path d="${st.d}" fill="none" stroke="#64748B" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round" stroke-linejoin="round" />`);
      });
      inner.push(...placeStrokeBadges(strokes, dotColor, arrowColor, 5.2, 7.5, true));
    } else if (level === 2) {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="#94A3B8" stroke-width="6.5" stroke-dasharray="7 6" stroke-linecap="round" stroke-linejoin="round" />`);
      });
      inner.push(...placeStrokeBadges(strokes, dotColor, '#94A3B8', 4.5, 5, false));
    } else {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="#CBD5E1" stroke-width="4" stroke-dasharray="5 7" stroke-linecap="round" stroke-linejoin="round" />`);
      });
      const [sx, sy] = strokes[0].start;
      inner.push(`<circle cx="${sx}" cy="${sy}" r="4.2" fill="${dotColor}" opacity="0.65" />`);
    }

    return `<svg class="trace-box" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${inner.join('')}</svg>`;
  }

  function renderFontTraceBox(ch, opts = {}) {
    const level = opts.level || 1;
    const size = opts.size || 88;
    const isModel = !!opts.isModel;
    const isBlankChallenge = !!opts.isBlankChallenge;
    const bw = !!opts.bw;
    const modelColor = bw ? '#1E293B' : (opts.accentColor || '#BE185D');
    const dotColor = bw ? '#1E293B' : '#E11D48';

    const safeCh = String(ch).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const isHangul = /[\uAC00-\uD7A3\u3131-\u318E]/.test(ch);
    const fontSize = isHangul ? 64 : 66;
    const fontFamily = isHangul
      ? "'HakgyoansimBadasseugi', 'NanumSquareRound', 'Malgun Gothic', sans-serif"
      : "'NanumSquareRound', 'Malgun Gothic', sans-serif";
    const fontWeight = isHangul ? '400' : '800';
    const textY = isHangul ? 72 : 73;

    let inner = [];
    inner.push(`
      <rect x="2" y="2" width="96" height="96" rx="10"
        fill="${isModel ? (bw ? '#F8FAFC' : '#FDF2F8') : '#FFFFFF'}"
        stroke="${isModel ? modelColor : '#CBD5E1'}"
        stroke-width="${isModel ? '2.6' : '2'}" />
      <line x1="50" y1="6" x2="50" y2="94" stroke="#E2E8F0" stroke-width="1.3" stroke-dasharray="4 4" />
      <line x1="6" y1="50" x2="94" y2="50" stroke="#E2E8F0" stroke-width="1.3" stroke-dasharray="4 4" />
    `);

    if (isModel) {
      inner.push(`
        <text x="50" y="${textY}" text-anchor="middle"
          font-family="${fontFamily}"
          font-weight="${fontWeight}" font-size="${fontSize}" fill="${modelColor}">${safeCh}</text>
      `);
    } else if (isBlankChallenge) {
      inner.push(`<circle cx="26" cy="26" r="4.5" fill="${dotColor}" opacity="0.65" />`);
    } else if (level === 1) {
      inner.push(`
        <text x="50" y="${textY}" text-anchor="middle"
          font-family="${fontFamily}"
          font-weight="${fontWeight}" font-size="${fontSize}"
          fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="3 2">${safeCh}</text>
        <circle cx="24" cy="24" r="4.5" fill="${dotColor}" opacity="0.85" />
      `);
    } else if (level === 2) {
      inner.push(`
        <text x="50" y="${textY}" text-anchor="middle"
          font-family="${fontFamily}"
          font-weight="${fontWeight}" font-size="${fontSize}"
          fill="#F8FAFC" stroke="#64748B" stroke-width="2.2" stroke-dasharray="4 3">${safeCh}</text>
        <circle cx="24" cy="24" r="3.8" fill="${dotColor}" opacity="0.7" />
      `);
    } else {
      inner.push(`
        <text x="50" y="${textY}" text-anchor="middle"
          font-family="${fontFamily}"
          font-weight="${fontWeight}" font-size="${fontSize}"
          fill="none" stroke="#CBD5E1" stroke-width="1.8" stroke-dasharray="3 4">${safeCh}</text>
      `);
    }

    return `<svg class="trace-box" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${inner.join('')}</svg>`;
  }

  function renderAnswerTraceBoxes(answer, opts = {}) {
    const str = String(answer);
    const size = opts.size || (str.length <= 2 ? 64 : (str.length === 3 ? 54 : 46));
    const boxes = str.split('').map((digit) =>
      renderVectorTraceBox(digit, {
        level: opts.level || 1,
        size,
        bw: !!opts.bw,
        accentColor: opts.accentColor || '#BE185D',
        isBlankChallenge: !!opts.hideAnswer
      })
    );
    return `<span class="answer-trace-group">${boxes.join('')}</span>`;
  }

  function renderShapeTrace(shapeKey, opts = {}) {
    const shape = SHAPE_PATHS[shapeKey] || SHAPE_PATHS.heart;
    const level = opts.level || 1;
    const size = opts.size || 170;
    const bw = !!opts.bw;
    const dotColor = bw ? '#1E293B' : '#E11D48';
    const arrowColor = bw ? '#475569' : '#3B82F6';
    const roadColor = '#E2E8F0';
    const strokes = Array.isArray(shape.strokes)
      ? shape.strokes
      : [{ d: shape.d, start: shape.start, dir: shape.dir }];
    const multi = strokes.length > 1;

    let inner = [];
    if (shape.decorSvg) inner.push(shape.decorSvg);

    if (level === 1) {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="${roadColor}" stroke-width="${multi ? 12 : 14}" stroke-linejoin="round" stroke-linecap="round" />`);
        inner.push(`<path d="${st.d}" fill="none" stroke="#64748B" stroke-width="2.2" stroke-dasharray="5 5" stroke-linejoin="round" stroke-linecap="round" />`);
      });
      if (multi) {
        inner.push(...placeStrokeBadges(strokes, dotColor, arrowColor, 5, 7, true));
      } else {
        const [sx, sy] = strokes[0].start;
        inner.push(arrowSvg(sx, sy, strokes[0].dir[0], strokes[0].dir[1], arrowColor, 5.5));
        inner.push(`<circle cx="${sx}" cy="${sy}" r="5.5" fill="${dotColor}" stroke="#FFFFFF" stroke-width="1.5" />`);
      }
    } else if (level === 2) {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="#94A3B8" stroke-width="5.5" stroke-dasharray="7 6" stroke-linejoin="round" stroke-linecap="round" />`);
      });
      inner.push(...placeStrokeBadges(strokes, dotColor, '#94A3B8', 4.5, 4.8, false));
    } else {
      strokes.forEach((st) => {
        inner.push(`<path d="${st.d}" fill="none" stroke="#CBD5E1" stroke-width="3.2" stroke-dasharray="5 7" stroke-linejoin="round" stroke-linecap="round" />`);
      });
      const [sx, sy] = strokes[0].start;
      inner.push(`<circle cx="${sx}" cy="${sy}" r="4.2" fill="${dotColor}" opacity="0.7" />`);
    }

    return `<svg class="shape-trace-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${inner.join('')}</svg>`;
  }

  function renderLineTrack(type, opts = {}) {
    const level = opts.level || 1;
    const bw = !!opts.bw;
    const w = opts.width || 430;
    const h = opts.height || 76;
    const cy = h / 2;
    const dotColor = bw ? '#1E293B' : '#E11D48';
    const arrowColor = bw ? '#475569' : '#EC4899';

    let d = '';
    if (type === 'straight') {
      d = `M 16 ${cy} L ${w - 18} ${cy}`;
    } else if (type === 'gentle-wave') {
      const seg = (w - 34) / 4;
      d = `M 16 ${cy} Q ${16 + seg * 0.5} ${cy - 22} ${16 + seg} ${cy} T ${16 + seg * 2} ${cy} T ${16 + seg * 3} ${cy} T ${w - 18} ${cy}`;
    } else if (type === 'big-bumps') {
      const seg = (w - 34) / 5;
      let parts = [`M 16 ${cy + 14}`];
      for (let i = 0; i < 5; i++) {
        const x1 = 16 + i * seg;
        const x2 = x1 + seg;
        const xm = (x1 + x2) / 2;
        parts.push(`Q ${xm} ${cy - 28} ${x2} ${cy + 14}`);
      }
      d = parts.join(' ');
    } else if (type === 'zigzag') {
      const seg = (w - 34) / 6;
      let parts = [`M 16 ${cy + 16}`];
      for (let i = 1; i <= 6; i++) {
        const x = 16 + i * seg;
        const y = i % 2 === 1 ? cy - 18 : cy + 16;
        parts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      d = parts.join(' ');
    } else if (type === 'stairs') {
      const steps = 4;
      const sx = (w - 34) / steps;
      let parts = [`M 16 ${cy + 18}`];
      for (let i = 0; i < steps; i++) {
        const x = 16 + i * sx;
        const topY = cy - 18;
        const botY = cy + 18;
        parts.push(`L ${(x + sx * 0.5).toFixed(1)} ${botY} L ${(x + sx * 0.5).toFixed(1)} ${topY} L ${(x + sx).toFixed(1)} ${topY} L ${(x + sx).toFixed(1)} ${botY}`);
      }
      d = parts.join(' ');
    } else if (type === 'castle') {
      const steps = 5;
      const sx = (w - 34) / steps;
      let parts = [`M 16 ${cy + 15}`];
      for (let i = 0; i < steps; i++) {
        const x = 16 + i * sx;
        parts.push(`L ${x.toFixed(1)} ${cy - 15} L ${(x + sx * 0.55).toFixed(1)} ${cy - 15} L ${(x + sx * 0.55).toFixed(1)} ${cy + 15} L ${(x + sx).toFixed(1)} ${cy + 15}`);
      }
      d = parts.join(' ');
    } else if (type === 'loops') {
      const seg = (w - 34) / 4;
      let parts = [`M 16 ${cy}`];
      for (let i = 0; i < 4; i++) {
        const x = 16 + i * seg;
        parts.push(`C ${x + seg * 0.3} ${cy - 28}, ${x + seg * 0.7} ${cy + 28}, ${x + seg} ${cy}`);
      }
      d = parts.join(' ');
    }

    const startY = (type === 'straight' || type === 'gentle-wave' || type === 'loops')
      ? cy
      : (type === 'big-bumps' ? cy + 14 : (type === 'stairs' ? cy + 18 : cy + 15));

    let inner = [];
    if (level === 1) {
      inner.push(`<path d="${d}" fill="none" stroke="#E2E8F0" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" />`);
      inner.push(`<path d="${d}" fill="none" stroke="#64748B" stroke-width="2.6" stroke-dasharray="7 6" stroke-linecap="round" stroke-linejoin="round" />`);
    } else if (level === 2) {
      inner.push(`<path d="${d}" fill="none" stroke="#94A3B8" stroke-width="5.5" stroke-dasharray="8 7" stroke-linecap="round" stroke-linejoin="round" />`);
    } else {
      inner.push(`<path d="${d}" fill="none" stroke="#CBD5E1" stroke-width="3.2" stroke-dasharray="6 9" stroke-linecap="round" stroke-linejoin="round" />`);
    }

    inner.push(`<circle cx="16" cy="${startY}" r="7" fill="${dotColor}" stroke="#FFFFFF" stroke-width="2" />`);
    inner.push(`<polygon points="${w - 10},${startY} ${w - 22},${startY - 7} ${w - 22},${startY + 7}" fill="${arrowColor}" />`);

    return `<svg class="line-track-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="${h}">${inner.join('')}</svg>`;
  }

  function renderPropPreview(shapeKey, opts = {}) {
    const shape = SHAPE_PATHS[shapeKey] || SHAPE_PATHS.heart;
    const size = opts.size || 58;
    const bw = !!opts.bw;
    const stroke = bw ? '#1E293B' : (opts.stroke || shape.color || '#BE185D');
    const fill = bw ? '#FFFFFF' : (opts.fill || '#FDF2F8');
    const strokes = Array.isArray(shape.strokes)
      ? shape.strokes
      : [{ d: shape.d, start: shape.start, dir: shape.dir }];
    const paths = strokes.map((st, idx) =>
      `<path d="${st.d}" fill="${idx === 0 && /Z\s*$/i.test(st.d) ? fill : 'none'}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round" />`
    ).join('');
    return `<svg class="prop-preview-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${paths}${shape.decorSvg || ''}</svg>`;
  }

  window.TP.DIGIT_STROKES = DIGIT_STROKES;
  window.TP.ALPHA_STROKES = ALPHA_STROKES;
  window.TP.HANGUL_STROKES = HANGUL_STROKES;
  window.TP.SHAPE_PATHS = SHAPE_PATHS;
  window.TP.renderVectorTraceBox = renderVectorTraceBox;
  window.TP.renderFontTraceBox = renderFontTraceBox;
  window.TP.renderAnswerTraceBoxes = renderAnswerTraceBoxes;
  window.TP.renderShapeTrace = renderShapeTrace;
  window.TP.renderPropPreview = renderPropPreview;
  window.TP.renderLineTrack = renderLineTrack;
})();
