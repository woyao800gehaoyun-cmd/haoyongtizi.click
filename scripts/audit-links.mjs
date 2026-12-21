import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs');

function walkMd(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMd(full));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

const mdFiles = walkMd(DOCS_DIR);
const validRoutes = new Set(['/']);

for (const f of mdFiles) {
  const rel = path.relative(DOCS_DIR, f).replace(/\\/g, '/');
  if (rel === 'index.md') {
    validRoutes.add('/');
  } else if (rel.endsWith('/index.md')) {
    const p = '/' + rel.replace(/\/index\.md$/, '');
    validRoutes.add(p);
    validRoutes.add(p + '/');
  } else {
    const p = '/' + rel.replace(/\.md$/, '');
    validRoutes.add(p);
  }
}

const broken = [];
let checked = 0;

function checkLinksInText(text, sourceLabel) {
  const mdLinkRegex = /\[[^\]]+\]\((\/[^)#\s?]+)(?:#[^)]*)?\)/g;
  const hrefRegex = /href="(\/[^"#\s?]+)(?:#[^"]*)?"/g;

  for (const rx of [mdLinkRegex, hrefRegex]) {
    for (const m of text.matchAll(rx)) {
      const target = m[1];
      if (target.startsWith('/favicon') || target.startsWith('/robots') || target.startsWith('/sitemap')) continue;
      checked++;
      const normalized = target.length > 1 && target.endsWith('/') ? target.slice(0, -1) : target;
      if (!validRoutes.has(target) && !validRoutes.has(normalized)) {
        broken.push(`${sourceLabel} -> ${target}`);
      }
    }
  }
}

for (const f of mdFiles) {
  checkLinksInText(fs.readFileSync(f, 'utf8'), path.relative(ROOT, f));
}

// 也检查导航配置与首页组件中的链接
for (const extra of [
  '.vitepress/config.ts',
  '.vitepress/theme/Layout.vue',
  '.vitepress/theme/components/SiteHeader.vue',
  '.vitepress/theme/components/TerrainHome.vue'
]) {
  const p = path.join(ROOT, extra);
  if (fs.existsSync(p)) {
    const text = fs.readFileSync(p, 'utf8');
    const linkRx = /(?:link|href):\s*['"](\/[^'#"\s?]+)['"]/g;
    for (const m of text.matchAll(linkRx)) {
      const target = m[1];
      if (target === '/favicon.svg') continue;
      checked++;
      const normalized = target.length > 1 && target.endsWith('/') ? target.slice(0, -1) : target;
      if (!validRoutes.has(target) && !validRoutes.has(normalized)) {
        broken.push(`${extra} -> ${target}`);
      }
    }
    checkLinksInText(text, extra);
  }
}

console.log(`[audit:links] Valid routes: ${mdFiles.length} pages | Internal links checked: ${checked}`);
if (broken.length > 0) {
  console.error(`[audit:links] FAILED (${broken.length} broken links):`);
  for (const b of broken.slice(0, 40)) console.error('  -', b);
  process.exit(1);
}
console.log('[audit:links] PASSED');
