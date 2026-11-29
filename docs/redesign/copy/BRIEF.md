# 설명 글 다시 쓰기 작업 지시서

도구·게임 페이지 아래쪽 설명 글을 새로 쓴다. 결과는 조각 파일 하나로 내고, 적용은 `scripts/redesign-apply-copy.js` 가 한다.

## 먼저 읽을 것
1. `docs/redesign/writing.md` (문구 규칙, 금지 표)
2. 견본: `docs/redesign/mockup/content.js` 의 `B`(Base64)와 `G`(2048). 말투와 구성의 기준이다.

## 쓸 때 반드시 확인할 것
- 도구 페이지 `tools/<분류>/<id>.html` 을 열어 **도구 화면(`.tn-panel`)과 아래쪽 `<script>`** 를 읽고 실제로 무엇을 하는지 확인한다. 버튼 이름, 옵션, 기본값, 한도, 지원 형식은 코드에 있는 그대로 쓴다.
- 처리 위치: 코드가 `fetch`/외부 URL/외부 라이브러리 CDN 으로 데이터를 보내는지 본다. 보내지 않을 때만 "이 페이지 안에서 처리해요"라고 쓴다. 외부 API 를 부르면 무엇을 어디로 보내는지 사실대로 쓴다.
- 지금 있는 설명 글(`.tn-doc`)의 사실은 참고하되, 코드와 다르면 코드를 따른다. 문장은 새로 쓴다.
- 숫자(세율, 표준, 연도)는 확실한 것만. 모르면 쓰지 않는다. 지어낸 경험담, 통계, 후기 금지.

## 조각 파일 형식
경로: `docs/redesign/copy/ko/<분류>/<id>.html` (예: `docs/redesign/copy/ko/dev/base64.html`)

```html
<!-- lede: 제목 아래 한 줄 설명. 해요체, 할 일부터, 60자 안팎 -->
<p>첫머리 두 문장. 이게 무엇이고 이 도구가 어떻게 처리하는지.</p>

<h2>그 도구에만 맞는 제목 (따라 해 보는 예시)</h2>
<p>…</p>
<table><tr><th>…</th><th>…</th></tr><tr><td>…</td><td>…</td></tr></table>

<h2>그 도구에만 맞는 제목 (쓰는 곳, 결과 읽는 법 등)</h2>
<p>…</p>

<h2>그 도구에만 맞는 제목 (안 될 때)</h2>
<table><tr><th>이럴 때</th><th>이렇게 해 보세요</th></tr>…</table>

<h2>자주 묻는 질문</h2>
<div class="tn-qa">
  <details open><summary>질문</summary><p>답</p></details>
  <details><summary>질문</summary><p>답</p></details>
</div>
```
- 쓸 수 있는 태그: `p h2 h3 table tr th td ul ol li code pre details summary a strong div(class="tn-qa" 만)`. 다른 class, style, h1, 이모지 금지.
- 다른 도구 링크는 본문 안에 자연스럽게 한두 개만 (`<a href="/tools/분류/id">이름</a>`, `assets/js/tools-data.js` 에 있는 주소만). "관련 도구" 같은 묶음은 만들지 않는다 (오른쪽 칸이 맡는다).
- 제목(h2)은 3개 이상. "○○란?", "작동 원리", "사용 방법", "활용 사례" 같은 아무 도구에나 붙는 제목 금지. 마지막 "자주 묻는 질문"만 공통 제목을 허용한다.
- 분량: 태그를 뺀 본문 **1,500자 이상** (공백 제외). 늘릴 때는 예시나 문제 해결 줄을 더한다. 같은 말 되풀이로 늘리지 않는다.

## 검사
```
node scripts/qa/check-copy.js docs/redesign/copy/ko/<분류>/<id>.html
```
✗ 가 나오면 고친 뒤 다시 돌린다. 전부 ✓ 가 될 때까지.
