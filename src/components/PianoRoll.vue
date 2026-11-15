<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { barBeatAtTick, totalBars } from '@/utils/tempoMap'
import type { EventData, NoteEvent } from '@/wasm/index'
import { createCanvasCache, ensureCanvasSize } from './piano-roll/canvas'
import {
  MINIMAP_HEIGHT,
  MINIMAP_TEXTURE_HEIGHT,
  PIANO_KEY_WIDTH,
  REVEAL_MS,
  SEMITONE_PADDING,
} from './piano-roll/constants'
import { drawIdleTracery, drawRevealFront, drawWaveOverlay } from './piano-roll/decorations'
import { buildMinimapTexture, drawMinimap } from './piano-roll/minimap'
import { collectAllNotes, getVisibleTickRange, pitchRange } from './piano-roll/notes'
import {
  clearBackground,
  createProjection,
  drawBackgroundLanes,
  drawBarGrid,
  drawHoverLine,
  drawNotes,
  drawPianoKeys,
  drawPlayhead,
  type Projection,
  type SceneLayout,
  soundingPitches,
} from './piano-roll/scene'

const props = defineProps<{
  eventData: EventData | null
  currentTick: number
  isPlaying: boolean
  duration: number
}>()

const emit = defineEmits<{
  seek: [tick: number]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const minimapRef = ref<HTMLCanvasElement | null>(null)
let resizeObserver: ResizeObserver | null = null
let playRafId: number | null = null
let idleRafId: number | null = null
let pausedRafId: number | null = null

// Cached canvas dimensions to avoid unnecessary buffer resets (one per canvas).
const mainCache = createCanvasCache()
const mmCache = createCanvasCache()

/** Last playback tick — preserved when playback stops to keep the scrolled view */
let lastPlayTick = 0

/** Pre-computed minimap note density texture (regenerated on eventData change) */
let minimapTexture: OffscreenCanvas | null = null

/** Flattened notes and padded pitch range, rebuilt once per piece rather than per frame. */
let pieceNotes: NoteEvent[] = []
let piecePitch = { minPitch: 0, maxPitch: 0 }

/** Tick under an in-progress minimap drag; the view previews it, audio seeks on release. */
let scrubTick: number | null = null
/** Hover positions (ticks) for the minimap and main-roll guide lines. */
let minimapHoverTick: number | null = null
let mainHoverTick: number | null = null

/** When the current piece arrived, for the left-to-right "ink" reveal. */
let revealStart = 0
let reduceMotion = false

/** Layout and projection of the last main-roll frame, for pointer → tick mapping. */
let lastFrame: { layout: SceneLayout; proj: Projection } | null = null

/** Reference tick that drives the windowed view: scrub preview, live tick, or paused tick. */
function currentRefTick(): number {
  if (scrubTick !== null) return scrubTick
  return props.isPlaying ? props.currentTick : lastPlayTick
}

function barLabel(eventData: EventData, refTick: number): string {
  const totalTicks = eventData.total_ticks || 1
  const currentBar = refTick > 0 ? barBeatAtTick(refTick, eventData).bar : 1
  return `${currentBar} / ${totalBars(eventData, totalTicks)}`
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

/** Reveal progress 0–1 of the current piece. */
function revealProgress(now: number): number {
  if (reduceMotion || revealStart === 0) return 1
  return easeOutCubic(Math.min((now - revealStart) / REVEAL_MS, 1))
}

// ── Minimap ──────────────────────────────────────────────────────────────────

function renderMinimap() {
  const canvas = minimapRef.value
  const eventData = props.eventData
  if (!canvas || !eventData) return

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { width, height } = ensureCanvasSize(canvas, ctx, mmCache)
  if (width <= 0 || height <= 0) return

  const refTick = currentRefTick()
  drawMinimap(ctx, {
    width,
    height,
    eventData,
    texture: minimapTexture,
    barLabel: barLabel(eventData, refTick),
    refTick,
    isPlaying: props.isPlaying && scrubTick === null,
    hoverTick: scrubTick === null ? minimapHoverTick : null,
  })
}

/** Map a pointer x on the minimap to a tick, or null over the label well. */
function minimapTickAt(clientX: number, clampToTrack: boolean): number | null {
  const canvas = minimapRef.value
  const eventData = props.eventData
  if (!canvas || !eventData) return null

  const rect = canvas.getBoundingClientRect()
  const x = clientX - rect.left
  if (x < PIANO_KEY_WIDTH && !clampToTrack) return null

  const ratio = (x - PIANO_KEY_WIDTH) / (rect.width - PIANO_KEY_WIDTH)
  return Math.round(Math.max(0, Math.min(ratio, 1)) * (eventData.total_ticks || 1))
}

function handleMinimapPointerDown(e: PointerEvent) {
  const tick = minimapTickAt(e.clientX, false)
  if (tick === null) return
  minimapRef.value?.setPointerCapture(e.pointerId)
  scrubTick = Math.max(tick, 1)
}

function handleMinimapPointerMove(e: PointerEvent) {
  if (scrubTick !== null) {
    scrubTick = Math.max(minimapTickAt(e.clientX, true) ?? scrubTick, 1)
  } else if (e.pointerType === 'mouse') {
    minimapHoverTick = minimapTickAt(e.clientX, false)
  }
}

function handleMinimapPointerUp(e: PointerEvent) {
  if (scrubTick === null) return
  minimapRef.value?.releasePointerCapture(e.pointerId)
  const target = scrubTick
  lastPlayTick = target
  scrubTick = null
  emit('seek', target)
}

function handleMinimapPointerLeave() {
  minimapHoverTick = null
}

// ── Main roll pointer ────────────────────────────────────────────────────────

function mainTickAt(clientX: number): number | null {
  const canvas = canvasRef.value
  if (!canvas || !lastFrame || !props.eventData) return null
  const x = clientX - canvas.getBoundingClientRect().left
  if (x < PIANO_KEY_WIDTH) return null
  const { layout } = lastFrame
  const ratio = (x - PIANO_KEY_WIDTH) / (layout.width - PIANO_KEY_WIDTH)
  return Math.round(layout.startTick + ratio * (layout.endTick - layout.startTick))
}

function handleMainPointerMove(e: PointerEvent) {
  mainHoverTick = e.pointerType === 'mouse' ? mainTickAt(e.clientX) : null
}

function handleMainPointerLeave() {
  mainHoverTick = null
}

function handleMainClick(e: MouseEvent) {
  const tick = mainTickAt(e.clientX)
  if (tick === null) return
  const target = Math.max(tick, 1)
  lastPlayTick = target
  emit('seek', target)
}

// ── Idle tracery (pre-generation only) ──────────────────────────────────────

function renderIdle(time: number) {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width, height } = ensureCanvasSize(canvas, ctx, mainCache)
  drawIdleTracery(ctx, width, height, reduceMotion ? 0 : time)
}

function startIdleLoop() {
  stopIdleLoop()
  function frame(time: number) {
    renderIdle(time)
    idleRafId = requestAnimationFrame(frame)
  }
  idleRafId = requestAnimationFrame(frame)
}

function stopIdleLoop() {
  if (idleRafId !== null) {
    cancelAnimationFrame(idleRafId)
    idleRafId = null
  }
}

// ── Scene ────────────────────────────────────────────────────────────────────

function buildLayout(width: number, height: number, refTick: number): SceneLayout | null {
  const eventData = props.eventData
  if (!eventData || pieceNotes.length === 0) return null
  const totalTicks = eventData.total_ticks || props.duration
  const { startTick, endTick } = getVisibleTickRange(refTick, totalTicks, eventData)
  return { width, height, startTick, endTick, ...piecePitch }
}

/**
 * Draw one frame of the note scene. `active` is the playing look (full notes,
 * sounding glow, warm playhead); otherwise notes dim under the wave overlay.
 */
function renderScene(time: number, active: boolean) {
  const canvas = canvasRef.value
  const eventData = props.eventData
  if (!canvas || !eventData) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const { width, height } = ensureCanvasSize(canvas, ctx, mainCache)
  clearBackground(ctx, width, height)

  const refTick = currentRefTick()
  const layout = buildLayout(width, height, refTick)
  if (!layout) return
  const proj = createProjection(layout)
  lastFrame = { layout, proj }

  const playTick = active ? refTick : 0
  const reveal = revealProgress(performance.now())
  const revealX = PIANO_KEY_WIDTH + (width - PIANO_KEY_WIDTH) * reveal

  drawBackgroundLanes(ctx, layout, proj)
  drawBarGrid(ctx, layout, proj, eventData)

  ctx.save()
  ctx.beginPath()
  ctx.rect(PIANO_KEY_WIDTH, 0, revealX - PIANO_KEY_WIDTH, height)
  ctx.clip()
  drawNotes(ctx, pieceNotes, layout, proj, active ? 1 : 0.4, playTick)
  ctx.restore()
  if (reveal < 1) drawRevealFront(ctx, revealX, height, reveal)

  if (!active && !reduceMotion) drawWaveOverlay(ctx, width, height, time)
  if (mainHoverTick !== null && scrubTick === null) {
    drawHoverLine(ctx, layout, proj, mainHoverTick, eventData)
  }
  drawPlayhead(ctx, layout, proj, refTick, active)
  drawPianoKeys(ctx, layout, proj, soundingPitches(pieceNotes, playTick))

  renderMinimap()
}

function startPlayLoop() {
  stopPlayLoop()
  function frame(time: number) {
    if (props.currentTick > 0) lastPlayTick = props.currentTick
    renderScene(time, scrubTick === null)
    if (props.isPlaying) playRafId = requestAnimationFrame(frame)
  }
  frame(performance.now())
}

function stopPlayLoop() {
  if (playRafId !== null) {
    cancelAnimationFrame(playRafId)
    playRafId = null
  }
}

function startPausedLoop() {
  stopPausedLoop()
  function frame(time: number) {
    renderScene(time, false)
    pausedRafId = requestAnimationFrame(frame)
  }
  pausedRafId = requestAnimationFrame(frame)
}

function stopPausedLoop() {
  if (pausedRafId !== null) {
    cancelAnimationFrame(pausedRafId)
    pausedRafId = null
  }
}

// ── Piece data ───────────────────────────────────────────────────────────────

function rebuildMinimapTexture(data: EventData) {
  const canvas = minimapRef.value
  if (!canvas) return
  const drawWidth = canvas.getBoundingClientRect().width - PIANO_KEY_WIDTH
  const texture = buildMinimapTexture(data, drawWidth, MINIMAP_TEXTURE_HEIGHT)
  if (texture) minimapTexture = texture
}

function loadPiece(data: EventData) {
  pieceNotes = collectAllNotes(data)
  piecePitch = pitchRange(pieceNotes, SEMITONE_PADDING)
  revealStart = performance.now()
  rebuildMinimapTexture(data)
}

// ── Watchers ─────────────────────────────────────────────────────────────────

watch(
  () => props.isPlaying,
  playing => {
    if (playing) {
      stopPausedLoop()
      stopIdleLoop()
      startPlayLoop()
    } else {
      stopPlayLoop()
      if (props.eventData) startPausedLoop()
      else startIdleLoop()
    }
  },
)

watch(
  () => props.eventData,
  data => {
    if (data) {
      loadPiece(data)
      if (!props.isPlaying) {
        stopIdleLoop()
        startPausedLoop()
      }
    } else {
      lastPlayTick = 0
      minimapTexture = null
      pieceNotes = []
      lastFrame = null
      stopPausedLoop()
      stopPlayLoop()
      startIdleLoop()
    }
  },
)

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (props.eventData) loadPiece(props.eventData)
  if (props.isPlaying) startPlayLoop()
  else if (props.eventData) startPausedLoop()
  else startIdleLoop()

  resizeObserver = new ResizeObserver(() => {
    mainCache.width = 0
    mainCache.height = 0
    mmCache.width = 0
    mmCache.height = 0
    if (props.eventData) rebuildMinimapTexture(props.eventData)
  })
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement)
})

onUnmounted(() => {
  stopPlayLoop()
  stopPausedLoop()
  stopIdleLoop()
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div class="piano-roll">
    <canvas
      ref="canvasRef"
      class="piano-roll__main"
      :class="{ 'piano-roll__main--seekable': eventData }"
      @pointermove="handleMainPointerMove"
      @pointerleave="handleMainPointerLeave"
      @click="handleMainClick"
    ></canvas>
    <canvas
      v-show="eventData"
      ref="minimapRef"
      class="piano-roll__minimap"
      :style="{ height: `${MINIMAP_HEIGHT}px` }"
      @pointerdown="handleMinimapPointerDown"
      @pointermove="handleMinimapPointerMove"
      @pointerup="handleMinimapPointerUp"
      @pointercancel="handleMinimapPointerUp"
      @pointerleave="handleMinimapPointerLeave"
    ></canvas>
  </div>
</template>

<style scoped>
.piano-roll {
  position: relative;
  width: 100%;
  height: 100%;
  background: #07080D;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.piano-roll__main {
  display: block;
  width: 100%;
  flex: 1;
  min-height: 0;
}

.piano-roll__main--seekable {
  cursor: pointer;
}

.piano-roll__minimap {
  display: block;
  width: 100%;
  flex-shrink: 0;
  cursor: ew-resize;
  touch-action: none;
}
</style>
