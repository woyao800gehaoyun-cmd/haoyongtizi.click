import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, '.vitepress', 'dist');
const DOCS_DIR = path.join(ROOT, 'docs');
const SITE_URL = 'https://haoyongtizi.click';

function walkHtml(dir, base = dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue;
      results.push(...walkHtml(full, base));
    } else if (entry.name.endsWith('.html') && entry.name !== '404.html') {
      results.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return results;
}

function resolveLastmod(relHtml) {
  const candidates = [];
  if (relHtml === 'index.html') {
    candidates.push(path.join(DOCS_DIR, 'index.md'));
  } else if (relHtml.endsWith('/index.html')) {
    candidates.push(path.join(DOCS_DIR, relHtml.replace(/\/index\.html$/, '/index.md')));
  } else {
    candidates.push(path.join(DOCS_DIR, relHtml.replace(/\.html$/, '.md')));
  }

  for (const mdPath of candidates) {
    if (fs.existsSync(mdPath)) {
      const content = fs.readFileSync(mdPath, 'utf8');
      const m = content.match(/updatedAt:\s*['"]?(\d{4}-\d{2}-\d{2})['"]?/);
      if (m) return m[1];
      const stat = fs.statSync(mdPath);
      return stat.mtime.toISOString().slice(0, 10);
    }
  }
  return new Date().toISOString().slice(0, 10);
}

function toUrl(relHtml) {
  if (relHtml === 'index.html') return `${SITE_URL}/`;
  if (relHtml.endsWith('/index.html')) {
    return `${SITE_URL}/${relHtml.replace(/\/index\.html$/, '/')}`;
  }
  return `${SITE_URL}/${relHtml.replace(/\.html$/, '')}`;
}

const htmlFiles = walkHtml(DIST_DIR).sort();
const urls = htmlFiles.map((rel) => {
  const loc = toUrl(rel);
  const lastmod = resolveLastmod(rel);
  const priority =
    loc === `${SITE_URL}/`
      ? '1.0'
      : loc.includes('/ranking/') || loc.includes('/brands/')
        ? '0.9'
        : '0.8';
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), xml, 'utf8');
console.log(`[sitemap] Generated ${urls.length} URLs -> .vitepress/dist/sitemap.xml`);
