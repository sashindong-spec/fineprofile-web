/**
 * 견적 양식 첨부 파일 최대 용량(MB).
 * - Cloudflare Pages: 20 (기본값)
 * - Vercel: 함수 요청 한도(약 4.5MB) 때문에 PUBLIC_MAX_UPLOAD_MB=4 로 설정하세요.
 */
const raw = Number(import.meta.env.PUBLIC_MAX_UPLOAD_MB);
export const MAX_UPLOAD_MB = Number.isFinite(raw) && raw > 0 ? raw : 20;
