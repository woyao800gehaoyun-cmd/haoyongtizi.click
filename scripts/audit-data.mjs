import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];

const brandsDir = path.join(ROOT, 'data', 'brands');
const brandFiles = fs
  .readdirSync(brandsDir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'));

const brands = brandFiles.map((f) => JSON.parse(fs.readFileSync(path.join(brandsDir, f), 'utf8')));
const brandIds = new Set();
const brandSlugs = new Set();

for (const b of brands) {
  if (!b.id || !b.name || !b.slug || !b.archiveCode) {
    errors.push(`Brand missing core field: ${JSON.stringify(b.id || b.name)}`);
  }
  if (brandIds.has(b.id)) errors.push(`Duplicate brand id: ${b.id}`);
  if (brandSlugs.has(b.slug)) errors.push(`Duplicate brand slug: ${b.slug}`);
  brandIds.add(b.id);
  brandSlugs.add(b.slug);
}

const pkgs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'packages', 'packages.json'), 'utf8'));
for (const p of pkgs.items) {
  if (!brandIds.has(p.brandId)) {
    errors.push(`Package ${p.id} references unknown brandId ${p.brandId}`);
  }
  if (typeof p.priceCny !== 'number' || p.priceCny <= 0) {
    errors.push(`Package ${p.id} has invalid priceCny`);
  }
}

const rankings = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'rankings', 'rankings.json'), 'utf8'));
for (const r of rankings.entries) {
  if (!brandIds.has(r.brandId)) {
    errors.push(`Ranking #${r.rank} references unknown brandId ${r.brandId}`);
  }
}

const clients = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'clients', 'clients.json'), 'utf8'));
const keywords = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'keywords', 'keywords.json'), 'utf8'));
const kwSet = new Set();
for (const k of keywords.items) {
  if (!k.keyword || !k.targetUrl || !k.searchIntent) {
    errors.push(`Keyword entry incomplete: ${JSON.stringify(k)}`);
  }
  if (kwSet.has(k.keyword)) errors.push(`Duplicate keyword: ${k.keyword}`);
  kwSet.add(k.keyword);
}

console.log(
  `[audit:data] Brands: ${brands.length} | Packages: ${pkgs.items.length} | Rankings: ${rankings.entries.length} | Clients: ${clients.items.length} | Keywords: ${keywords.items.length}`
);

if (errors.length > 0) {
  console.error('[audit:data] FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log('[audit:data] PASSED');
