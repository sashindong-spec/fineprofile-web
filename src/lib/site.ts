import site from '../data/site.json';

export { site };

/** 네이버지도 / 카카오맵 검색 링크 */
export const naverMapUrl = (address: string) =>
  `https://map.naver.com/p/search/${encodeURIComponent(address)}`;
export const kakaoMapUrl = (address: string) =>
  `https://map.kakao.com/?q=${encodeURIComponent(address)}`;

/** 전화 링크용: 숫자와 하이픈만 */
export const telHref = `tel:${site.tel}`;
export const mailHref = `mailto:${site.email}`;

/** /about.html, /about/ → /about 처럼 주소를 정리 (빌드 시 .html 출력 대응) */
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/+$/, '');
export const cleanPath = (p: string) => {
  let s = BASE && p.startsWith(BASE) ? p.slice(BASE.length) : p;
  s = s.replace(/(\/index)?\.html$/, '').replace(/\/+$/, '');
  return s || '/';
};
/** 하위 경로(GitHub Pages) 미리보기 빌드인지 */
export const isPreviewBuild = BASE !== '';

/** 현재 경로가 메뉴 항목에 해당하는지 */
export function isActive(current: string, href: string) {
  const clean = cleanPath;
  const c = clean(current);
  const h = clean(href);
  return h === '/' ? c === '/' : c === h || c.startsWith(h + '/');
}
