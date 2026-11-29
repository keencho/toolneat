# toolneat

가입 없이 바로 쓰는 무료 웹 도구 모음. [toolneat.com](https://toolneat.com)

개발 도구 35개, 생활 도구 58개, PDF 도구 9개, 게임 10개, 블로그 글 42편. 한국어가 기본이고 같은 구성의 영어 페이지(`/en`)가 있다.

## 무엇이 있나

| 분류 | 예 | 처리 |
|---|---|---|
| 개발 | JSON 포매터, Base64, JWT 디코더, 정규식 테스터, 타임스탬프 변환 | 브라우저 안 |
| 생활 | 연봉 실수령액, 이미지 압축·변환, QR 코드, 글자수 세기, 단위 변환 | 대부분 브라우저 안. IP 조회처럼 외부 서비스를 부르는 도구는 페이지에 적어 둠 |
| PDF | 합치기, 나누기, 압축, 페이지 회전·삭제·재정렬, 워터마크 | 브라우저 안 (pdf-lib, pdf.js) |
| 게임 | 2048, 테트리스, 지뢰찾기, 스도쿠, 솔리테어, 오목 등 10개 | 브라우저 안. 일부는 최고 기록을 localStorage 에 저장. 블로그에 넣는 퍼가기 코드 제공 |

## 구성

정적 사이트다. 서버 코드 없이 HTML, CSS, JS 만으로 돌아간다.

| 항목 | 사용 |
|---|---|
| 호스팅 | Cloudflare Pages (GitHub 푸시 시 `npm run build` 후 배포) |
| 스타일 | Tailwind CSS v4 (`src/input.css`) + 디자인 부품 `src/tn.css` → `assets/css/style.css` |
| 글꼴 | Pretendard |
| 검색 | Fuse.js, Ctrl+K 명령 팔레트(초성 검색) `assets/js/search.js` |
| 다국어 | `locales/ko.json`, `locales/en.json`, 빌드 때 헤더·바닥글에 미리 적용 |
| 오프라인 | 서비스 워커 `sw.js` |

```
index.html, en.html          홈
tools/<분류>.html             분류 목록 (dev, life, pdf, game)
tools/<분류>/<도구>.html      도구 페이지
tools.html                    모든 도구 (첫 글자 색인)
blog.html, blog/<글>.html     블로그
embed/<게임>.html             블로그에 넣는 게임 (빌드 때 생성)
pages/                        소개, 문의, 개인정보처리방침, 이용약관
components/                   헤더, 바닥글 (빌드 때 모든 페이지에 주입)
assets/js/                    공통 스크립트, 검색, 도구 목록 데이터(tools-data.js)
assets/data/                  도구가 쓰는 표 (근로소득 간이세액표 등)
scripts/auto/                 빌드 스크립트
scripts/qa/                   점검 도구 (캡처, 색인 점검, 문구 검사, 정적 서버)
docs/redesign/                디자인·문구·애드센스 기준 문서 (배포되지 않음)
```

## 로컬에서

```bash
npm install
npm run dev                         # Tailwind 감시 + 정적 서버
node scripts/qa/serve.mjs 4599      # 또는 가벼운 정적 서버 (Cloudflare 처럼 .html 없는 주소 지원)
```

배포와 같은 빌드를 확인하려면 저장소를 임시 폴더에 복사해서 `npm run build` 를 돌린다. 빌드는 마지막에 `docs`, `src`, `scripts`, `CLAUDE.md`, `README.md` 를 지운다.

| 빌드 단계 | 하는 일 |
|---|---|
| `build-embeds.js` | 게임 페이지에서 퍼가기용 `embed/*.html` 생성 |
| `inject-components.js` | 헤더·바닥글 주입, 번역 적용 |
| `generate-sitemap.js` | `sitemap.xml` 생성 (한·영 주소와 hreflang) |
| Tailwind | `assets/css/style.css` 압축 빌드 |
| `stamp-assets.js` | CSS·JS·파비콘 주소에 내용 해시 `?v=` 를 붙여 캐시 갱신 |

## 점검

```bash
node scripts/qa/seo-audit.js                 # h1, noindex, canonical, 광고 스크립트, 깨진 내부 링크
node scripts/qa/shoot.mjs --lang all --themes light,dark --sizes desktop,mobile   # 전체 캡처, 가로 넘침, 콘솔 오류
node scripts/qa/check-copy.js                # 설명 글 규칙 검사 (분량 상한, 금지 표현, 제목 반복, 한·영)
```

## 기여 규칙

새 도구 추가 절차는 [`CLAUDE.md`](CLAUDE.md), 디자인과 문구 기준은 [`docs/redesign/`](docs/redesign/README.md).

- 커밋 메시지: `type: 한글 요약` (`feat`, `fix`, `refactor`, `docs`, `chore` …)
- 주소 끝에 `/` 를 붙이지 않는다. 폴더/`index.html` 구조를 쓰지 않는다 (Cloudflare Pages 리다이렉트 방지).
- 도구가 데이터를 외부로 보내면 페이지 설명에 사실대로 적는다.
