<template>
  <div class="poem-recitation">
    <audio
      ref="audio"
      :src="src"
      preload="auto"
      @play="state = 'playing'"
      @pause="markPaused"
      @ended="state = 'ended'"
      @error="state = 'error'"
    ></audio>
    <button type="button" class="recitation-button" @click="togglePlayback">
      <span
        class="recitation-icon"
        :class="{ 'recitation-icon-pause': state === 'playing' }"
        aria-hidden="true"
      ></span>
      {{ labels[state] }}
    </button>
    <p v-if="state === 'error'" class="recitation-error" role="status">音频暂时无法播放</p>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
  src: { type: String, required: true },
})

const audio = ref(null)
const state = ref('ready')
const labels = {
  ready: '听诗',
  playing: '暂停朗读',
  paused: '继续朗读',
  ended: '重听',
  error: '重试朗读',
}

async function play() {
  const player = audio.value
  try {
    if (player.error) player.load()
    await player.play()
  } catch (error) {
    if (audio.value !== player || error.name === 'AbortError') return
    // Keep a clickable control when the browser requires a user gesture.
    state.value = error.name === 'NotAllowedError' ? 'ready' : 'error'
  }
}

function markPaused() {
  // A failed load can emit pause after error, so retain the retry state.
  if (state.value === 'playing') state.value = 'paused'
}

function togglePlayback() {
  if (state.value === 'playing') {
    audio.value.pause()
    return
  }
  play()
}

onMounted(play)
// A different poem gets its own element so the previous track cannot carry over.
onBeforeUnmount(() => audio.value.pause())
</script>

<style scoped>
.poem-recitation {
  display: grid;
  justify-items: center;
  gap: 8px;
}

.recitation-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 124px;
  min-height: 44px;
  padding: 8px 18px;
  border: 1px solid rgba(226, 200, 155, 0.52);
  border-radius: 24px;
  background: rgba(21, 18, 15, 0.75);
  color: #f2dfbc;
  font: inherit;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
}

.recitation-button:hover {
  border-color: #e2c89b;
}

.recitation-button:focus-visible {
  outline: 2px solid #e2c89b;
  outline-offset: 4px;
}

.recitation-icon {
  width: 10px;
  height: 10px;
  background: currentColor;
  clip-path: polygon(0 0, 100% 50%, 0 100%);
}

.recitation-icon-pause {
  background: linear-gradient(to right, currentColor 30%, transparent 30% 70%, currentColor 70%);
  clip-path: none;
}

.recitation-error {
  margin: 0;
  color: #f2dfbc;
  font-size: 13px;
}
</style>
