// Cloudflare's publishing step. Copies the site to dist/, runs the normal build.mjs there, and turns the redirects and
// headers in vercel.json into the files Cloudflare reads, so vercel.json stays the only place to edit them.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), dist = root + 'dist/';
const SKIP = /^(\.|dist|node_modules|cloudflare|api|README\.md|vercel\.json|wrangler\.jsonc)/;
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(f => f && !SKIP.test(f));
for (const f of tracked) cpSync(root + f, dist + f);
execFileSync(process.execPath, [dist + 'build.mjs'], { stdio: 'inherit' });
rmSync(dist + 'build.mjs');

// Vercel's visitor counter only exists on Vercel
for (const f of tracked.filter(f => f.endsWith('.html'))) {
  const page = readFileSync(dist + f, 'utf8');
  writeFileSync(dist + f, page.replace(/[ \t]*<script defer src="\/_vercel\/insights\/script\.js"><\/script>\n?/, ''));
}

const { redirects, headers } = JSON.parse(readFileSync(root + 'vercel.json', 'utf8'));
writeFileSync(dist + '_redirects', ['/ /index.html 200',
  ...redirects.map(r => `${r.source} ${r.destination} ${r.permanent ? 308 : 307}`)].join('\n') + '\n');

const rules = headers.flatMap(h => {
  const lines = h.headers.map(({ key, value }) => `  ${key}: ${value}`);
  if (h.has) return [['https://:site.:account.workers.dev/*', ...lines]]; // the temporary address, like vercel.app
  const group = h.source.match(/^\/\(([\w|]+)\)\/\(\.\*\)$/);
  const paths = group ? group[1].split('|').map(d => `/${d}/*`) : h.source === '/(.*)' ? ['/*'] : null;
  if (!paths) throw new Error(`cloudflare/build.mjs does not know how to translate the header rule for ${h.source}`);
  return paths.map(p => {
    // Cloudflare joins repeated headers, so its own Cache-Control has to be removed first
    const clear = h.headers.some(x => x.key === 'Cache-Control') ? ['  ! Cache-Control'] : [];
    return [p, ...clear, ...lines];
  });
});
writeFileSync(dist + '_headers', rules.map(r => r.join('\n')).join('\n\n') + '\n');
