<script setup lang="ts">
import { ref, computed } from 'vue';
import { hydratedBrands } from '@data/index';

const search = ref('');
const routeFilter = ref('全部');
const cycleFilter = ref<'all' | 'annual' | 'onetime'>('all');

const routeOptions = ['全部', 'IEPL', 'BGP', '中转'];

const filteredBrands = computed(() => {
  const q = search.value.trim().toLowerCase();
  return hydratedBrands.filter((b) => {
    const matchQ =
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q) ||
      b.promotionCode.toLowerCase().includes(q);
    const matchRoute = routeFilter.value === '全部' || b.routeTypes.includes(routeFilter.value);
    const matchCycle =
      cycleFilter.value === 'all' ||
      (cycleFilter.value === 'annual' && b.hasAnnual) ||
      (cycleFilter.value === 'onetime' && b.hasOnetime);
    return matchQ && matchRoute && matchCycle;
  });
});
</script>

<template>
  <div class="hb-brand-filter">
    <div class="hb-bf-controls">
      <input
        v-model="search"
        type="search"
        placeholder="搜品牌名或优惠码（如光年梯、GNT80）..."
        class="hb-bf-input"
        aria-label="筛选品牌"
      />

      <div class="hb-bf-chips">
        <button
          v-for="opt in routeOptions"
          :key="opt"
          type="button"
          :class="['hb-chip', { 'is-active': routeFilter === opt }]"
          @click="routeFilter = opt"
        >
          {{ opt }}
        </button>
        <button
          type="button"
          :class="['hb-chip', { 'is-active': cycleFilter === 'annual' }]"
          @click="cycleFilter = cycleFilter === 'annual' ? 'all' : 'annual'"
        >
          有年付小包
        </button>
        <button
          type="button"
          :class="['hb-chip', { 'is-active': cycleFilter === 'onetime' }]"
          @click="cycleFilter = cycleFilter === 'onetime' ? 'all' : 'onetime'"
        >
          有不限时包
        </button>
      </div>
    </div>

    <div v-if="filteredBrands.length === 0" class="hb-bf-empty">没有符合当前筛选条件的品牌，点一下筛选项取消即可。</div>

    <div v-else class="hb-bf-list">
      <article v-for="brand in filteredBrands" :key="brand.id" class="hb-bf-row">
        <div class="hb-bf-row__head">
          <div class="hb-bf-row__title">
            <span class="hb-bf-rank">第 {{ brand.rank ?? '-' }} 名</span>
            <h3>
              <a :href="`/brands/${brand.slug}`">{{ brand.name }}</a>
            </h3>
            <span class="hb-pill hb-pill--red">优惠码 {{ brand.promotionCode }}</span>
          </div>
          <div class="hb-bf-row__links">
            <a :href="`/brands/${brand.slug}`" class="hb-btn hb-btn--ghost">看详情</a>
            <a
              :href="brand.registerUrl"
              target="_blank"
              rel="nofollow noopener noreferrer"
              class="hb-btn hb-btn--brand"
            >
              官网入口 ↗
            </a>
          </div>
        </div>
        <p class="hb-bf-row__desc">{{ brand.description }}</p>
        <div class="hb-bf-row__meta">
          <span>线路：{{ brand.routeTypes.join(' / ') }}</span>
          <span>套餐档位：{{ brand.brandPackages.length }} 档</span>
          <span>支持：{{ brand.clients.slice(0, 4).join('、') }} 等</span>
          <span>核对日期：{{ brand.lastVerified }}</span>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.hb-bf-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 16px;
}

.hb-bf-input {
  flex: 1;
  min-width: 210px;
  height: 38px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  font-size: 0.88rem;
  color: var(--text-main);
}

.hb-bf-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hb-chip {
  height: 34px;
  padding: 0 11px;
  font-size: 0.82rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text-body);
  cursor: pointer;
}

.hb-chip.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
}

.hb-bf-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hb-bf-row {
  padding: 16px 18px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-subtle);
}

.hb-bf-row__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.hb-bf-row__title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.hb-bf-rank {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--brand-primary);
  background: var(--brand-primary-soft);
  padding: 2px 7px;
  border-radius: 3px;
}

.hb-bf-row__title h3 {
  margin: 0;
  font-size: 1.05rem;
}

.hb-bf-row__title h3 a {
  color: var(--text-main);
}

.hb-bf-row__links {
  display: flex;
  gap: 8px;
}

.hb-bf-row__desc {
  margin: 0 0 10px;
  font-size: 0.88rem;
  color: var(--text-body);
}

.hb-bf-row__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.hb-bf-empty {
  padding: 20px;
  text-align: center;
  color: var(--text-muted);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-sm);
}
</style>
