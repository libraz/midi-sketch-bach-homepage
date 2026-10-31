import type { StaffExampleDef } from './types'
import { GREEN, RED } from './types'

/**
 * Chapter 4 — Melodic writing.
 * Forbidden leaps, leap recovery, leading-tone obligation, and what
 * a singable generated line looks like.
 */
export const melodyExamples: Record<string, StaffExampleDef> = {
  melodicTritone: {
    ruleIds: ['tritone_melodic', 'augmented_melodic', 'diminished_melodic'],
    badge: { en: 'Melody', ja: '旋律' },
    title: { en: 'Forbidden melodic leap', ja: '禁止される旋律跳躍' },
    diagnosis: {
      en: 'The red melodic leap crosses a tritone-class gap.',
      ja: '赤い旋律跳躍が三全音クラスの距離を作っています。',
    },
    caption: {
      en: 'The validator checks each generated voice as a melody. MIDI cannot tell an augmented fourth from a diminished fifth, so one six-semitone leap is reported by all three rules at once: `tritone_melodic`, `augmented_melodic` and `diminished_melodic`. Only a declared applied-dominant region exempts it.',
      ja: '検証器は縦の響きだけでなく、各声部を旋律としても見ます。MIDI では増4度と減5度を区別できないため、6半音の跳躍一つが `tritone_melodic`・`augmented_melodic`・`diminished_melodic` の三つのルールに同時に報告されます。免除されるのは、宣言された副次ドミナント圏の中だけです。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/4' },
      { key: 'f#/4', accidental: '#', annotation: 'TT', color: RED, issue: true },
    ],
    lower: [{ key: 'c/3' }, { key: 'c/3' }],
    issues: [{ kind: 'motion', label: 'tritone leap', fromUpper: 0, toUpper: 1 }],
  },

  augmentedSecond: {
    ruleIds: ['augmented_melodic'],
    badge: { en: 'Melody', ja: '旋律' },
    title: { en: 'Augmented second in minor', ja: '短調の増2度' },
    diagnosis: {
      en: 'The step from the sixth to the raised seventh degree spans three semitones.',
      ja: '第6音から導音（半音上げた第7音）への進行が3半音の増2度になっています。',
    },
    caption: {
      en: 'In harmonic minor, moving directly from the natural sixth degree to the leading tone produces an augmented second, a step that sounds like a leap. Vocal-style writing usually avoids it by raising the sixth as well or lowering the seventh; Bach still uses it on purpose in expressive or chromatic lines. The validator rejects it outside declared secondary-dominant regions.',
      ja: '和声的短音階で自然な第6音から導音へ直接進むと増2度が生まれます。順次進行なのに跳躍のように響く音程です。声楽的な書法では、第6音も上げるか第7音を下げてこれを避けるのが普通ですが、バッハは表情的・半音階的な線でこの音程をあえて使うこともあります。検証器は、宣言された副次ドミナント圏の外ではこの音程を退けます。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'f/4', annotation: '♮6' },
      { key: 'g#/4', accidental: '#', annotation: 'A2', color: RED, issue: true },
    ],
    lower: [{ key: 'a/2' }, { key: 'a/2' }],
    issues: [{ kind: 'motion', label: 'augmented 2nd', fromUpper: 0, toUpper: 1 }],
  },

  consecutiveLeaps: {
    ruleIds: ['consecutive_leaps'],
    badge: { en: 'Melody', ja: '旋律' },
    title: { en: 'Consecutive large leaps', ja: '跳躍の連続' },
    diagnosis: {
      en: 'Two large leaps occur back to back without stepwise recovery.',
      ja: '大きな跳躍が二回続き、順次進行で回復していません。',
    },
    caption: {
      en: 'One leap can be idiomatic. Repeated large leaps make the line stop behaving like a singable contrapuntal voice.',
      ja: '一度の跳躍は自然でも、跳躍が連続すると声部が歌える線として聞こえにくくなります。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/4' },
      { key: 'g/4', annotation: 'leap', color: RED, issue: true },
      { key: 'd/5', annotation: 'leap', color: RED, issue: true },
    ],
    lower: [{ key: 'c/3' }, { key: 'c/3' }, { key: 'c/3' }],
    issues: [
      { kind: 'motion', label: 'two large leaps', fromUpper: 0, toUpper: 1 },
      { kind: 'motion', label: 'no recovery', fromUpper: 1, toUpper: 2 },
    ],
  },

  leapRecovery: {
    ruleIds: ['consecutive_leaps'],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: 'Leap, then step back', ja: '跳躍したら順次で戻る' },
    diagnosis: {
      en: 'After the sixth upward, the line turns around and descends by step.',
      ja: '6度の上行跳躍のあと、旋律が向きを変えて順次下行しています。',
    },
    caption: {
      en: 'The classical recovery rule: a large leap spends melodic energy, and stepwise motion in the opposite direction pays it back. The opt-in Passacaglia free-counterpoint search prefers this shape when it builds its counterline; default form generation replays authored material.',
      ja: '跳躍回復の古典的な原則です。大きな跳躍は旋律のエネルギーを使うので、逆方向の順次進行でそれを返済します。オプトインのパッサカリア自由対位法探索も、副次対旋律を組むときにこの形を優先します。既定の形式生成は作譜済み素材を再生します。',
    },
    time: '4/4',
    width: 560,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/4' },
      { key: 'a/4', annotation: 'leap', color: GREEN },
      { key: 'g/4', annotation: 'step', color: GREEN },
      { key: 'f/4', annotation: 'step', color: GREEN },
    ],
    lower: [{ key: 'f/2', duration: 'w' }],
    issues: [
      { kind: 'motion', label: 'leap up', fromUpper: 0, toUpper: 1, color: GREEN },
      { kind: 'motion', label: 'steps back down', fromUpper: 1, toUpper: 3, color: GREEN },
    ],
  },

  melodicArch: {
    ruleIds: [],
    badge: { en: 'Line shape', ja: '旋律の輪郭' },
    title: { en: 'A single-peak melodic arch', ja: '頂点を一つ持つ旋律線' },
    diagnosis: {
      en: 'The line climbs by step to one high point two thirds of the way through, then settles.',
      ja: '旋律は順次進行で上り、全体の3分の2あたりで一度だけ頂点に達してから収まります。',
    },
    caption: {
      en: 'Good contrapuntal lines tend to have one climax per phrase, usually past the middle. No single validator rule enforces this. The opt-in Passacaglia free-counterpoint scorer rewards stepwise motion and penalizes aimless zig-zag; the default forms express the same principle in their authored material. Switch the line above the score to compare a leaping line that still has a shape with one that has none.',
      ja: 'よい対位法の旋律は、フレーズごとに頂点を一つ持ち、その頂点は中盤より後ろに来ることが多いものです。これを直接強制する単一ルールはありません。オプトインのパッサカリア自由対位法スコアラーは順次進行を高く評価し、無目的なジグザグを減点します。既定形式では、同じ原則を作譜済み素材に組み込んでいます。譜例の上で線を切り替えると、跳躍しても形を保つ線と、形を失った線を比べられます。',
    },
    time: '3/4',
    bars: 3,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/4', color: GREEN },
      { key: 'd/4', color: GREEN },
      { key: 'e/4', color: GREEN },
      { key: 'f/4', color: GREEN },
      { key: 'g/4', color: GREEN },
      { key: 'a/4', annotation: 'peak', color: GREEN },
      { key: 'g/4' },
      { key: 'f/4' },
      { key: 'e/4' },
    ],
    lower: [
      { key: 'c/3', duration: 'hd' },
      { key: 'f/2', duration: 'hd' },
      { key: 'c/3', duration: 'hd' },
    ],
    issues: [
      { kind: 'bracket', label: 'rises by step', fromUpper: 0, toUpper: 5, color: GREEN },
      { kind: 'note', label: 'one late peak', upperIndex: 5, color: GREEN },
    ],
    variants: [
      { id: 'steps', label: { en: 'Stepwise', ja: '順次進行' }, override: {} },
      {
        id: 'triads',
        label: { en: 'Chord leaps', ja: '和音内の跳躍' },
        override: {
          diagnosis: {
            en: 'Every leap stays inside the bar’s chord, so the line still rises to one peak and comes down.',
            ja: '跳躍はどれもその小節の和音の中にとどまるため、線は一つの頂点へ上って降りる形を保ちます。',
          },
          upper: [
            { key: 'c/4', color: GREEN },
            { key: 'e/4', color: GREEN },
            { key: 'g/4', color: GREEN },
            { key: 'f/4', color: GREEN },
            { key: 'a/4', color: GREEN },
            { key: 'c/5', annotation: 'peak', color: GREEN },
            { key: 'g/4' },
            { key: 'e/4' },
            { key: 'c/4' },
          ],
          issues: [
            { kind: 'bracket', label: 'C', fromUpper: 0, toUpper: 2, color: GREEN },
            { kind: 'bracket', label: 'F', fromUpper: 3, toUpper: 5, color: GREEN },
            { kind: 'bracket', label: 'C', fromUpper: 6, toUpper: 8, color: GREEN },
          ],
        },
      },
      {
        id: 'zigzag',
        label: { en: 'Zig-zag', ja: 'ジグザグ' },
        override: {
          diagnosis: {
            en: 'Leap follows leap in alternating directions; the line keeps turning and never builds to one high point.',
            ja: '跳躍が向きを変えながら続き、線は折り返してばかりで一つの頂点を築きません。',
          },
          upper: [
            { key: 'c/4' },
            { key: 'g/4' },
            { key: 'c/4', annotation: 'leap', color: RED, issue: true },
            { key: 'a/4', annotation: 'leap', color: RED, issue: true },
            { key: 'f/4' },
            { key: 'c/5' },
            { key: 'e/4', annotation: 'leap', color: RED, issue: true },
            { key: 'g/4' },
            { key: 'c/4' },
          ],
          issues: [
            { kind: 'motion', label: 'leap after leap', fromUpper: 0, toUpper: 2 },
            { kind: 'bracket', label: 'no single climax', fromUpper: 3, toUpper: 8 },
          ],
        },
      },
    ],
    variantsHint: { en: 'the same span, three ways —', ja: '同じ長さを三通りに——' },
  },

  leadingTone: {
    ruleIds: ['leading_tone_resolution'],
    badge: { en: 'Tonal syntax', ja: '調性' },
    title: { en: 'Leading tone must resolve', ja: '導音の未解決' },
    diagnosis: {
      en: 'The leading tone does not continue upward to tonic.',
      ja: '導音が主音へ上行解決していません。',
    },
    caption: {
      en: 'The harmonic plan decides when a note is a leading tone: the seventh degree sounding under V, V7 or vii°, or the local leading tone of an applied dominant. The next note in that voice must then rise to the resolution pitch class, by at most two semitones. Here B4 over G falls to A instead.',
      ja: 'ある音が導音かどうかは和声計画が決めます。V・V7・vii° の下で鳴る第7音度、または副次ドミナントの局所的な導音です。その場合、同じ声部の次の音は解決先のピッチクラスへ、2半音以内で上行しなければなりません。この譜例では、G の上の B4 が A へ下がっています。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'b/4', annotation: 'LT', color: RED, issue: true },
      { key: 'a/4', annotation: 'wrong', color: RED, issue: true },
    ],
    lower: [{ key: 'g/2' }, { key: 'c/3' }],
    issues: [{ kind: 'motion', label: 'should resolve to C', fromUpper: 0, toUpper: 1 }],
  },

  voiceRange: {
    ruleIds: ['voice_range_integrity'],
    badge: { en: 'Physical limit', ja: '物理的制約' },
    title: { en: 'Note outside the declared range', ja: '宣言音域の外に出た音' },
    diagnosis: {
      en: "The red note exceeds the upper bound of the voice's declared MIDI range.",
      ja: '赤い音が、この声部に宣言された MIDI 音域の上限を超えています。',
    },
    caption: {
      en: "Every voice declares an inclusive MIDI range `[lo, hi]` in its texture plan — a soprano compass, an organ pedal compass, a cello's strings. This is a physical rule, not a stylistic one: a single note outside the bounds fails the voice, however good the counterpoint around it is.",
      ja: 'すべての声部は、テクスチュアプランの中で MIDI 音域 `[lo, hi]` を宣言します——ソプラノの声域、オルガンペダルの音域、チェロの弦の範囲。これは様式ではなく物理の規則です。周りの対位法がどれほど良くても、範囲外の音が一つあればその声部は失敗します。',
    },
    time: '4/4',
    width: 560,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'e/5', color: GREEN },
      { key: 'g/5', color: GREEN },
      { key: 'c/6', annotation: '> hi', color: RED, issue: true },
      { key: 'g/5', color: GREEN },
    ],
    lower: [{ key: 'c/3' }, { key: 'e/3' }, { key: 'g/3' }, { key: 'c/3' }],
    issues: [
      { kind: 'note', label: 'outside [lo, hi]', upperIndex: 2 },
      { kind: 'bracket', label: 'declared compass', fromUpper: 0, toUpper: 3, color: GREEN },
    ],
  },
}
