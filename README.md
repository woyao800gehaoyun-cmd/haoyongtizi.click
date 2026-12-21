# 好用梯子（haoyongtizi.click）— TERRAIN ATLAS V1.0

2026—2027 中文梯子推荐、品牌档案、跨境线路图鉴与全平台客户端研究门户。

## 核心技术栈

- **框架**：VitePress 1.6 + Vue 3 + TypeScript
- **站内搜索**：Pagefind（支持中文分词）
- **视觉体系**：`TERRAIN ATLAS V1.0`（纸岩白 `#F1EBDD` / 深海墨蓝 `#173C46` / 陶土橙 `#C45E3B` / 苔原绿 `#75846A`）
- **部署平台**：GitHub (`main`) + Cloudflare Pages (Node.js 22)

## 目录结构

```text
haoyongtizi.click/
├── .github/workflows/deploy.yml   # 自动构建、审计与 Cloudflare Pages 部署
├── .vitepress/
│   ├── config.ts                  # VitePress 配置、导航、侧边栏、Canonical/OG/JSON-LD
│   └── theme/                     # TERRAIN ATLAS 独立主题与交互组件
├── data/
│   ├── brands/                    # 品牌独立 JSON 档案（动态加载，无数量上限）
│   ├── packages/packages.json     # 套餐数据库
│   ├── rankings/rankings.json     # 排行榜（与品牌库分离管理）
│   ├── clients/clients.json       # 客户端维护状态与协议支持库
│   └── keywords/keywords.json     # Bing SEO 关键词矩阵
├── docs/                          # Markdown 内容页面
├── public/                        # robots.txt、favicon.svg
├── scripts/                       # Sitemap、IndexNow 与自动化审计脚本
└── site-dna-difference-report.md  # 与历史项目视觉与架构差异报告
```

## 常用命令

```bash
npm install          # 安装依赖
npm run dev          # 本地开发预览
npm run build        # 生产构建 + 生成 sitemap.xml + 构建 Pagefind 中文索引
npm run preview      # 预览 .vitepress/dist 构建产物
npm run typecheck    # TypeScript 类型检查
npm run audit:all    # 运行数据、内链、字数重复度与 SEO 全量审计
npm run indexnow     # 读取环境变量向 IndexNow 推送 sitemap 中的 URL
```

## 如何动态扩展新品牌

本项目的品牌数量**不写死**，`data/index.ts` 通过 `import.meta.glob('./brands/*.json')` 自动加载全部非 `_template.json` 档案：

1. 复制 `data/brands/_template.json` 为 `data/brands/<new-slug>.json` 并填写真实核验信息（未核实字段留空或标注「待核实」）。
2. 在 `data/packages/packages.json` 中追加该品牌的套餐条目。
3. 如需上榜，在 `data/rankings/rankings.json` 中调整排序条目（排行榜与品牌库解耦）。
4. 在 `docs/brands/<new-slug>.md` 创建品牌详情页并嵌入 `<BrandDossierView slug="<new-slug>" />`。
5. 运行 `npm run build && npm run audit:all` 验证数据、链接与 SEO。

## Cloudflare Pages 部署参数

- **Production branch**：`main`
- **Build command**：`npm run build`
- **Build output directory**：`.vitepress/dist`
- **Environment variable**：`NODE_VERSION=22`

## Bing Webmaster Tools 与 IndexNow 接入说明

1. **站点验证**：登录 [Bing Webmaster Tools](https://www.bing.com/webmasters/)，添加 `https://haoyongtizi.click/`，推荐使用 DNS TXT 记录验证，或在 `.vitepress/config.ts` 的 `head` 中加入 Bing 提供的 `msvalidate.01` Meta 标签。
2. **Sitemap 提交**：上线后在 Bing Webmaster Tools 提交 `https://haoyongtizi.click/sitemap.xml`。
3. **URL 检查**：使用「URL 检查」工具抽检首页、总榜页与核心品牌档案页的抓取与索引状态。
4. **IndexNow 配置**：
   - 生成 32 位十六进制随机密钥 `<key>`。
   - 在 `public/<key>.txt` 中写入相同 `<key>` 并部署上线。
   - 在本地 `.env`（已被 `.gitignore` 忽略）或 CI Secrets 中配置 `INDEXNOW_KEY`、`INDEXNOW_HOST=haoyongtizi.click`、`INDEXNOW_KEY_LOCATION`，运行 `npm run indexnow`。
   - **重要提示**：IndexNow 提交返回 HTTP 200 仅代表通知成功，不等于已完成收录；Sitemap 存在也不代表已获得自然排名。
