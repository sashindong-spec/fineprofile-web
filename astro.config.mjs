// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://fineprofile.co.kr',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      // 안내용 페이지는 검색 결과에서 제외
      filter: (page) => !/\/(404|contact\/thanks|contact\/failed)\/?$/.test(page),
    }),
  ],
  image: {
    // 이미지는 빌드할 때 AVIF/WebP로 변환됩니다.
    responsiveStyles: false,
  },
  // about.html 형태로 출력 → Cloudflare Pages에서 /about 주소로 열림 (끝에 / 없음)
  build: { inlineStylesheets: 'auto', format: 'file' },
});
