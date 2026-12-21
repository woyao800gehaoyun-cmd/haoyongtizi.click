<script setup lang="ts">
import { ref } from 'vue';

interface RouteNodeInfo {
  id: string;
  name: string;
  hops: string[];
  latencyProfile: string;
  congestionResistance: string;
  costTier: string;
  summary: string;
  link: string;
}

const routes: RouteNodeInfo[] = [
  {
    id: 'transit',
    name: '中转线路',
    hops: ['本机', '国内中转入口', '跨境转发', '海外节点', '目标网站'],
    latencyProfile: '中低延迟，取决于国内入口与跨境段质量',
    congestionResistance: '中高（避开部分公网直连拥塞）',
    costTier: '主流中等价位',
    summary: '先连国内中转机房再转发去海外落地节点，兼顾电信/联通/移动三网接入与月付价格，是目前绝大多数梯子的基础形态。',
    link: '/routes/transit-vs-direct'
  },
  {
    id: 'bgp',
    name: 'BGP 多线线路',
    hops: ['电信/联通/移动', '国内 BGP 入口', '智能选路', '海外节点', '目标网站'],
    latencyProfile: '三网均衡，减少跨网绕路',
    congestionResistance: '高（多运营商线路冗余）',
    costTier: '中至中高',
    summary: '入口机房同时接入电信、联通、移动三条宽带并自动选最优路径，单家运营商抽风时更容易靠其他链路顶住。',
    link: '/routes/bgp'
  },
  {
    id: 'direct',
    name: '直连线路',
    hops: ['本机', '公网国际出口', '海外节点', '目标网站'],
    latencyProfile: '白天尚可，晚高峰容易抖动',
    congestionResistance: '较低（直面晚高峰民用出口拥堵）',
    costTier: '低价或高端 CN2 GIA',
    summary: '手机和电脑不经过国内中转机直接连海外服务器；普通公网直连在晚上 8 点到 11 点半最容易掉速和丢包。',
    link: '/routes/direct'
  },
  {
    id: 'iepl',
    name: 'IEPL 专线',
    hops: ['本机', '国内入口', 'IEPL 商业以太网专线', '海外节点', '目标网站'],
    latencyProfile: '低延迟、波动很小',
    congestionResistance: '极高（走商业跨境通道）',
    costTier: '中高至高',
    summary: '通过运营商商业以太网专线跨境传输，晚高峰抗丢包和跟手度明显强于普通公网中转，也是光年梯、极连云等第一梯队稳得住的关键底子。',
    link: '/routes/iepl'
  },
  {
    id: 'iplc',
    name: 'IPLC 专线',
    hops: ['本机', '国内专线端', 'IPLC 点对点电路', '海外落地端', '目标网站'],
    latencyProfile: '极低抖动、点对点直达',
    congestionResistance: '极高（传统电路级隔离）',
    costTier: '高（常伴随较高倍率或单价）',
    summary: '点对点国际私用出租电路，稳定性极强但带宽采购成本比普通中转贵很多，多数用于高端套餐或特定核心地区节点。',
    link: '/routes/iplc'
  }
];

const selectedId = ref('iepl');
const activeRoute = () => routes.find((r) => r.id === selectedId.value) ?? routes[0];
</script>

<template>
  <div class="hb-route-box">
    <div class="hb-route-tabs" role="tablist" aria-label="线路类型切换">
      <button
        v-for="r in routes"
        :key="r.id"
        type="button"
        role="tab"
        :aria-selected="selectedId === r.id"
        :class="['ta-route-btn hb-route-tab', { 'is-active': selectedId === r.id }]"
        @click="selectedId = r.id"
      >
        {{ r.name }}
      </button>
    </div>

    <div class="hb-route-body">
      <div class="hb-route-flow" aria-label="转发路径概念示意图">
        <div class="hb-hop-chain">
          <template v-for="(hop, idx) in activeRoute().hops" :key="hop">
            <div :class="['hb-hop-node', { 'is-core': idx === 2 && (selectedId === 'iepl' || selectedId === 'iplc') }]">
              {{ hop }}
            </div>
            <span v-if="idx < activeRoute().hops.length - 1" class="hb-hop-arrow" aria-hidden="true">→</span>
          </template>
        </div>
        <p class="hb-route-note">概念流向示意，仅用于说明转发层级，不代表任何运营商真实物理拓扑。</p>
      </div>

      <div class="ta-route-info hb-route-detail">
        <h3>{{ activeRoute().name }}</h3>
        <p>{{ activeRoute().summary }}</p>
        <div class="hb-route-kv">
          <div><span>延迟表现：</span><strong>{{ activeRoute().latencyProfile }}</strong></div>
          <div><span>晚高峰抗压：</span><strong>{{ activeRoute().congestionResistance }}</strong></div>
          <div><span>常见价位：</span><strong>{{ activeRoute().costTier }}</strong></div>
        </div>
        <a :href="activeRoute().link" class="hb-btn hb-btn--ghost">阅读 {{ activeRoute().name }} 详细科普 →</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hb-route-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}

.hb-route-tab {
  padding: 6px 13px;
  font-size: 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  color: var(--text-body);
  cursor: pointer;
}

.hb-route-tab.is-active {
  background: var(--brand-primary);
  border-color: var(--brand-primary);
  color: #FFFFFF;
  font-weight: 600;
}

.hb-route-body {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 18px;
  background: var(--bg-subtle);
}

.hb-route-flow {
  padding-bottom: 14px;
  margin-bottom: 14px;
  border-bottom: 1px dashed var(--border-strong);
}

.hb-hop-chain {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.hb-hop-node {
  padding: 6px 12px;
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--text-main);
}

.hb-hop-node.is-core {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}

.hb-hop-arrow {
  color: var(--text-light);
  font-weight: 700;
}

.hb-route-note {
  margin: 8px 0 0;
  font-size: 0.78rem;
  color: var(--text-light);
}

.hb-route-detail h3 {
  margin: 0 0 8px;
  font-size: 1.08rem;
  color: var(--text-main);
}

.hb-route-detail p {
  margin: 0 0 12px;
  font-size: 0.89rem;
  color: var(--text-body);
}

.hb-route-kv {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 14px;
  font-size: 0.83rem;
}

.hb-route-kv > div {
  padding: 8px 10px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.hb-route-kv span {
  display: block;
  color: var(--text-light);
  margin-bottom: 2px;
}

.hb-route-kv strong {
  color: var(--text-main);
}

@media (max-width: 720px) {
  .hb-route-kv {
    grid-template-columns: 1fr;
  }
}
</style>
