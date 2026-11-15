/**
 * Human-readable key names for the engine's key identifiers ("C_major",
 * "Eb_minor", "F#_minor"). English uses letter names with ♯/♭; Japanese uses
 * the iroha names (ハ長調, 嬰ヘ短調, 変ホ長調).
 */

const IROHA: Record<string, string> = {
  C: 'ハ',
  D: 'ニ',
  E: 'ホ',
  F: 'ヘ',
  G: 'ト',
  A: 'イ',
  B: 'ロ',
}

/** Format an engine key id for display; unknown shapes are returned unchanged. */
export function formatKeyName(keyId: string, locale: string): string {
  const match = keyId.match(/^([A-Ga-g])([#b]?)_(major|minor)$/)
  if (!match) return keyId
  const letter = match[1].toUpperCase()
  const accidental = match[2]
  const minor = match[3] === 'minor'

  if (locale === 'ja') {
    const prefix = accidental === '#' ? '嬰' : accidental === 'b' ? '変' : ''
    return `${prefix}${IROHA[letter]}${minor ? '短調' : '長調'}`
  }
  const symbol = accidental === '#' ? '♯' : accidental === 'b' ? '♭' : ''
  return `${letter}${symbol} ${minor ? 'minor' : 'major'}`
}
