import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, '.vitepress', 'dist');

function walkHtml(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'assets' || entry.name === 'pagefind') continue;
      out.push(...walkHtml(full, base));
    } else if (entry.name.endsWith('.html') && entry.name !== '404.html') {
      out.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
  return out;
}

const files = walkHtml(DIST_DIR);
const errors = [];
const titles = new Map();
const descs = new Map();
let jsonLdCount = 0;
let missingAlt = 0;

if (!fs.existsSync(path.join(DIST_DIR, 'sitemap.xml'))) {
  errors.push('Missing sitemap.xml in .vitepress/dist');
}
if (!fs.existsSync(path.join(DIST_DIR, 'robots.txt'))) {
  errors.push('Missing robots.txt in .vitepress/dist');
}
if (!fs.existsSync(path.join(DIST_DIR, 'pagefind', 'pagefind.js'))) {
  errors.push('Missing Pagefind index (.vitepress/dist/pagefind/pagefind.js)');
}

for (const rel of files) {
  const html = fs.readFileSync(path.join(DIST_DIR, rel), 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) {
    errors.push(`Missing <title>: ${rel}`);
  } else if (titles.has(title)) {
    errors.push(`Duplicate <title> "${title}" in ${rel} and ${titles.get(title)}`);
  } else {
    titles.set(title, rel);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const desc = descMatch ? descMatch[1].trim() : '';
  if (!desc) {
    errors.push(`Missing meta description: ${rel}`);
  } else if (descs.has(desc)) {
    errors.push(`Duplicate meta description in ${rel} and ${descs.get(desc)}`);
  } else {
    descs.set(desc, rel);
  }

  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="https:\/\/haoyongtizi\.click[^"]*"/i);
  if (!canonicalMatch) {
    errors.push(`Missing or invalid canonical: ${rel}`);
  }

  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`Expected exactly 1 <h1>, found ${h1Matches.length} in ${rel}`);
  }

  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (ldMatches.length === 0) {
    errors.push(`Missing JSON-LD structured data: ${rel}`);
  } else {
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1]);
        jsonLdCount++;
      } catch {
        errors.push(`Invalid JSON-LD syntax in ${rel}`);
      }
    }
  }

  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgTags) {
    if (!/\balt="/i.test(tag)) missingAlt++;
  }
}

if (missingAlt > 0) {
  errors.push(`Found ${missingAlt} <img> tags missing alt attribute`);
}

console.log(
  `[audit:seo] Audited ${files.length} HTML pages | Unique titles: ${titles.size} | Unique descriptions: ${descs.size} | Valid JSON-LD blocks: ${jsonLdCount}`
);

if (errors.length > 0) {
  console.error(`[audit:seo] FAILED (${errors.length} issues):`);
  for (const e of errors.slice(0, 40)) console.error('  -', e);
  process.exit(1);
}
console.log('[audit:seo] PASSED');
