<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const emit = defineEmits<{ (e: 'open-search'): void }>();

const drawerOpen = ref(false);
const activeGroup = ref<string | null>('排行榜');
const openDesktopMenu = ref<string | null>(null);
let closeTimer: ReturnType<typeof setTimeout> | null = null;

function handleMenuEnter(label: string) {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
  openDesktopMenu.value = label;
}

function handleMenuLeave() {
  if (closeTimer) clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    openDesktopMenu.value = null;
  }, 160);
}

const navItems = [
  {
    label: '排行榜',
    href: '/ranking/2026-2027-best',
    children: [
      { label: '2026—2027 梯子推荐总榜', href: '/ranking/2026-2027-best' },
      { label: '2026 梯子推荐指南', href: '/ranking/2026-tizi' },
      { label: '2027 梯子推荐前瞻', href: '/ranking/2027-tizi' },
      { label: '稳定梯子推荐', href: '/ranking/stable' },
      { label: '高速梯子推荐', href: '/ranking/fast' },
      { label: '便宜梯子推荐', href: '/ranking/budget' },
      { label: '性价比梯子推荐', href: '/ranking/value' }
    ]
  },
  {
    label: '品牌评测',
    href: '/brands/',
    children: [
      { label: '全部收录品牌', href: '/brands/' },
      { label: '全品牌套餐价格表', href: '/brands/packages' },
      { label: '品牌横向对比', href: '/comparison/' },
      { label: '深度测评与观察', href: '/reviews/' }
    ]
  },
  {
    label: '线路与协议',
    href: '/routes/',
    children: [
      { label: '中转与直连区别', href: '/routes/transit-vs-direct' },
      { label: 'BGP 线路科普', href: '/routes/bgp' },
      { label: 'IEPL 与 IPLC 区别', href: '/routes/iplc' },
      { label: '代理协议总览', href: '/protocols/' },
      { label: '原生/家宽/住宅 IP', href: '/knowledge/ip-types' }
    ]
  },
  {
    label: '客户端教程',
    href: '/clients/',
    children: [
      { label: 'Windows 客户端', href: '/clients/windows' },
      { label: 'macOS 客户端', href: '/clients/macos' },
      { label: 'Android 安卓客户端', href: '/clients/android' },
      { label: 'iOS 苹果客户端', href: '/clients/ios' },
      { label: 'Linux 客户端', href: '/clients/linux' },
      { label: 'Clash Verge Rev 教程', href: '/clients/clash-verge-rev' },
      { label: 'Shadowrocket 小火箭', href: '/clients/shadowrocket' }
    ]
  },
  {
    label: '选购与排错',
    href: '/guides/',
    children: [
      { label: '好用梯子怎么选', href: '/guides/how-to-choose' },
      { label: '梯子怎么买避坑', href: '/guides/how-to-buy' },
      { label: '月付/年付/不限时对比', href: '/guides/monthly-vs-annual' },
      { label: '订阅导入教程', href: '/guides/subscription-import' },
      { label: '网络基础知识', href: '/knowledge/' },
      { label: '常见故障排查', href: '/faq/' }
    ]
  }
];

function toggleGroup(label: string) {
  activeGroup.value = activeGroup.value === label ? null : label;
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    emit('open-search');
  }
  if (e.key === 'Escape' && drawerOpen.value) {
    drawerOpen.value = false;
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <header class="hb-header">
    <div class="hb-container hb-header__inner">
      <a class="hb-logo" href="/" aria-label="好用梯子首页">
        <span class="hb-logo__mark">梯</span>
        <span>好用梯子</span>
        <span class="hb-logo__note">实测整理与客户端笔记</span>
      </a>

      <nav class="hb-nav" aria-label="主导航">
        <div
          v-for="item in navItems"
          :key="item.label"
          :class="['hb-nav__item', { 'is-open': openDesktopMenu === item.label }]"
          @mouseenter="handleMenuEnter(item.label)"
          @mouseleave="handleMenuLeave"
        >
          <a :href="item.href" class="hb-nav__link">
            <span>{{ item.label }}</span>
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
            </svg>
          </a>
          <div class="hb-nav__menu" role="menu">
            <a
              v-for="sub in item.children"
              :key="sub.href"
              :href="sub.href"
              role="menuitem"
              @click="openDesktopMenu = null"
            >
              {{ sub.label }}
            </a>
          </div>
        </div>
      </nav>

      <div class="hb-header__right">
        <button type="button" class="hb-search-btn ta-search-trigger" @click="emit('open-search')" aria-label="站内搜索">
          <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="1.8" />
            <path d="M13.5 13.5L17.5 17.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <span class="hb-search-btn__text">搜文章或品牌</span>
          <kbd>Ctrl K</kbd>
        </button>

        <button
          type="button"
          class="hb-menu-btn"
          :aria-expanded="drawerOpen"
          aria-label="打开菜单"
          @click="drawerOpen = !drawerOpen"
        >
          <svg v-if="!drawerOpen" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="drawerOpen" class="hb-drawer-mask" @click.self="drawerOpen = false">
      <div class="hb-drawer" role="dialog" aria-label="移动端菜单">
        <div class="hb-drawer__head">
          <strong>好用梯子</strong>
          <button type="button" class="hb-menu-btn" @click="drawerOpen = false" aria-label="关闭菜单">✕</button>
        </div>
        <div class="hb-drawer__list">
          <a href="/" class="hb-drawer__home" @click="drawerOpen = false">返回首页</a>
          <div v-for="item in navItems" :key="item.label" class="hb-drawer__group">
            <button type="button" class="hb-drawer__toggle" @click="toggleGroup(item.label)">
              <span>{{ item.label }}</span>
              <span>{{ activeGroup === item.label ? '−' : '+' }}</span>
            </button>
            <div v-if="activeGroup === item.label" class="hb-drawer__sub">
              <a v-for="sub in item.children" :key="sub.href" :href="sub.href" @click="drawerOpen = false">
                {{ sub.label }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.hb-drawer-mask {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(15, 23, 42, 0.42);
  display: flex;
  justify-content: flex-end;
}

.hb-drawer {
  width: min(86vw, 330px);
  height: 100%;
  background: var(--bg-card);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.hb-drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border);
}

.hb-drawer__list {
  padding: 12px 16px 32px;
}

.hb-drawer__home {
  display: block;
  padding: 10px 0;
  font-weight: 600;
  border-bottom: 1px solid var(--border);
}

.hb-drawer__group {
  border-bottom: 1px solid var(--border);
}

.hb-drawer__toggle {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: transparent;
  border: none;
  font-size: 0.94rem;
  font-weight: 600;
  color: var(--text-main);
  cursor: pointer;
}

.hb-drawer__sub {
  display: flex;
  flex-direction: column;
  padding: 0 0 10px 10px;
}

.hb-drawer__sub a {
  padding: 8px 6px;
  font-size: 0.88rem;
  color: var(--text-body);
}
</style>
