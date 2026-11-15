<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import PianoRoll from '@/components/PianoRoll.vue'
import { secondsAtTick } from '@/utils/tempoMap'
import type { EventData } from '@/wasm/index'

const props = defineProps<{
  currentTick: number
  duration: number
  eventData: EventData | null
  isGenerated: boolean
  isGenerating: boolean
  /** Settings changed since the last generation: the next play composes anew. */
  isDirty: boolean
  isLoading: boolean
  isPaused: boolean
  isPlaying: boolean
  isRegenerating: boolean
  labels: {
    download: string
    pause: string
    play: string
    regenerate: string
    restart: string
    stop: string
  }
  playLabel: string
}>()

const emit = defineEmits<{
  download: []
  play: []
  regenerate: []
  restart: []
  seek: [targetTick: number]
  stop: []
}>()

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Elapsed / total time, e.g. "0:42 / 3:10". */
const timeLabel = computed(() => {
  const data = props.eventData
  if (!data) return ''
  return `${formatTime(secondsAtTick(props.currentTick, data))} / ${formatTime(secondsAtTick(data.total_ticks, data))}`
})

/** Re-keyed on every press so the ripple animation restarts. */
const pulseKey = ref(0)

function pressPlay() {
  pulseKey.value++
  emit('play')
}

/** Brief confirmation on the download button after a save. */
const downloaded = ref(false)
let downloadTimer: ReturnType<typeof setTimeout> | null = null

function pressDownload() {
  emit('download')
  downloaded.value = true
  if (downloadTimer) clearTimeout(downloadTimer)
  downloadTimer = setTimeout(() => {
    downloaded.value = false
  }, 1600)
}

onUnmounted(() => {
  if (downloadTimer) clearTimeout(downloadTimer)
})
</script>

<template>
  <div class="stage-shell" :class="{ 'stage-shell--playing': isPlaying }">
    <!-- Engraved plate border: a gilt hairline with concave corners, outside the roll -->
    <span class="stage-plate" aria-hidden="true"></span>
  <div class="bach-demo__stage" :class="{ 'bach-demo__stage--busy': isRegenerating }">

    <!-- Viewport — the piano roll lives here alone; nothing overlaps its notes -->
    <div class="stage-viewport">
      <PianoRoll
        :eventData="eventData"
        :currentTick="currentTick"
        :isPlaying="isPlaying"
        :duration="duration"
        @seek="$emit('seek', $event)"
      />

      <Transition name="overlay-fade">
        <div v-if="!isGenerated" class="stage-center" key="center">
          <button
            class="stage-play-btn stage-play-btn--lg"
            :class="{ 'stage-play-btn--loading': isLoading || isGenerating }"
            :disabled="isLoading || isGenerating"
            :aria-label="playLabel"
            aria-keyshortcuts="Space"
            @click="pressPlay"
          >
            <span v-if="pulseKey > 0" :key="pulseKey" class="stage-ripple" aria-hidden="true"></span>
            <svg class="stage-play-btn__tracery" viewBox="0 0 80 80" fill="none">
              <circle cx="40" cy="40" r="38" stroke="rgba(100,120,170,0.2)" stroke-width="0.5" />
              <circle cx="40" cy="40" r="35" stroke="rgba(100,120,170,0.12)" stroke-width="0.3" />
              <line v-for="n in 12" :key="n"
                x1="40" y1="40"
                :x2="40 + 38 * Math.cos((n * 30 - 90) * Math.PI / 180)"
                :y2="40 + 38 * Math.sin((n * 30 - 90) * Math.PI / 180)"
                stroke="rgba(100,120,170,0.1)" stroke-width="0.3" />
              <circle v-for="n in 4" :key="'t'+n"
                :cx="40 + 36.5 * Math.cos((n * 90 - 90) * Math.PI / 180)"
                :cy="40 + 36.5 * Math.sin((n * 90 - 90) * Math.PI / 180)"
                r="2" stroke="rgba(100,120,170,0.15)" stroke-width="0.4" fill="none" />
            </svg>
            <span v-if="isLoading || isGenerating" class="stage-play-btn__loader"></span>
            <svg v-else class="stage-play-btn__icon" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="7,3 21,12 7,21" />
            </svg>
          </button>
          <span class="stage-label">{{ playLabel }}</span>
        </div>
      </Transition>
    </div>

    <!-- Transport — docked below the viewport so it never hides the roll -->
    <Transition name="transport-rise">
      <div v-if="isGenerated" class="stage-transport" key="transport">
        <div class="transport-zone transport-zone--left">
          <button
            class="transport-btn transport-btn--ghost"
            :class="{ 'transport-btn--done': downloaded }"
            :title="labels.download"
            :aria-label="labels.download"
            @click="pressDownload"
          >
            <span class="icon-swap">
              <Transition name="icon-morph">
                <svg v-if="downloaded" key="done" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline class="check-draw" points="5 12.5 10 17.5 19 7" pathLength="1" />
                </svg>
                <svg v-else key="dl" class="download-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <g class="download-icon__arrow">
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </g>
                </svg>
              </Transition>
            </span>
            <span class="transport-btn__label">{{ labels.download }}</span>
          </button>
          <span class="transport-time">{{ timeLabel }}</span>
        </div>

        <div class="transport-zone transport-zone--center">
          <button
            class="transport-btn transport-btn--mini"
            :disabled="!isPlaying && !isPaused && currentTick === 0"
            :title="`${labels.restart} (Home)`"
            :aria-label="labels.restart"
            aria-keyshortcuts="Home"
            @click="$emit('restart')"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <rect x="5" y="4" width="3" height="16" rx="1" />
              <polygon points="21,4 21,20 10,12" />
            </svg>
          </button>

          <button
            class="transport-btn transport-btn--play"
            :class="{ 'transport-btn--active': isPlaying, 'transport-btn--dirty': isDirty && !isPlaying }"
            :title="`${isPlaying ? labels.pause : labels.play} (Space)`"
            :aria-label="isPlaying ? labels.pause : labels.play"
            aria-keyshortcuts="Space"
            @click="pressPlay"
          >
            <span v-if="pulseKey > 0" :key="pulseKey" class="stage-ripple" aria-hidden="true"></span>
            <span class="icon-swap">
              <Transition name="icon-morph">
                <svg v-if="!isPlaying" key="play" class="icon-play" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="8,4 20,12 8,20" />
                </svg>
                <svg v-else key="pause" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4.5" height="16" rx="1" />
                  <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
                </svg>
              </Transition>
            </span>
          </button>

          <button
            class="transport-btn transport-btn--mini"
            :disabled="!isPlaying && !isPaused"
            :title="labels.stop"
            :aria-label="labels.stop"
            @click="$emit('stop')"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <rect x="5" y="5" width="14" height="14" rx="2" />
            </svg>
          </button>
        </div>

        <div class="transport-zone transport-zone--right">
          <button
            class="transport-btn transport-btn--ghost transport-btn--regen"
            :class="{ 'transport-btn--spinning': isRegenerating }"
            :disabled="isGenerating || isRegenerating"
            :title="labels.regenerate"
            :aria-label="labels.regenerate"
            @click="$emit('regenerate')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21.5 2v6h-6" />
              <path d="M2.5 22v-6h6" />
              <path d="M2.7 15.3a9 9 0 0 0 15.8 2.9l3-3" />
              <path d="M21.3 8.7a9 9 0 0 0-15.8-2.9l-3 3" />
            </svg>
            <span class="transport-btn__label">{{ labels.regenerate }}</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
  </div>
</template>

<style scoped>
.bach-demo__stage {
  position: relative;
  width: 100%;
  /* Fixed per viewport, never per state: the roll must not resize when the transport docks in */
  height: clamp(320px, 44vh, 420px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(58, 91, 160, 0.18);
  border-radius: 10px;
  overflow: hidden;
  box-shadow:
    0 0 0 1px rgba(10, 10, 14, 0.5),
    0 4px 24px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(58, 91, 160, 0.1),
    0 0 40px rgba(58, 91, 160, 0.04),
    0 0 60px rgba(155, 35, 53, 0.02);
  transition: border-color 0.4s ease, box-shadow 0.4s ease;
}

.bach-demo__stage:hover {
  border-color: rgba(58, 91, 160, 0.28);
  box-shadow:
    0 0 0 1px rgba(10, 10, 14, 0.5),
    0 4px 24px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(58, 91, 160, 0.12),
    0 0 50px rgba(58, 91, 160, 0.06),
    0 0 80px rgba(155, 35, 53, 0.03);
}

.stage-viewport {
  position: relative;
  flex: 1;
  min-height: 0;
}

.stage-center {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  background: rgba(7, 8, 13, 0.15);
  backdrop-filter: blur(0.5px);
}

.stage-play-btn {
  position: relative;
  border-radius: 50%;
  border: 1.5px solid rgba(100, 120, 170, 0.3);
  background: rgba(7, 8, 13, 0.7);
  color: #A0B0D0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  padding: 0;
}

.stage-play-btn--lg {
  width: 64px;
  height: 64px;
  animation: breathe-glow 5s ease-in-out infinite;
}

/* Hover — the cold stone button catches candlelight */
.stage-play-btn--lg:hover:not(:disabled) {
  border-color: rgba(212, 166, 62, 0.5);
  background: rgba(12, 10, 7, 0.85);
  color: #D4B86A;
  transform: scale(1.06);
  animation: none;
  box-shadow:
    0 0 30px rgba(212, 166, 62, 0.2),
    0 0 60px rgba(212, 166, 62, 0.08),
    0 0 90px rgba(155, 35, 53, 0.05);
}

.stage-play-btn--lg:hover:not(:disabled) .stage-play-btn__tracery {
  opacity: 1;
  transform: rotate(15deg);
}

.stage-play-btn--lg:active:not(:disabled) {
  transform: scale(0.96);
}

.stage-play-btn--lg:disabled {
  cursor: not-allowed;
  opacity: 0.7;
  animation: breathe-glow-loading 2.5s ease-in-out infinite;
}

.stage-play-btn__tracery {
  position: absolute;
  inset: -12px;
  width: calc(100% + 24px);
  height: calc(100% + 24px);
  pointer-events: none;
  opacity: 0.7;
  animation: breathe-tracery 5s ease-in-out infinite;
  transition: transform 1.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
}

@keyframes breathe-tracery {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 0.9; }
}

@keyframes breathe-glow {
  0%, 100% {
    box-shadow:
      0 0 20px rgba(58, 91, 160, 0.15),
      0 0 40px rgba(155, 35, 53, 0.06),
      0 0 60px rgba(195, 155, 55, 0.04);
  }
  50% {
    box-shadow:
      0 0 30px rgba(58, 91, 160, 0.28),
      0 0 55px rgba(155, 35, 53, 0.12),
      0 0 80px rgba(195, 155, 55, 0.07);
  }
}

@keyframes breathe-glow-loading {
  0%, 100% {
    box-shadow: 0 0 12px rgba(58, 91, 160, 0.08);
    border-color: rgba(100, 120, 170, 0.2);
  }
  50% {
    box-shadow: 0 0 20px rgba(58, 91, 160, 0.15);
    border-color: rgba(100, 120, 170, 0.4);
  }
}

.stage-play-btn__icon {
  width: 22px;
  height: 22px;
  margin-left: 2px;
}

.stage-play-btn__loader {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(100, 120, 170, 0.12);
  border-top-color: #8090B0;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.stage-label {
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: rgba(228, 224, 218, 0.45);
  transition: color 0.4s ease;
}

.stage-center:hover .stage-label {
  color: rgba(212, 184, 106, 0.75);
}

/* ── Transport bar — docked beneath the roll ──────────────────────────────── */

.stage-transport {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.85rem;
  height: 54px;
  background:
    linear-gradient(180deg, rgba(11, 13, 20, 0.5) 0%, rgba(7, 8, 13, 0.96) 100%);
  border-top: 1px solid rgba(58, 91, 160, 0.2);
  box-shadow:
    inset 0 1px 0 rgba(58, 91, 160, 0.08),
    0 -6px 18px rgba(0, 0, 0, 0.25);
}

.transport-zone {
  display: flex;
  align-items: center;
}

.transport-zone--left { justify-content: flex-start; }
.transport-zone--center { justify-content: center; gap: 0.35rem; }
.transport-zone--right { justify-content: flex-end; }

.transport-btn {
  position: relative;
  border: none;
  background: transparent;
  color: rgba(228, 224, 218, 0.55);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
  transition: color 0.2s ease, background 0.2s ease, transform 0.15s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  outline: none;
}

.transport-btn:active:not(:disabled) {
  transform: scale(0.9);
}

.transport-btn:disabled {
  opacity: 0.28;
  cursor: not-allowed;
}

/* Mini transport controls — restart, stop (cold steel chrome) */
.transport-btn--mini {
  width: 36px;
  height: 36px;
  color: rgba(160, 176, 208, 0.7);
}

.transport-btn--mini svg {
  width: 15px;
  height: 15px;
}

.transport-btn--mini:hover:not(:disabled) {
  color: #B0C0E0;
  background: rgba(58, 91, 160, 0.14);
}

/* Primary play/pause — larger, warms to gold when active (candlelight) */
.transport-btn--play {
  width: 46px;
  height: 46px;
  color: #A8B6D6;
  border: 1.5px solid rgba(100, 120, 170, 0.32);
  background: rgba(7, 8, 13, 0.6);
}

.transport-btn--play svg {
  width: 19px;
  height: 19px;
}

.transport-btn--play svg polygon {
  transform: translateX(1px);
}

.transport-btn--play:hover:not(:disabled) {
  color: #D4B86A;
  border-color: rgba(212, 166, 62, 0.45);
  background: rgba(12, 10, 7, 0.7);
  box-shadow: 0 0 18px rgba(212, 166, 62, 0.16);
}

.transport-btn--play.transport-btn--active {
  color: #E0C478;
  border-color: rgba(212, 166, 62, 0.5);
  background: rgba(14, 11, 7, 0.7);
  box-shadow:
    0 0 16px rgba(212, 166, 62, 0.18),
    0 0 32px rgba(155, 35, 53, 0.06);
}

/* Ghost actions — download, regenerate (label + icon pill) */
.transport-btn--ghost {
  gap: 0.4rem;
  height: 34px;
  padding: 0 0.7rem;
  border-radius: 18px;
  border: 1px solid rgba(100, 120, 170, 0.16);
  color: rgba(228, 224, 218, 0.5);
}

.transport-btn--ghost svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.transport-btn__label {
  font-family: 'DM Sans', system-ui, sans-serif;
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
}

.transport-btn--ghost:hover:not(:disabled) {
  color: #A0B0D0;
  border-color: rgba(100, 120, 170, 0.38);
  background: rgba(58, 91, 160, 0.1);
}

.transport-btn--regen.transport-btn--spinning svg {
  animation: spin 0.8s linear infinite;
}

/* ── Engraved plate border ────────────────────────────────────────────────── */

.stage-shell {
  position: relative;
  width: 100%;
}

.stage-plate {
  position: absolute;
  inset: -7px;
  pointer-events: none;
  border: 12px solid transparent;
  border-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' fill='none'%3E%3Cpath d='M8.5 .5H27.5A8 8 0 0 0 35.5 8.5V27.5A8 8 0 0 0 27.5 35.5H8.5A8 8 0 0 0 .5 27.5V8.5A8 8 0 0 0 8.5 .5Z' stroke='%23D4A63E'/%3E%3Cg fill='%23D4A63E'%3E%3Ccircle cx='2.6' cy='2.6' r='1.1'/%3E%3Ccircle cx='33.4' cy='2.6' r='1.1'/%3E%3Ccircle cx='2.6' cy='33.4' r='1.1'/%3E%3Ccircle cx='33.4' cy='33.4' r='1.1'/%3E%3C/g%3E%3C/svg%3E") 12;
  opacity: 0.32;
  transition: opacity 0.8s ease, filter 0.8s ease;
}

/* Playing — the plate catches candlelight */
.stage-shell--playing .stage-plate {
  opacity: 0.8;
  filter: drop-shadow(0 0 4px rgba(212, 166, 62, 0.35));
}

/* Regenerating — a slow light sweep across the roll while the engine composes */
.bach-demo__stage--busy .stage-viewport::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(100deg, transparent 30%, rgba(212, 166, 62, 0.07) 50%, transparent 70%);
  background-size: 250% 100%;
  animation: busy-sweep 1.1s ease-in-out infinite;
}

@keyframes busy-sweep {
  from { background-position: 120% 0; }
  to { background-position: -20% 0; }
}

/* Composing — the rose tracery turns slowly around the loader */
.stage-play-btn--loading .stage-play-btn__tracery {
  animation: spin 9s linear infinite;
  opacity: 0.9;
}

/* ── Press ripple ─────────────────────────────────────────────────────────── */

.stage-ripple {
  position: absolute;
  inset: -1px;
  border-radius: 50%;
  border: 1px solid rgba(224, 196, 120, 0.7);
  pointer-events: none;
  animation: ripple-out 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes ripple-out {
  from { transform: scale(1); opacity: 0.9; }
  to { transform: scale(1.7); opacity: 0; }
}

/* ── Icon morphs ──────────────────────────────────────────────────────────── */

.icon-swap {
  position: relative;
  display: inline-grid;
  place-items: center;
}

.icon-swap > svg {
  grid-area: 1 / 1;
}

.icon-morph-enter-active,
.icon-morph-leave-active {
  transition: opacity 0.18s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.icon-morph-enter-from {
  opacity: 0;
  transform: scale(0.5) rotate(-45deg);
}

.icon-morph-leave-to {
  opacity: 0;
  transform: scale(0.5) rotate(45deg);
}

.download-icon__arrow {
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.transport-btn--ghost:hover:not(:disabled) .download-icon__arrow {
  transform: translateY(2px);
}

.transport-btn--done,
.transport-btn--done:hover:not(:disabled) {
  color: #D4B86A;
  border-color: rgba(212, 166, 62, 0.4);
}

.check-draw {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: check-draw 0.35s 0.08s ease-out forwards;
}

@keyframes check-draw {
  to { stroke-dashoffset: 0; }
}

.transport-btn--regen:hover:not(:disabled) svg {
  transform: rotate(60deg);
}

.transport-btn--regen svg {
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Settings changed — the play button breathes until the next take is composed */
.transport-btn--dirty {
  animation: dirty-breathe 2.4s ease-in-out infinite;
}

@keyframes dirty-breathe {
  0%, 100% { border-color: rgba(100, 120, 170, 0.32); box-shadow: 0 0 0 rgba(212, 166, 62, 0); }
  50% { border-color: rgba(212, 166, 62, 0.55); box-shadow: 0 0 16px rgba(212, 166, 62, 0.2); }
}

/* ── Time readout ─────────────────────────────────────────────────────────── */

.transport-time {
  margin-left: 0.8rem;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.64rem;
  letter-spacing: 0.04em;
  color: rgba(160, 176, 208, 0.6);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

/* ── Keyboard focus ───────────────────────────────────────────────────────── */

.stage-play-btn:focus-visible,
.transport-btn:focus-visible {
  outline: 1.5px solid rgba(224, 196, 120, 0.8);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .stage-play-btn--lg,
  .stage-play-btn__tracery,
  .transport-btn--dirty,
  .stage-ripple,
  .bach-demo__stage--busy .stage-viewport::after {
    animation: none;
  }
}

/* ── Transitions ──────────────────────────────────────────────────────────── */

.overlay-fade-enter-active {
  transition: opacity 0.4s ease 0.15s;
}

.overlay-fade-leave-active {
  transition: opacity 0.25s ease;
}

.overlay-fade-enter-from,
.overlay-fade-leave-to {
  opacity: 0;
}

.transport-rise-enter-active {
  transition: opacity 0.45s ease 0.1s, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.1s;
}

.transport-rise-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.transport-rise-enter-from,
.transport-rise-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@media (max-width: 768px) {
  .bach-demo__stage {
    height: clamp(280px, 40vh, 340px);
  }

  .stage-play-btn--lg {
    width: 56px;
    height: 56px;
  }

  .stage-play-btn__icon {
    width: 18px;
    height: 18px;
  }

  .stage-transport {
    height: 50px;
    padding: 0 0.5rem;
    gap: 0.25rem;
  }

  .transport-btn--play {
    width: 42px;
    height: 42px;
  }

  .transport-btn--play svg {
    width: 17px;
    height: 17px;
  }

  .transport-btn--mini {
    width: 34px;
    height: 34px;
  }

  /* Collapse ghost buttons to icon-only on narrow screens to save room */
  .transport-btn--ghost {
    padding: 0;
    width: 34px;
    height: 34px;
    border-radius: 50%;
  }

  .transport-btn__label,
  .transport-time {
    display: none;
  }
}
</style>
