# 화인프로파일 홈페이지 (fineprofile.co.kr)

알루미늄 프로파일 장비 프레임 제조기업 **화인(HWAIN) · 화인프로파일**의 기업 홈페이지입니다.

- 만든 도구: [Astro](https://astro.build) (정적 사이트) + TypeScript
- 디자인 기준: `prototype/index.html` (색상·폰트·문구·섹션 순서를 그대로 옮김)
- 견적 메일: Cloudflare Pages Function(또는 Vercel 함수) + Resend
- 배포: **Cloudflare Pages 권장** (Vercel 설정도 들어 있음 — [배포](#배포) 참고)

---

## 목차
1. [처음 실행하기](#처음-실행하기)
2. [글자·사진 바꾸는 법](#글자사진-바꾸는-법-코드-수정-없이)
3. [페이지 구성](#페이지-구성)
4. [견적 문의 양식](#견적-문의-양식-메일-발송)
5. [지도 (카카오맵)](#지도-카카오맵)
6. [배포](#배포)
7. [도메인 연결](#도메인-연결-fineprofilecokr)
8. [배포 후 점검표](#배포-후-점검표)
9. [아직 채워야 할 항목](#아직-채워야-할-항목)
10. [문제 해결](#문제-해결)
11. [개발자용 메모](#개발자용-메모)

---

## 처음 실행하기

필요한 것: [Node.js](https://nodejs.org) 22.23 이상 (권장 24)

```powershell
npm install        # 처음 한 번
npm run dev        # 개발 서버 → http://localhost:4321  (저장하면 바로 반영)
npm run build      # 배포용 파일 만들기 → dist/
npm run preview    # 만든 결과 미리보기
```

---

## 글자·사진 바꾸는 법 (코드 수정 없이)

모든 글은 `src/data/` 폴더의 JSON 파일에 있습니다. 메모장이나 VS Code로 열어 **따옴표 안의 글자만** 바꾸면 됩니다.

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 회사명, 전화, 이메일, 주소, 사업자번호 | `src/data/site.json` |
| 첫 화면 문구·수치, 산업군 띠, 홍보영상 설명, 견적 문구 | `src/data/home.json` |
| 회사소개 문단, 비전, 경영이념 | `src/data/about.json` |
| 공정 6단계, 현장 사진, 생산설비 표 | `src/data/process.json` |
| 제품 3종(설명·특징·사진), 기타 품목 | `src/data/products.json` |
| ISO 인증, 품질 흐름 | `src/data/quality.json` |
| 고객사, 연혁 | `src/data/clients.json` |
| 개인정보처리방침의 시행일·보호책임자·보유기간 | `src/data/privacy.json` |
| 상단 메뉴 | `src/data/nav.json` |

- **한 번 고치면 여러 곳에 반영:** 예를 들어 `products.json`을 고치면 홈 제품 섹션, `/products`, 제품 상세 페이지에 한꺼번에 바뀝니다.
- **회사개요 표(`/about`):** `site.json`과 `quality.json` 값으로 자동으로 만들어집니다.
- **공급처 확대 이력(`/clients`):** `clients.json` 연혁 문장에서 `공급처 확대: A, B` 부분을 자동으로 뽑습니다. 이 형식을 지켜 주세요.
- **제품 추가:** `products.json`의 `items`에 항목을 하나 더 넣으면 `/products/<slug>` 상세 페이지가 자동으로 생깁니다. `slug`는 영문 소문자와 하이픈만 씁니다.
- **사진 교체:** 새 사진을 `src/assets/images/` 폴더에 넣고, JSON의 `"file"` 값을 그 파일 이름으로 바꿉니다. 웹용 변환(AVIF·WebP·크기별)은 자동입니다.
- **홍보영상 교체:** `public/video/hwain-film.mp4`를 같은 이름으로 덮어씁니다. 용량은 10MB 이하를 권장합니다.
- **색상:** `src/styles/tokens.css`
- **[확인 필요] 표시:** 값이 `[`로 시작하면 사이트에 점선 상자로 표시됩니다. 실제 값을 넣으면 자동으로 사라집니다.

> ⚠️ JSON은 따옴표(`"`)·쉼표(`,`)가 하나만 틀려도 빌드가 멈춥니다. 고친 뒤 `npm run build`로 확인하세요. 오류 메시지에 파일 이름과 줄 번호가 나옵니다.

---

## 페이지 구성

| 주소 | 내용 |
|---|---|
| `/` | 홈 (히어로 · 산업군 · 회사 요약 · 홍보영상 · 공정 · 제품 · 인증 · 고객사 · 경영이념 · 견적 양식) |
| `/about` | 인사말·경영이념, 비전, 회사개요, 연혁, 조직 |
| `/process` | 6단계 공정, 현장 사진, 생산설비, 품질관리 흐름 |
| `/products` | 제품 목록 |
| `/products/equipment-frame` 외 2개 | 제품 상세 (사진 확대, "이 품목 견적 문의") |
| `/quality` | ISO 인증 카드, 인증서(확대), 품질 흐름 |
| `/clients` | 고객사 로고, 연도별 공급처 확대 |
| `/contact` | 견적 양식, 1·2공장 지도 |
| `/privacy` | 개인정보처리방침 (초안) |
| `/contact/thanks`, `/contact/failed`, `404` | 안내 페이지 (검색 제외) |

---

## 견적 문의 양식 (메일 발송)

흐름: 양식 → `/api/quote` → Resend → `fine@fineprofile.co.kr` (도면 첨부, 회신 주소 = 문의자 이메일)

- 스팸 방지: 숨은 칸(허니팟), Cloudflare Turnstile(키를 넣었을 때)
- 검사: 필수값, 이메일 형식, 파일 형식(DWG·DXF·STEP·PDF·이미지), 합계 용량
- 성공하면 "접수되었습니다" 화면이, 실패하면 전화·이메일 안내가 나옵니다.

### 환경변수

| 이름 | 종류 | 설명 |
|---|---|---|
| `RESEND_API_KEY` | 비밀 | Resend API 키 |
| `MAIL_FROM` | 일반 | 예: `화인프로파일 홈페이지 <noreply@fineprofile.co.kr>` (Resend에서 인증한 도메인) |
| `MAIL_TO` | 일반 | 받는 주소. 비우면 `fine@fineprofile.co.kr` |
| `TURNSTILE_SECRET_KEY` | 비밀 | Turnstile 비밀 키 (없으면 Turnstile 생략) |
| `PUBLIC_TURNSTILE_SITE_KEY` | 빌드용 | Turnstile 사이트 키 |
| `PUBLIC_KAKAO_MAP_KEY` | 빌드용 | 카카오맵 JavaScript 키 |
| `PUBLIC_MAX_UPLOAD_MB` | 빌드용 | 첨부 최대 용량. Cloudflare는 비우거나 `20`, **Vercel은 `4`** |

`PUBLIC_`으로 시작하는 값은 **빌드할 때** 페이지에 들어갑니다. 바꾼 뒤에는 다시 배포해야 반영됩니다.

### Resend 준비
1. [resend.com](https://resend.com) 가입 → **Domains** → `fineprofile.co.kr` 추가
2. 화면에 나오는 DNS 레코드(SPF·DKIM 등)를 도메인 DNS에 등록 → **Verified** 확인 **[도메인 DNS 수정 권한 필요]**
3. **API Keys** → 키 발급 → `RESEND_API_KEY`
4. 요금제 한도(무료 월 발송 수, 메일 크기)는 가입할 때 최신 조건을 확인하세요.

### Cloudflare Turnstile 준비 (선택)
1. Cloudflare 대시보드 → **Turnstile** → Add site → 도메인 `fineprofile.co.kr`
2. Site Key → `PUBLIC_TURNSTILE_SITE_KEY`, Secret Key → `TURNSTILE_SECRET_KEY`

### 로컬에서 양식 시험 (Cloudflare 방식)
```powershell
copy .dev.vars.example .dev.vars
```
```powershell
npm run build
```
```powershell
npm run pages:dev
```
http://localhost:8788/contact 에서 보내 보세요. `.dev.vars`에 `MAIL_DRY_RUN=1`이 있으면 메일을 보내지 않고 터미널에 내용만 출력합니다.

---

## 지도 (카카오맵)
1. [developers.kakao.com](https://developers.kakao.com) → 애플리케이션 추가 → **앱 키 > JavaScript 키** → `PUBLIC_KAKAO_MAP_KEY`
2. **플랫폼 > Web**에 도메인 등록: `https://fineprofile.co.kr`, `https://www.fineprofile.co.kr`, 임시 주소(예: `https://fineprofile.pages.dev`), 로컬 `http://localhost:4321`
3. 카카오맵 API 사용 설정이 따로 필요할 수 있습니다. 콘솔 화면은 바뀔 수 있으니 최신 안내를 확인하세요. **[확인 필요]**
4. 키가 없거나 불러오지 못하면 지도 대신 주소와 "네이버지도로 보기 / 카카오맵으로 보기" 버튼이 나옵니다.

---

## 배포

### 어디에 올릴까?

| | Cloudflare Pages (권장) | Vercel |
|---|---|---|
| 견적 첨부 용량 | **20MB** (요구사항 충족) | **약 4.5MB** (함수 요청 한도) |
| 양식 서버 코드 | `functions/api/quote.ts` | `api/quote.ts` (같은 코드를 감싼 것) |
| 헤더·캐시 설정 | `public/_headers` | `vercel.json` |
| Turnstile | 같은 회사 서비스라 바로 연동 | 사용 가능 |

도면 파일이 큰 경우가 많으므로 **Cloudflare Pages를 권장**합니다. Vercel로 올릴 때는 `PUBLIC_MAX_UPLOAD_MB=4`로 설정하세요. 그래야 방문자에게 실제 한도가 안내되고, 큰 파일은 이메일로 보내도록 안내됩니다.

### A. Cloudflare Pages — GitHub 연결 (권장)
GitHub에 올릴 때마다 자동으로 배포됩니다. 이 폴더는 이미 `github.com/sashindong-spec/fineprofile-web`과 연결돼 있습니다.

1. [dash.cloudflare.com](https://dash.cloudflare.com) 로그인 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. 저장소 `fineprofile-web` 선택
3. 빌드 설정
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - (Node 버전은 저장소의 `.node-version` 파일(24)을 자동으로 읽습니다.)
4. **Environment variables**에 위 [환경변수](#환경변수)를 넣습니다. 비밀 값은 종류를 **Secret(암호화)**으로 지정합니다. (화면 이름은 바뀔 수 있음)
5. **Save and Deploy** → 몇 분 뒤 `https://<프로젝트명>.pages.dev` 주소가 생깁니다.
6. `functions/` 폴더는 Cloudflare가 자동으로 인식해 `/api/quote`로 동작합니다.

### B. Cloudflare Pages — 내 PC에서 바로 올리기
```powershell
npx wrangler login
```
```powershell
npm run pages:deploy
```
처음 실행하면 프로젝트 이름을 묻습니다(`fineprofile` 권장). 이 방식에서 `PUBLIC_` 값은 내 PC의 `.env` 파일에서 읽습니다(`.env.example`을 복사해 채움). 비밀 값은 Cloudflare 대시보드 **Settings > Variables and Secrets**에 넣습니다.

### 미리보기: GitHub Pages (이미 설정됨)

**https://sashindong-spec.github.io/fineprofile-web/**

내용을 고친 뒤 미리보기를 다시 올리려면 아래 명령을 실행합니다.
```powershell
npm run deploy:gh
```
이 명령은 미리보기용으로 빌드한 뒤 결과를 `gh-pages` 브랜치에 올립니다. 1~2분 뒤 위 주소에 반영됩니다. 원본 코드는 평소처럼 `git push`로 `main`에 올립니다.

- 내부 검토용 미리보기입니다. 검색엔진에는 노출되지 않습니다(noindex).
- 서버가 없어서 **견적 양식은 메일 작성 창을 여는 방식**으로 동작합니다. 도면은 그 메일에 첨부합니다. 직접 전송과 20MB 첨부는 Cloudflare 배포에서 동작합니다.
- 지도를 표시하려면 `.env`에 `PUBLIC_KAKAO_MAP_KEY`를 넣고, 카카오 콘솔에 `https://sashindong-spec.github.io`를 등록한 뒤 다시 배포합니다.
- **push할 때 자동으로 배포되게 하려면:**
  1. `gh auth refresh -h github.com -s workflow`를 실행해 GitHub에서 `workflow` 권한을 승인합니다.
  2. `deploy/github-pages-workflow.yml`을 `.github/workflows/deploy-pages.yml`로 옮겨 push합니다.
  3. 저장소 **Settings > Pages > Source**를 **GitHub Actions**로 바꿉니다.

### C. Vercel
1. [vercel.com](https://vercel.com) → **Add New > Project** → GitHub 저장소 `fineprofile-web` 가져오기
2. Framework는 Astro로 자동 인식됩니다(`vercel.json`에 빌드 설정이 들어 있음).
3. **Environment Variables**에 위 값들과 `PUBLIC_MAX_UPLOAD_MB=4`를 넣고 Deploy

---

## 도메인 연결 (fineprofile.co.kr)

> ⚠️ **먼저 확인:** `fine@fineprofile.co.kr` 메일이 이 도메인으로 운영되고 있습니다. DNS를 옮기거나 바꿀 때 **기존 메일(MX) 레코드를 반드시 그대로 옮겨야** 메일이 끊기지 않습니다. 현재 도메인을 어디서 관리하는지(가비아·후이즈 등)와 기존 홈페이지 호스팅 여부를 먼저 확인하세요. **[확인 필요]**

**Cloudflare Pages**
1. Pages 프로젝트 → **Custom domains** → `fineprofile.co.kr`, `www.fineprofile.co.kr` 추가
2. 도메인을 Cloudflare DNS로 옮기면(네임서버 변경) 자동으로 설정됩니다. 옮기기 전에 Cloudflare가 기존 레코드를 가져왔는지, 특히 MX·TXT를 확인하세요.
3. 네임서버를 옮기지 않으면 `www`만 CNAME으로 연결할 수 있습니다. 루트 도메인(`fineprofile.co.kr`)은 등록업체의 포워딩 기능 등을 써야 합니다.
4. `www` → 루트 주소로 보내려면 Cloudflare **Rules > Redirect Rules**를 씁니다.

**Vercel:** Project → **Settings > Domains**에서 추가하고, 안내되는 A·CNAME 레코드를 등록합니다.

연결한 뒤에는 Resend(발신 도메인), 카카오(플랫폼 도메인), Turnstile(허용 도메인)에도 실제 주소를 등록해야 합니다.

---

## 배포 후 점검표

- [ ] 모든 메뉴 페이지가 열리는지, 없는 주소에서 404 페이지가 나오는지
- [ ] 견적 양식으로 **실제 문의 1건** 보내기 → `fine@fineprofile.co.kr` 수신, 첨부 파일, 회신 주소 확인
- [ ] 지도 2개가 보이는지 (안 보이면 카카오 도메인 등록 확인)
- [ ] 휴대폰에서 메뉴, 하단 "견적 문의" 버튼, 사진 확대 확인
- [ ] [PageSpeed Insights](https://pagespeed.web.dev)로 모바일 점수 측정 (목표: 성능 90+, 접근성 95+, SEO 95+)
- [ ] [Google Search Console](https://search.google.com/search-console), [네이버 서치어드바이저](https://searchadvisor.naver.com)에 사이트 등록 후 사이트맵 `https://fineprofile.co.kr/sitemap-index.xml` 제출
- [ ] 카카오톡 등에 주소를 붙여 공유 미리보기(OG 이미지) 확인

---

## 아직 채워야 할 항목

| 항목 | 파일 |
|---|---|
| 사업자등록번호 | `src/data/site.json` → `bizNumber` |
| 개인정보처리방침: 시행일, 보호책임자 성명·직책, 보유기간 확정 + **법률 검토** | `src/data/privacy.json` |
| 조직도 | `src/pages/about.astro` (자료를 받으면 섹션 추가) |
| 제품 상세 사양(치수·재질 등) | `src/pages/products/[slug].astro` |
| 연혁 확인: ISO 14001이 2017년과 2022년 두 번 표기됨 | `src/data/clients.json` |
| 고객사 표기 통일: 디에이테크놀러지 / 디에이테크놀로지 | `src/data/clients.json` |
| 벤처기업 인증 유효기간 | `src/data/quality.json` |

---

## 문제 해결

| 증상 | 확인할 것 |
|---|---|
| 빌드가 실패함 | 방금 고친 JSON의 따옴표·쉼표. 오류 메시지의 파일 이름과 줄 번호 확인 |
| `[이미지 없음] "xxx.jpg"` 오류 | `src/assets/images/`에 그 파일이 있는지, 대소문자·확장자가 같은지 |
| 양식이 "전송하지 못했습니다" | 대시보드 환경변수(`RESEND_API_KEY`, `MAIL_FROM`), Resend 도메인 인증 상태. Cloudflare는 Functions 로그에서 오류를 볼 수 있음 |
| "스팸 방지 확인에 실패" | Turnstile 사이트 키와 비밀 키가 같은 사이트 것인지, 허용 도메인에 현재 주소가 있는지 |
| 지도가 안 보임 | 카카오 콘솔의 플랫폼 도메인 등록, `PUBLIC_KAKAO_MAP_KEY` 설정 후 **다시 배포했는지** |
| 새로 쓴 한글이 다른 글꼴로 보임 | 다시 빌드하면 해결됩니다(사용한 글자로 폰트를 고르기 때문) |

---

## 개발자용 메모

### 폴더 구조
```
fineprofile-web/
├─ prototype/            디자인 기준 원본 (아티팩트에서 받은 HTML·이미지·영상)
├─ public/               그대로 복사되는 파일 (영상, favicon, OG 이미지, robots.txt, _headers)
├─ src/
│  ├─ data/              ★ 글·데이터 (JSON)
│  ├─ assets/images/     ★ 사진 (빌드 때 자동 최적화)
│  ├─ components/        화면 조각 (헤더, 푸터, 섹션, 양식, 지도 …)
│  ├─ layouts/           공통 틀 (SEO 태그, 스크립트)
│  ├─ pages/             주소별 페이지
│  ├─ lib/               도우미 함수
│  └─ styles/            디자인 토큰, 공통 CSS, 폰트
├─ functions/api/quote.ts  견적 메일 처리 (Cloudflare Pages Function)
├─ api/quote.ts            위 코드를 Vercel 함수로 감싼 것
├─ scripts/build-fonts.mjs 사용 글자 기준 폰트 CSS 생성
├─ wrangler.toml / vercel.json  배포 설정
└─ .env.example / .dev.vars.example  환경변수 예시
```

### 성능
- `scripts/build-fonts.mjs`는 `npm run dev`와 `npm run build` 전에 자동으로 실행됩니다. 사이트에 쓰인 글자가 들어 있는 Noto Sans KR 묶음만 골라 `src/styles/fonts.generated.css`를 만듭니다(굵기당 124개 중 약 21개). 이 파일은 Git에 올리지 않습니다.
- 폰트 CSS는 비동기로 불러와 첫 화면을 막지 않습니다.
- 히어로 확대와 산업군 띠 애니메이션은 페이지와 폰트를 다 불러온 뒤 시작하고, 화면 밖에서는 멈춥니다. `prefers-reduced-motion`이면 모든 애니메이션을 끕니다.
- 2026-11 로컬 Lighthouse(모바일): 접근성·권장사항·SEO는 전 페이지 100, 성능은 72~98로 측정할 때마다 차이가 컸습니다(저사양 PC). 실제 점수는 배포 후 PageSpeed Insights로 확인하세요.

### 검색엔진(SEO)
- 페이지별 title·description·canonical·OG 태그, `robots.txt`, `sitemap-index.xml`(자동)
- 구조화 데이터: Organization(전 페이지), Product(제품 상세)
- 주소는 `/about`처럼 끝에 `/` 없이 씁니다(`build.format: 'file'`).

### 명령어
| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 배포 파일 생성 |
| `npm run check` | 타입 검사 |
| `npm run pages:dev` | Cloudflare 환경으로 로컬 실행 (양식 시험) |
| `npm run pages:deploy` | Cloudflare Pages로 바로 배포 |
