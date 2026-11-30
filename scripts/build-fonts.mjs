/**
 * 웹폰트 CSS 생성 스크립트 (npm run dev / build 전에 자동 실행)
 *
 * Noto Sans KR은 글자 묶음별로 약 120개 파일로 나뉘어 있습니다(굵기마다).
 * 사이트에 실제로 쓰인 글자가 들어 있는 묶음만 골라 @font-face를 만들어
 * CSS 크기와 브라우저 계산량을 크게 줄입니다.
 * src 폴더의 글(데이터 JSON, 페이지 파일)을 읽어 쓰인 글자를 모으므로,
 * 문구를 바꾸고 다시 빌드하면 새 글자도 자동으로 포함됩니다.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'src/styles/fonts.generated.css');
const outDir = dirname(outFile);

// 1) src 안의 모든 글자 수집
const used = new Set();
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(astro|json|ts|md|mjs)$/.test(name) && !p.endsWith('fonts.generated.css')) {
      for (const ch of readFileSync(p, 'utf8')) used.add(ch.codePointAt(0));
    }
  }
};
walk(join(root, 'src'));
for (let c = 0x20; c <= 0x7e; c++) used.add(c); // 영문·숫자·기호는 항상 포함

// 2) unicode-range 파싱
const parseRange = (s) =>
  s.split(',').map((part) => {
    const t = part.trim().replace(/^U\+/i, '');
    if (t.includes('-')) {
      const [a, b] = t.split('-');
      return [parseInt(a, 16), parseInt(b, 16)];
    }
    if (t.includes('?')) return [parseInt(t.replace(/\?/g, '0'), 16), parseInt(t.replace(/\?/g, 'F'), 16)];
    const n = parseInt(t, 16);
    return [n, n];
  });
const hits = (ranges) => {
  for (const cp of used) for (const [a, b] of ranges) if (cp >= a && cp <= b) return true;
  return false;
};

// 3) 패키지 CSS에서 필요한 @font-face만 골라 woff2만 남김
const pick = (pkg, file, filterByChars) => {
  const cssPath = join(root, 'node_modules', pkg, file);
  const css = readFileSync(cssPath, 'utf8');
  const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
  const relBase = relative(outDir, dirname(cssPath)).replace(/\\/g, '/');
  let kept = 0;
  const out = faces
    .filter((f) => {
      if (!filterByChars) return true;
      const m = f.match(/unicode-range:\s*([^;]+);/);
      return !m || hits(parseRange(m[1]));
    })
    .map((f) => {
      kept++;
      return f
        .replace(/src:\s*([^;]+);/, (_, src) => {
          const woff2 = src.split(/,\s*(?=url)/).find((s) => s.includes('woff2')) ?? src;
          return `src: ${woff2.trim()};`;
        })
        .replace(/url\(\.\/files\//g, `url(${relBase}/files/`);
    });
  return { out, kept, total: faces.length };
};

const parts = [];
const report = [];
for (const w of [400, 500, 700, 900]) {
  const r = pick('@fontsource/noto-sans-kr', `${w}.css`, true);
  parts.push(...r.out);
  report.push(`Noto Sans KR ${w}: ${r.kept}/${r.total}`);
}
for (const w of [500, 600, 700]) {
  const r = pick('@fontsource/barlow-condensed', `latin-${w}.css`, false);
  parts.push(...r.out);
  report.push(`Barlow Condensed ${w}: ${r.kept}`);
}

writeFileSync(
  outFile,
  `/* 자동 생성 파일 — 직접 고치지 마세요. scripts/build-fonts.mjs 가 만듭니다. */\n${parts.join('\n')}\n`,
);
console.log(`[fonts] 사용 글자 ${used.size}자 · ${report.join(' · ')}`);
