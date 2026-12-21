<script setup lang="ts">
import { ref, computed } from 'vue';
import { rankedBrands } from '@data/index';
import RankingLedger from './RankingLedger.vue';
import BrandArchiveMap from './BrandArchiveMap.vue';
import RouteTopography from './RouteTopography.vue';
import ClientAtlas from './ClientAtlas.vue';
import PackageCompareBoard from './PackageCompareBoard.vue';

const activeFeedTab = ref('全部');
const copiedCode = ref('');

const feedTabs = ['全部', '排行与测评', '品牌对比', '线路与协议', '客户端教程', '选购与排错'];

const articles = [
  {
    tab: '排行与测评',
    tag: '年度总榜',
    date: '2026-12-21',
    title: '2026—2027 好用梯子推荐排行榜：为什么把光年梯排第一、极连云排第二？',
    excerpt: '不光算单价和流量，站在日常办公、查资料和晚高峰不断流的角度，把 6 家主流梯子的线路底子、工单响应和真实适用人群讲明白。',
    href: '/ranking/2026-2027-best'
  },
  {
    tab: '品牌对比',
    tag: '热门对比',
    date: '2026-12-21',
    title: '光年梯 vs 极连云怎么选？89 元双小包和 96 元年付/1T 大流量深度对比',
    excerpt: '两家都是稳字当头的第一梯队：轻度或当备用看光年梯 89 元年付/200G 不限时，每月 60G 或重度大流量看极连云更顺手。',
    href: '/comparison/guangnianti-vs-jilianyun'
  },
  {
    tab: '品牌对比',
    tag: '月付横评',
    date: '2026-12-21',
    title: '快狸 vs 速界：同样 15 元月付起步，250G 灵狸档和 130G 极速版怎么挑？',
    excerpt: '按月买不想一次性年付，这两家入门价一样，但中档开始拉出明显差距，帮你把每月 50G 到 1T 的账算清楚。',
    href: '/comparison/kuaili-vs-sujie'
  },
  {
    tab: '线路与协议',
    tag: '线路科普',
    date: '2026-12-21',
    title: '中转梯子与直连梯子有什么区别？晚高峰卡顿到底卡在哪一段？',
    excerpt: '用大白话讲透电信/联通/移动晚高峰国际出口拥塞原理，以及为什么中转 + BGP/IEPL 能显著减少丢包掉线。',
    href: '/routes/transit-vs-direct'
  },
  {
    tab: '线路与协议',
    tag: 'IP 知识',
    date: '2026-12-21',
    title: '原生 IP、家宽 IP、住宅 IP 和机房广播 IP 区别：为什么老弹人机验证？',
    excerpt: '别被营销话术绕晕，手把手教你区分数据中心 IP 和住宅 IP 的边界，以及普通用户到底需不需要为家宽 IP 多花钱。',
    href: '/knowledge/ip-types'
  },
  {
    tab: '客户端教程',
    tag: '桌面迁移',
    date: '2026-12-21',
    title: 'Clash Verge Rev 完整配置指南：替代已停更 CFW 的安全迁移步骤',
    excerpt: '原版 Clash 与 Clash for Windows 已停更删库，这篇带你安全迁移到开源活跃维护的 Clash Verge Rev 并配好 TUN 模式。',
    href: '/clients/clash-verge-rev'
  },
  {
    tab: '客户端教程',
    tag: 'iOS 指南',
    date: '2026-12-21',
    title: 'Shadowrocket 小火箭使用教程：海外区下载安全须知、扫码导入与分流',
    excerpt: '专门提醒不要在系统 iCloud 登录陌生 Apple ID 防锁机，附导入订阅、测速选节点与防后台断流设置。',
    href: '/clients/shadowrocket'
  },
  {
    tab: '选购与排错',
    tag: '选购指南',
    date: '2026-12-21',
    title: '好用梯子怎么选：从 15—18 元首月试错到双梯子防断网的实用思路',
    excerpt: '买梯子最容易踩的坑是直接冲超低价年付。教你用最低试错成本在自家宽带晚高峰验货，再决定是否上主力年付。',
    href: '/guides/how-to-choose'
  },
  {
    tab: '选购与排错',
    tag: '故障排查',
    date: '2026-12-21',
    title: '节点连不上、订阅更新失败怎么办？五分钟逐层排错清单',
    excerpt: '从系统时间同步、本地代理端口冲突到订阅重置，按顺序排查一遍，90% 的连不上都能自己搞定，不用干等工单。',
    href: '/faq/connection-failed'
  },
  {
    tab: '线路与协议',
    tag: '协议选型',
    date: '2026-12-21',
    title: 'Hysteria2 和 VLESS / Trojan 怎么选？QUIC 弱网加速与运营商限速实话',
    excerpt: '讲清楚为什么有些地方 Hysteria2 飞快、有些宽带晚高峰反而被限速 UDP，以及多协议切换的实用习惯。',
    href: '/protocols/tcp-vs-quic'
  }
];

const visibleArticles = computed(() =>
  activeFeedTab.value === '全部'
    ? articles
    : articles.filter((a) => a.tab === activeFeedTab.value)
);

async function copyPromo(code: string) {
  try {
    await navigator.clipboard.writeText(code);
    copiedCode.value = code;
    setTimeout(() => {
      copiedCode.value = '';
    }, 1800);
  } catch {}
}
</script>

<template>
  <main class="hb-home">
    <div class="hb-container">
      <!-- 顶部极简博客导语（彻底取代全屏大横幅） -->
      <section class="hb-intro-strip">
        <div class="hb-intro-strip__text">
          <h1>2026—2027 好用梯子推荐排行榜</h1>
          <p>
            不吹嘘虚假测速，只整理真实核对过的官方原价、优惠码、线路架构和全平台客户端笔记。优先看重<strong>晚高峰稳定、线路底子、日常速度和客服处理效率</strong>。
          </p>
        </div>
        <div class="hb-intro-strip__actions">
          <a href="#ranking-board" class="hb-btn hb-btn--primary">直接看排行榜</a>
          <a href="/guides/how-to-choose" class="hb-btn hb-btn--ghost">新手怎么选</a>
        </div>
      </section>

      <!-- 核心双栏门户布局：左主栏（约 70%）+ 右侧边栏（约 30%） -->
      <div class="hb-portal-grid">
        <div class="hb-main-col">
          <!-- 1. 2026—2027 梯子推荐总榜 -->
          <section id="ranking-board" class="hb-panel">
            <div class="hb-panel__head">
              <div>
                <h2>2026—2027 梯子推荐总榜（按综合体验排序）</h2>
                <p class="hb-panel__sub">
                  第 1 光年梯、第 2 极连云主打稳定线路与快响应工单；3—6 名按低门槛月付、备用线与大流量细分。
                </p>
              </div>
              <a href="/ranking/2026-2027-best" class="hb-more-link">查看完整榜单分析 →</a>
            </div>
            <RankingLedger />
          </section>

          <!-- 2. 精选长文动态流（真实博客阅读入口） -->
          <section class="hb-panel">
            <div class="hb-panel__head hb-panel__head--wrap">
              <h2>近期更新与精选长文</h2>
              <div class="hb-feed-tabs" role="tablist" aria-label="文章分类筛选">
                <button
                  v-for="tab in feedTabs"
                  :key="tab"
                  type="button"
                  role="tab"
                  :aria-selected="activeFeedTab === tab"
                  :class="['hb-feed-tab', { 'is-active': activeFeedTab === tab }]"
                  @click="activeFeedTab = tab"
                >
                  {{ tab }}
                </button>
              </div>
            </div>

            <div class="hb-feed-list">
              <article v-for="post in visibleArticles" :key="post.href" class="hb-feed-item">
                <div class="hb-feed-item__meta">
                  <span class="hb-pill hb-pill--green">{{ post.tag }}</span>
                  <span class="hb-feed-date">{{ post.date }}</span>
                </div>
                <h3>
                  <a :href="post.href">{{ post.title }}</a>
                </h3>
                <p>{{ post.excerpt }}</p>
              </article>
            </div>
          </section>

          <!-- 3. 品牌档案速查 -->
          <section id="brand-archive" class="hb-panel">
            <div class="hb-panel__head">
              <div>
                <h2>全部收录品牌档案</h2>
                <p class="hb-panel__sub">支持按品牌名、优惠码、线路类型和年付/不限时套餐实时筛选</p>
              </div>
              <a href="/brands/" class="hb-more-link">进入品牌库 →</a>
            </div>
            <BrandArchiveMap />
          </section>

          <!-- 4. 线路图解与全平台客户端（双实用工具面板） -->
          <section class="hb-panel">
            <div class="hb-panel__head">
              <div>
                <h2>线路结构速览：中转、BGP、直连、IEPL 与 IPLC</h2>
                <p class="hb-panel__sub">点击下方线路标签，直观对比转发层级与晚高峰表现</p>
              </div>
              <a href="/routes/" class="hb-more-link">全部线路科普 →</a>
            </div>
            <RouteTopography />
          </section>

          <section class="hb-panel">
            <div class="hb-panel__head">
              <div>
                <h2>全平台客户端速查</h2>
                <p class="hb-panel__sub">按系统挑选还在活跃维护的客户端，避开已停更的老版本</p>
              </div>
              <a href="/clients/" class="hb-more-link">全部客户端教程 →</a>
            </div>
            <ClientAtlas />
          </section>

          <section class="hb-panel">
            <div class="hb-panel__head">
              <div>
                <h2>全品牌打折前原价套餐对比</h2>
                <p class="hb-panel__sub">可按月付、年付、不限时流量包筛选横向比价</p>
              </div>
              <a href="/brands/packages" class="hb-more-link">单 GB 成本拆解 →</a>
            </div>
            <PackageCompareBoard />
          </section>
        </div>

        <!-- 右侧边栏：真实个人站长/编辑部实用工具栏 -->
        <aside class="hb-sidebar" aria-label="快捷导航与工具栏">
          <!-- 快捷选型建议 -->
          <div class="hb-widget">
            <h2 class="hb-widget__title">不同需求怎么直接选？</h2>
            <ul class="hb-pick-list">
              <li>
                <a href="/brands/guangnianti">
                  <strong>主力求稳 / 百元内省心</strong>
                  <span>首选光年梯：89 元/年（月 50G）或 89 元 200G 不限时，码 <code>GNT80</code></span>
                </a>
              </li>
              <li>
                <a href="/brands/jilianyun">
                  <strong>年付 60G / 大流量主力</strong>
                  <span>选极连云：96 元/年（月 60G），500G 仅 60 元、1T 仅 122 元，码 <code>JLY888</code></span>
                </a>
              </li>
              <li>
                <a href="/brands/kuaili">
                  <strong>15 元低门槛按月试水</strong>
                  <span>选快狸：15 元/50G 起，中档灵狸 35 元/250G 很划算，码 <code>kl888</code></span>
                </a>
              </li>
              <li>
                <a href="/guides/dual-backup-strategy">
                  <strong>怕晚高峰断网 / 双线冗余</strong>
                  <span>主力月付/年付 + 光年梯 89 元 200G 不限时压舱备用</span>
                </a>
              </li>
            </ul>
          </div>

          <!-- 6 家品牌优惠码便签（一键复制） -->
          <div class="hb-widget">
            <h2 class="hb-widget__title">已核实优惠码速查（点击复制）</h2>
            <div class="hb-promo-list">
              <div v-for="b in rankedBrands" :key="b.id" class="hb-promo-row">
                <div class="hb-promo-row__info">
                  <span class="hb-promo-rank">{{ b.rank }}</span>
                  <a :href="`/brands/${b.slug}`" class="hb-promo-name">{{ b.name }}</a>
                </div>
                <div class="hb-promo-row__ops">
                  <button
                    type="button"
                    class="hb-promo-copy"
                    @click="copyPromo(b.promotionCode)"
                  >
                    {{ copiedCode === b.promotionCode ? '已复制' : b.promotionCode }}
                  </button>
                  <a
                    :href="b.registerUrl"
                    target="_blank"
                    rel="nofollow noopener noreferrer"
                    class="hb-promo-go"
                  >
                    官网 ↗
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- 热门教程与排错 -->
          <div class="hb-widget">
            <h2 class="hb-widget__title">高频教程与故障排查</h2>
            <ul class="hb-simple-links">
              <li><a href="/clients/clash-verge-rev">Clash Verge Rev 安装与 TUN 配置</a></li>
              <li><a href="/clients/shadowrocket">Shadowrocket 小火箭导入订阅教程</a></li>
              <li><a href="/clients/v2rayn">V2RayN Windows 端配置教程</a></li>
              <li><a href="/clients/v2rayng">v2rayNG 安卓端配置与防断流</a></li>
              <li><a href="/faq/peak-hour-slow">为什么晚高峰会突然变卡？</a></li>
              <li><a href="/faq/subscription-failed">订阅链接失效或拉取失败怎么修？</a></li>
              <li><a href="/knowledge/node-multiplier">节点倍率与全节点 1 倍是什么意思？</a></li>
              <li><a href="/knowledge/tizi-vs-vpn">梯子和传统 VPN 到底有什么区别？</a></li>
            </ul>
          </div>

          <!-- 关于本站 -->
          <div class="hb-widget hb-widget--muted">
            <h2 class="hb-widget__title">关于本站</h2>
            <p>
              本站所有套餐均记录官方打折前标价，未核实的线路或 IP 字段不瞎编、不伪造测速跑分；已停更客户端（如原版 CFW）均已标注迁移方案。
            </p>
            <a href="/knowledge/editorial-policy" class="hb-more-link">查看编辑核实原则 →</a>
          </div>
        </aside>
      </div>
    </div>
  </main>
</template>

<style scoped>
.hb-home {
  padding: 20px 0 40px;
}

/* 顶部极简导语条 */
.hb-intro-strip {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 22px 26px;
  margin-bottom: 22px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 24px;
}

.hb-intro-strip__text {
  max-width: 720px;
}

.hb-intro-strip h1 {
  font-size: clamp(1.45rem, 2.5vw, 1.9rem);
  line-height: 1.3;
  margin: 0 0 8px;
  color: var(--text-main);
  font-weight: 700;
}

.hb-intro-strip p {
  margin: 0;
  font-size: 0.93rem;
  color: var(--text-muted);
}

.hb-intro-strip__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* 双栏门户骨架 */
.hb-portal-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 316px;
  gap: 22px;
  align-items: start;
}

.hb-main-col {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.hb-panel {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 22px 24px 24px;
}

.hb-panel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px 16px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}

.hb-panel__head h2 {
  font-size: 1.18rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
  line-height: 1.35;
}

.hb-panel__sub {
  margin: 4px 0 0;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.hb-more-link {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--brand-primary);
  white-space: nowrap;
}

/* 博客文章信息流 */
.hb-feed-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hb-feed-tab {
  padding: 5px 11px;
  font-size: 0.82rem;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-subtle);
  color: var(--text-muted);
  cursor: pointer;
}

.hb-feed-tab.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
  font-weight: 600;
}

.hb-feed-list {
  display: flex;
  flex-direction: column;
}

.hb-feed-item {
  padding: 15px 0;
  border-bottom: 1px solid var(--border);
}

.hb-feed-item:first-child {
  padding-top: 2px;
}

.hb-feed-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.hb-feed-item__meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}

.hb-feed-date {
  font-size: 0.78rem;
  color: var(--text-light);
  font-family: var(--font-mono);
}

.hb-feed-item h3 {
  font-size: 1.04rem;
  line-height: 1.45;
  margin: 0 0 6px;
  font-weight: 600;
}

.hb-feed-item h3 a {
  color: var(--text-main);
}

.hb-feed-item h3 a:hover {
  color: var(--brand-primary);
}

.hb-feed-item p {
  margin: 0;
  font-size: 0.88rem;
  color: var(--text-muted);
  line-height: 1.65;
}

/* 右侧边栏 */
.hb-sidebar {
  position: sticky;
  top: 76px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.hb-widget {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 18px 16px;
}

.hb-widget--muted {
  background: var(--bg-subtle);
}

.hb-widget--muted p {
  margin: 0 0 10px;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.hb-widget__title {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0 0 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.hb-pick-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hb-pick-list a {
  display: block;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--bg-subtle);
  border: 1px solid var(--border);
}

.hb-pick-list a:hover {
  border-color: var(--brand-primary);
  background: var(--brand-primary-soft);
}

.hb-pick-list strong {
  display: block;
  font-size: 0.88rem;
  color: var(--text-main);
  margin-bottom: 3px;
}

.hb-pick-list span {
  display: block;
  font-size: 0.8rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.hb-promo-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hb-promo-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 0;
  border-bottom: 1px dashed var(--border);
}

.hb-promo-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.hb-promo-row__info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hb-promo-rank {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-strong);
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-main);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.hb-promo-name {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--text-main);
}

.hb-promo-row__ops {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hb-promo-copy {
  padding: 3px 8px;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  border-radius: 3px;
  border: 1px solid rgba(201, 74, 56, 0.3);
  background: var(--accent-soft);
  color: var(--accent);
  cursor: pointer;
}

.hb-promo-go {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.hb-simple-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.86rem;
}

.hb-simple-links a {
  color: var(--text-body);
}

.hb-simple-links a:hover {
  color: var(--brand-primary);
}

@media (max-width: 1024px) {
  .hb-portal-grid {
    grid-template-columns: 1fr;
  }
  .hb-sidebar {
    position: static;
  }
}

@media (max-width: 640px) {
  .hb-intro-strip,
  .hb-panel {
    padding: 16px;
  }
}
</style>
