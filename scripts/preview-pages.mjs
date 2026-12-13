/**
 * Serves the production build the way GitHub Pages would, to test it locally:
 *  - the site lives under a sub-path (default /hikari/),
 *  - unknown paths return 404.html with a 404 status (Pages behaviour),
 *  - "/" outside the sub-path is a 404.
 *
 *   npm run build:gh && npm run preview:gh
 *   node scripts/preview-pages.mjs [--base /hikari/] [--dir dist/hikari/browser] [--port 8080]
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

// "--base /" simulates a custom domain (site at the root); "--base /hikari/" a project site.
const baseSlug = arg('base', '/hikari/').replace(/^\/+|\/+$/g, '');
const base = baseSlug ? `/${baseSlug}/` : '/';
const dir = resolve(arg('dir', 'dist/hikari/browser'));
const port = Number(arg('port', '8080'));

if (!existsSync(join(dir, 'index.html'))) {
  console.error(`No build found in ${dir}. Run "npm run build:gh" first.`);
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

function send(res, status, file) {
  res.writeHead(status, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
    'cache-control': 'no-cache',
  });
  res.end(readFileSync(file));
}

createServer((req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  const notFound = join(dir, '404.html');

  if (pathname === base.slice(0, -1)) {
    res.writeHead(301, { location: base });
    return res.end();
  }

  if (pathname.startsWith(base)) {
    const relative = decodeURIComponent(pathname.slice(base.length)) || 'index.html';
    const target = normalize(join(dir, relative));
    if (target.startsWith(dir + sep) || target === dir) {
      const file = existsSync(target) && statSync(target).isDirectory() ? join(target, 'index.html') : target;
      if (existsSync(file) && statSync(file).isFile()) return send(res, 200, file);
    }
  }

  if (existsSync(notFound)) return send(res, 404, notFound);
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}).listen(port, () => {
  console.log(`GitHub Pages preview: http://localhost:${port}${base}`);
});
