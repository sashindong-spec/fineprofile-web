/**
 * 견적 문의 접수 — Cloudflare Pages Function (POST /api/quote)
 *
 * 흐름: 허니팟 검사 → 필수값 검사 → Turnstile 검증(키가 있을 때) → 첨부 검사 → Resend로 메일 발송
 *
 * 환경변수 (Cloudflare Pages > Settings > Variables and Secrets, 로컬은 .dev.vars)
 *   RESEND_API_KEY        Resend API 키 (비밀)
 *   MAIL_FROM             보내는 주소. 예: 화인프로파일 홈페이지 <noreply@fineprofile.co.kr>
 *   MAIL_TO               받는 주소. 기본값 fine@fineprofile.co.kr
 *   TURNSTILE_SECRET_KEY  Turnstile 비밀 키 (없으면 Turnstile 검사 생략)
 *   MAIL_DRY_RUN          "1"이면 메일을 보내지 않고 성공 처리 (로컬 테스트용)
 */

interface Env {
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  MAIL_TO?: string;
  TURNSTILE_SECRET_KEY?: string;
  MAIL_DRY_RUN?: string;
}
interface Ctx { request: Request; env: Env }

const MAX_TOTAL = 20 * 1024 * 1024;
const MAX_FILES = 10;
const ALLOWED_EXT = ['dwg', 'dxf', 'step', 'stp', 'pdf', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'heic'];

const FIELDS: [key: string, label: string, max: number][] = [
  ['company', '회사명', 100],
  ['name', '담당자', 50],
  ['phone', '연락처', 40],
  ['email', '이메일', 120],
  ['item', '품목', 60],
  ['qty', '수량', 60],
  ['due', '희망 납기', 20],
  ['msg', '요청 내용', 5000],
];

class UserError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

const wantsJson = (req: Request) => (req.headers.get('Accept') ?? '').includes('application/json');

function reply(req: Request, ok: boolean, error?: string, status = ok ? 200 : 400) {
  if (wantsJson(req)) {
    return new Response(JSON.stringify(ok ? { ok } : { ok, error }), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  // 자바스크립트가 꺼진 브라우저: 결과 페이지로 이동
  const url = new URL(ok ? '/contact/thanks' : '/contact/failed', req.url);
  return Response.redirect(url.toString(), 303);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function toBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

async function verifyTurnstile(secret: string, token: string, ip: string | null) {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const data = (await r.json()) as { success?: boolean };
  return data.success === true;
}

export const onRequestPost = async ({ request, env }: Ctx) => {
  try {
    const len = Number(request.headers.get('Content-Length') ?? 0);
    if (len > MAX_TOTAL + 1024 * 1024) throw new UserError('첨부 파일이 20MB를 넘습니다.', 413);

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new UserError('양식 데이터를 읽지 못했습니다.');
    }

    // 1) 허니팟: 사람에게는 보이지 않는 칸이 채워졌으면 봇으로 보고 조용히 성공 처리
    if (String(form.get('website') ?? '').trim() !== '') return reply(request, true);

    // 2) 입력값
    const v: Record<string, string> = {};
    for (const [key, label, max] of FIELDS) {
      const val = String(form.get(key) ?? '').trim();
      if (val.length > max) throw new UserError(`${label}이(가) 너무 깁니다.`);
      v[key] = val;
    }
    if (!v.company || !v.name || !v.phone) throw new UserError('필수 항목(회사명 · 담당자 · 연락처)을 입력해 주세요.');
    if (form.get('agree') !== 'yes') throw new UserError('개인정보 수집 · 이용에 동의해 주세요.');
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) throw new UserError('이메일 형식을 확인해 주세요.');

    // 3) Turnstile
    if (env.TURNSTILE_SECRET_KEY) {
      const token = String(form.get('cf-turnstile-response') ?? '');
      const ok = token && (await verifyTurnstile(env.TURNSTILE_SECRET_KEY, token, request.headers.get('CF-Connecting-IP')));
      if (!ok) throw new UserError('스팸 방지 확인에 실패했습니다. 페이지를 새로고침한 뒤 다시 시도해 주세요.');
    }

    // 4) 첨부 파일
    const files = form.getAll('files').filter((f): f is File => typeof f === 'object' && f !== null && (f as File).size > 0);
    if (files.length > MAX_FILES) throw new UserError(`첨부 파일은 ${MAX_FILES}개까지 보낼 수 있습니다.`);
    const total = files.reduce((s, f) => s + f.size, 0);
    if (total > MAX_TOTAL) throw new UserError('첨부 파일 합계가 20MB를 넘습니다.', 413);
    for (const f of files) {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      if (!ALLOWED_EXT.includes(ext)) throw new UserError(`보낼 수 없는 파일 형식입니다: ${f.name}`);
    }
    const attachments = await Promise.all(
      files.map(async (f) => ({ filename: f.name, content: toBase64(await f.arrayBuffer()) })),
    );

    // 5) 메일 본문
    const rows = FIELDS.map(([k, label]) => [label, v[k] || '-'] as const);
    const fileLine = files.length ? files.map((f) => `${f.name} (${(f.size / 1048576).toFixed(2)}MB)`).join(', ') : '없음';
    const text = [
      '[홈페이지 견적 문의]',
      ...rows.map(([l, val]) => `${l}: ${val}`),
      `첨부: ${fileLine}`,
      `접수: ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}`,
    ].join('\n');
    const html = `<h2 style="font-family:sans-serif">홈페이지 견적 문의</h2>
<table cellpadding="8" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">
${rows.map(([l, val]) => `<tr><th align="left" style="border-bottom:1px solid #ddd;width:110px">${esc(l)}</th><td style="border-bottom:1px solid #ddd;white-space:pre-wrap">${esc(val)}</td></tr>`).join('\n')}
<tr><th align="left">첨부</th><td>${esc(fileLine)}</td></tr>
</table>`;

    const subject = `[견적문의] ${v.company} - ${v.item || '품목 미선택'}`;

    if (env.MAIL_DRY_RUN === '1') {
      console.log('[DRY RUN] 메일 발송 생략\n' + subject + '\n' + text);
      return reply(request, true);
    }
    if (!env.RESEND_API_KEY || !env.MAIL_FROM) {
      console.error('RESEND_API_KEY 또는 MAIL_FROM 환경변수가 없습니다.');
      throw new UserError('메일 서버 설정이 완료되지 않았습니다.', 500);
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.MAIL_FROM,
        to: [env.MAIL_TO || 'fine@fineprofile.co.kr'],
        reply_to: v.email || undefined,
        subject,
        text,
        html,
        attachments: attachments.length ? attachments : undefined,
      }),
    });
    if (!res.ok) {
      console.error('Resend 오류', res.status, await res.text());
      throw new UserError('메일 발송에 실패했습니다.', 502);
    }
    return reply(request, true);
  } catch (err) {
    if (err instanceof UserError) return reply(request, false, err.message, err.status);
    console.error(err);
    return reply(request, false, '알 수 없는 오류가 발생했습니다.', 500);
  }
};

// 주소창으로 직접 열면 견적 페이지로 돌려보냄
export const onRequestGet = ({ request }: Ctx) =>
  Response.redirect(new URL('/contact', request.url).toString(), 302);
