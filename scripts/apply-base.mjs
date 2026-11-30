/**
 * GitHub Pages 미리보기용 후처리 (npm run build 뒤에 자동 실행)
 *
 * GitHub Pages는 사이트를 https://<계정>.github.io/fineprofile-web/ 처럼 하위 경로에 올립니다.
 * BASE_PATH 환경변수가 있을 때만, 페이지 안의 "/about" 같은 내부 주소 앞에 하위 경로를 붙입니다.
 * (실제 도메인 배포에서는 BASE_PATH가 없으므로 아무 일도 하지 않습니다.)
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
if (!base) process.exit(0);

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const attr = /\b(href|src|action|poster|data-full)="\/(?!\/)([^"]*)"/g;
let files = 0;
let changed = 0;

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) {
      const html = readFileSync(p, 'utf8');
      const out = html.replace(attr, (m, a, rest) => {
        if (('/' + rest).startsWith(base + '/') || '/' + rest === base) return m;
        changed++;
        return `${a}="${base}/${rest}"`;
      });
      if (out !== html) writeFileSync(p, out);
      files++;
    }
  }
};
walk(dist);
console.log(`[base] ${base} 적용: HTML ${files}개, 주소 ${changed}곳`);
