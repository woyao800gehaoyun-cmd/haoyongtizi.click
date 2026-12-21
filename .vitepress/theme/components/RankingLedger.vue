<script setup lang="ts">
import { ref, computed } from 'vue';
import { rankedBrands, rankingBoard } from '@data/index';

type FilterMode = 'all' | 'low-price' | 'high-traffic' | 'annual' | 'onetime' | 'clients';

const activeFilter = ref<FilterMode>('all');

const tabs: { id: FilterMode; label: string }[] = [
  { id: 'all', label: '综合推荐' },
  { id: 'low-price', label: '起步月付' },
  { id: 'high-traffic', label: '单月大流量' },
  { id: 'annual', label: '有年付小包' },
  { id: 'onetime', label: '有不限时包' },
  { id: 'clients', label: '客户端多' }
];

const filteredList = computed(() => {
  const list = [...rankedBrands];
  switch (activeFilter.value) {
    case 'low-price':
      return list.sort((a, b) => (a.minMonthlyPrice ?? 999) - (b.minMonthlyPrice ?? 999));
    case 'high-traffic':
      return list.sort((a, b) => (b.maxMonthlyTraffic ?? 0) - (a.maxMonthlyTraffic ?? 0));
    case 'annual':
      return list.filter((b) => b.hasAnnual);
    case 'onetime':
      return list.filter((b) => b.hasOnetime);
    case 'clients':
      return list.sort((a, b) => b.clients.length - a.clients.length);
    default:
      return list;
  }
});

function formatPackageSummary(brand: (typeof rankedBrands)[number]) {
  const parts: string[] = [];
  if (brand.minMonthlyPrice !== null) parts.push(`月付 ¥${brand.minMonthlyPrice} 起`);
  const annual = brand.brandPackages.find((p) => p.billingCycle === 'annual');
  if (annual) parts.push(`年付 ¥${annual.priceCny}`);
  const onetime = brand.brandPackages.find((p) => p.billingCycle === 'onetime');
  if (onetime) parts.push(`不限时 ¥${onetime.priceCny}`);
  return parts.join(' / ');
}
</script>

<template>
  <div class="hb-rank-wrap">
    <div class="hb-rank-bar">
      <div class="hb-rank-tabs" role="tablist" aria-label="排行榜筛选">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeFilter === tab.id"
          class="ta-ledger-tab hb-rank-tab"
          :class="{ 'is-active': activeFilter === tab.id }"
          @click="activeFilter = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
      <span class="hb-rank-meta">更新：{{ rankingBoard.updatedAt }}</span>
    </div>

    <div class="hb-table-scroll">
      <table class="ta-ledger-table hb-rank-table">
        <thead>
          <tr>
            <th>名次</th>
            <th>品牌</th>
            <th>核心特点</th>
            <th>线路</th>
            <th>套餐参考（折前）</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="item in filteredList"
            :key="item.id"
            :class="{ 'is-first': item.rank === 1 && activeFilter === 'all' }"
          >
            <td>
              <span :class="['hb-rank-badge', { 'is-top': (item.rank ?? 9) <= 2 }]">
                {{ item.rank }}
              </span>
            </td>
            <td>
              <div class="hb-brand-col">
                <a :href="`/brands/${item.slug}`" class="hb-brand-name">{{ item.name }}</a>
                <span class="hb-promo-mini">优惠码 {{ item.promotionCode }}</span>
              </div>
            </td>
            <td class="hb-pos-col">{{ item.positioning }}</td>
            <td>
              <div class="hb-tags">
                <span v-for="rt in item.routeTypes" :key="rt" class="hb-pill hb-pill--green">{{ rt }}</span>
              </div>
            </td>
            <td class="hb-pkg-col">{{ formatPackageSummary(item) }}</td>
            <td>
              <div class="hb-ops">
                <a :href="`/brands/${item.slug}`" class="hb-op-main">看评测</a>
                <a
                  :href="item.registerUrl"
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  class="hb-op-ext"
                >
                  官网 ↗
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.hb-rank-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.hb-rank-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.hb-rank-tab {
  padding: 5px 12px;
  font-size: 0.83rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  color: var(--text-body);
  cursor: pointer;
}

.hb-rank-tab.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
  font-weight: 600;
}

.hb-rank-meta {
  font-size: 0.78rem;
  color: var(--text-light);
}

.hb-table-scroll {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.hb-rank-table {
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.hb-rank-table thead {
  background: var(--bg-subtle);
}

.hb-rank-table th {
  padding: 10px 12px;
  text-align: left;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

.hb-rank-table td {
  padding: 13px 12px;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}

.hb-rank-table tbody tr:last-child td {
  border-bottom: none;
}

.hb-rank-table tbody tr.is-first {
  background: #FFFBF9;
}

.hb-rank-badge {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  background: var(--bg-subtle);
  color: var(--text-muted);
  border: 1px solid var(--border-strong);
}

.hb-rank-badge.is-top {
  background: var(--accent);
  border-color: var(--accent);
  color: #FFFFFF;
}

.hb-brand-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.hb-brand-name {
  font-weight: 700;
  font-size: 0.96rem;
  color: var(--text-main);
}

.hb-brand-name:hover {
  color: var(--brand-primary);
}

.hb-promo-mini {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--accent);
}

.hb-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.hb-pkg-col {
  color: var(--text-main);
  font-size: 0.84rem;
}

.hb-ops {
  display: flex;
  flex-direction: column;
  gap: 4px;
  white-space: nowrap;
}

.hb-op-main {
  font-weight: 600;
  color: var(--brand-primary);
}

.hb-op-ext {
  font-size: 0.78rem;
  color: var(--text-muted);
}
</style>
