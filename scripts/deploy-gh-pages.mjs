/**
 * GitHub Pages 미리보기 배포 (npm run deploy:gh)
 *
 * 1) 하위 경로(/fineprofile-web)와 메일 작성 창 방식 양식으로 빌드
 * 2) dist 폴더를 gh-pages 브랜치로 올림 → https://sashindong-spec.github.io/fineprofile-web/
 *
 * gh-pages 브랜치는 빌드 결과만 담는 배포용 브랜치라 매번 새로 덮어씁니다.
 * 원본 코드(main 브랜치)에는 영향이 없습니다.
 */
import { execSync } from 'node:child_process';
import { writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const run = (cmd, cwd = root, env = {}) =>
  execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });
const out = (cmd) => execSync(cmd, { cwd: root }).toString().trim();

const remote = out('git remote get-url origin');
const sha = out('git rev-parse --short HEAD');

console.log('[deploy:gh] 미리보기용으로 빌드합니다…');
run('npm run build', root, {
  BASE_PATH: '/fineprofile-web',
  PUBLIC_FORM_MODE: 'mailto',
  MSYS_NO_PATHCONV: '1', // Windows Git Bash가 /fineprofile-web 을 경로로 바꾸지 않도록
});

// _astro 폴더가 무시되지 않도록 Jekyll 처리 끄기
writeFileSync(join(dist, '.nojekyll'), '');

const git = join(dist, '.git');
if (existsSync(git)) rmSync(git, { recursive: true, force: true });
run('git init -q -b gh-pages', dist);
// 기존 gh-pages 위에 쌓아서 바뀐 파일만 올림 (전체 업로드보다 훨씬 작고 끊김에 강함)
const hasRemote = out(`git ls-remote --heads ${remote} gh-pages`) !== '';
if (hasRemote) {
  try {
    run(`git fetch -q --depth=1 ${remote} gh-pages`, dist);
  } catch {
    rmSync(git, { recursive: true, force: true });
    console.error('[deploy:gh] GitHub에서 기존 gh-pages를 받지 못했습니다. 인터넷 연결을 확인하고 다시 실행하세요.');
    process.exit(1);
  }
  run('git reset -q --soft FETCH_HEAD', dist);
}
run('git add -A', dist);
const dirty = execSync('git status --porcelain', { cwd: dist }).toString().trim();
if (!dirty && hasRemote) {
  console.log('[deploy:gh] 바뀐 내용이 없습니다.');
} else {
  run(`git -c user.name="deploy" -c user.email="deploy@users.noreply.github.com" commit -q -m "Deploy preview from ${sha}"`, dist);
  console.log('[deploy:gh] gh-pages 브랜치로 올립니다…');
  run(`git -c http.postBuffer=524288000 push ${remote} HEAD:gh-pages`, dist);
}
rmSync(git, { recursive: true, force: true });

console.log('[deploy:gh] 완료 → https://sashindong-spec.github.io/fineprofile-web/ (반영까지 1~2분)');
console.log('[deploy:gh] 주의: dist 폴더가 미리보기용으로 빌드된 상태입니다. 정식 배포 전에는 npm run build 를 다시 실행하세요.');
