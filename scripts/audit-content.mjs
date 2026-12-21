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

const files = walkMd(DOCS_DIR).filter((f) => path.relative(DOCS_DIR, f) !== 'index.md');
let totalChars = 0;
let minChars = Infinity;
let maxChars = 0;
let minFile = '';
let maxFile = '';
const paragraphHashes = new Map();
let dupParagraphs = 0;
const warnings = [];

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const body = raw.replace(/^---[\s\S]*?---\s*/, '');
  const clean = body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[#>*`|_\-\[\]()]/g, '')
    .replace(/\s+/g, '');
  const charCount = clean.length;
  totalChars += charCount;

  const rel = path.relative(DOCS_DIR, f).replace(/\\/g, '/');
  if (charCount < minChars) {
    minChars = charCount;
    minFile = rel;
  }
  if (charCount > maxChars) {
    maxChars = charCount;
    maxFile = rel;
  }
  if (charCount < 600) {
    warnings.push(`Short page (${charCount} chars): ${rel}`);
  }

  // 检查跨文章长段落完全重复
  const paras = body
    .split(/\r?\n\r?\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length >= 140 && !p.startsWith('|') && !p.startsWith('```') && !p.startsWith('- '));
  for (const p of paras) {
    if (paragraphHashes.has(p)) {
      dupParagraphs++;
    } else {
      paragraphHashes.set(p, rel);
    }
  }
}

const avg = Math.round(totalChars / Math.max(1, files.length));
console.log(`[audit:content] Articles (excl. home): ${files.length}`);
console.log(`[audit:content] Total effective chars: ${totalChars.toLocaleString()} | Avg: ${avg.toLocaleString()}`);
console.log(`[audit:content] Min: ${minChars} (${minFile}) | Max: ${maxChars} (${maxFile})`);
console.log(`[audit:content] Duplicate long paragraphs (>140 chars): ${dupParagraphs}`);
if (warnings.length > 0) {
  console.warn('[audit:content] Short pages:', warnings.length);
  for (const w of warnings.slice(0, 15)) console.warn('  -', w);
}
console.log('[audit:content] DONE');
