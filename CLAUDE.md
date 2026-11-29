# Toolneat 도구 추가 가이드

> **2026-11 리디자인(시안 E) 적용 완료.** 디자인·배치·문구·애드센스·다국어 규칙은 [`docs/redesign/README.md`](docs/redesign/README.md) 가 기준이다. 새 페이지를 만들 때는 `docs/redesign/design.md`, `docs/redesign/writing.md`, 언어를 더할 때는 `docs/redesign/i18n.md` 를 먼저 본다. 설명 글은 글자 수를 맞추지 않는다 (writing.md 4번). `docs/` 는 빌드 때 지워지므로 배포되지 않는다.

## 현재 도구 수
| 카테고리 | 수량 | 색상 |
|---------|-----|------|
| Dev | 35 | `from-blue-500 to-blue-600` |
| Life | 58 | `from-green-500 to-green-600` |
| PDF | 9 | `from-red-500 to-red-600` |
| Game | 10 | `from-purple-500 to-pink-500` |
| **총합** | **112** | |

---

## 도구 추가 시 필수 수정 파일

### 1. 도구 파일 생성
```
/tools/{category}/{tool-id}.html       ← 한글
/en/tools/{category}/{tool-id}.html    ← 영어
```
⚠️ **폴더/index.html 구조 사용 금지!** → Cloudflare Pages에서 trailing slash 리다이렉트 발생

**필수 `<head>` 태그 (순서대로):**
```html
<head>
<!-- 1. AdSense (가장 먼저) -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8846557285079359"
     crossorigin="anonymous"></script>

  <!-- 2. 기본 메타 -->
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>도구 이름 - Toolneat</title>
  <meta name="description" content="도구 설명">

  <!-- 3. Canonical & hreflang (⚠️ trailing slash 금지!) -->
  <link rel="canonical" href="https://toolneat.com/tools/{category}/{tool-id}">
  <link rel="alternate" hreflang="ko" href="https://toolneat.com/tools/{category}/{tool-id}">
  <link rel="alternate" hreflang="en" href="https://toolneat.com/en/tools/{category}/{tool-id}">
  <link rel="alternate" hreflang="x-default" href="https://toolneat.com/tools/{category}/{tool-id}">

  <!-- 4. Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Toolneat">
  <meta property="og:title" content="도구 이름 - Toolneat">
  <meta property="og:description" content="도구 설명">
  <meta property="og:url" content="https://toolneat.com/tools/{category}/{tool-id}">
  <meta property="og:image" content="https://toolneat.com/assets/images/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#2563eb">

  <!-- 5. Favicon (전부 필수!) -->
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/svg+xml" href="/assets/icons/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/icons/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.json">

  <!-- 6. CSS -->
  <link rel="stylesheet" href="/assets/css/style.css">

  <!-- 7. JS -->
  <script src="https://cdn.jsdelivr.net/npm/fuse.js@7.0.0"></script>
  <script src="/assets/js/common.js"></script>
  <script src="/assets/js/i18n.js"></script>
  <script src="/assets/js/tools-data.js"></script>
  <script src="/assets/js/components.js"></script>
  <script src="/assets/js/search.js" defer></script>
  <script src="/assets/js/tn.js" defer></script>

  <!-- 8. JSON-LD Schema -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "도구 이름",
    "description": "도구 설명",
    "url": "https://toolneat.com/tools/{category}/{tool-id}",
    "applicationCategory": "DeveloperApplication",
    "operatingSystem": "Any",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
    "provider": { "@type": "Organization", "name": "Toolneat", "url": "https://toolneat.com" }
  }
  </script>
</head>
```

**Body 필수 (2026-11 새 틀, 디자인 부품은 `src/tn.css`):**
- `<script src="/assets/js/tn.js" defer></script>` 를 search.js 다음에 넣는다 (탭·복사·메뉴 표시)
- 본문은 아래 틀을 따른다. 처음엔 옛 틀(`main > .container-main > div.mb-6[h1] > div.card > section…`)로 만들고 `node scripts/redesign-tool-pages.js --only {tool-id}` 를 돌려도 된다 (여러 번 돌려도 같은 결과)

```html
<main class="flex-1 tn-page">
  <div class="tn-head">                      <!-- 게임은 class="tn-head tn-flat" -->
    <div class="container-main">
      <nav class="tn-crumb" aria-label="위치"><a href="/">홈</a><span aria-hidden="true">/</span><a href="/tools/{category}">개발 도구</a></nav>
      <h1 data-i18n="tools.{toolId}.title">도구 이름</h1>
      <p class="tn-lede" data-i18n="tools.{toolId}.description">한 줄 설명</p>
    </div>
  </div>
  <div class="container-main tn-lift">
    <div class="tn-work">
      <div class="tn-main tn-panel"><div class="tn-panel-body"> 도구 화면 </div></div>
      <aside class="tn-aside">
        <nav class="tn-others">…같은 분류 다른 도구 링크…</nav>
        <div class="tn-ad tn-side" aria-hidden="true"><span>광고</span><div></div></div>
      </aside>
    </div>
    <div class="tn-doc"> <section class="tn-sec">설명 글</section> … </div>
    <div class="tn-ad tn-rect" aria-hidden="true"><span>광고</span><div></div></div>
  </div>
</main>
```
- 게임은 옆 칸(tn-aside) 없이 `<div class="tn-solo">` 안에 `div.card.game-container` 와 그 바로 뒤 `<!-- embed-share:start --><!-- embed-share:end -->` 를 둔다. build-embeds.js 가 이 순서로 퍼가기 페이지를 만든다
- 광고 자리(`tn-ad`)는 `<html data-ads="on">` 일 때만 보인다. 애드센스 승인 뒤 켠다. 게임 화면 옆에는 두지 않는다
- 새 색은 Tailwind `blue/purple/indigo` 가 주황 단계로, `gray` 가 새 중립색으로 다시 매핑돼 있다 (`src/input.css` @theme). 초록·청록을 주색으로 쓰지 않는다

---

### 2. 숫자 업데이트 위치 (⚠️ 가장 중요!)

| 파일 | 수정 위치 |
|-----|----------|
| `/index.html`, `/en.html` | `.tn-cat-hd small` 의 분류별 개수 |
| `/tools.html`, `/en/tools.html` | lede 문장 속 숫자, meta description |
| `/tools/{category}.html`, `/en/tools/{category}.html` | lede 숫자, 묶음 버튼(`.tn-filter`) 개수, meta description |

**검색 팁:** `grep -r "107\|35\|58\|9\|5" --include="*.html"` 로 숫자 위치 확인

---

### 3. 목록 페이지에 한 줄 추가

목록은 카드가 아니라 행(`a.tn-row`)이다. 아래 한 줄을 알맞은 자리에 넣는다.

```html
<a class="tn-row" href="/tools/{category}/{tool-id}"><svg …분류 아이콘…></svg><span class="tn-nm">도구 이름</span><span class="tn-ds">한 줄 설명</span><span></span></a>
```

| 파일 | 자리 |
|-----|------|
| `/tools/{category}.html` (+ en) | 맞는 묶음 `section.tn-group` 의 `.tn-rows` |
| `/tools.html` (+ en) | 이름 첫 글자 섹션(초성 또는 영문). 그 글자 섹션이 없으면 섹션과 `.tn-index-bar` 링크를 같이 만든다 |

---

### 4. 검색/드롭다운 데이터

**`/assets/js/tools-data.js`**
```javascript
{
  id: 'tool-id',
  path: '/tools/{category}/tool-id',
  name: { ko: '한글 이름', en: 'English Name' },
  description: { ko: '한글 설명', en: 'English description' },
  tags: ['tag1', 'tag2', '한글태그'],
  icon: 'code'
}
```

검색창(Ctrl+K 명령 팔레트, 초성 검색 지원)은 이 데이터만 보고 동작한다.

**새 카테고리 추가 시 추가 수정:**
- `/assets/js/search.js` → `CATS`, `ICONS`
- `/assets/js/components.js` → `colorMap`
- `/components/header.html` → `.tn-nav` 와 모바일 메뉴 링크, `/assets/js/tn.js` 의 `markNav` 는 `data-nav` 값으로 지금 분류를 표시한다

---

### 5. 번역 파일

**`/locales/ko.json`** & **`/locales/en.json`**
```json
"tools": {
  "toolId": {
    "title": "도구 이름",
    "description": "도구 설명"
  }
}
```

---

### 6. 헤더 (모바일 메뉴)

1. `/components/header.html` 수정
2. `node scripts/auto/inject-components.js` 실행 (또는 빌드 시 자동)

---

### 7. sitemap.xml

자동 생성됨: `node scripts/auto/generate-sitemap.js`

⚠️ **URL에 trailing slash 절대 금지!**

---

### 8. 홈페이지 프리뷰 섹션 (선택)

홈에 노출할 경우:
- `/index.html`, `/en.html` → 분류 칸(`.tn-cat ul`) 링크, 또는 "많이 쓰는 도구"/"새로 들어온 것" 행(`.tn-pair .tn-row`)

---

## 체크리스트

```
[ ] 도구 파일 생성 (KO/EN)
[ ] 필수 head 태그 전부 포함 확인:
    - AdSense, meta, canonical, hreflang, OG tags
    - twitter:card, theme-color
    - favicon 5종 (ico, svg, 32x32, 16x16, apple-touch)
    - manifest, CSS, JS, JSON-LD
[ ] tools-data.js 추가
[ ] locales 번역 추가
[ ] 카테고리 인덱스 카드 추가 (KO/EN)
[ ] /tools/index.html 카드 추가 (KO/EN)
[ ] 숫자 업데이트 (모든 위치)
[ ] sitemap.xml 추가
[ ] 헤더 업데이트 (필요시)
[ ] CLAUDE.md 도구 목록 업데이트
```

---

## 현재 도구 목록

**Dev (35):** base64, box-shadow, case-converter, color-contrast, color-converter, color-palette, cron-generator, css-minifier, diff-checker, gradient-generator, hash-generator, html-entity, html-minifier, json-csv, json-formatter, json-validator, js-minifier, jwt-decoder, jwt-generator, line-ending, lorem-ipsum, markdown-preview, meta-tag-generator, og-preview, password-generator, regex-tester, robots-txt, sql-formatter, text-escape, timestamp-converter, url-encoder, utm-generator, uuid-generator, xml-json, yaml-json

**Life (58):** age-calculator, ai-detector, ascii-unicode, aspect-ratio, background-remover, barcode-generator, base-converter, bmi-calculator, character-counter, coin-flip, color-picker, compound-calculator, countdown-timer, dday-calculator, dead-pixel-test, dice-roller, emoji-picker, exif-remover, fake-chat, fancy-text, favicon-generator, image-blur, image-compressor, image-converter, image-crop, image-resizer, image-rotate, image-watermark, ip-lookup, korean-name-generator, loan-calculator, lottery-generator, meme-generator, mic-test, morse-code, noise-generator, ocr, percent-calculator, pixel-fixer, pomodoro-timer, qr-generator, qr-scanner, reaction-test, roulette, salary-calculator, screen-burn-test, screen-color-test, screen-recorder, sleep-calculator, speech-to-text, stopwatch, text-to-speech, tip-calculator, typing-test, unit-converter, video-to-gif, webcam-test, youtube-thumbnail

**PDF (9):** compress-pdf, delete-pdf, image-to-pdf, merge-pdf, pdf-to-image, reorder-pdf, rotate-pdf, split-pdf, watermark-pdf

**Game (10):** 2048, minesweeper, snake, memory-game, tetris, typing-game, sudoku, solitaire, gomoku, block-puzzle

---

## ⚠️ URL 규칙 (중요!)

### Trailing Slash 금지
모든 URL에 trailing slash(`/`) 사용 금지. Cloudflare Pages 리다이렉트 방지.

```
❌ https://toolneat.com/tools/dev/
✅ https://toolneat.com/tools/dev

❌ href="/en/"
✅ href="/en"
```

**적용 위치:**
- `<link rel="canonical">`
- `<link rel="alternate" hreflang>`
- `<meta property="og:url">`
- JSON-LD `"url"`
- 모든 내부 링크 `href`
- sitemap.xml

### 파일 구조
```
❌ /tools/dev/hash-generator/index.html  (폴더 구조 → trailing slash 리다이렉트 발생)
✅ /tools/dev/hash-generator.html        (파일 구조 → 리다이렉트 없음)
```

---

## 기술 참고사항

### html2canvas 사용 금지
Tailwind CSS v4의 `oklch()` 색상을 파싱 못함 → Canvas API 직접 사용

### 게임 개발
- **속도 공식:** `Math.max(50, Math.floor(1000 * Math.pow(0.75, level - 1)))`
- **DAS:** 170ms 딜레이, 50ms 반복
- **애니메이션:** `requestAnimationFrame` + 보간(lerp) 사용

### 이미지 도구 패턴
```
1. 업로드 카드 (id="uploadCard")
2. 에디터 영역 (id="editorArea", hidden)
3. 버튼: 초기화, 새 이미지, 다운로드
```

### FAQ 섹션
`<details>/<summary>` 사용 금지 → 항상 펼쳐진 형태로 작성

---

## 블로그 추가 가이드

### 현재 블로그 수
| 언어 | 수량 |
|-----|------|
| 한글 (KO) | 25 |
| 영어 (EN) | 25 |
| **총합** | **50** |

---

### 1. 블로그 파일 생성
```
/blog/{post-id}.html       ← 한글
/en/blog/{post-id}.html    ← 영어
```
⚠️ **폴더/index.html 구조 사용 금지!** → Cloudflare Pages에서 trailing slash 리다이렉트 발생

**필수 `<head>` 태그 (순서대로):**
```html
<head>
<!-- 1. AdSense (가장 먼저) -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8846557285079359"
     crossorigin="anonymous"></script>

  <!-- 2. 기본 메타 -->
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>블로그 제목 - Toolneat</title>
  <meta name="description" content="블로그 설명 (150자 이내)">

  <!-- 3. Canonical & hreflang (⚠️ trailing slash 금지!) -->
  <link rel="canonical" href="https://toolneat.com/blog/{post-id}">
  <link rel="alternate" hreflang="ko" href="https://toolneat.com/blog/{post-id}">
  <link rel="alternate" hreflang="en" href="https://toolneat.com/en/blog/{post-id}">
  <link rel="alternate" hreflang="x-default" href="https://toolneat.com/blog/{post-id}">

  <!-- 4. Open Graph -->
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Toolneat">
  <meta property="og:title" content="블로그 제목 - Toolneat">
  <meta property="og:description" content="블로그 설명">
  <meta property="og:url" content="https://toolneat.com/blog/{post-id}">
  <meta property="og:image" content="https://toolneat.com/assets/images/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#2563eb">

  <!-- 5. Favicon (전부 필수!) -->
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" type="image/svg+xml" href="/assets/icons/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/icons/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.json">

  <!-- 6. CSS -->
  <link rel="stylesheet" href="/assets/css/style.css">

  <!-- 7. JS -->
  <script src="https://cdn.jsdelivr.net/npm/fuse.js@7.0.0"></script>
  <script src="/assets/js/common.js"></script>
  <script src="/assets/js/i18n.js"></script>
  <script src="/assets/js/tools-data.js"></script>
  <script src="/assets/js/components.js"></script>
  <script src="/assets/js/search.js" defer></script>
  <script src="/assets/js/tn.js" defer></script>

  <!-- 8. JSON-LD Schema (BlogPosting) -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": "블로그 제목",
    "description": "블로그 설명",
    "datePublished": "2025-01-25",
    "dateModified": "2025-01-25",
    "author": { "@type": "Organization", "name": "Toolneat" },
    "publisher": { "@type": "Organization", "name": "Toolneat", "url": "https://toolneat.com" },
    "mainEntityOfPage": { "@type": "WebPage", "@id": "https://toolneat.com/blog/{post-id}" },
    "inLanguage": "ko"
  }
  </script>
</head>
```

---

### 2. 블로그 본문 구조 (2026-11 새 틀)
```html
<main class="flex-1 tn-page">
  <div class="tn-head tn-flat">
    <div class="container-main">
      <nav class="tn-crumb" aria-label="위치"><a href="/">홈</a><span aria-hidden="true">/</span><a href="/blog">블로그</a></nav>
      <h1>블로그 제목</h1>
      <p class="tn-lede">2026년 1월 25일 · 6분 읽기</p>
    </div>
  </div>
  <div class="container-main">
    <article class="tn-doc tn-article">
      <p>본문 내용... (글자 수를 맞추지 말고 주제를 다 다룰 만큼. writing.md)</p>
      <h2>섹션 제목</h2>
      <p>섹션 내용...</p>
      <!-- 관련 도구 (⚠️ 화살표 → 사용 금지!) -->
      <h2>관련 도구</h2>
      <ul><li><a href="/tools/category/tool-id">도구 이름</a></li></ul>
    </article>
  </div>
</main>
```

---

### 3. 블로그 목록에 한 줄 추가
블로그 글 추가 시 `/blog.html`, `/en/blog.html` 의 `.tn-posts` 맨 위에 넣는다:

```html
<a class="tn-post" href="/blog/{post-id}"><span class="tn-meta"><span class="tn-badge">개발</span><time>2026년 1월 25일</time></span><h2>블로그 제목</h2><p>블로그 요약 설명...</p></a>
```

---

### 4. sitemap.xml 업데이트
자동 생성됨: `node scripts/auto/generate-sitemap.js`

블로그 디렉토리도 자동 스캔됨.

---

### 5. 블로그 체크리스트

```
[ ] 블로그 파일 생성 (KO/EN)
[ ] 필수 head 태그 전부 포함 확인:
    - AdSense, meta, canonical, hreflang, OG tags
    - og:type = "article" (블로그용)
    - JSON-LD BlogPosting 스키마
[ ] 본문은 주제를 다 다룰 만큼 (글자 수 맞추기 금지, writing.md 규칙과 금지 표현 확인)
[ ] 관련 도구 링크 추가 (→ 화살표 사용 금지!)
[ ] /blog.html 카드 추가 (KO/EN)
[ ] sitemap.xml 자동 생성 실행
[ ] CLAUDE.md 블로그 목록 업데이트
```

---

### 6. 현재 블로그 목록

**한글 (25):**
- hash-guide - 해시 함수 완벽 가이드
- regex-tutorial - 정규표현식 입문 가이드
- base64-encoding - Base64 인코딩의 원리
- jwt-explained - JWT 토큰 이해하기
- json-yaml-xml - JSON vs YAML vs XML 비교
- qr-code-guide - 무료 QR코드 만들기 가이드
- image-compress-guide - 이미지 용량 줄이기 가이드
- pdf-merge-guide - PDF 합치기 완벽 가이드
- password-guide - 안전한 비밀번호 만들기
- screen-recorder-guide - 화면 녹화 방법
- bmi-guide - BMI 계산하는 방법
- typing-test-guide - 타이핑 속도 측정 가이드
- url-encoding-guide - URL 인코딩 완벽 가이드
- pdf-management-tips - PDF 파일 관리 완벽 가이드
- online-privacy-guide - 온라인 개인정보 보호 가이드
- color-theory-guide - 웹 디자인을 위한 색상 이론 가이드
- unit-conversion-guide - 단위 변환 완벽 가이드
- cron-expression-guide - Cron 표현식 완벽 가이드
- image-format-guide - 이미지 포맷 비교: JPG vs PNG vs WebP
- css-optimization-guide - CSS 최적화와 압축 가이드
- loan-interest-guide - 대출 이자 계산 완벽 가이드
- og-tag-guide - Open Graph 태그 완벽 가이드
- sleep-science-guide - 수면 과학: 최적의 수면 시간 계산법
- video-gif-guide - 동영상을 GIF로 변환하는 방법
- markdown-guide - 마크다운 문법 완벽 가이드

**영어 (25):**
- hash-guide - Complete Guide to Hash Functions
- regex-tutorial - Beginner's Guide to Regular Expressions
- base64-encoding - Understanding Base64 Encoding
- jwt-explained - Understanding JWT Tokens
- json-yaml-xml - JSON vs YAML vs XML Comparison
- qr-code-guide - Free QR Code Generator Guide
- image-compress-guide - Image Compression Guide
- pdf-merge-guide - PDF Merge Guide
- password-guide - Password Security Guide
- screen-recorder-guide - Screen Recording Guide
- bmi-guide - BMI Calculator Guide
- typing-test-guide - Typing Speed Test Guide
- url-encoding-guide - Complete Guide to URL Encoding
- pdf-management-tips - Complete PDF Management Guide
- online-privacy-guide - Online Privacy Protection Guide
- color-theory-guide - Color Theory Guide for Web Design
- unit-conversion-guide - Complete Unit Conversion Guide
- cron-expression-guide - Complete Guide to Cron Expressions
- image-format-guide - Image Format Comparison: JPG vs PNG vs WebP
- css-optimization-guide - CSS Optimization and Minification Guide
- loan-interest-guide - Complete Guide to Loan Interest Calculation
- og-tag-guide - Complete Guide to Open Graph Tags
- sleep-science-guide - Sleep Science: How to Calculate Optimal Sleep Time
- video-gif-guide - How to Convert Video to GIF
- markdown-guide - Complete Guide to Markdown Syntax

---

### 7. 검색 정책
**Ctrl+K 검색에 블로그 포함하지 않음** - 사이트 핵심 기능인 도구에 집중.

---

### 8. AdSense
애드센스 반려 이력, 판정, 광고 배치 규칙, 검토 요청 전 체크리스트는 `docs/redesign/adsense-seo.md`, 문구 규칙은 `docs/redesign/writing.md`.
