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
export const cleanPath = (p: string) => p.replace(/(\/index)?\.html$/, '').replace(/\/+$/, '') || '/';

/** 현재 경로가 메뉴 항목에 해당하는지 */
export function isActive(current: string, href: string) {
  const clean = cleanPath;
  const c = clean(current);
  const h = clean(href);
  return h === '/' ? c === '/' : c === h || c.startsWith(h + '/');
}
