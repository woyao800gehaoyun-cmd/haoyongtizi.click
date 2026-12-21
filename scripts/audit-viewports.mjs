import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const DIST_DIR = path.join(process.cwd(), '.vitepress', 'dist');
const VIEWPORTS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920];
const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];
const chromePath = CHROME_PATHS.find((p) => fs.existsSync(p));

if (!chromePath) {
  console.error('[audit:viewports] No Chromium browser found');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.pf_meta': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
  '.wasm': 'application/wasm'
};

function createStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath += '.html';
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.readFileSync(path.join(DIST_DIR, '404.html')));
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function waitForDevTools(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for Chrome DevTools');
}

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(msg.params.exceptionDetails?.text || 'Exception');
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    return res.result?.value;
  }
}

const { server, port } = await createStaticServer();
const debugPort = 9222 + Math.floor(Math.random() * 500);
const userDataDir = path.join(process.cwd(), '.vitepress', 'cache', `cdp-${debugPort}`);
fs.mkdirSync(userDataDir, { recursive: true });

const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    'about:blank'
  ],
  { stdio: 'ignore' }
);

try {
  const wsUrl = await waitForDevTools(debugPort);
  const ws = new WebSocket(wsUrl);
  await new Promise((res) => ws.addEventListener('open', res, { once: true }));
  const cdp = new CDPClient(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');

  const baseUrl = `http://127.0.0.1:${port}`;
  const pagesToCheck = ['/', '/ranking/2026-2027-best', '/brands/guangnianti', '/routes/transit-vs-direct'];
  const overflows = [];

  for (const route of pagesToCheck) {
    await cdp.send('Page.navigate', { url: `${baseUrl}${route}` });
    await new Promise((r) => setTimeout(r, 450));

    for (const width of VIEWPORTS) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: width <= 768
      });
      await new Promise((r) => setTimeout(r, 80));
      const metrics = await cdp.eval(`(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        h1: document.querySelector('h1')?.textContent?.trim() || ''
      }))()`);
      if (metrics.scrollWidth > metrics.innerWidth + 1) {
        overflows.push(`${route} @ ${width}px (scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth})`);
      }
    }
  }

  // 交互测试（在首页 1280px 下测试排行筛选、品牌搜索、线路切换、客户端切换、搜索弹窗）
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Page.navigate', { url: `${baseUrl}/` });
  await new Promise((r) => setTimeout(r, 450));

  const interactive = await cdp.eval(`(async () => {
    const results = {};
    // 1. 排行榜筛选点击「年付套餐」
    const annualBtn = Array.from(document.querySelectorAll('.ta-ledger-tab')).find(b => b.textContent.includes('年付'));
    annualBtn?.click();
    await new Promise(r => setTimeout(r, 50));
    results.annualRows = document.querySelectorAll('.ta-ledger-table tbody tr').length;

    // 2. 线路图解切换点击「BGP」
    const bgpBtn = Array.from(document.querySelectorAll('.ta-route-btn')).find(b => b.textContent.includes('BGP'));
    bgpBtn?.click();
    await new Promise(r => setTimeout(r, 50));
    results.routeTitle = document.querySelector('.ta-route-info h3')?.textContent?.trim();

    // 3. 客户端分类切换点击「iOS」
    const iosBtn = Array.from(document.querySelectorAll('.ta-os-tab')).find(b => b.textContent.includes('iOS'));
    iosBtn?.click();
    await new Promise(r => setTimeout(r, 50));
    results.clientTitle = document.querySelector('.ta-client-panel__intro h3')?.textContent?.trim();

    // 4. 打开站内搜索弹窗
    document.querySelector('.ta-search-trigger')?.click();
    await new Promise(r => setTimeout(r, 80));
    results.searchModalOpen = !!document.querySelector('.ta-search-modal');

    return results;
  })()`);

  // 404 页面检查
  await cdp.send('Page.navigate', { url: `${baseUrl}/non-existent-test-page` });
  await new Promise((r) => setTimeout(r, 300));
  const notFoundH1 = await cdp.eval(`document.querySelector('h1')?.textContent?.trim() || ''`);

  console.log(`[audit:viewports] Tested ${pagesToCheck.length} pages x ${VIEWPORTS.length} viewports (${VIEWPORTS.join(',')}px)`);
  console.log(`[audit:viewports] Horizontal overflows: ${overflows.length}`);
  if (overflows.length > 0) console.error(overflows.join('\n'));
  console.log(`[audit:viewports] Interactive checks:`, JSON.stringify(interactive));
  console.log(`[audit:viewports] 404 page H1: "${notFoundH1}"`);
  console.log(`[audit:viewports] Console errors: ${cdp.consoleErrors.length} | Page errors: ${cdp.pageErrors.length}`);
  if (cdp.consoleErrors.length > 0) console.error('Console errors:', cdp.consoleErrors);
  if (cdp.pageErrors.length > 0) console.error('Page errors:', cdp.pageErrors);

  ws.close();
  if (overflows.length > 0 || cdp.consoleErrors.length > 0 || cdp.pageErrors.length > 0) {
    process.exitCode = 1;
  } else {
    console.log('[audit:viewports] PASSED');
  }
} finally {
  chrome.kill();
  server.close();
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true });
  } catch {}
}
