<script setup lang="ts">
import { ref, computed } from 'vue';
import { clients } from '@data/index';

const platforms = [
  {
    id: 'Windows',
    label: 'Windows',
    hubUrl: '/clients/windows',
    desc: '电脑端优先用开源还在活跃更新的 Clash Verge Rev 或 V2RayN，别再去搜已停更的原版 Clash for Windows。'
  },
  {
    id: 'macOS',
    label: 'macOS',
    hubUrl: '/clients/macos',
    desc: 'M 系列芯片和 Intel Mac 都推荐 Clash Verge Rev、Stash 或 sing-box，能和手机同步一套分流规则。'
  },
  {
    id: 'Android',
    label: 'Android',
    hubUrl: '/clients/android',
    desc: '安卓手机优先选省电稳定的 v2rayNG、FlClash 或 sing-box，国产系统记得关闭后台省电限制。'
  },
  {
    id: 'iOS',
    label: 'iOS',
    hubUrl: '/clients/ios',
    desc: 'iPhone/iPad 需用海外区 App Store 买断下载 Shadowrocket（小火箭）、Stash 或 Quantumult X，切记不要登录陌生 ID 到 iCloud。'
  },
  {
    id: 'Linux',
    label: 'Linux',
    hubUrl: '/clients/linux',
    desc: '桌面版 Ubuntu/Arch 用 Clash Verge Rev，无界面的终端或服务器推荐 sing-box 或 Mihomo systemd 守护服务。'
  }
];

const selectedPlatform = ref('Windows');
const activePlatform = computed(() => platforms.find((p) => p.id === selectedPlatform.value) ?? platforms[0]);
const platformClients = computed(() => clients.filter((c) => c.platforms.includes(selectedPlatform.value)));
</script>

<template>
  <div class="hb-client-box">
    <div class="hb-os-tabs" role="tablist" aria-label="系统平台切换">
      <button
        v-for="os in platforms"
        :key="os.id"
        type="button"
        role="tab"
        :aria-selected="selectedPlatform === os.id"
        :class="['ta-os-tab hb-os-tab', { 'is-active': selectedPlatform === os.id }]"
        @click="selectedPlatform = os.id"
      >
        {{ os.label }}
      </button>
    </div>

    <div class="hb-client-panel">
      <div class="ta-client-panel__intro hb-client-head">
        <div>
          <h3>{{ activePlatform.label }} 客户端档案</h3>
          <p>{{ activePlatform.desc }}</p>
        </div>
        <a :href="activePlatform.hubUrl" class="hb-btn hb-btn--ghost">看 {{ activePlatform.label }} 完整教程 →</a>
      </div>

      <div class="hb-client-grid">
        <div v-for="c in platformClients" :key="c.id" class="hb-client-card">
          <div class="hb-client-card__top">
            <a :href="c.guideUrl" class="hb-client-card__name">{{ c.name }}</a>
            <span :class="['hb-pill', c.maintenanceStatus === 'archived' ? 'hb-pill--red' : 'hb-pill--green']">
              {{
                c.maintenanceStatus === 'archived'
                  ? '已停更·建议迁移'
                  : c.maintenanceStatus === 'commercial'
                    ? '付费持续维护'
                    : '开源活跃维护'
              }}
            </span>
          </div>
          <p class="hb-client-card__desc">{{ c.summary }}</p>
          <div class="hb-client-card__foot">
            <span>内核：{{ c.core }}</span>
            <a :href="c.guideUrl">查看教程 →</a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hb-os-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.hb-os-tab {
  padding: 6px 14px;
  font-size: 0.86rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  color: var(--text-body);
  cursor: pointer;
}

.hb-os-tab.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
  font-weight: 600;
}

.hb-client-panel {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 18px;
  background: var(--bg-subtle);
}

.hb-client-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.hb-client-head h3 {
  margin: 0 0 4px;
  font-size: 1.05rem;
  color: var(--text-main);
}

.hb-client-head p {
  margin: 0;
  font-size: 0.86rem;
  color: var(--text-muted);
  max-width: 560px;
}

.hb-client-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.hb-client-card {
  padding: 14px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 8px;
}

.hb-client-card__top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}

.hb-client-card__name {
  font-weight: 700;
  font-size: 0.96rem;
  color: var(--text-main);
}

.hb-client-card__desc {
  margin: 0;
  font-size: 0.84rem;
  color: var(--text-muted);
}

.hb-client-card__foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
  color: var(--text-light);
  padding-top: 8px;
  border-top: 1px dashed var(--border);
}

@media (max-width: 680px) {
  .hb-client-grid {
    grid-template-columns: 1fr;
  }
}
</style>
