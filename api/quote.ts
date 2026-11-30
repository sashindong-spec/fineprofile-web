/**
 * 견적 문의 접수 — Vercel 함수 (POST /api/quote)
 *
 * 실제 처리는 Cloudflare용 functions/api/quote.ts를 그대로 씁니다.
 * 환경변수는 Vercel > Project > Settings > Environment Variables 에 넣습니다.
 * 주의: Vercel 함수는 요청 본문이 약 4.5MB까지라, 그보다 큰 첨부는 거절됩니다.
 */
import { onRequestPost, onRequestGet } from '../functions/api/quote';

const env = () => ({
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  MAIL_FROM: process.env.MAIL_FROM,
  MAIL_TO: process.env.MAIL_TO,
  TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
  MAIL_DRY_RUN: process.env.MAIL_DRY_RUN,
});

export function POST(request: Request) {
  return onRequestPost({ request, env: env() });
}

export function GET(request: Request) {
  return onRequestGet({ request, env: env() });
}
