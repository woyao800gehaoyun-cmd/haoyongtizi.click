import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITEMAP_PATH = path.join(ROOT, '.vitepress', 'dist', 'sitemap.xml');
const PUBLIC_DIR = path.join(ROOT, 'public');
const ENV_PATH = path.join(ROOT, '.env');

function loadEnvKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY.trim();
  if (fs.existsSync(ENV_PATH)) {
    const raw = fs.readFileSync(ENV_PATH, 'utf8');
    const m = raw.match(/^INDEXNOW_KEY=(.+)$/m);
    if (m) return m[1].trim();
  }
  if (fs.existsSync(PUBLIC_DIR)) {
    const keyFile = fs
      .readdirSync(PUBLIC_DIR)
      .find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));
    if (keyFile) return keyFile.replace(/\.txt$/i, '');
  }
  return '';
}

const key = loadEnvKey();
const host = process.env.INDEXNOW_HOST || 'haoyongtizi.click';
const keyLocation = process.env.INDEXNOW_KEY_LOCATION || (key ? `https://${host}/${key}.txt` : '');

if (!key) {
  console.error('[indexnow] 未找到 IndexNow 密钥（请检查环境变量 INDEXNOW_KEY 或 public/<32位hex>.txt）。');
  process.exit(1);
}

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('[indexnow] 未找到 .vitepress/dist/sitemap.xml，请先运行 npm run build。');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

const payload = {
  host,
  key,
  keyLocation,
  urlList
};

const dryRun = process.argv.includes('--dry-run');
if (dryRun) {
  console.log(`[indexnow] Dry run: host=${host} | keyFile=${key}.txt | URLs=${urlList.length}`);
  process.exit(0);
}

const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), 15000);

try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: controller.signal
  });
  console.log(`[indexnow] HTTP ${res.status} (${res.statusText}) · 已推送 URL 数量: ${urlList.length}`);
  console.log('[indexnow] 注：HTTP 200/202 仅代表 IndexNow 接收通知，不代表页面已完成收录或获得排名。');
  if (!res.ok && res.status !== 202) {
    console.error(await res.text());
    process.exit(1);
  }
} finally {
  clearTimeout(timer);
}
