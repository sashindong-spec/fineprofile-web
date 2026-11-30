# 화인프로파일 홈페이지 (fineprofile.co.kr)

Astro로 만든 정적 사이트입니다. 디자인 기준은 `prototype/index.html`입니다.

## 실행

```powershell
npm install        # 처음 한 번
npm run dev        # 개발 서버 → http://localhost:4321
npm run build      # 배포용 파일 생성 → dist/
npm run preview    # 빌드 결과 미리보기
```

## 글자·사진 바꾸는 법 (코드 수정 없이)

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 회사명, 전화, 이메일, 주소, 사업자번호 | `src/data/site.json` |
| 첫 화면 문구·수치, 산업군 띠, 홍보영상 설명, 견적 문구 | `src/data/home.json` |
| 회사소개 문단, 비전, 경영이념 | `src/data/about.json` |
| 공정 6단계, 현장 사진, 생산설비 표 | `src/data/process.json` |
| 제품 3종(설명·특징·사진), 기타 품목 | `src/data/products.json` |
| ISO 인증, 품질 흐름 | `src/data/quality.json` |
| 고객사, 연혁 | `src/data/clients.json` |
| 상단 메뉴 | `src/data/nav.json` |

- **페이지별로 쓰는 데이터:** 같은 JSON을 홈과 하위 페이지가 함께 씁니다. 예를 들어 `products.json`을 고치면 홈 제품 섹션, `/products`, 제품 상세 3개 페이지에 한꺼번에 반영됩니다.
- **회사개요 표(`/about`):** `site.json`과 `quality.json`의 값으로 자동으로 만들어집니다.
- **공급처 확대 이력(`/clients`):** `clients.json` 연혁 문장 중 `공급처 확대: A, B` 부분을 자동으로 뽑아 표로 만듭니다. 이 형식을 지켜 적어 주세요.
- **제품 추가:** `products.json`의 `items`에 항목을 하나 더 넣으면 `/products/<slug>` 상세 페이지가 자동으로 생깁니다. `slug`는 영문 소문자와 하이픈만 씁니다.
- **사진 교체:** 새 사진을 `src/assets/images/` 폴더에 넣고, 데이터 파일의 `"file"` 값을 그 파일 이름으로 바꿉니다. 웹용 변환(AVIF·WebP·크기별)은 빌드할 때 자동으로 됩니다.
- **홍보영상 교체:** `public/video/hwain-film.mp4`를 같은 이름으로 덮어씁니다.
- **색상:** `src/styles/tokens.css`
- JSON은 따옴표·쉼표가 하나만 틀려도 빌드가 멈춥니다. 수정 후 `npm run build`로 확인하세요.

## 견적 문의 양식 (메일 발송)

구조: 양식 → `functions/api/quote.ts` (Cloudflare Pages Function) → Resend → `fine@fineprofile.co.kr`

- 막는 장치: 숨은 칸(허니팟), Cloudflare Turnstile(키를 넣었을 때), 필수값·이메일 형식·파일 형식·합계 20MB 검사
- 성공하면 "접수되었습니다" 화면이 나오고, 실패하면 전화·이메일 안내가 나옵니다.
- 자바스크립트가 꺼진 브라우저는 `/contact/thanks` 또는 `/contact/failed` 페이지로 이동합니다.

### 환경변수

| 이름 | 어디에 | 설명 |
|---|---|---|
| `RESEND_API_KEY` | Cloudflare Pages (비밀) | Resend API 키 |
| `MAIL_FROM` | Cloudflare Pages | 예: `화인프로파일 홈페이지 <noreply@fineprofile.co.kr>` |
| `MAIL_TO` | Cloudflare Pages | 받는 주소. 비우면 fine@fineprofile.co.kr |
| `TURNSTILE_SECRET_KEY` | Cloudflare Pages (비밀) | Turnstile 비밀 키 |
| `PUBLIC_TURNSTILE_SITE_KEY` | 빌드 환경변수 | Turnstile 사이트 키(공개) |
| `PUBLIC_KAKAO_MAP_KEY` | 빌드 환경변수 | 카카오맵 JavaScript 키(공개) |

`PUBLIC_`으로 시작하는 값은 빌드할 때 페이지에 들어가므로, 바꾼 뒤에는 다시 빌드·배포해야 합니다.

### Resend 준비 (메일 발송)
1. resend.com 가입 → **Domains**에서 `fineprofile.co.kr` 추가
2. 안내되는 DNS 레코드(SPF·DKIM 등)를 도메인 관리 업체에 등록 → 인증 완료 확인 **[도메인 DNS 수정 권한 필요]**
3. **API Keys**에서 키 발급 → `RESEND_API_KEY`에 입력
4. 무료 요금제는 월 3,000통입니다. 첨부 파일을 포함한 메일 한 통은 최대 40MB입니다.

### Cloudflare Turnstile 준비 (스팸 방지)
1. Cloudflare 대시보드 → **Turnstile** → 사이트 추가 (도메인: `fineprofile.co.kr`)
2. 사이트 키 → `PUBLIC_TURNSTILE_SITE_KEY`, 비밀 키 → `TURNSTILE_SECRET_KEY`
3. 키가 없으면 Turnstile 없이(허니팟만으로) 동작합니다.

## 지도 (카카오맵)
1. developers.kakao.com → 애플리케이션 추가 → **앱 키 > JavaScript 키** 복사 → `PUBLIC_KAKAO_MAP_KEY`
2. **플랫폼 > Web**에 사이트 도메인 등록: `https://fineprofile.co.kr`, 로컬 테스트용 `http://localhost:4321`
3. 카카오맵 API 사용 설정(활성화)이 필요할 수 있습니다. 콘솔 화면은 바뀔 수 있으니 등록할 때 최신 안내를 확인하세요. **[확인 필요]**
4. 키가 없거나 불러오기에 실패하면 지도 대신 주소와 "네이버지도로 보기 / 카카오맵으로 보기" 버튼이 표시됩니다.
5. JavaScript 키는 원래 공개되는 키입니다. 등록한 도메인에서만 동작하므로 숨길 필요는 없습니다.

## 로컬에서 양식까지 테스트

```powershell
copy .dev.vars.example .dev.vars
```
```powershell
npm run build
```
```powershell
npm run pages:dev
```
http://localhost:8788/contact 에서 양식을 보내 보세요. `.dev.vars`의 `MAIL_DRY_RUN=1` 상태에서는 메일을 보내지 않고, 터미널에 메일 내용만 출력합니다. 실제 발송을 시험하려면 `MAIL_DRY_RUN`을 지우고 `RESEND_API_KEY`와 `MAIL_FROM`을 채웁니다.

## 개인정보처리방침
`/privacy` 페이지는 **초안**입니다. **[법률 검토 필요]** 시행일, 보호책임자, 보유기간은 `src/data/privacy.json`에서 고치면 양식의 동의 안내와 방침 페이지에 함께 반영됩니다.

> 배포 절차(Cloudflare Pages 연결, 도메인 연결)는 6단계에서 이 문서에 추가합니다.
