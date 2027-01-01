# mostTool · 무료 온라인 도구 모음

설치·회원가입 없이 브라우저에서 바로 쓰는 계산기·변환 도구 사이트입니다.
외부 패키지 없이 Node만으로 정적 사이트를 만들고, Cloudflare Pages에 배포합니다.

## 실행

```bash
node build.js         # dist/ 에 사이트 생성
node build.js serve   # 생성 후 http://localhost:4000 에서 미리보기
```

Node 18 이상이 필요합니다.

## 폴더 구조

```
data/
  site.config.js   사이트 이름·주소·운영자·문의 이메일·애드센스 ID
  categories.js    카테고리 (도구가 없는 카테고리는 자동으로 숨김)
  tools.js         도구 목록 + 각 도구의 설명 글·사용법·FAQ  ← 메인·검색·사이트맵이 모두 이 파일을 씀
  pages.js         소개·개인정보처리방침·이용약관·문의
  en/              영어 번역 (site·tools·pages, ui = 도구 화면 문구)
src/
  tools/<slug>.html          도구 화면
  assets/js/tools/<slug>.js  도구 동작
  assets/js/*.js             공통 스크립트 (site, home, date-util, num-util, img-util)
  assets/css/style.css       공통 스타일
  assets/vendor/             외부 라이브러리 원본 (PDF 도구와 QR코드만 사용)
  static/                    dist 루트에 그대로 복사 (favicon.svg, _headers)
build.js           사이트 생성기
```

급여 요율: 해마다 `src/assets/js/pay-util.js`의 `YEARS`·`MIN_WAGE`와 화면·설명 글의 연도를 고치고, 간이세액표가 개정되면 `src/assets/js/tax-table.js`를 바꿉니다. 국민연금 상·하한은 7월에도 바뀝니다.

외부 라이브러리: `src/assets/vendor/`의 pdf.js(Apache-2.0), pdf-lib(MIT), qrcode-generator(MIT)는 npm 배포본을 그대로 넣은 것입니다. 단, pdf.js에 들어 있던 Liberation Sans 1.07.4(GPL)는 2.1.5(OFL)로 바꿨으니 **pdf.js를 올릴 때 다시 바꿔야 합니다**. 외부 라이브러리·글꼴·데이터를 추가하면 라이선스 원문을 `vendor/`에 함께 넣고 `data/licenses.js`(오픈소스 라이선스 페이지)에 적습니다. `/assets/`는 1년 동안 캐시되므로 새 버전은 **버전이 들어간 새 폴더**에 넣고 `src/assets/js/pdf-util.js`(QR은 `data/tools.js`)의 경로를 바꿉니다.

주소 규칙: `/카테고리/slug/` (예: `/text/char-count/`)

## 도구 추가하기

1. `data/tools.js`에 항목을 추가합니다. 설명 글(sections)은 2~3개, FAQ는 2개 이상 씁니다.
2. `src/tools/<slug>.html`(화면)과 `src/assets/js/tools/<slug>.js`(동작)를 만듭니다.
3. 영어 번역을 넣습니다. 설명 글은 `data/en/tools.js`, 화면 문구는 `data/en/ui.js`에, 스크립트 안의 문구는 `T("한국어", "English")`로 씁니다.
4. `node build.js`를 실행합니다. 영어 번역이 빠져도 빌드가 멈춥니다. 파일이 빠졌거나 slug가 겹치면 빌드가 멈추고 알려 줍니다.

**완성되지 않은 도구는 목록에 넣지 않습니다.** 눌렀을 때 동작하지 않는 링크는 애드센스 거절 사유가 됩니다.

## Cloudflare 배포 (Workers 정적 사이트)

배포 설정은 저장소의 `wrangler.jsonc`에 있습니다 (`dist/` 폴더를 정적 사이트로 올림).

1. Cloudflare 대시보드 → Workers & Pages → 해당 Worker → Settings → Build
2. 빌드 설정
   - Build command: `node build.js`  ← 비어 있으면 dist/ 가 없어 배포가 실패합니다
   - Deploy command: `npx wrangler deploy`
   - Root directory: `/`
   - `NODE_VERSION`을 지정한다면 `22` 이상 (wrangler 요구 사항)
3. Worker 이름이 `wrangler.jsonc`의 `name`(mostspot)과 같아야 합니다. 다르면 둘 중 하나를 맞추세요.
4. Settings → Domains & Routes에서 `www.mostspot.com`을 Custom domain으로 연결합니다.
4. `mostspot.com`(www 없음)으로 들어와도 www로 가도록 리디렉트를 겁니다.
   Cloudflare 대시보드 → 도메인 → Rules → Redirect Rules →
   "Redirect from root to WWW" 템플릿 (301, 경로·쿼리 유지)
5. SSL/TLS → Edge Certificates → Always Use HTTPS 켜기

`main` 브랜치에 푸시하면 자동으로 다시 배포됩니다.

## 애드센스 신청 전 체크리스트

배포 전에 채울 것 (`data/site.config.js`):

- [ ] `operator`: 운영자 이름 또는 상호
- [ ] `contactEmail`: 실제로 받아 볼 수 있는 이메일
- [ ] `ads.client`: 애드센스 게시자 ID (`ca-pub-...`). 넣으면 모든 페이지 `<head>`에 애드센스 코드가 들어가고 `/ads.txt`가 생성됩니다.

배포 후 확인할 것:

- [ ] `https://www.mostspot.com/ads.txt`가 열린다
- [ ] 모든 메뉴와 카드 링크가 실제 페이지로 열린다 (`#` 링크, "준비 중" 페이지 없음)
- [ ] 개인정보처리방침·이용약관·소개·문의 페이지가 하단에서 열린다
- [ ] 휴대폰에서 도구가 잘 동작하고 글자가 잘리지 않는다
- [ ] 구글 서치 콘솔에 사이트를 등록하고 `sitemap.xml`을 제출했다
- [ ] 서치 콘솔에서 주요 페이지가 색인됐다 (보통 신청 1~2주 전에 등록해 두면 좋습니다)

신청과 승인 후:

- 신청 단계에서는 광고 단위(`ads.slots`)를 비워 둡니다. 애드센스 코드만 있으면 심사가 진행됩니다.
- 승인되면 애드센스에서 디스플레이 광고 단위를 만들고, 그 ID를 `ads.slots.toolTop` / `toolBottom`에 넣습니다. 비워 두면 해당 위치에 광고 자리를 만들지 않습니다.
- 자동 광고를 쓸 경우 슬롯은 비워 두고 애드센스 화면에서 자동 광고를 켜면 됩니다.

## 승인 가능성을 높이려고 이렇게 만들었습니다

| 흔한 거절 사유 | 이 사이트에서의 대응 |
| --- | --- |
| 가치가 낮은 콘텐츠 (도구만 있고 글이 없음) | 도구마다 사용 방법, 계산 원리, 헷갈리기 쉬운 기준, FAQ를 본문으로 넣음 |
| 사이트가 미완성 (빈 링크, 준비 중 메뉴) | 동작하는 도구만 노출, 도구 없는 카테고리 자동 숨김 |
| 탐색이 어려움 | 상단 카테고리 메뉴, 검색, 이동 경로, 카테고리 페이지, 관련 도구, 하단 링크 |
| 정책 페이지 없음 | 개인정보처리방침(애드센스 쿠키 고지 포함)·이용약관·소개·문의 |
| 광고 자리 표시만 있음 | 광고 ID가 없으면 광고 영역을 출력하지 않음 |
| 크롤링 문제 | 도구 목록을 정적 HTML로 출력, sitemap.xml, robots.txt, canonical, 구조화 데이터 |

승인은 구글이 판단하므로 결과를 보장할 수는 없습니다. 거절되면 메일에 적힌 사유를 기준으로 고치고 다시 신청하세요.
도구 페이지 본문은 확인 가능한 사실과 일반적인 사례로만 씁니다. 지어낸 경험담은 넣지 않습니다.
