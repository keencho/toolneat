# 설명 글을 다시 쓰다 찾은 도구 동작 문제 (2026-11-29)

에이전트가 도구 코드를 읽으며 찾은 것. 새 설명 글은 **지금 코드 동작**에 맞춰 썼으므로, 코드를 고치면 해당 조각(`docs/redesign/copy/ko/...`)의 문장도 같이 고친다.

전부 처리함 (2026-11-29). "표기만"은 동작은 그대로 두고 글에 사실대로 적은 것.

| 도구 | 문제 | 상태 |
|---|---|---|
| life/webcam-test | "프레임레이트" 칸이 카메라 fps 가 아니라 `requestAnimationFrame` 횟수(모니터 주사율)를 보여 줌. 해상도를 요청하지 않아 640×480 기본값이 잡힐 수 있음. 기존 글의 좌우 반전 설명은 코드에 없음 | 고침 (1280×720 요청, 실제 fps) |
| life/tip-calculator | "반올림 (1,000원 단위)" 이 실제로는 올림(`Math.ceil`). 결과를 정수로 반올림해 달러 입력 시 센트가 사라짐 | 고침 (이름을 "올림"으로) |
| life/youtube-thumbnail | 다른 도메인 이미지라 `download` 속성이 안 먹어 다운로드를 누르면 새 탭에 그림만 열림. `watch?feature=share&v=` 처럼 `v=` 가 첫 인자가 아니면 ID 추출 실패 | 고침 (blob 다운로드, 주소 해석) |
| life/speech-to-text | `no-speech` 오류를 무시한다는 주석과 달리 듣기가 멈춤 | 고침 (no-speech 뒤 다시 켬) |
| life/typing-test | CPM 을 완성된 음절 수로 셈 (자모 기준 타수보다 낮게 나옴). 버그라기보다 표기 문제 | 고침 ("CPM (음절 기준)" 표기) |
| life (분류) | 필터 버튼 "전체 60" 이지만 실제 58개 (여러 묶음에 겹친 도구) | 고침 (분류 목록에 그 분류 도구만, 58) |
| pdf/image-to-pdf | PNG 가 아니면 전부 `embedJpg` 라 WEBP·GIF·BMP 가 실패하던 것 → 캔버스로 PNG 변환해 넣도록 고침(크롬에서 WEBP 확인). 휴대폰 사진 EXIF 방향도 반영 | 고침 |
| pdf/watermark-pdf | `StandardFonts.Helvetica` 라 한글 워터마크가 다운로드 때 오류 (미리보기엔 보임). 회전 축이 글자 시작점이라 가운데 -45° 가 왼쪽 아래로 치우침 | 고침 (한글은 그림으로 넣음, 가운데 회전) |
| pdf/compress-pdf | 품질 50% 이상에서 1.5배로 그린 픽셀 수가 그대로 쪽 크기가 되어 결과 쪽이 1.5배 커짐 | 고침 (원래 쪽 크기 유지, 크롬 확인) |
| pdf/pdf-to-image | "모두 다운로드" 가 압축 파일 하나가 아니라 쪽마다 파일 | 고침 (ZIP 하나로, 크롬 확인) |
| pdf/delete-pdf | pdf-lib `removePage` 는 지운 쪽 데이터를 파일에 남길 수 있음 (실제 파일로 확인 필요) | 고침 (copyPages 로 새 문서) |
| dev/jwt-decoder | 예전 분류 글은 "서명 검증 안 됨" 이었으나 코드는 HS256/384/512 검증 지원 (글 쪽 오류, 새 글에서 바로잡음) | 글 수정됨 |
| life/pomodoro-timer | 예전 글은 "브라우저 알림 권한 허용"이라 했으나 코드는 800Hz 소리만 냄 (글 쪽 오류, 새 글에서 바로잡음) | 글 수정됨 |
| life/roulette | 같은 이름 항목을 거부, 최대 12개 (예전 글은 같은 항목을 여러 번 넣으라고 함, 새 글에서 바로잡음) | 글 수정됨 |
| life/screen-recorder | 마이크와 시스템 소리를 섞지 않고 트랙만 나란히 넣음. 브라우저에 따라 한쪽만 담길 수 있음 | 고침 (AudioContext 로 섞음) |
| life/salary-calculator | 2025년 요율, 비과세 포함 금액에 보험료, 간이세액표 대신 연 단위 계산, 청년 감면 한도 없음 | 고침 (2026년 요율, 보수월액 기준, 시행령 별표2 간이세액표를 `assets/data/income-tax-2026.json` 으로 넣어 조회, 8~20세 자녀 공제 2026년 3월 금액, 청년 감면 연 200만 원 한도) |
| life/pixel-fixer | 미리보기 켠 채 전체화면에 다녀오면 미리보기 노이즈가 멈추지 않음 | 고침 |
| life/qr-generator | Wi-Fi 비밀번호의 `;` `,` `"` `\` 를 이스케이프하지 않음 → 휴대폰이 잘못 읽을 수 있음 | 고침 (Wi-Fi 특수 문자 이스케이프) |
| life/qr-scanner | 카메라로 한 번 읽은 뒤 다시 시작하는 버튼이 없어 새로고침해야 함 | 고침 (다시 스캔 버튼) |
| game/gomoku | 예전 글은 어려움 컴퓨터 0.5초, 코드는 250ms (새 글에서 바로잡음) | 글 수정됨 |
| game/sudoku | 비우는 칸 수 36/46/54 는 목표치. 생성 시간 0.9초 제한으로 덜 비워질 수 있음 | 표기만 |
| dev/regex-tester | 예전 글은 맞은 부분을 색으로 표시한다 했으나 실제로는 목록만 (새 글에서 바로잡음) | 글 수정됨 |
| dev/password-generator | "모호한 문자 제외"가 소문자 i 도 뺌(설명 없음). 고른 글자 종류가 결과에 꼭 들어간다는 보장 없음 | 고침 (종류마다 한 글자 보장, 설명에 7글자 명시) |
| dev/url-encoder | "전체" 방식이 한글을 `%AC80` 처럼 UTF-8 이 아닌 값으로 만들어 디코딩 시 오류 | 고침 (UTF-8) |
| dev/text-escape | JavaScript 언이스케이프 순서 버그로 `C:\new` 가 줄바꿈으로 갈라짐, `\uXXXX` 를 못 풂 | 고침 |
| dev/sql-formatter | 압축이 문자열 안 `--` 뒤를 지우고 연속 공백을 모음, `a - -1` 이 `a--1`(주석)로 바뀜, 라이브러리를 `@latest` 로 불러옴 | 고침 (토크나이저 압축, 15.8.2 고정) |
| dev/xml-json | XML→JSON 결과(`@`, `#text`)를 넣어도 XML 로 되돌아가지 않음 (반대 방향은 `_attributes`, `_text` 요구) | 고침 (@·#text 받음) |
| dev/yaml-json | "자동 감지" 체크박스가 아무 동작도 안 함 | 고침 (자동 감지 동작) |
| dev/utm-generator | "단축" 버튼은 안내 문구만, 필수 칸이 비어도 링크가 만들어짐 | 고침 (필수 칸 검사, 기록 목록 이스케이프) |
| life/image-watermark | 리디자인 색 일괄 교체가 색 목록의 "파랑" 값을 주황으로 바꿨던 것 (내 실수) | 고침 |
| life/lottery-generator | 같은 원인으로 로또 공 색 규칙의 파란 공(11~20)이 주황이 됐던 것 | 고침 |
| life/image-watermark | 휴대폰에서 글자를 끌어 옮기면 주황 점선이 저장 파일에 남을 수 있음 | 고침 (저장 때 점선 없이 다시 그림) |
| life/image-rotate | PNG 가 아니면 JPG 로 저장하면서 확장자는 원본 것 (WebP 는 .webp 이름에 JPG 내용) | 고침 (실제 형식으로 확장자) |
| life/image-resizer | 퍼센트 모드에서 "적용" 없이 다운로드하면 원본 크기 | 고침 |
| life/korean-name-generator | 성씨 서·정·윤 한자가 이름용 한자(瑞, 正, 允)로 나옴 | 고침 (徐·鄭·尹) |
| life/meme-generator | 저장 크기가 최대 800px 로 줄어듦 | 표기만 |
| life/countdown-timer | 1초마다 남은 시간에서 1초씩 빼는 방식이라 다른 탭에 오래 두면 늦게 울릴 수 있음 | 고침 (끝 시각 기준 계산) |
| life/dice-roller | 굴림 기록 최근 10개가 localStorage 에 남음 (예전 글은 사라진다고 함, 새 글에서 바로잡음) | 글 수정됨 |
| life/exif-remover | 캔버스 재인코딩이 아니라 piexif 로 EXIF 만 잘라 냄. XMP·IPTC 는 남을 수 있음 | 표기만 |
| life/image-blur | 모자이크 칸 색이 평균색이 아니라 칸 가운데 픽셀 색 | 고침 (칸 평균색) |
| life/favicon-generator | ICO 버튼은 32×32 PNG 를 .ico 이름으로 저장. 정사각형이 아닌 그림은 눌려 늘어남 | 고침 (진짜 ICO, 가운데 자르기) |
| life/image-compressor | WebP 를 넣으면 JPG 로 나오고 투명한 곳이 검게 됨. PNG 는 품질 슬라이더가 효과 없음 | 고침 (형식 유지, JPG 흰 바탕) |
| life/image-converter | GIF·BMP 버튼은 대부분 브라우저에서 내용이 PNG. ICO 도 원본 크기 PNG. 전체 다운로드가 ZIP 이 아님 | 고침 (GIF·BMP·ICO 인코더, 전체는 파일마다) |
| life/emoji-picker | 코드 복사가 첫 코드 포인트만 줌 (❤️ 에서 U+FE0F 빠짐) | 고침 |
| dev/hash-generator | 파일 탭 MD5 가 ASCII 가 아닌 파일에서 틀림 (바이트를 Latin-1 문자열로 만든 뒤 UTF-8 로 다시 인코딩) | 고침 |
| dev/color-contrast | 추천 조합 버튼의 고정 숫자(8.59, 14.72, 4.53)가 실제 계산(5.17, 13.34, 3.77)과 다름. #059669 조합은 AA 미통과 | 고침 (값 계산, 초록 조합→주황) |
| dev/color-converter | 8자리 HEX 입력 시 투명도 자리가 색에 섞임 (#3b82f6ff → #82f6ff) | 고침 |
| dev/diff-checker | 두 글이 같아도 "차이점이 없습니다"가 안 나옴 | 고침 |
| dev/case-converter | camelCase~dot.case 가 여러 줄을 이름 하나로 합침 (예전 글은 줄마다 따로라 함, 새 글에서 바로잡음) | 글 수정됨 |
| dev/jwt-generator | 클레임에 한글이 있으면 `btoa` 예외가 try 밖에서 나 버튼이 무반응 | 고침 (UTF-8 인코딩) |
| dev/line-ending | textarea 에서 값을 다시 읽어 복사해 CRLF·CR 결과가 LF 로 바뀔 가능성. 다운로드 버튼 없음 | 고침 (다운로드 추가) |
| dev/json-csv | 파일을 올리면 `setMode()` 가 입력 칸을 다시 비워 내용이 사라짐 | 고침 |
| dev/json-formatter | "줄 번호" 체크박스 기능 없음. 500,000바이트 넘으면 복사 시 원문이 복사됨 | 고침 (줄 번호 칸 제거) |
| dev/og-preview | Facebook·X·LinkedIn 탭을 눌러도 카드 모양이 안 바뀜 | 고침 |
| dev/meta-tag-generator | escapeHtml 이 큰따옴표를 안 바꿔 `content` 속성이 끊김 | 고침 |
| dev/js-minifier | 문자열 안팎 구분 없음 (`"a // b"` 잘림, `a - -b` → `a--b`), 세미콜론 없는 코드 깨짐, 변수 이름 안 줄임(예전 글은 줄인다고 함) | 고침 (토큰 단위, 이름은 안 줄임) |
| dev/html-minifier | 문단 안 줄바꿈을 띄어쓰기 없이 붙임 ("첫 줄↵둘째 줄" → "첫 줄둘째 줄") | 고침 |
| life/aspect-ratio | 비율 고정을 켠 채 너비를 지우고 다시 치면 비율이 1:1 로 무너짐 | 고침 (고정 비율 따로 저장) |
| life/color-picker | 색을 집으면 "복사되었습니다!" 알림이 뜨지만 실제로 복사 안 됨 | 고침 (실제 복사) |
| life/background-remover | JPG 에 투명 배경을 고르면 지운 자리가 검은색으로 저장 | 고침 (JPG 흰 바탕) |
| life/compound-calculator | 월 적립 + 연복리일 때 12개월치를 연초에 한꺼번에 넣어 월복리보다 크게 나옴 | 고침 (매달 적립, 주기 끝 이자) |
| life/age-calculator | 생일 당일에 "오늘이 생일입니다!" 대신 "365일 남음" | 고침 |
