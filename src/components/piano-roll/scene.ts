/**
 * Shared piano-roll scene layers. Both the active (playing) and paused
 * renders draw the same background lanes, bar grid and notes through these
 * functions, differing only in note opacity and the playhead style. While
 * playing, notes under the playhead glow and light their key in the sidebar.
 */

import { isBlackKey, midiToNoteName } from '@/utils/midiUtils'
import { barBeatAtTick, barLinesInRange, type TimedEventData } from '@/utils/tempoMap'
import type { NoteEvent } from '@/wasm/index'
import { getVoiceColor, hexToRgb } from './colors'
import {
  GRID_INK,
  IDLE_BG,
  KEY_BLACK_BG,
  KEY_WHITE_BG,
  LABEL_FONT,
  MONO_FONT,
  NOTE_CORNER_RADIUS,
  PIANO_KEY_WIDTH,
  PLAYHEAD_CORE,
  PLAYHEAD_HALO,
  PLAYHEAD_IDLE,
} from './constants'

/** The visible window the scene is drawn into. */
export interface SceneLayout {
  width: number
  height: number
  startTick: number
  endTick: number
  minPitch: number
  maxPitch: number
}

/** Tick→x / pitch→y mapping derived from a {@link SceneLayout}. */
export interface Projection {
  tickToX(tick: number): number
  pitchToY(pitch: number): number
  noteHeight: number
}

/** Build the coordinate projection for a layout. */
export function createProjection(layout: SceneLayout): Projection {
  const drawWidth = layout.width - PIANO_KEY_WIDTH
  const visibleTicks = layout.endTick - layout.startTick
  const pitchRange = layout.maxPitch - layout.minPitch + 1
  const noteHeight = layout.height / pitchRange
  return {
    tickToX: tick => PIANO_KEY_WIDTH + ((tick - layout.startTick) / visibleTicks) * drawWidth,
    pitchToY: pitch => layout.height - (pitch - layout.minPitch + 1) * noteHeight,
    noteHeight,
  }
}

/** Fill the canvas with the cold dark background. */
export function clearBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = IDLE_BG
  ctx.fillRect(0, 0, width, height)
}

/** Pitches sounding at `tick`, mapped to the voice that plays them. */
export function soundingPitches(notes: NoteEvent[], tick: number): Map<number, number> {
  const sounding = new Map<number, number>()
  if (tick <= 0) return sounding
  for (const note of notes) {
    if (note.start_tick <= tick && tick < note.start_tick + note.duration) {
      sounding.set(note.pitch, note.voice)
    }
  }
  return sounding
}

/** Mix an RGB colour toward white by `amount` (0–1). */
function lighten(rgb: { r: number; g: number; b: number }, amount: number): string {
  const mix = (c: number) => Math.round(c + (255 - c) * amount)
  return `${mix(rgb.r)}, ${mix(rgb.g)}, ${mix(rgb.b)}`
}

/** Background semitone lanes, with a brighter rule at every octave (B|C boundary). */
export function drawBackgroundLanes(
  ctx: CanvasRenderingContext2D,
  layout: SceneLayout,
  proj: Projection,
) {
  const drawWidth = layout.width - PIANO_KEY_WIDTH
  for (let pitch = layout.minPitch; pitch <= layout.maxPitch; pitch++) {
    const y = proj.pitchToY(pitch)
    ctx.fillStyle = isBlackKey(pitch) ? 'rgba(0, 0, 0, 0.28)' : 'rgba(255, 255, 255, 0.012)'
    ctx.fillRect(PIANO_KEY_WIDTH, y, drawWidth, proj.noteHeight)

    const octave = pitch % 12 === 0
    ctx.strokeStyle = octave ? `rgba(${GRID_INK}, 0.16)` : 'rgba(255, 255, 255, 0.035)'
    ctx.lineWidth = octave ? 1 : 0.5
    ctx.beginPath()
    ctx.moveTo(PIANO_KEY_WIDTH, y + proj.noteHeight)
    ctx.lineTo(layout.width, y + proj.noteHeight)
    ctx.stroke()
  }
}

/** Bar lines plus their numbers across the visible window. */
export function drawBarGrid(
  ctx: CanvasRenderingContext2D,
  layout: SceneLayout,
  proj: Projection,
  events: TimedEventData,
) {
  const lines = barLinesInRange(layout.startTick, layout.endTick, events)

  ctx.strokeStyle = `rgba(${GRID_INK}, 0.14)`
  ctx.lineWidth = 0.5
  for (const line of lines) {
    const x = proj.tickToX(line.tick)
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, layout.height)
    ctx.stroke()
  }

  // Skip numbers when bars are too narrow to label legibly (whole-piece view).
  const barWidth =
    lines.length > 1 ? proj.tickToX(lines[1].tick) - proj.tickToX(lines[0].tick) : Infinity
  const every = Math.max(1, Math.ceil(28 / barWidth))
  ctx.fillStyle = `rgba(${GRID_INK}, 0.6)`
  ctx.font = `500 9px ${MONO_FONT}`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  for (const line of lines) {
    if ((line.bar - 1) % every !== 0) continue
    const x = proj.tickToX(line.tick)
    if (x > PIANO_KEY_WIDTH + 2) {
      ctx.fillText(`${line.bar}`, x + 4, 5)
    }
  }
}

/**
 * Draw the notes inside the visible window. `alpha` dims the whole layer
 * (used for the paused render); velocity sets each note's own opacity.
 * With a positive `playTick`, notes already passed recede and the notes
 * sounding at the playhead are lifted toward white with a halo in their voice colour.
 */
export function drawNotes(
  ctx: CanvasRenderingContext2D,
  notes: NoteEvent[],
  layout: SceneLayout,
  proj: Projection,
  alpha = 1,
  playTick = 0,
) {
  if (alpha !== 1) ctx.globalAlpha = alpha
  const h = Math.max(proj.noteHeight - 1, 1)
  const rounded = h > NOTE_CORNER_RADIUS * 2

  for (const note of notes) {
    const noteEnd = note.start_tick + note.duration
    if (noteEnd < layout.startTick || note.start_tick > layout.endTick) continue

    const x = proj.tickToX(Math.max(note.start_tick, layout.startTick))
    const xEnd = proj.tickToX(Math.min(noteEnd, layout.endTick))
    const y = proj.pitchToY(note.pitch) + 0.5
    const w = Math.max(xEnd - x - 1, 1)

    const rgb = hexToRgb(getVoiceColor(note.voice))
    const velocityAlpha = 0.62 + (note.velocity / 127) * 0.3
    const sounding = playTick > 0 && note.start_tick <= playTick && playTick < noteEnd
    const passed = playTick > 0 && noteEnd <= playTick

    ctx.beginPath()
    if (rounded && w > NOTE_CORNER_RADIUS * 2) ctx.roundRect(x, y, w, h, NOTE_CORNER_RADIUS)
    else ctx.rect(x, y, w, h)

    if (sounding) {
      ctx.save()
      ctx.shadowColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.9)`
      ctx.shadowBlur = 12
      ctx.fillStyle = `rgb(${lighten(rgb, 0.32)})`
      ctx.fill()
      ctx.restore()
    } else {
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${passed ? velocityAlpha * 0.62 : velocityAlpha})`
      ctx.fill()
    }

    // Lit top edge gives each note a little body when lanes are tall enough.
    if (h >= 5 && w > 3) {
      ctx.fillStyle = `rgba(${lighten(rgb, 0.5)}, ${sounding ? 0.7 : 0.22})`
      ctx.fillRect(x + 1, y, w - 2, 1)
    }
  }
  if (alpha !== 1) ctx.globalAlpha = 1.0
}

/**
 * Draw the piano-key sidebar: stone white keys, recessed black keys, an
 * octave label on every C, and keys lit in their voice colour while sounding.
 */
export function drawPianoKeys(
  ctx: CanvasRenderingContext2D,
  layout: SceneLayout,
  proj: Projection,
  sounding: Map<number, number> = new Map(),
) {
  const { height, minPitch, maxPitch } = layout
  const noteHeight = proj.noteHeight
  const keyW = PIANO_KEY_WIDTH - 1
  const blackW = Math.round(keyW * 0.6)

  ctx.fillStyle = KEY_WHITE_BG
  ctx.fillRect(0, 0, keyW, height)

  for (let pitch = minPitch; pitch <= maxPitch; pitch++) {
    const y = proj.pitchToY(pitch)
    const black = isBlackKey(pitch)
    const voice = sounding.get(pitch)

    if (black) {
      ctx.fillStyle = KEY_BLACK_BG
      ctx.fillRect(0, y, blackW, noteHeight)
    }

    if (voice !== undefined) {
      const rgb = hexToRgb(getVoiceColor(voice))
      ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.85)`
      ctx.fillRect(0, y, black ? blackW : keyW, noteHeight)
    }

    // Seams only where two white keys meet (B|C, E|F) — the rest is hidden by black keys.
    const pc = pitch % 12
    if (pc === 0 || pc === 5) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)'
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(0, y + noteHeight)
      ctx.lineTo(keyW, y + noteHeight)
      ctx.stroke()
    }

    if (pc === 0 && noteHeight >= 4) {
      ctx.fillStyle = voice !== undefined ? 'rgba(7, 8, 13, 0.9)' : `rgba(${GRID_INK}, 0.85)`
      ctx.font = `600 ${Math.max(7, Math.min(9, noteHeight * 1.4))}px ${LABEL_FONT}`
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      ctx.fillText(midiToNoteName(pitch), keyW - 4, y + noteHeight / 2)
    }
  }

  // Sidebar edge
  ctx.strokeStyle = `rgba(${GRID_INK}, 0.28)`
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(PIANO_KEY_WIDTH - 0.5, 0)
  ctx.lineTo(PIANO_KEY_WIDTH - 0.5, height)
  ctx.stroke()
}

/**
 * Vertical playhead at `tick`. Active: an ivory hairline with a gold halo and
 * a short warm wake behind it. Inactive (paused / stopped): one cold steel line.
 */
export function drawPlayhead(
  ctx: CanvasRenderingContext2D,
  layout: SceneLayout,
  proj: Projection,
  tick: number,
  active: boolean,
) {
  if (!(tick > 0 && tick >= layout.startTick && tick <= layout.endTick)) return
  const x = Math.round(proj.tickToX(tick)) + 0.5

  if (!active) {
    ctx.strokeStyle = PLAYHEAD_IDLE
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, layout.height)
    ctx.stroke()
    return
  }

  const wake = Math.min(48, x - PIANO_KEY_WIDTH)
  if (wake > 0) {
    const trail = ctx.createLinearGradient(x - wake, 0, x, 0)
    trail.addColorStop(0, `rgba(${PLAYHEAD_HALO}, 0)`)
    trail.addColorStop(1, `rgba(${PLAYHEAD_HALO}, 0.045)`)
    ctx.fillStyle = trail
    ctx.fillRect(x - wake, 0, wake, layout.height)
  }

  const halo = ctx.createLinearGradient(x - 5, 0, x + 5, 0)
  halo.addColorStop(0, `rgba(${PLAYHEAD_HALO}, 0)`)
  halo.addColorStop(0.5, `rgba(${PLAYHEAD_HALO}, 0.35)`)
  halo.addColorStop(1, `rgba(${PLAYHEAD_HALO}, 0)`)
  ctx.fillStyle = halo
  ctx.fillRect(x - 5, 0, 10, layout.height)

  ctx.strokeStyle = PLAYHEAD_CORE
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x, 0)
  ctx.lineTo(x, layout.height)
  ctx.stroke()

  // Finial: a small gilded lozenge capping the line, as on a baroque pointer.
  ctx.fillStyle = `rgb(${PLAYHEAD_HALO})`
  ctx.beginPath()
  ctx.moveTo(x, 0)
  ctx.lineTo(x + 3.5, 4)
  ctx.lineTo(x, 8)
  ctx.lineTo(x - 3.5, 4)
  ctx.closePath()
  ctx.fill()
}

/** Pointer guide on the main roll: a dashed steel line with its bar.beat position. */
export function drawHoverLine(
  ctx: CanvasRenderingContext2D,
  layout: SceneLayout,
  proj: Projection,
  tick: number,
  events: TimedEventData,
) {
  if (tick < layout.startTick || tick > layout.endTick) return
  const x = Math.round(proj.tickToX(tick)) + 0.5

  ctx.save()
  ctx.strokeStyle = `rgba(${GRID_INK}, 0.55)`
  ctx.setLineDash([3, 3])
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x, 0)
  ctx.lineTo(x, layout.height)
  ctx.stroke()
  ctx.restore()

  const { bar, beat } = barBeatAtTick(tick, events)
  const label = `${bar}.${beat}`
  ctx.font = `500 9px ${MONO_FONT}`
  const w = ctx.measureText(label).width + 8
  const left = x + w + 4 > layout.width ? x - w - 4 : x + 4
  ctx.fillStyle = 'rgba(13, 14, 20, 0.92)'
  ctx.beginPath()
  ctx.roundRect(left, layout.height - 18, w, 14, 3)
  ctx.fill()
  ctx.fillStyle = 'rgba(200, 210, 230, 0.85)'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, left + 4, layout.height - 11)
}
