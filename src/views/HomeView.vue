<template>
  <div class="home">

    <!-- 顶部导航：brand + 极简搜索 -->
    <nav class="top">
      <RouterLink to="/" class="brand">
        <span class="seal">詩</span>
        <div>
          <div class="brand-name">诗词天地</div>
          <div class="brand-en">CLASSICAL POETRY</div>
        </div>
      </RouterLink>
      <label class="search-box">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7"></circle>
          <line x1="16.2" y1="16.2" x2="21" y2="21"></line>
        </svg>
        <input
          v-model="query"
          type="text"
          placeholder="搜 索 诗 词、诗 人"
          @focus="scrollToPoems"
        />
      </label>
    </nav>

    <!-- Hero -->
    <section class="hero">
      <div class="hero-left">
        <span class="hero-label">诗 词 天 地 · 卷 一</span>
        <h1 class="hero-title">山川入卷<br/>明月入怀</h1>
        <p class="hero-subtitle">
          千年诗词，皆为人心所留。<br/>
          让我们在墨色与月光之间，<br/>
          重读那些被风吹过、被雨打过的句子。
        </p>
        <div class="hero-cta">
          <RouterLink :to="`/poem/${slides[current].id}`" class="btn-primary">开 始 品 读</RouterLink>
        </div>
      </div>

      <!-- 3 首诗轮播 -->
      <div class="hero-right">
        <div class="carousel" @mouseenter="stopAuto" @mouseleave="startAuto">
          <RouterLink
            v-for="(slide, idx) in slides"
            :key="slide.id"
            :to="`/poem/${slide.id}`"
            class="scroll"
            :class="{ active: current === idx }"
          >
            <p class="vline">{{ slide.line1 }}</p>
            <p class="vline dim">{{ slide.line2 }}</p>
            <div class="seal-corner"><span class="seal">{{ slide.seal }}</span></div>
          </RouterLink>
        </div>
        <div class="carousel-meta">
          <span class="title">{{ slides[current].title }}</span>
          <div class="dots">
            <button
              v-for="(_, idx) in slides"
              :key="idx"
              class="dot"
              :class="{ active: current === idx }"
              :aria-label="`第 ${idx + 1} 首`"
              @click="setSlide(idx)"
            ></button>
          </div>
        </div>
      </div>
    </section>

    <!-- 精选诗词 -->
    <section class="poems-section" ref="poemsSection">
      <div class="section-head">
        <h2 class="section-title-cn">精 选 诗 词</h2>
        <div class="section-title-en">FEATURED POEMS</div>
      </div>

      <!-- 分类 tab（保留原 SearchBar 的 4 个分类） -->
      <div class="filter-row">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          class="filter"
          :class="{ active: activeCategory === tab.value }"
          @click="activeCategory = tab.value"
        >{{ tab.label }}</button>
      </div>

      <div v-if="filteredPoems.length > 0" class="poems">
        <RouterLink
          v-for="(poem, idx) in filteredPoems"
          :key="poem.id"
          :to="`/poem/${poem.id}`"
          class="pcard"
        >
          <span class="pcard-num">N° {{ String(idx + 1).padStart(3, '0') }}</span>
          <h3 class="pcard-title">{{ poem.title }}</h3>
          <p class="pcard-author">{{ poem.dynasty }} · {{ poem.author }}</p>
          <p class="pcard-line">{{ poem.lines[0] }}</p>
        </RouterLink>

        <!-- 每日一诗（仅在「全部」分类下显示，作为最后一格入口） -->
        <a
          v-if="activeCategory === 'all' && !query.trim()"
          class="pcard daily"
          href="javascript:void(0)"
          @click="goRandom"
        >
          <span class="seal lg">阅</span>
          <p>每 日 一 诗 →</p>
        </a>
      </div>

      <p v-else class="no-results">暂无结果，换个关键词试试？</p>
    </section>

    <!-- Footer -->
    <footer>
      <RouterLink to="/" class="brand">
        <span class="seal">詩</span>
        <div>
          <div class="brand-name">诗词天地</div>
          <div class="brand-en">CLASSICAL POETRY</div>
        </div>
      </RouterLink>
      <p class="foot-text">山 川 入 卷 · 明 月 入 怀</p>
    </footer>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import poems from '../data/poems.json'

const router = useRouter()

// ===== 搜索 / 筛选 状态（与原 SearchBar 行为一致） =====
const query = ref('')
const activeCategory = ref('all')

const tabs = [
  { label: '全部', value: 'all' },
  { label: '唐诗', value: 'tang' },
  { label: '宋词', value: 'song' },
  { label: '现代诗', value: 'modern' },
]

const filteredPoems = computed(() => {
  let result = poems

  if (activeCategory.value === 'tang') {
    result = result.filter(p => p.dynasty === '唐')
  } else if (activeCategory.value === 'song') {
    result = result.filter(p => p.dynasty === '宋')
  } else if (activeCategory.value === 'modern') {
    result = result.filter(p => p.type === 'modern')
  }

  if (query.value.trim()) {
    const q = query.value.trim()
    result = result.filter(p =>
      p.title.includes(q) ||
      p.author.includes(q) ||
      p.lines.some(l => l.includes(q))
    )
  }

  return result
})

// ===== Hero 轮播 =====
// 三首诗对应数据源里的 id，让点击卡片直接进诗词详情页
const slides = [
  {
    id: 'jingye-si',
    title: '静夜思 · 李白',
    line1: '床前明月光，疑是地上霜。',
    line2: '举头望明月，低头思故乡。',
    seal: '白',
  },
  {
    id: 'zao-fa-baidi-cheng',
    title: '早发白帝城 · 李白',
    line1: '朝辞白帝彩云间，千里江陵一日还。',
    line2: '两岸猿声啼不住，轻舟已过万重山。',
    seal: '白',
  },
  {
    id: 'shan-xing',
    title: '山行 · 杜牧',
    line1: '远上寒山石径斜，白云深处有人家。',
    line2: '停车坐爱枫林晚，霜叶红于二月花。',
    seal: '牧',
  },
]

const current = ref(0)
let timer = null

function next() {
  current.value = (current.value + 1) % slides.length
}
function setSlide(idx) {
  current.value = idx
  startAuto()  // 用户手动切换后，重置自动播放计时
}
function startAuto() {
  stopAuto()
  timer = setInterval(next, 3000)
}
function stopAuto() {
  if (timer) { clearInterval(timer); timer = null }
}

onMounted(startAuto)
onUnmounted(stopAuto)

// ===== 每日一诗 =====
// 从当前筛选结果中随机抽取一首跳转
function goRandom() {
  const pool = filteredPoems.value.length ? filteredPoems.value : poems
  const random = pool[Math.floor(Math.random() * pool.length)]
  router.push(`/poem/${random.id}`)
}

// ===== 滚动到诗词区 =====
const poemsSection = ref(null)
function scrollToPoems() {
  poemsSection.value?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<style scoped>
/* ===== 主题变量 ===== */
.home {
  --paper: #f5f2ea;
  --paper-deep: #ede8db;
  --ink: #1a1815;
  --ink-soft: #4a463e;
  --ink-mute: #8b8475;
  --vermilion: #a93f3f;
  --gold: #b89968;
  --divider: #d9d2c1;

  min-height: 100vh;
  background: var(--paper);
  color: var(--ink);
  font-family: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
  line-height: 1.7;
}

/* ===== 朱砂印章 ===== */
.seal {
  font-family: 'Ma Shan Zheng', 'Noto Serif SC', serif;
  display: inline-flex; align-items: center; justify-content: center;
  width: 36px; height: 36px;
  background: var(--vermilion); color: #fff;
  font-size: 14px;
  transform: rotate(-3deg);
  box-shadow: 0 2px 0 rgba(0,0,0,.05);
}
.seal.lg { width: 64px; height: 64px; font-size: 26px; }

/* ===== 顶部导航 ===== */
nav.top {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100;
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 48px;
  background: rgba(245,242,234,.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--divider);
}
.brand { display: flex; align-items: center; gap: 14px; text-decoration: none; }
.brand-name {
  font-size: 22px; letter-spacing: 8px; color: var(--ink); font-weight: 500;
}
.brand-en {
  font-size: 10px; letter-spacing: 4px; color: var(--ink-mute); margin-top: 4px;
  font-family: 'Times New Roman', serif;
}

.search-box {
  display: flex; align-items: center; gap: 10px;
  border-bottom: 1px solid var(--ink-mute);
  padding: 6px 4px;
  transition: border-color .2s;
  min-width: 200px;
}
.search-box:hover, .search-box:focus-within { border-color: var(--ink); }
.search-box input {
  border: none; outline: none; background: transparent;
  font-family: inherit;
  font-size: 13px; letter-spacing: 3px;
  color: var(--ink);
  width: 100%;
}
.search-box input::placeholder { color: var(--ink-mute); letter-spacing: 4px; }
.search-box svg {
  flex-shrink: 0;
  width: 16px; height: 16px;
  stroke: var(--ink-soft);
  fill: none; stroke-width: 1.6;
  stroke-linecap: round; stroke-linejoin: round;
}

/* ===== Hero ===== */
.hero {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  padding: 0 80px;
  position: relative;
  overflow: hidden;
}
.hero::before {
  content: '';
  position: absolute; inset: 0;
  background:
    radial-gradient(ellipse at 80% 30%, rgba(184,153,104,.08), transparent 60%),
    radial-gradient(ellipse at 20% 70%, rgba(169,63,63,.04), transparent 50%);
  pointer-events: none;
}
.hero-left { position: relative; z-index: 2; padding-top: 40px; }
.hero-label {
  display: inline-block;
  font-size: 12px; letter-spacing: 6px;
  color: var(--ink-mute);
  padding-bottom: 12px;
  border-bottom: 1px solid var(--ink);
  margin-bottom: 32px;
}
.hero-title {
  font-size: 64px; line-height: 1.2; letter-spacing: 8px;
  color: var(--ink); font-weight: 500;
  margin-bottom: 24px;
}
.hero-subtitle {
  font-size: 16px; letter-spacing: 4px;
  color: var(--ink-soft);
  margin-bottom: 48px;
  line-height: 2;
  max-width: 420px;
}
.hero-cta { display: flex; gap: 20px; align-items: center; }
.btn-primary {
  padding: 14px 36px;
  background: var(--ink); color: var(--paper);
  border: none; cursor: pointer;
  font-family: inherit; font-size: 14px; line-height: normal; letter-spacing: 4px;
  text-decoration: none;
  transition: background .2s;
}
.btn-primary:hover { background: var(--vermilion); }

/* ===== 卷轴轮播 ===== */
.hero-right {
  position: relative; z-index: 2;
  display: flex; flex-direction: column;
  justify-content: center; align-items: center;
  height: 100%;
  gap: 24px;
}
.carousel {
  position: relative;
  width: 320px;
  height: 520px;
}
.scroll {
  position: absolute;
  inset: 0;
  padding: 60px 50px;
  background: linear-gradient(180deg, #faf6ea 0%, #f0e9d5 100%);
  box-shadow:
    0 0 0 1px rgba(0,0,0,.04),
    0 20px 60px rgba(50,40,20,.12),
    inset 0 0 60px rgba(184,153,104,.08);
  display: flex;
  flex-direction: row-reverse;
  gap: 24px;
  border-radius: 2px;
  opacity: 0;
  transition: opacity .6s ease;
  pointer-events: none;
  text-decoration: none;
  color: inherit;
}
.scroll.active { opacity: 1; pointer-events: auto; }
.scroll::before, .scroll::after {
  content: '';
  position: absolute;
  top: -8px; bottom: -8px;
  width: 14px;
  background: linear-gradient(180deg, #6b5840 0%, #3d2f1f 50%, #6b5840 100%);
  border-radius: 2px;
}
.scroll::before { left: -14px; }
.scroll::after { right: -14px; }
.vline {
  writing-mode: vertical-rl;
  font-size: 30px; letter-spacing: 16px;
  color: var(--ink); font-weight: 400;
  line-height: 1.5;
  margin: 0;
}
.vline.dim { font-size: 16px; color: var(--ink-mute); letter-spacing: 8px; padding-top: 16px; }
.seal-corner { position: absolute; bottom: 40px; left: 40px; }

.carousel-meta {
  display: flex; align-items: center; justify-content: center;
  gap: 24px;
  color: var(--ink-mute);
  font-size: 12px; letter-spacing: 4px;
}
.carousel-meta .title {
  color: var(--ink-soft);
  min-width: 140px;
  text-align: center;
}
.dots { display: flex; gap: 10px; }
.dot {
  width: 24px; height: 1.5px;
  background: var(--divider);
  border: none;
  cursor: pointer;
  padding: 0;
  transition: background .25s, width .25s;
}
.dot.active {
  background: var(--vermilion);
  width: 40px;
}

/* ===== 精选诗词 ===== */
.poems-section { padding: 100px 80px; }
.section-head {
  margin-bottom: 32px;
  border-bottom: 1px solid var(--ink);
  padding-bottom: 20px;
}
.section-title-cn {
  font-size: 36px; letter-spacing: 12px; color: var(--ink); font-weight: 500;
  margin: 0;
}
.section-title-en {
  font-size: 11px; letter-spacing: 4px; color: var(--ink-mute);
  font-family: 'Times New Roman', serif;
  margin-top: 6px;
}

.filter-row {
  display: flex; gap: 0;
  margin-bottom: 40px;
  border-bottom: 1px solid var(--divider);
}
.filter {
  padding: 14px 28px;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 6px;
  color: var(--ink-mute);
  cursor: pointer;
  position: relative;
  transition: color .2s;
}
.filter:hover { color: var(--ink); }
.filter.active { color: var(--vermilion); }
.filter.active::after {
  content: '';
  position: absolute;
  bottom: -1px; left: 24px; right: 24px;
  height: 2px;
  background: var(--vermilion);
}

.poems {
  display: grid; grid-template-columns: repeat(3, 1fr);
  /* 每张卡片自己一圈封口，卡片间留 gap 分隔；空格子完全无线 */
  gap: 16px;
}
.pcard {
  background: var(--paper);
  padding: 36px 32px;
  cursor: pointer;
  transition: background .25s, border-color .25s;
  display: flex; flex-direction: column;
  min-height: 240px;
  text-decoration: none; color: inherit;
  border: 1px solid var(--divider);
}
.pcard:hover {
  border-color: var(--ink-mute);
}
.pcard:hover { background: var(--paper-deep); }
.pcard-num {
  font-size: 11px; letter-spacing: 3px; color: var(--ink-mute);
  font-family: 'Times New Roman', serif;
  margin-bottom: 20px;
}
.pcard-title {
  font-size: 22px; letter-spacing: 6px; color: var(--ink);
  font-weight: 500;
  margin: 0 0 6px;
}
.pcard-author {
  font-size: 11px; letter-spacing: 3px; color: var(--ink-mute);
  margin: 0 0 auto;
}
.pcard-line {
  font-size: 15px; letter-spacing: 4px; color: var(--ink-soft);
  margin: 24px 0 0;
  line-height: 1.9;
  padding-top: 20px;
  border-top: 1px dashed var(--divider);
}
/* 每日一诗 卡片 — 简洁居中款 */
.pcard.daily {
  background: var(--paper-deep);
  justify-content: center; align-items: center; text-align: center;
}
.pcard.daily p {
  margin: 24px 0 0;
  font-size: 13px; letter-spacing: 4px;
  color: var(--ink-soft);
}

.no-results {
  text-align: center;
  color: var(--ink-mute);
  font-size: 14px;
  padding: 64px 0;
  letter-spacing: 4px;
}

/* ===== Footer ===== */
footer {
  padding: 60px 80px;
  background: var(--ink);
  color: var(--paper);
  display: flex; justify-content: space-between; align-items: center;
}
footer .brand-name { color: var(--paper); }
footer .brand-en { color: rgba(245,242,234,.5); }
.foot-text {
  font-size: 12px; letter-spacing: 3px;
  color: rgba(245,242,234,.6);
  margin: 0;
}

/* ===== 响应式 ===== */
@media (max-width: 1024px) {
  .hero { grid-template-columns: 1fr; padding: 110px 40px 40px; }
  .hero-right { margin-top: 40px; }
  .carousel { width: 280px; height: 460px; }
  .poems-section { padding: 60px 24px; }
  .poems { grid-template-columns: repeat(2, 1fr); }
  nav.top { padding: 14px 24px; flex-direction: column; gap: 12px; align-items: stretch; }
  .search-box { min-width: auto; }
  .hero-title { font-size: 44px; }
  footer { padding: 40px 24px; flex-direction: column; gap: 20px; text-align: center; }
  .filter-row { overflow-x: auto; }
  .filter { padding: 12px 18px; font-size: 13px; letter-spacing: 4px; flex-shrink: 0; }
}
</style>
