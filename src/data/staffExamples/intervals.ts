import type { StaffExampleDef } from './types'
import { AMBER, GREEN, RED } from './types'

/**
 * Chapter 1 — Intervals and consonance.
 * Foundation examples: no single validator rule, but the consonance
 * classification used by every vertical check in the engine.
 */
export const intervalExamples: Record<string, StaffExampleDef> = {
  perfectConsonances: {
    ruleIds: [],
    badge: { en: 'Perfect consonance', ja: '完全協和音程' },
    title: { en: 'Perfect consonances: fifth, octave, twelfth', ja: '完全5度・完全8度・完全12度' },
    diagnosis: {
      en: 'Each upper note forms a perfect consonance with the held C.',
      ja: 'どの上声音も、保持されたCと完全協和音程を作っています。',
    },
    caption: {
      en: 'Perfect consonances are acoustically hollow and stable. They anchor beginnings and endings, but two voices that keep landing on them in parallel stop sounding independent — that is why the parallel rules in the next chapter exist.',
      ja: '完全協和音程は澄んで安定した響きですが、空虚でもあります。曲の開始や終止の支点になる一方、二声が並行してこの響きに着地し続けると声部の独立が失われます。次章の並行禁則はそのためにあります。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'g/4', annotation: 'P5' },
      { key: 'c/5', annotation: 'P8' },
      { key: 'g/5', annotation: 'P12' },
    ],
    lower: [{ key: 'c/4' }, { key: 'c/4' }, { key: 'c/4' }],
    issues: [],
  },

  imperfectConsonances: {
    ruleIds: [],
    badge: { en: 'Imperfect consonance', ja: '不完全協和音程' },
    title: { en: 'Thirds, sixths, and tenths, major and minor', ja: '3度・6度・10度——長と短' },
    diagnosis: {
      en: 'Minor and major thirds, sixths, and tenths against the held C: all imperfect consonances.',
      ja: '保持された C に対する短・長の3度、6度、10度。どれも不完全協和音程です。',
    },
    caption: {
      en: 'Each imperfect consonance comes in two sizes, a semitone apart: the minor third (3 semitones) and major third (4), the minor sixth (8) and major sixth (9), and their compounds an octave higher. Both sizes count as consonant. Imperfect consonances are the workhorses of two-voice counterpoint: rich enough to sound full, unstable enough to keep moving. Unlike perfect intervals, voices may travel in parallel thirds or sixths freely.',
      ja: '不完全協和音程には、半音違いの二つの大きさがあります。短3度（3半音）と長3度（4半音）、短6度（8半音）と長6度（9半音）、そしてそれらを1オクターヴ広げた複音程です。どちらの大きさも協和として扱います。不完全協和音程は二声対位法の主力で、十分に豊かに響きながら、先へ進もうとする性質を残しています。完全音程と違い、3度や6度の並行は自由に使えます。',
    },
    time: '3/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'eb/4', accidental: 'b', annotation: 'm3' },
      { key: 'e/4', annotation: 'M3' },
      { key: 'e/5', annotation: 'M10' },
      { key: 'ab/4', accidental: 'b', annotation: 'm6' },
      { key: 'a/4', annotation: 'M6' },
      { key: 'eb/5', accidental: 'b', annotation: 'm10' },
    ],
    lower: [
      { key: 'c/4' },
      { key: 'c/4' },
      { key: 'c/4' },
      { key: 'c/4' },
      { key: 'c/4' },
      { key: 'c/4' },
    ],
    issues: [],
  },

  dissonantIntervals: {
    ruleIds: ['vertical_dissonance'],
    badge: { en: 'Dissonance', ja: '不協和音程' },
    title: { en: 'Seconds, sevenths, and the tritone', ja: '2度・7度・三全音' },
    diagnosis: {
      en: 'Each red interval is dissonant: it needs a job, such as a passing or neighbor tone on a weak beat, or a prepared suspension that resolves.',
      ja: '赤い音程はいずれも不協和で、役割が必要です。弱拍の経過音や刺繍音、あるいは準備されて解決する掛留などです。',
    },
    caption: {
      en: 'Dissonance is not forbidden — counterpoint runs on the tension it creates. What the validator rejects is unmanaged dissonance: a clash on a strong beat with no declared suspension behind it, or a weak-beat clash that is not entered and left by step. Chapter 3 covers the legal patterns.',
      ja: '不協和音そのものは禁止ではありません。むしろ対位法は不協和音が生む緊張で駆動します。検証器が退けるのは「管理されていない」不協和です。宣言された掛留の裏付けがない強拍の衝突や、順次進行で入って出ていかない弱拍の衝突がそれにあたります。合法的な型は第3章で扱います。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'd/4', annotation: 'M2', color: RED, issue: true },
      { key: 'b/4', annotation: 'M7', color: RED, issue: true },
      { key: 'f#/4', accidental: '#', annotation: 'A4', color: RED, issue: true },
    ],
    lower: [
      { key: 'c/4', color: RED },
      { key: 'c/4', color: RED },
      { key: 'c/4', color: RED },
    ],
    issues: [
      { kind: 'vertical', label: 'M2', upperIndex: 0, lowerIndex: 0 },
      { kind: 'vertical', label: 'M7', upperIndex: 1, lowerIndex: 1 },
      { kind: 'vertical', label: 'tritone', upperIndex: 2, lowerIndex: 2 },
    ],
  },

  fourthAmbivalent: {
    ruleIds: ['vertical_dissonance'],
    badge: { en: 'Context-dependent', ja: '文脈依存' },
    title: { en: 'The perfect fourth: consonant or dissonant?', ja: '完全4度 — 協和か不協和か' },
    diagnosis: {
      en: 'Against the bass, the fourth is held over from a consonance and falls to a third, the way a dissonance behaves.',
      ja: 'バスに対する4度は、協和音から持ち越され、不協和音と同じように3度へ下行して解決します。',
    },
    caption: {
      en: 'Over the bass, the fourth needs the full suspension treatment: C sounds first as an octave over the bass C, is held while the bass moves to G, becomes a fourth on the stronger beat, and resolves down to B, a third. Switch to the upper-voice view: the same fourth, C over G, now sits above a bass C, and both notes are consonant with that bass, so nothing needs resolving. The engine encodes this in `vertical_dissonance`: it judges each pair against the actual lowest sounding pitch, and lets a fourth over the bass stand only inside a declared suspension or cadential 6/4.',
      ja: 'バスに対する4度には、掛留としての完全な手続きが必要です。C はまずバスの C とのオクターヴとして鳴り、バスが G へ動くあいだ保持され、より強い拍で4度になり、3度の B へ下行して解決します。上声部どうしの表示に切り替えてください。同じ C と G の4度が、今度はバスの C の上にあり、どちらの音もそのバスと協和するので、解決するものがありません。エンジンはこれを `vertical_dissonance` で扱います。各ペアを実際に鳴っている最低音を基準に判定し、バス上の4度は宣言された掛留か終止6/4の中でだけ認めます。',
    },
    time: '4/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'e/5', annotation: '3' },
      { key: 'c/5', annotation: '8', tie: true },
      { key: 'c/5', annotation: '4', color: AMBER, issue: true },
      { key: 'b/4', annotation: '3', color: GREEN },
    ],
    lower: [
      { key: 'c/4', duration: 'h' },
      { key: 'g/3', duration: 'h', color: AMBER },
    ],
    issues: [
      { kind: 'vertical', label: 'P4 over bass', upperIndex: 2, lowerIndex: 1 },
      { kind: 'motion', label: 'resolves down', fromUpper: 2, toUpper: 3, color: GREEN },
    ],
    variantsHint: { en: 'the same fourth, two places —', ja: '同じ4度を二つの場所で——' },
    variants: [
      { id: 'bass', label: { en: 'over the bass', ja: 'バスに対して' }, override: {} },
      {
        id: 'upper',
        label: { en: 'between upper voices', ja: '上声部どうし' },
        override: {
          diagnosis: {
            en: 'C and G form a fourth, but both stand consonant above the bass C, so the chord is stable.',
            ja: 'C と G は4度ですが、どちらもバスの C に対して協和するので、和音は安定しています。',
          },
          middleClef: 'treble',
          upperLabel: { en: 'upper', ja: '上声' },
          middleLabel: { en: 'middle', ja: '中声' },
          lowerLabel: { en: 'bass', ja: 'バス' },
          upper: [{ key: 'c/5', duration: 'w', annotation: 'P15', color: GREEN }],
          middle: [{ key: 'g/4', duration: 'w', annotation: 'P12', color: GREEN }],
          lower: [{ key: 'c/3', duration: 'w', color: GREEN }],
          issues: [
            {
              kind: 'vertical',
              label: 'upper P4 - legal',
              upperIndex: 0,
              middleIndex: 0,
              color: GREEN,
            },
          ],
        },
      },
    ],
  },
}
