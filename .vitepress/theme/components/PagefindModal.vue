<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';
import { keywords } from '@data/index';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: 'close'): void }>();

interface SearchResult {
  url: string;
  title: string;
  excerpt: string;
}

const query = ref('');
const loading = ref(false);
const results = ref<SearchResult[]>([]);
const inputEl = ref<HTMLInputElement | null>(null);
let pagefindApi: any = null;

async function ensurePagefind() {
  if (pagefindApi) return pagefindApi;
  try {
    const modPath = '/pagefind/pagefind.js';
    const mod = await import(/* @vite-ignore */ modPath);
    if (mod && typeof mod.search === 'function') {
      pagefindApi = mod;
      return pagefindApi;
    }
  } catch {}
  return null;
}

async function runSearch(val: string) {
  const q = val.trim();
  if (!q) {
    results.value = [];
    return;
  }
  loading.value = true;
  try {
    const api = await ensurePagefind();
    if (api) {
      const search = await api.search(q);
      const loaded = await Promise.all(search.results.slice(0, 12).map((r: any) => r.data()));
      results.value = loaded.map((item: any) => ({
        url: item.url,
        title: item.meta?.title || item.url,
        excerpt: item.excerpt || ''
      }));
    } else {
      const lower = q.toLowerCase();
      results.value = keywords
        .filter(
          (k) =>
            k.keyword.toLowerCase().includes(lower) ||
            k.category.toLowerCase().includes(lower) ||
            k.relatedKeywords.some((rk) => rk.toLowerCase().includes(lower))
        )
        .slice(0, 12)
        .map((k) => ({
          url: k.targetUrl,
          title: `${k.keyword}（${k.category}）`,
          excerpt: `相关话题：${k.relatedKeywords.join('、')}`
        }));
    }
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      await nextTick();
      inputEl.value?.focus();
    }
  }
);

watch(query, (val) => runSearch(val));
</script>

<template>
  <div v-if="open" class="hb-search-mask" @click.self="emit('close')">
    <div class="hb-search-box ta-search-modal" role="dialog" aria-modal="true" aria-label="站内搜索">
      <div class="hb-search-top">
        <input
          ref="inputEl"
          v-model="query"
          type="search"
          placeholder="搜索：光年梯、极连云、小火箭、IEPL、晚高峰、Clash Verge Rev..."
          class="hb-search-input"
        />
        <button type="button" class="hb-search-close" @click="emit('close')">关闭</button>
      </div>

      <div class="hb-search-body">
        <div v-if="!query.trim()" class="hb-search-suggest">
          <div class="hb-search-label">大家常搜</div>
          <div class="hb-search-tags">
            <button
              v-for="term in ['光年梯', '极连云', '快狸', '小火箭', 'Clash Verge Rev', 'IEPL', '原生IP', '晚高峰']"
              :key="term"
              type="button"
              class="hb-pill"
              @click="query = term"
            >
              {{ term }}
            </button>
          </div>
        </div>
        <div v-else-if="loading" class="hb-search-tip">正在搜索全站文章...</div>
        <div v-else-if="results.length === 0" class="hb-search-tip">没有找到包含「{{ query }}」的文章，换个词试试。</div>
        <ul v-else class="hb-search-list">
          <li v-for="item in results" :key="item.url">
            <a :href="item.url" @click="emit('close')">
              <strong>{{ item.title }}</strong>
              <p v-html="item.excerpt" />
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hb-search-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 76px 16px 24px;
}

.hb-search-box {
  width: 100%;
  max-width: 640px;
  max-height: 78vh;
  background: var(--bg-card);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.hb-search-top {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}

.hb-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.98rem;
  color: var(--text-main);
  background: transparent;
}

.hb-search-close {
  padding: 5px 10px;
  font-size: 0.8rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--bg-subtle);
  color: var(--text-muted);
  cursor: pointer;
}

.hb-search-body {
  padding: 14px 16px 18px;
  overflow-y: auto;
}

.hb-search-label {
  font-size: 0.8rem;
  color: var(--text-light);
  margin-bottom: 10px;
}

.hb-search-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hb-search-tags button {
  cursor: pointer;
}

.hb-search-tags button:hover {
  border-color: var(--brand-primary);
  color: var(--brand-primary);
}

.hb-search-tip {
  padding: 20px 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.hb-search-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hb-search-list a {
  display: block;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

.hb-search-list a:hover {
  background: var(--bg-subtle);
  border-color: var(--brand-primary);
}

.hb-search-list strong {
  display: block;
  font-size: 0.94rem;
  color: var(--text-main);
  margin-bottom: 3px;
}

.hb-search-list p {
  margin: 0;
  font-size: 0.83rem;
  color: var(--text-muted);
}
</style>
