# 진행 상황

마지막 갱신: 2026-11-29. 브랜치 `redesign`, **커밋 안 함** (작업 폴더에만 있음, 변경 약 395개). 배포 전 단계까지 끝남. 커밋·푸시는 사람이 한다.


## ★ 다른 컴퓨터·다른 세션에서 이어 할 때 (2026-11-29 마지막 상태)

배포 완료 상태. master = redesign = 7c697d5 이후. 작업 폴더에 안 올린 변경 없음.

**준비**
1. 원래 쓰던 저장소 그대로 (이름만 오타 tooolneat → toolneat 으로 바뀜, 옛 주소도 자동으로 넘어감). 받아 둔 폴더가 있으면 `git pull`, 없으면 `git clone https://github.com/keencho/toolneat.git`
2. `npm install`
3. 로컬 확인: `node scripts/qa/serve.mjs 4599` → http://localhost:4599
4. 사용자 규칙은 docs/redesign/README.md "지켜야 할 사용자 규칙" (한국어 존댓말, 커밋에 AI 서명 금지, 커밋·푸시는 시킬 때만, TODO.md 커밋 금지, 초록·청록 주색 금지, 언어 페이지 삭제 제안 금지). Claude 기억 파일은 컴퓨터마다 따로라 이 문서가 기준.

**다음에 할 일 (순서대로)**
1. **Search Console 색인 요청 마저 하기** (2026-11-30 부터. 실제 한도는 하루 2~3개쯤 — 11-30 에 2개 넣고 "할당량 초과"): ~~`/tools/dev/base64`, `/tools/dev/regex-tester`~~ (11-30 함), `/tools/dev/jwt-decoder`, `/tools/dev/timestamp-converter`, `/tools/dev/cron-generator`, `/tools/life/loan-calculator`, `/tools/life/compound-calculator`, `/tools/life/image-converter`, `/tools/life/image-compressor`, `/tools/life/qr-generator`, `/tools/life/character-counter`, `/tools/pdf/compress-pdf`, `/tools/pdf/watermark-pdf`, `/tools/game/sudoku`, `/tools/game/tetris`, 그다음 `/en/tools/...` 주요 페이지. (11-29 에 한 것: 홈, 분류 4, /en, 연봉, PDF 병합, JSON 포매터)
2. **색인 수 관찰** (12월 중순~말): Search Console "페이지" 보고서. 11-29 기준 색인 1, 발견됨-색인 안 됨 146, 크롤링됨-색인 안 됨 38.
3. **애드센스 검토 요청**: 색인 50쪽 이상 + "크롤링됨-색인 안 됨" 감소 뒤. 체크리스트는 adsense-seo.md.
4. **2026-12-06 쯤**: Cloudflare 리디렉션 규칙 "CLAUDE.md 남은 사본 막기" 삭제해도 됨 (`curl -I https://toolneat.com/CLAUDE.md?x=1` 404 이고, 규칙 끈 뒤 원래 주소도 404 면).
5. 애드센스 승인 뒤: 다국어 (i18n.md), 언어 select.
6. 여유 있을 때: 아래 4번 표의 7, 10, 11번과 블로그 그림 속 작은 글씨(모바일).

## 0. 2026-11-29 2차 (배포 뒤 바로 이어서)

- **설명 글 다이어트**: 1,500자 하한 폐기. 한국어 평균 1,642자 → 662자. 자주 묻는 질문은 심화 17쪽(`copy/deep.json`)에만, 목차 줄은 소제목 4개 이상인 5쪽에만, "만든 곳" 줄은 전부 삭제. 근거는 adsense-seo.md "글 분량" 절.
- **영어 글 새로 씀**: `docs/redesign/copy/en` 117개. 같은 사실, 영어 화면 버튼 이름 대조. `scripts/redesign-apply-copy.js` 가 언어 폴더를 돌며 넣는다 (`LANGS` 에 zh, ja 를 더하면 확장).
- **영어 색인 다시 열기**: 9월 임시 조치(noindex)가 반려 사유를 바꾸지 못했고 다국어 확장 계획이 있어 해제. `en-noindex.js --remove`, 사이트맵 `INCLUDE_EN = true` (330 주소). 퍼가기용 `en/embed` 는 계속 noindex.
- **모바일 검수**: 390px 위쪽 1,800px 캡처 495장을 한 장씩 봄 → 문제 약 60쪽. 공통(표 가로 스크롤, 목록 들여쓰기, 다크 입력칸 `color-scheme`, 다크 알림, 도구 안 그림자, 본문 위 간격)과 도구별 41개(그라데이션·초록·잘림·작은 버튼) 고침. 게임 판 흔들림: 오목·스도쿠 상태 줄 한 줄 고정, 기억력 게임 완료 메시지 판 위 겹침.
- **목록 생성 스크립트**: 원본을 HEAD 대신 리디자인 직전 커밋 `b91508e` 에서 읽음 (커밋 뒤에도 다시 돌릴 수 있게).

## 1. 지금 작업 폴더 상태 한눈에

- **배치**: 도구·게임 312쪽(한·영)을 시안 E 로 옮김 (`scripts/redesign-e-layout.js`). 도구 판 전체 폭 → "이 페이지에서" 목차 줄 → 본문 + 오른쪽 칸(관련 도구, 300×600 광고, 끝까지 붙음). 분류·모든 도구·홈 12쪽도 E (`scripts/redesign-list-pages.js`).
- **디자인 금지 항목 제거**: 왼쪽 색 띠, 알약 칩, 큰 모서리(4/6px 로), 상자, 그림자(`--tn-lift: none`).
- **문구**: 한국어 도구·게임 112쪽과 분류·홈 5쪽에 새 설명 글 117개 (`docs/redesign/copy/ko`, `scripts/redesign-apply-copy.js`). 모두 `check-copy.js` 통과(1,500자 이상). **영어 페이지는 배치만 바뀌고 글은 예전 그대로** (지금 noindex).
- **도구 동작 버그**: `code-bugs.md` 의 `확인 필요` 항목 전부 고침. 고친 동작에 맞춰 설명 글도 고침.
- **연봉 계산기**: 2026년 요율, 소득세는 소득세법 시행령 별표2 간이세액표(2026. 2. 27. 개정)를 `assets/data/income-tax-2026.json` 으로 넣어 조회. 연봉 블로그 글 요율도 2026년으로.
- **README.md** 새로 씀. 빌드는 마지막에 `docs src scripts CLAUDE.md README.md` 를 지운다 (CLAUDE.md 가 공개 주소로 열리던 것 막음).
- 옛 문서 `docs/plan.md`, `docs/adsense-plan.md` 삭제.

## 2. 끝난 일

### 공통 틀
- `src/input.css`: Tailwind 색 재매핑(blue·purple·indigo → 주황, gray → 새 중립색), Pretendard `@import` 를 맨 위로 옮김(전에는 중간에 있어 빌드에서 빠졌고 글꼴이 한 번도 적용되지 않았다).
- `src/tn.css` (새 파일): 토큰과 `tn-` 부품. **E 기준으로 고칠 것**: 모서리 12px, 그림자, 알약 칩, 오른쪽 칸 상자, 목차 왼쪽 줄 (design.md 금지 목록).
- `components/header.html`, `components/footer.html`: 새 머리 띠와 바닥글. 바닥글 문구는 "가입 없이 바로 쓰는 무료 웹 도구 모음"(예전 "모두 브라우저 안에서"는 외부 API 도구가 있어 사실과 달라 고침).
- `assets/js/search.js`: Ctrl+K 명령 팔레트로 다시 씀. 초성 검색, 최근 연 도구, 기존 `openSearch`/`closeSearch` 와 버튼 ID 유지.
- `assets/js/tn.js` (새 파일): 현재 메뉴 표시, 탭, `[data-copy]` 복사 버튼, 분류 페이지 묶음 거르기.
- `assets/js/common.js`: 밝기 전환 원형 애니메이션(View Transition), 알림(`window.toast`)을 새 디자인으로.
- 파비콘 새로 (주황 네모 안의 t, `scripts/make-favicons.js`), `manifest.json` 과 모든 페이지 theme-color 를 #1c1f24 로.
- 소개·약관·404 페이지에 검색 스크립트가 빠져 헤더 검색이 안 되던 것 고침.

### 페이지 변환 (스크립트, 모두 여러 번 돌려도 같은 결과)
| 스크립트 | 하는 일 |
|---|---|
| `scripts/redesign-common.js` | theme-color, `tn.js` 와 검색 스크립트 넣기 |
| `scripts/redesign-tool-pages.js` | 도구·게임 224쪽(한·영) 본문을 새 틀로. 게임은 퍼가기 표시 주석을 판 바로 뒤에 둔다 (build-embeds 가 찾음) |
| `scripts/redesign-list-pages.js` | 홈, 분류 4개, 모든 도구(초성 색인) 한·영 12쪽을 `tools-data.js` 로 다시 만듦. 원본은 git HEAD 에서 읽음 |
| `scripts/redesign-content-pages.js` | 블로그 84쪽, 블로그 목록, 소개·약관 |
| `scripts/redesign-content-cleanup.js` | 말만 바꾼 관련 링크 제목 9종을 맨 끝 한 줄로, 무관한 링크 533개 제거, 빈 상위 제목 47개 제거 |
| `scripts/redesign-hex-colors.js` | 도구 안에 직접 적힌 옛 파랑·남색·푸른 회색 색값을 새 색으로 (1,400곳 이상). 색 도구 5개는 `<style>` 틀 색만 |
| `scripts/redesign-color-mentions.js` | 대출·글자수·JWT 등 색으로 뜻을 나누던 화면과 "파란색 카드" 같은 문장 맞추기 |
| `scripts/redesign-game-ui.js` | 게임 판 바깥 UI(버튼, 선택 표시)를 주색으로, 테트리스 판·솔리테어 카드 뒷면·기억력 카드를 새 팔레트로 |
| `scripts/auto/build-embeds.js` | 퍼가기 칸 문구와 모양을 새 부품으로 |
| `scripts/auto/stamp-assets.js` | `tn.js` 와 파비콘에 버전 꼬리표 (파비콘은 1년 고정 캐시라 바꾸면 새로 받게) |
| `sw.js` | 캐시 이름 v3 로 올림 (옛 CSS·파비콘이 섞여 보이지 않게) |

### 도구 안쪽 손본 것 (크롬으로 하나씩 보며)
- 남색 입력칸(사용자가 짚은 JSON 화면), 파란 버튼과 선택 표시, 슬라이더 브라우저 기본 파랑(`accent-color`)
- 불량화소·화면 색 테스트의 "파랑" 견본을 진짜 파랑으로 (재매핑 때문에 주황이 됐었음)
- 대출 범례와 그래프 색 맞춤, 복리 그래프 원금 막대를 범례에 맞춤, JWT Payload 카드 글자색
- 스톱워치·음성 재생 초록 주 버튼, 룰렛 결과 상자, Cron 설명 칸을 주색으로
- 색상 팔레트·주사위 칸이 라이트에서도 검게 남던 것, 마크다운 미리보기가 다크에서 흰 종이로 시작하던 것
- 대소문자 변환기: 안내 글이 도구보다 위에 있던 순서
- JS 압축기·JSON CSV·2048 버튼의 `btn` 클래스 누락(원래 버그)

## 3. 검증한 것

- 크롬에서 도구 112개를 다크·라이트로 열어 봄. 이미지·PDF 도구는 페이지 안에서 시험 파일을 만들어 확인.
- 버그 수정 직접 확인(크롬): PDF 워터마크 한글(그림으로 들어감), pdf-to-image ZIP, PDF 압축 후 쪽 크기 A4 유지, 이미지 변환 GIF·BMP·ICO 를 브라우저가 실제로 읽음, diff 같은 글 안내, JWT 한글 클레임, 연봉 계산 결과가 글의 숫자와 같음(한·영).
- 에이전트가 node 로 돌린 검증 스크립트는 세션 스크래치패드에만 있다(배포 대상 아님).
- `seo-audit.js`: 새 noindex 0, canonical 누락 0, 광고 스크립트 중복 0. "h1 2개"(html-minifier 예시 textarea 안), "깨진 링크 6"(예시 코드 안의 `/favicon.svg`, `/about`)은 오탐.
- 분류 페이지에 다른 분류 도구가 섞여 "전체 60"이던 것 → 생활 58.
- 전체 캡처 `shoot.mjs` (한·영 × 라이트·다크 × PC·모바일, 1,320장): 문제 16건 → morse-code 부호표 칸 없음(원래 버그, 칸 추가), typing-test 모바일 문장이 줄바꿈 안 됨, 영어 base64 긴 code, 영어 memory-game 카드 격자. 모두 고친 뒤 다시 찍어 0건.
- 임시 복사본 `npm run build` 성공. 결과물에 docs·src·scripts·CLAUDE.md·README.md 없음, `assets/data/income-tax-2026.json` 있음.

## 4. 배포 뒤 남은 일 (2026-11-29)

| # | 할 일 | 시점 |
|---|---|---|
| 1 | 실제 사이트 크롬 확인 (PC·모바일, 한·영) | 배포 직후 |
| 2 | Search Console: 사이트맵(330) 다시 제출함, 색인 요청 9개(홈, 분류 4, 영어 홈, 연봉, PDF 병합, JSON 포매터) 함. 남은 심화 페이지는 다음 날 | 배포 직후~2일 |
| 3 | ~~옛 사이트맵 `/tools/pdf`, `/tools/game` 정리~~ 삭제함 (11-29) | 완료 |
| 4 | ~~`/CLAUDE.md` 노출~~ 처리함 (11-29): 배포 원본(pages.dev)은 404 인데 `toolneat.com/CLAUDE.md` 정확한 주소만 예전 사본이 나옴 (cf-cache-status DYNAMIC, Age, s-maxage=604800). 영역 캐시 퍼지로 안 지워짐 → Pages 쪽 저장분으로 판단. Cloudflare 리디렉션 규칙 "CLAUDE.md 남은 사본 막기" (301 → 홈) 추가. 7일 지나 사본이 사라진 뒤 지워도 됨 | 완료 |
| 5 | 정책 위험 (11-29): 테트리스·가짜 카톡 생성기 이름을 바꿨다가 **되돌림** (이 두 이름이 실제 검색어라 바꾸면 유입을 잃음. 상표 위험은 낮다고 보고 신고가 오면 그때 대응). 잠깐 열렸던 `/tools/game/falling-blocks` 는 `_redirects` 로 원래 주소에 301. 가짜 카톡 생성기는 카톡 고유 색(#b2c7d9, #fee500)만 중립색으로 바꿔 둠. AI 판별기는 "참고용" 문구 있음, 로또는 그대로 | 완료 |
| 6 | ~~블로그 84편~~ 손봄 (11-29): 틀 섹션·자주 묻는 질문 정리, 해요체, 소제목 7개 이하, 지어낸 경험담 제거, 사실 오류 수정, 목차 줄 재생성, 머리 줄 표기. 기준 `copy/BLOG.md`, 검사 `scripts/qa/check-blog.js`, 머리 줄 `scripts/redesign-blog-meta.js`. 모바일 다이어그램 글씨 크기는 남음 | 거의 완료 |
| 7 | 모바일 소소한 것: 홈 "생활 도구" 제목 줄바꿈, 버튼 줄에서 "지우기"만 다음 줄로, 모든 도구 초성 색인 글자 크기 | 여유 있을 때 |
| 8 | 2~4주 색인 수 관찰. 50쪽 이상 + "크롤링됨-색인 안 됨" 감소 → 애드센스 검토 요청 | 2~4주 뒤 |
| 9 | 다국어 (일본어 → 번체 중국어 → 그 밖) + 언어 select. 방법은 i18n.md | 승인 뒤 |
| 10 | 연봉 계산기 표 갱신: 국민연금 상·하한(매년 7월), 간이세액표 개정 때 `assets/data/income-tax-2026.json` 을 시행령 별표2 PDF 에서 다시 뽑기 | 정기 |
| 11 | 안 쓰는 옛 일회성 스크립트(`scripts/cleanup-*.js`, `enhance-*.js` 등) 정리 | 아무 때 |

## 5. 검사 도구 (`scripts/qa/`)

| 파일 | 쓰는 법 |
|---|---|
| `serve.mjs` | `node scripts/qa/serve.mjs 4599` (저장소), `node scripts/qa/serve.mjs 4601 docs/redesign/mockup` (시안) |
| `shoot.mjs` | headless Chrome 캡처와 가로 넘침·콘솔 오류 보고서. `--lang ko|en|all --themes light,dark --sizes desktop,mobile --paths /,/tools --resume 1`. 9333 포트에 Chrome 이 남아 있으면 시작하지 않는다 |
| `seo-audit.js` | h1, noindex(HEAD 와 비교), canonical, 광고 스크립트 중복, 깨진 내부 링크 |
| `survey-content.js` | 여러 쪽에 반복되는 제목·문장 |
| `find-blue-hex.js` | 남은 파랑 계열 색값 |
| `survey-layout.js` | 도구 페이지 본문 구조 유형 |

Git Bash 에서 `/tools/...` 같은 인자는 윈도 경로로 바뀌므로 `MSYS_NO_PATHCONV=1` 을 붙인다.
