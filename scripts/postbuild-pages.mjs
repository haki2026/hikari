/**
 * GitHub Pages post-build step.
 *
 * GitHub Pages cannot rewrite unknown URLs to index.html, so a deep link such as
 * /hikari/san-pham/binh-giu-nhiet-fuji-pace would hit a real 404. Pages serves `404.html` for unknown paths,
 * so we publish a copy of the app shell there: the Angular router then renders the right page.
 * We also make sure `.nojekyll` exists so Pages serves files as they are.
 *
 *   node scripts/postbuild-pages.mjs [outputDir]
 */
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const outputDir = resolve(process.argv[2] ?? 'dist/hikari/browser');
const index = join(outputDir, 'index.html');

if (!existsSync(index)) {
  console.error(`index.html not found in ${outputDir}. Run "ng build" first.`);
  process.exit(1);
}

copyFileSync(index, join(outputDir, '404.html'));
const nojekyll = join(outputDir, '.nojekyll');
if (!existsSync(nojekyll)) writeFileSync(nojekyll, '');

console.log(`GitHub Pages: wrote 404.html (SPA fallback) and .nojekyll in ${outputDir}`);
