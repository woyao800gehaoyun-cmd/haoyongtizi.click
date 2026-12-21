<script setup lang="ts">
import { ref, computed } from 'vue';
import { packages, brands } from '@data/index';

const cycle = ref<'all' | 'monthly' | 'annual' | 'onetime'>('all');
const brandFilter = ref('all');

const brandNameMap = new Map(brands.map((b) => [b.slug, b.name]));
const brandPromoMap = new Map(brands.map((b) => [b.slug, b.promotionCode]));

const rows = computed(() =>
  packages
    .filter((p) => (cycle.value === 'all' ? true : p.billingCycle === cycle.value))
    .filter((p) => (brandFilter.value === 'all' ? true : p.brandSlug === brandFilter.value))
    .sort((a, b) => a.priceCny - b.priceCny)
);

function cycleLabel(c: string) {
  if (c === 'monthly') return '月付';
  if (c === 'annual') return '年付';
  if (c === 'onetime') return '不限时';
  return c;
}
</script>

<template>
  <div class="hb-pkg-wrap">
    <div class="hb-pkg-bar">
      <div class="hb-pkg-tabs">
        <button
          v-for="opt in [
            { id: 'all', label: '全部档位' },
            { id: 'monthly', label: '月付' },
            { id: 'annual', label: '限时年付' },
            { id: 'onetime', label: '不限时流量包' }
          ]"
          :key="opt.id"
          type="button"
          :class="['hb-chip', { 'is-active': cycle === opt.id }]"
          @click="cycle = opt.id as any"
        >
          {{ opt.label }}
        </button>
      </div>

      <select v-model="brandFilter" class="hb-select" aria-label="按品牌筛选套餐">
        <option value="all">全部品牌（{{ brands.length }} 家）</option>
        <option v-for="b in brands" :key="b.slug" :value="b.slug">{{ b.name }}</option>
      </select>
    </div>

    <div class="hb-pkg-scroll">
      <table class="hb-pkg-table">
        <thead>
          <tr>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>周期</th>
            <th>折前原价</th>
            <th>流量规格</th>
            <th>优惠码</th>
            <th>详情</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in rows" :key="pkg.id">
            <td><strong>{{ brandNameMap.get(pkg.brandSlug) }}</strong></td>
            <td>{{ pkg.name }}</td>
            <td><span class="hb-pill hb-pill--green">{{ cycleLabel(pkg.billingCycle) }}</span></td>
            <td class="hb-price">¥{{ pkg.priceCny }}</td>
            <td>{{ pkg.trafficNote }}</td>
            <td><code>{{ brandPromoMap.get(pkg.brandSlug) }}</code></td>
            <td><a :href="`/brands/${pkg.brandSlug}`">查看 →</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.hb-pkg-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.hb-pkg-tabs {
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
  background: var(--bg-subtle);
  color: var(--text-body);
  cursor: pointer;
}

.hb-chip.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
}

.hb-select {
  height: 36px;
  padding: 0 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text-main);
  font-size: 0.85rem;
}

.hb-pkg-scroll {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.hb-pkg-table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.hb-pkg-table thead {
  background: var(--bg-subtle);
}

.hb-pkg-table th,
.hb-pkg-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.hb-price {
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--accent);
}
</style>
