/**
 * Minimap strip: a pre-rendered note-density texture plus the per-frame
 * overlay (bar label, bar dividers, viewport window and playhead).
 */

import { barLinesInRange } from '@/utils/tempoMap'
import type { EventData } from '@/wasm/index'
import { getVoiceColor, hexToRgb } from './colors'
import {
  GRID_INK,
  IDLE_BG,
  KEY_WHITE_BG,
  MINIMAP_TEXTURE_HEIGHT,
  MONO_FONT,
  PIANO_KEY_WIDTH,
  PLAYHEAD_CORE,
  PLAYHEAD_HALO,
  PLAYHEAD_IDLE,
} from './constants'
import { collectAllNotes, getVisibleTickRange, pitchRange } from './notes'

/**
 * Build an offscreen texture of note density for the minimap. Returns the
 * texture (blank when there are no notes), or null when the target size is
 * invalid — in which case the caller should keep its previous texture.
 */
export function buildMinimapTexture(
  eventData: EventData,
  drawWidth: number,
  drawHeight: number,
): OffscreenCanvas | null {
  const dpr = window.devicePixelRatio || 1
  const pw = Math.round(drawWidth * dpr)
  const ph = Math.round(drawHeight * dpr)
  if (pw <= 0 || ph <= 0) return null

  const texture = new OffscreenCanvas(pw, ph)
  const ctx = texture.getContext('2d')
  if (!ctx) return null
  ctx.scale(dpr, dpr)

  const allNotes = collectAllNotes(eventData)
  if (allNotes.length === 0) return texture

  const totalTicks = eventData.total_ticks || 1

  // Pitch range for vertical mapping
  const { minPitch, maxPitch } = pitchRange(allNotes, 1)
  const range = maxPitch - minPitch + 1

  // Draw each note as a tiny colored mark
  for (const note of allNotes) {
    const x = (note.start_tick / totalTicks) * drawWidth
    const w = Math.max((note.duration / totalTicks) * drawWidth, 0.5)
    const yRatio = 1 - (note.pitch - minPitch) / range
    const y = yRatio * drawHeight
    const h = Math.max(drawHeight / range, 1)

    const color = getVoiceColor(note.voice)
    const rgb = hexToRgb(color)
    ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.6)`
    ctx.fillRect(x, y, w, h)
  }
  return texture
}

/** Per-frame state needed to draw the minimap overlay. */
export interface MinimapFrame {
  width: number
  height: number
  eventData: EventData
  texture: OffscreenCanvas | null
  barLabel: string
  /** isPlaying ? currentTick : lastPlayTick */
  refTick: number
  isPlaying: boolean
  /** Tick under the mouse, for the hover guide; null when not hovering. */
  hoverTick: number | null
}

/**
 * Draw the minimap: background, bar label, note texture, bar dividers, then
 * the viewport window (everything outside it is dimmed) and the playhead.
 */
export function drawMinimap(ctx: CanvasRenderingContext2D, frame: MinimapFrame) {
  const { width, height, eventData, texture, barLabel, refTick, isPlaying, hoverTick } = frame
  const totalTicks = eventData.total_ticks || 1
  const labelWidth = PIANO_KEY_WIDTH
  const drawWidth = width - labelWidth
  const top = 1

  ctx.fillStyle = IDLE_BG
  ctx.fillRect(0, 0, width, height)

  // Label well, continuous with the key sidebar above
  ctx.fillStyle = KEY_WHITE_BG
  ctx.fillRect(0, 0, labelWidth, height)
  ctx.fillStyle = `rgba(${GRID_INK}, 0.85)`
  ctx.font = `500 8px ${MONO_FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(barLabel, labelWidth / 2, height / 2 + 0.5)

  if (texture && drawWidth > 0) {
    ctx.drawImage(texture, labelWidth, top + 2, drawWidth, MINIMAP_TEXTURE_HEIGHT)
  }

  const barLines = barLinesInRange(0, totalTicks, eventData)
  if (barLines.length <= 200) {
    ctx.strokeStyle = `rgba(${GRID_INK}, 0.08)`
    ctx.lineWidth = 0.5
    for (const line of barLines) {
      const x = labelWidth + (line.tick / totalTicks) * drawWidth
      ctx.beginPath()
      ctx.moveTo(x, top)
      ctx.lineTo(x, height)
      ctx.stroke()
    }
  }

  if (refTick > 0) {
    const { startTick, endTick } = getVisibleTickRange(refTick, totalTicks, eventData)
    const vpX = labelWidth + (startTick / totalTicks) * drawWidth
    const vpW = ((endTick - startTick) / totalTicks) * drawWidth

    ctx.fillStyle = 'rgba(7, 8, 13, 0.55)'
    ctx.fillRect(labelWidth, top, vpX - labelWidth, height - top)
    ctx.fillRect(vpX + vpW, top, width - vpX - vpW, height - top)

    ctx.strokeStyle = `rgba(${GRID_INK}, 0.4)`
    ctx.lineWidth = 1
    ctx.strokeRect(
      Math.round(vpX) + 0.5,
      top + 0.5,
      Math.max(Math.round(vpW) - 1, 1),
      height - top - 1,
    )

    const phX = Math.round(labelWidth + (refTick / totalTicks) * drawWidth) + 0.5
    if (isPlaying) {
      ctx.fillStyle = `rgba(${PLAYHEAD_HALO}, 0.3)`
      ctx.fillRect(phX - 2, top, 4, height - top)
    }
    ctx.strokeStyle = isPlaying ? PLAYHEAD_CORE : PLAYHEAD_IDLE
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(phX, top)
    ctx.lineTo(phX, height)
    ctx.stroke()
  }

  if (hoverTick !== null) {
    const hx = Math.round(labelWidth + (hoverTick / totalTicks) * drawWidth) + 0.5
    ctx.strokeStyle = 'rgba(228, 224, 218, 0.4)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(hx, top)
    ctx.lineTo(hx, height)
    ctx.stroke()
  }

  // Seams: the ledge between roll and minimap, and the sidebar edge
  ctx.strokeStyle = `rgba(${GRID_INK}, 0.22)`
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, 0.5)
  ctx.lineTo(width, 0.5)
  ctx.moveTo(labelWidth - 0.5, 0)
  ctx.lineTo(labelWidth - 0.5, height)
  ctx.stroke()
}
