import type { ImageMetadata } from 'astro';

/**
 * src/assets/images 폴더의 사진을 파일 이름으로 찾아줍니다.
 * 데이터 파일(JSON)에는 "frm0.jpg"처럼 파일 이름만 적으면 됩니다.
 */
const files = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/*.{jpg,jpeg,png,webp,avif}',
  { eager: true },
);

export function img(name: string): ImageMetadata {
  const found = files[`/src/assets/images/${name}`];
  if (!found) {
    throw new Error(
      `[이미지 없음] "${name}" 파일을 src/assets/images 폴더에서 찾을 수 없습니다. 파일 이름(대소문자·확장자)을 확인하세요.`,
    );
  }
  return found.default;
}
