#!/usr/bin/env node
/**
 * 게임 페이지의 UI(버튼·탭·선택 표시)에 남은 옛 파랑을 새 주색으로 바꾼다. 여러 번 돌려도 같은 결과.
 * 게임 그림(블록 조각 색, 카드 뒷면, 테트리스 네온 판, 스도쿠 입력 숫자 파랑)은 그대로 둔다.
 * 사용법: node scripts/redesign-game-ui.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const P = '#d9480f';
const PH = '#bf3f0c';
const RULES = {
  snake: [
    [/linear-gradient\(135deg, #6366f1, #4f46e5\)/g, `linear-gradient(135deg, #ff8a3d, ${P})`],
  ],
  'block-puzzle': [
    [/--bp-cell2: #e9eef5/, '--bp-cell2: #eeeeeb'],
    [/--bp-cell2: #2b384b/, '--bp-cell2: #25272b'],
    [/(\.bp-btn \{[^}]*?background: )#3b82f6/, `$1${P}`],
    [/(\.bp-btn:hover \{ background: )#2563eb/, `$1${PH}`],
  ],
  gomoku: [
    [/(\.gm-seg button\.active, \.dark \.gm-seg button\.active \{ background: )#3b82f6/, `$1${P}`],
    [/(\.gm-btn\.primary \{ background: )#3b82f6; border-color: #3b82f6/, `$1${P}; border-color: ${P}`],
    [/(\.gm-btn\.primary:hover \{ background: )#2563eb/, `$1${PH}`],
    [/(\.dark \.gm-btn\.primary \{ background: )#3b82f6; border-color: #3b82f6/, `$1${P}; border-color: ${P}`],
  ],
  'memory-game': [
    [/linear-gradient\(135deg, #3b82f6, #2563eb\)/g, `linear-gradient(135deg, #ff8a3d, ${P})`],
    // 카드 뒷면 36장이 모두 주황이면 시끄러워서 먹색 바탕 + 주황 물음표
    [/(\.memory-card-front \{\s*background: )linear-gradient\(135deg, #ff8a3d, #d9480f\);(\s*color: )white;/, '$1linear-gradient(135deg, #2e3035, #1b1c1f);$2#ff8a3d;'],
    [/(\.difficulty-btns button\.active \{[^}]*?background: )#3b82f6/g, `$1${P}`],
    [/(\.dark \.difficulty-btns button\.active \{ background: )#3b82f6/, `$1${P}`],
  ],
  minesweeper: [
    [/(\.difficulty-btns button\.active \{[^}]*?background: )#3b82f6/g, `$1${P}`],
    [/(\.dark \.difficulty-btns button\.active \{ background: )#3b82f6/, `$1${P}`],
  ],
  'falling-blocks': [
    // 남색 판 → 먹색 (네온 하늘색 빛은 게임 그림이라 둔다)
    [/linear-gradient\(135deg, #1e3a5f, #0f2744\)/g, 'linear-gradient(135deg, #2e3035, #1b1c1f)'],
    [/#0c1222(?![0-9a-fA-F])/gi, '#111214'],
    [/#0a0f1a(?![0-9a-fA-F])/gi, '#0b0c0e'],
    [/#1a1a2e(?![0-9a-fA-F])/gi, '#1b1c1f'],
  ],
  solitaire: [
    [/repeating-linear-gradient\(45deg, #2563eb 0 5px, #1d4ed8 5px 10px\)/, `repeating-linear-gradient(45deg, ${P} 0 5px, ${PH} 5px 10px)`],
    [/(border-color: )#1e3a8a/, '$1#842c0b'],
    [/(\.sol-mode\.active \{ background: )#3b82f6/, `$1${P}`],
    [/(\.dark \.sol-mode\.active \{ background: )#3b82f6/, `$1${P}`],
    [/(\.sol-win \.sol-btn \{[^}]*?background: )#3b82f6/, `$1${P}`],
    [/(\.sol-win \.sol-btn:hover \{ background: )#2563eb/, `$1${PH}`],
  ],
  sudoku: [
    [/--sd-peer: #eff3fa/, '--sd-peer: #f1f1ee'],
    [/--sd-peer: #273449/, '--sd-peer: #25272b'],
    [/(\.sd-diff button\.active, \.sd-tool\.on \{ background: )#3b82f6/, `$1${P}`],
    [/(\.sd-ov-btn \{[^}]*?background: )#3b82f6/, `$1${P}`],
    [/(\.sd-ov-btn:hover \{ background: )#2563eb/, `$1${PH}`],
  ],
  'typing-game': [
    [/--tg-bg: #f5f7fb/, '--tg-bg: #f6f6f4'],
    [/--tg-line: #dfe5ee/, '--tg-line: #e1e1dd'],
    [/--tg-accent: #2563eb/, `--tg-accent: ${P}`],
    [/--tg-line: #273244/, '--tg-line: #2e3035'],
    [/--tg-accent: #60a5fa/, '--tg-accent: #ff8a3d'],
  ],
};

let n = 0;
for (const base of ['tools/game', 'en/tools/game']) {
  for (const [id, rules] of Object.entries(RULES)) {
    const f = path.join(ROOT, base, `${id}.html`);
    if (!fs.existsSync(f)) continue;
    const src = fs.readFileSync(f, 'utf8');
    let s = src;
    for (const [re, to] of rules) s = s.replace(re, to);
    if (s !== src) { fs.writeFileSync(f, s); n++; }
  }
}
console.log(`게임 UI 색 바꿈: ${n}개 파일`);
