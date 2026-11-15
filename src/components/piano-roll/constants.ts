/** Layout and palette constants shared by the piano-roll renderers. */

/** Width of the piano-key sidebar in CSS pixels. */
export const PIANO_KEY_WIDTH = 40
/** Corner radius of a rendered note rectangle. */
export const NOTE_CORNER_RADIUS = 2
/** Extra semitones padded above and below the pitch range. */
export const SEMITONE_PADDING = 2
/** Height of the minimap strip in CSS pixels. */
export const MINIMAP_HEIGHT = 26
/** Drawn height of the minimap note texture (strip minus its top ledge and insets). */
export const MINIMAP_TEXTURE_HEIGHT = MINIMAP_HEIGHT - 5

/** Duration of the left-to-right note reveal when a new piece arrives. */
export const REVEAL_MS = 900

/** Cold dark background for the idle/cleared canvas. */
export const IDLE_BG = '#07080D'
/** Sidebar stone: white keys, label strips. */
export const KEY_WHITE_BG = '#12131A'
/** Sidebar shadow: black keys. */
export const KEY_BLACK_BG = '#06070B'

/** Playing playhead: a candle-lit ivory core inside a gold halo (warm = active). */
export const PLAYHEAD_CORE = 'rgba(246, 236, 214, 0.92)'
export const PLAYHEAD_HALO = '212, 166, 62'
/** Stopped/paused playhead: cold steel (cold = idle). */
export const PLAYHEAD_IDLE = 'rgba(160, 176, 208, 0.45)'

/** Grid and label ink. */
export const GRID_INK = '100, 120, 170'
export const LABEL_FONT = '"DM Sans", system-ui, sans-serif'
export const MONO_FONT = '"JetBrains Mono", monospace'
