<script setup lang="ts">
import { ref, computed } from 'vue';
import { getBrandBySlug } from '@data/index';

const props = defineProps<{ slug: string }>();
const brand = computed(() => getBrandBySlug(props.slug));
const copied = ref(false);

async function copyPromo() {
  if (!brand.value?.promotionCode) return;
  try {
    await navigator.clipboard.writeText(brand.value.promotionCode);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
  }
}

function cycleLabel(c: string) {
  if (c === 'monthly') return '月付';
  if (c === 'annual') return '年付';
  if (c === 'onetime') return '不限时';
  return c;
}
</script>

<template>
  <div v-if="brand" class="hb-dossier">
    <div class="hb-dossier__top">
      <div>
        <div class="hb-dossier__badge">综合排名第 {{ brand.rank ?? '-' }} 名 · 核实日期 {{ brand.lastVerified }}</div>
        <div class="hb-dossier__name">{{ brand.name }}</div>
        <p class="hb-dossier__sub">{{ brand.tagline }}</p>
      </div>
      <div class="hb-dossier__ops">
        <a
          :href="brand.registerUrl"
          target="_blank"
          rel="nofollow noopener noreferrer"
          class="hb-btn hb-btn--primary"
        >
          前往 {{ brand.name }} 官网 ↗
        </a>
        <button type="button" class="hb-btn hb-btn--ghost" @click="copyPromo">
          {{ copied ? '已复制 ' + brand.promotionCode : '复制优惠码：' + brand.promotionCode }}
        </button>
      </div>
    </div>

    <div class="hb-dossier__specs">
      <div><span>线路类型</span><strong>{{ brand.routeTypes.join(' / ') }}</strong></div>
      <div><span>支持协议</span><strong>{{ brand.protocols.join(' / ') }}</strong></div>
      <div><span>覆盖地区</span><strong>{{ brand.regions.join('、') }}</strong></div>
      <div><span>客户端兼容</span><strong>{{ brand.clients.slice(0, 5).join(' / ') }} 等</strong></div>
    </div>

    <h3>官方打折前套餐原价一览</h3>
    <div class="hb-dossier__table-wrap">
      <table class="hb-dossier__table">
        <thead>
          <tr>
            <th>套餐名称</th>
            <th>周期</th>
            <th>折前标价</th>
            <th>流量规格</th>
            <th>说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pkg in brand.brandPackages" :key="pkg.id">
            <td><strong>{{ pkg.name }}</strong></td>
            <td><span class="hb-pill hb-pill--green">{{ cycleLabel(pkg.billingCycle) }}</span></td>
            <td class="hb-dossier__price">¥{{ pkg.priceCny }}</td>
            <td>{{ pkg.trafficNote }}</td>
            <td>{{ pkg.multiplier }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="hb-dossier__note">{{ brand.promotionNote }} {{ brand.trafficRule }}</p>
  </div>
</template>

<style scoped>
.hb-dossier {
  margin: 18px 0 28px;
}

.hb-dossier__top {
  padding: 20px 22px;
  border: 1px solid var(--border-strong);
  border-left: 4px solid var(--brand-primary);
  border-radius: var(--radius-md);
  background: var(--bg-subtle);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.hb-dossier__badge {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--brand-primary);
  margin-bottom: 4px;
}

.hb-dossier__name {
  font-size: 1.55rem;
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 4px;
}

.hb-dossier__sub {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.hb-dossier__ops {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hb-dossier__specs {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin: 14px 0 20px;
}

.hb-dossier__specs > div {
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg-card);
  font-size: 0.86rem;
}

.hb-dossier__specs span {
  display: block;
  font-size: 0.78rem;
  color: var(--text-light);
  margin-bottom: 2px;
}

.hb-dossier__table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.hb-dossier__table {
  width: 100%;
  min-width: 540px;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.hb-dossier__table thead {
  background: var(--bg-subtle);
}

.hb-dossier__table th,
.hb-dossier__table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.hb-dossier__price {
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--accent);
}

.hb-dossier__note {
  margin-top: 8px;
  font-size: 0.82rem;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .hb-dossier__specs {
    grid-template-columns: 1fr;
  }
}
</style>
