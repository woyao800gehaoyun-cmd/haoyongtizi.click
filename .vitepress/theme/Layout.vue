<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useData, useRoute } from 'vitepress';
import SiteHeader from './components/SiteHeader.vue';
import PagefindModal from './components/PagefindModal.vue';
import TerrainHome from './components/TerrainHome.vue';

const { page, frontmatter } = useData();
const route = useRoute();

const searchOpen = ref(false);
const readProgress = ref(0);
const showBackTop = ref(false);
const tocItems = ref<{ id: string; text: string; level: number }[]>([]);
const activeHeading = ref('');

const isHome = computed(() => frontmatter.value.layout === 'home' || route.path === '/' || route.path === '/index.html');

const sectionNames: Record<string, string> = {
  ranking: '梯子排行榜',
  brands: '品牌档案',
  reviews: '深度测评',
  comparison: '品牌对比',
  routes: '线路科普',
  protocols: '代理协议',
  clients: '客户端教程',
  guides: '选购手册',
  knowledge: '网络知识',
  faq: '常见故障'
};

const breadcrumb = computed(() => {
  const segs = route.path.replace(/\.html$/, '').split('/').filter(Boolean);
  const sec = segs[0] || '';
  return {
    name: sectionNames[sec] || '文章',
    href: sec ? `/${sec}/` : '/'
  };
});

function collectHeadings() {
  if (typeof document === 'undefined') return;
  const container = document.querySelector('.hb-prose');
  if (!container) {
    tocItems.value = [];
    return;
  }
  const nodes = Array.from(container.querySelectorAll('h2, h3')) as HTMLElement[];
  tocItems.value = nodes
    .filter((el) => el.id && el.textContent)
    .map((el) => ({
      id: el.id,
      text: el.textContent?.replace(/#$/, '').trim() || '',
      level: el.tagName === 'H2' ? 2 : 3
    }));
}

function onScroll() {
  if (typeof window === 'undefined') return;
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  readProgress.value = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
  showBackTop.value = window.scrollY > 420;

  if (tocItems.value.length > 0) {
    let current = tocItems.value[0].id;
    for (const item of tocItems.value) {
      const el = document.getElementById(item.id);
      if (el && el.getBoundingClientRect().top <= 110) current = item.id;
    }
    activeHeading.value = current;
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

watch(
  () => route.path,
  async () => {
    await nextTick();
    setTimeout(() => {
      collectHeadings();
      onScroll();
    }, 60);
  }
);

onMounted(() => {
  collectHeadings();
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
});

onUnmounted(() => window.removeEventListener('scroll', onScroll));
</script>

<template>
  <div class="hb-app">
    <div v-if="!isHome" class="hb-progress" :style="{ width: `${readProgress}%` }" />

    <SiteHeader @open-search="searchOpen = true" />

    <TerrainHome v-if="isHome" />

    <div v-else-if="page.isNotFound" class="hb-container hb-404">
      <h1>未找到对应的页面</h1>
      <p>这个链接可能已经更换地址或者拼写有误，你可以回首页看看，或者用站内搜索直接找。</p>
      <div class="hb-404__actions">
        <a href="/" class="hb-btn hb-btn--brand">返回首页</a>
        <button type="button" class="hb-btn hb-btn--ghost" @click="searchOpen = true">搜索全站文章</button>
      </div>
    </div>

    <main v-else class="hb-article-page" data-pagefind-body>
      <div class="hb-container">
        <nav class="hb-breadcrumb" aria-label="面包屑">
          <a href="/">首页</a>
          <span>/</span>
          <a :href="breadcrumb.href">{{ breadcrumb.name }}</a>
          <span>/</span>
          <span>{{ page.title }}</span>
        </nav>

        <div class="hb-article-layout">
          <article class="hb-article-card">
            <div class="hb-article-meta">
              <span class="hb-pill hb-pill--green">{{ frontmatter.category || breadcrumb.name }}</span>
              <span>更新于 {{ frontmatter.updatedAt || '2026-12-21' }}</span>
              <span>好用梯子整理</span>
            </div>

            <div v-if="frontmatter.summary" class="hb-article-summary">
              <strong>一句话结论：</strong>{{ frontmatter.summary }}
            </div>

            <details v-if="tocItems.length > 0" class="hb-mobile-toc">
              <summary>文章目录（共 {{ tocItems.length }} 节）</summary>
              <div class="hb-mobile-toc__body">
                <ul class="hb-toc">
                  <li v-for="item in tocItems" :key="item.id">
                    <a :href="`#${item.id}`" :class="{ 'is-h3': item.level === 3 }">{{ item.text }}</a>
                  </li>
                </ul>
              </div>
            </details>

            <div class="hb-prose">
              <Content />
            </div>
          </article>

          <aside class="hb-article-aside" aria-label="本文目录与快捷入口">
            <div v-if="tocItems.length > 0" class="hb-side-box">
              <div class="hb-side-box__title">本文目录</div>
              <ul class="hb-toc">
                <li v-for="item in tocItems" :key="item.id">
                  <a
                    :href="`#${item.id}`"
                    :class="{ 'is-h3': item.level === 3, 'is-active': activeHeading === item.id }"
                  >
                    {{ item.text }}
                  </a>
                </li>
              </ul>
            </div>

            <div class="hb-side-box">
              <div class="hb-side-box__title">常用入口</div>
              <div class="hb-aside-links">
                <a href="/ranking/2026-2027-best">2026—2027 梯子推荐总榜</a>
                <a href="/brands/guangnianti">第 1 名：光年梯评测与套餐</a>
                <a href="/brands/jilianyun">第 2 名：极连云评测与套餐</a>
                <a href="/brands/packages">6 家品牌套餐价格汇总</a>
                <a href="/clients/">Windows/Mac/手机客户端教程</a>
                <a href="/faq/">常见断流与报错排查</a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <footer class="hb-footer">
      <div class="hb-container">
        <div class="hb-footer__grid">
          <div>
            <div class="hb-footer__title">好用梯子（haoyongtizi.click）</div>
            <p style="margin: 0; line-height: 1.7">
              持续更新 2026—2027 梯子推荐排行、真实套餐原价整理、跨境线路科普与全平台客户端教程。所有标价均按官方折前原价记录，仅供个人学习与选型参考。
            </p>
          </div>
          <div>
            <div class="hb-footer__title">推荐排行</div>
            <ul class="hb-footer__links">
              <li><a href="/ranking/2026-2027-best">2026—2027 总榜</a></li>
              <li><a href="/ranking/stable">稳定梯子推荐</a></li>
              <li><a href="/ranking/value">性价比梯子推荐</a></li>
              <li><a href="/ranking/budget">便宜月付推荐</a></li>
            </ul>
          </div>
          <div>
            <div class="hb-footer__title">品牌档案</div>
            <ul class="hb-footer__links">
              <li><a href="/brands/guangnianti">光年梯（第 1）</a></li>
              <li><a href="/brands/jilianyun">极连云（第 2）</a></li>
              <li><a href="/brands/kuaili">快狸（第 3）</a></li>
              <li><a href="/brands/packages">全部套餐比价</a></li>
            </ul>
          </div>
          <div>
            <div class="hb-footer__title">线路与协议</div>
            <ul class="hb-footer__links">
              <li><a href="/routes/transit-vs-direct">中转与直连区别</a></li>
              <li><a href="/routes/iplc">IEPL 与 IPLC 区别</a></li>
              <li><a href="/knowledge/ip-types">原生/家宽/住宅 IP</a></li>
              <li><a href="/protocols/hysteria2">Hysteria2 协议</a></li>
            </ul>
          </div>
          <div>
            <div class="hb-footer__title">客户端与手册</div>
            <ul class="hb-footer__links">
              <li><a href="/clients/windows">Windows 客户端</a></li>
              <li><a href="/clients/ios">iOS 小火箭教程</a></li>
              <li><a href="/guides/how-to-choose">好用梯子怎么选</a></li>
              <li><a href="/faq/">高频故障排查</a></li>
            </ul>
          </div>
        </div>
        <div class="hb-footer__bottom">
          <span>© 2026 好用梯子 · haoyongtizi.click</span>
          <span>价格与节点规则请以各品牌官网结账页实时显示为准</span>
        </div>
      </div>
    </footer>

    <button v-if="showBackTop" type="button" class="hb-backtop" aria-label="返回顶部" @click="scrollToTop">
      ↑
    </button>

    <PagefindModal :open="searchOpen" @close="searchOpen = false" />
  </div>
</template>

<style scoped>
.hb-404 {
  padding: 88px 20px;
  text-align: center;
}

.hb-404 h1 {
  font-size: 1.65rem;
  color: var(--text-main);
  margin: 0 0 10px;
}

.hb-404__actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}

.hb-aside-links {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.85rem;
}
</style>
