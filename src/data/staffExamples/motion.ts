import type { StaffExampleDef } from './types'
import { AMBER, GREEN, RED } from './types'

/** Highlight color tracking one line through the invertible-swap toggle. */
const SWAP_BLUE = '#2563eb'

/**
 * Chapter 2 — Motion between voices and the forbidden parallels.
 * Parallel/hidden perfects, crossing, spacing, and the invertible
 * counterpoint constraints (P10).
 */
export const motionExamples: Record<string, StaffExampleDef> = {
  contraryOblique: {
    ruleIds: [],
    badge: { en: 'Safe motion', ja: '安全な運動' },
    title: { en: 'Contrary and oblique motion', ja: '反行と斜行' },
    diagnosis: {
      en: 'First the voices move toward each other from opposite directions, then one holds while the other moves.',
      ja: 'まず両声部が逆方向から互いに近づき、次に一方が保持されたままもう一方だけが動きます。',
    },
    caption: {
      en: 'Contrary and oblique motion are the safest ways to approach any interval — even a perfect one. Independence is audible because the voices do different things. Most parallel-rule violations disappear when one voice simply moves the other way.',
      ja: '反行と斜行は、完全音程も含めどんな響きへ向かうにも最も安全な運動です。二つの声部が別々のことをしているため、独立性が耳で確認できます。並行禁則の多くは、片方の声部を逆向きに動かすだけで解消します。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'e/5', annotation: 'M10' },
      { key: 'd/5', annotation: 'M6' },
      { key: 'd/5', annotation: 'P5', color: GREEN },
    ],
    lower: [{ key: 'c/4' }, { key: 'f/4' }, { key: 'g/4', color: GREEN }],
    issues: [
      {
        kind: 'motion',
        label: 'contrary',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
        color: GREEN,
      },
      { kind: 'motion', label: 'oblique into P5 - safe', fromLower: 1, toLower: 2, color: GREEN },
    ],
  },

  parallelSixths: {
    ruleIds: [],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: 'Parallel sixths are fine', ja: '6度の並行は問題ない' },
    diagnosis: {
      en: 'Both voices move in parallel, but the repeated interval is imperfect.',
      ja: '両声部が並行していますが、繰り返される音程は不完全協和です。',
    },
    caption: {
      en: 'The parallel prohibition applies only to perfect intervals. Chains of parallel thirds, sixths, and tenths are idiomatic Baroque writing — each sonority is rich enough that the voices keep their identity even while moving together.',
      ja: '並行禁則の対象は完全音程だけです。3度・6度・10度の並行は、バロック書法の常套句そのものです。響き自体に厚みがあるため、声部が一緒に動いても独立性は失われません。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'c/5', annotation: 'm6', color: GREEN },
      { key: 'd/5', annotation: 'M6', color: GREEN },
      { key: 'e/5', annotation: 'M6', color: GREEN },
    ],
    lower: [
      { key: 'e/4', color: GREEN },
      { key: 'f/4', color: GREEN },
      { key: 'g/4', color: GREEN },
    ],
    issues: [
      {
        kind: 'motion',
        label: 'parallel imperfects - allowed',
        fromUpper: 0,
        toUpper: 2,
        fromLower: 0,
        toLower: 2,
        color: GREEN,
      },
    ],
  },

  parallelFifths: {
    ruleIds: ['parallel_fifth'],
    badge: { en: 'Forbidden', ja: '禁則' },
    title: { en: 'Parallel fifths', ja: '並行5度' },
    diagnosis: {
      en: 'Both voices move up, and the red vertical interval remains P5 at both arrivals.',
      ja: '両声部が上行し、赤い縦の音程が前後とも完全5度のままです。',
    },
    caption: {
      en: 'The red verticals show the repeated perfect fifth. The arrows show that neither voice is stationary, so this is not oblique motion.',
      ja: '赤い縦線が、前後どちらも完全5度であることを示します。矢印は両声部が動いていることを示し、斜行ではないと分かります。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'c/5', annotation: 'P5', color: RED, issue: true },
      { key: 'd/5', annotation: 'P5', color: RED, issue: true },
    ],
    lower: [
      { key: 'f/4', color: RED, issue: true },
      { key: 'g/4', color: RED, issue: true },
    ],
    issues: [
      { kind: 'vertical', label: 'P5', upperIndex: 0, lowerIndex: 0 },
      { kind: 'vertical', label: 'P5', upperIndex: 1, lowerIndex: 1 },
      {
        kind: 'motion',
        label: 'parallel motion',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
      },
    ],
  },

  parallelOctaves: {
    ruleIds: ['parallel_octave'],
    badge: { en: 'Forbidden', ja: '禁則' },
    title: { en: 'Parallel octaves', ja: '並行8度' },
    diagnosis: {
      en: 'Both voices move in the same direction while the interval remains an octave.',
      ja: '両声部が同方向へ動き、縦の音程がオクターヴのまま反復されます。',
    },
    caption: {
      en: 'The octave frame is repeated by motion in both voices, collapsing two lines into one doubled contour.',
      ja: 'オクターヴの枠が、二声の移動によってそのまま繰り返されています。二つの声部が一つの重複旋律のように聞こえる状態です。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'c/5', annotation: '8', color: RED, issue: true },
      { key: 'd/5', annotation: '8', color: RED, issue: true },
    ],
    lower: [
      { key: 'c/4', color: RED, issue: true },
      { key: 'd/4', color: RED, issue: true },
    ],
    issues: [
      { kind: 'vertical', label: '8ve', upperIndex: 0, lowerIndex: 0 },
      { kind: 'vertical', label: '8ve', upperIndex: 1, lowerIndex: 1 },
      {
        kind: 'motion',
        label: 'parallel motion',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
      },
    ],
  },

  hiddenFifth: {
    ruleIds: ['hidden_parallel_fifth'],
    badge: { en: 'Forbidden arrival', ja: '禁じられた到達' },
    title: { en: 'Hidden fifth', ja: '隠伏5度' },
    diagnosis: {
      en: 'Similar motion moves from an imperfect interval directly into P5.',
      ja: '不完全音程から同方向へ進み、完全5度へ直接到達しています。',
    },
    caption: {
      en: 'The first sonority is imperfect; the second is the red perfect fifth. Both voices rise, and the upper one leaps a fourth to get there, which makes the hollow arrival stand out. The leap is what the engine’s predicate looks for; switch to the stepwise version to compare.',
      ja: '最初の響きは不完全協和、次の響きは赤い完全5度です。両声部が上行し、上声は4度跳躍して到達するため、空虚な響きが浮き上がって聞こえます。エンジンの述語が見ているのはこの跳躍です。順次進行の形に切り替えて比べてみてください。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'a/4', annotation: 'M3' },
      { key: 'd/5', annotation: 'P5', color: RED, issue: true },
    ],
    lower: [{ key: 'f/4' }, { key: 'g/4', color: RED, issue: true }],
    issues: [
      { kind: 'vertical', label: 'lands on P5', upperIndex: 1, lowerIndex: 1 },
      {
        kind: 'motion',
        label: 'upper leaps a 4th',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
      },
    ],
    variantsHint: { en: 'how the upper voice arrives —', ja: '上声の到達のしかた——' },
    variants: [
      { id: 'leap', label: { en: 'upper leaps', ja: '上声が跳躍' }, override: {} },
      {
        id: 'step',
        label: { en: 'upper steps', ja: '上声が順次' },
        override: {
          diagnosis: {
            en: 'Similar motion still lands on P5, but the upper voice arrives by step, so the engine allows it.',
            ja: '同方向で完全5度に着地するのは同じですが、上声が順次進行で到達するため、エンジンは許します。',
          },
          caption: {
            en: 'The same arrival with the upper voice moving by step: a minor sixth opens out to a perfect fifth, both voices rising. Traditional teaching tolerates a direct fifth when the upper voice steps, because the step keeps the upper line smooth and the fifth does not jump out. The engine’s `hidden_parallel_fifth` predicate draws the line in the same place: it fires only when the upper voice moves by more than 2 semitones.',
            ja: '同じ到達を、上声の順次進行で行う形です。短6度が開いて完全5度になり、両声部とも上行します。伝統的な指導では、上声が順次進行なら直行5度を許容します。上声の線がなめらかに保たれ、5度が浮き上がって聞こえないからです。エンジンの `hidden_parallel_fifth` の述語も同じ所に線を引いており、上声が2半音を超えて動いたときだけ発火します。',
          },
          upper: [
            { key: 'c/5', annotation: 'm6' },
            { key: 'd/5', annotation: 'P5', color: GREEN },
          ],
          lower: [{ key: 'e/4' }, { key: 'g/4', color: GREEN }],
          issues: [
            {
              kind: 'vertical',
              label: 'lands on P5',
              upperIndex: 1,
              lowerIndex: 1,
              color: GREEN,
            },
            {
              kind: 'motion',
              label: 'upper steps',
              fromUpper: 0,
              toUpper: 1,
              fromLower: 0,
              toLower: 1,
              color: GREEN,
            },
          ],
        },
      },
    ],
  },

  hiddenOctave: {
    ruleIds: ['hidden_parallel_octave'],
    badge: { en: 'Forbidden arrival', ja: '禁じられた到達' },
    title: { en: 'Hidden octave', ja: '隠伏8度' },
    diagnosis: {
      en: 'Both voices move upward into a perfect octave by similar motion.',
      ja: '両声部が同方向に上行し、完全8度へ到達しています。',
    },
    caption: {
      en: 'Landing on an octave by similar motion makes the empty interval jump out of the texture. The engine checks every voice pair at every onset, with the same exemptions as the hidden fifth: cadence cells and both-material pairs.',
      ja: '同方向の運動でオクターヴに着地すると、空虚な響きがテクスチュアから飛び出して聞こえます。エンジンはすべての声部ペアをすべての発音点で検査し、免除は隠伏5度と同じ——終止セルと両 Material のペアです。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'c/5', annotation: 'm6' },
      { key: 'g/5', annotation: 'P8', color: RED, issue: true },
    ],
    lower: [{ key: 'e/4' }, { key: 'g/4', color: RED, issue: true }],
    issues: [
      { kind: 'vertical', label: 'lands on P8', upperIndex: 1, lowerIndex: 1 },
      {
        kind: 'motion',
        label: 'similar approach',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
      },
    ],
  },

  voiceCrossing: {
    ruleIds: ['voice_crossing'],
    badge: { en: 'Forbidden', ja: '禁則' },
    title: { en: 'Voice crossing', ja: '声部交差' },
    diagnosis: {
      en: 'The lower voice rises above the upper voice at the red arrival.',
      ja: '赤い到達点で下声が上声を越えています。',
    },
    caption: {
      en: 'Voice order is part of the texture contract. Crossing makes the lines ambiguous.',
      ja: '声部の上下関係もテクスチュアの契約です。交差すると各線の役割が曖昧になります。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [{ key: 'e/4' }, { key: 'c/4', color: RED, issue: true }],
    lower: [{ key: 'c/4' }, { key: 'e/4', color: RED, issue: true }],
    issues: [
      { kind: 'vertical', label: 'voices reversed', upperIndex: 1, lowerIndex: 1 },
      { kind: 'motion', label: 'crossing', fromUpper: 0, toUpper: 1, fromLower: 0, toLower: 1 },
    ],
  },

  spacingWide: {
    ruleIds: ['spacing_adjacent_voices_within_octave'],
    badge: { en: 'Spacing', ja: '間隔' },
    title: { en: 'Upper voices too far apart', ja: '上声部間が広すぎる' },
    diagnosis: {
      en: 'Soprano and alto stand a minor tenth apart (15 semitones), more than an octave; the alto-bass gap is not checked.',
      ja: 'ソプラノとアルトが短10度（15半音）離れていて、オクターヴを超えています。アルトとバスの間隔は検査対象外です。',
    },
    caption: {
      en: 'In a texture of three or more voices, adjacent upper voices stay within an octave so the chord sounds like one sonority instead of a melody floating over an accompaniment. Here G5 over E4 spans 15 semitones. The bottom pair (alto and bass) may be wider. In the engine the check is opt-in: it runs only when a harmonic plan sets `enforce_chordal_upper_voice_spacing`, which no shipped form does today; a test fixture is the only caller.',
      ja: '三声以上のテクスチュアでは、隣り合う上声部をオクターヴ以内に保ちます。そうすると和音が、伴奏の上に旋律が浮いた形ではなく一つの響きとして聞こえます。ここでは G5 と E4 の間が15半音あります。最下ペア（アルトとバス）は広くてもかまいません。エンジンではこの検査はオプトインで、和声プランが `enforce_chordal_upper_voice_spacing` を設定したときだけ動きます。現在、出荷されている形式はどれもこれを設定しておらず、使っているのはテスト用のフィクスチャだけです。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'bass', ja: 'バス' },
    upper: [{ key: 'g/5', duration: 'h', color: RED, issue: true }],
    middle: [{ key: 'e/4', duration: 'h', color: RED, issue: true }],
    lower: [{ key: 'c/3', duration: 'h' }],
    issues: [{ kind: 'vertical', label: '15 semitones', upperIndex: 0, middleIndex: 0 }],
  },

  spacingTrio: {
    ruleIds: ['spacing_adjacent_voices_within_octave'],
    badge: { en: 'Spacing', ja: '間隔' },
    title: {
      en: 'Three-voice spacing: tight on top, free below',
      ja: '三声の間隔 — 上は密に、下は自由に',
    },
    diagnosis: {
      en: 'The soprano-alto gap stays within an octave; the alto-bass gap may exceed it.',
      ja: 'ソプラノとアルトの間隔はオクターヴ以内、アルトとバスの間隔は超えてもかまいません。',
    },
    caption: {
      en: 'This is the rule as it actually applies — to real three-voice texture. Upper adjacent pairs are kept within an octave so the chord sounds connected; the bottom pair is allowed to spread because a wide gap above the bass is exactly how Bach voices keyboard music. On the middle chord the alto F4 stands 15 semitones above the bass D3, and that is fine. When the plan opts in, the validator checks the spacing at each chord start.',
      ja: 'このルールが本来適用される、実際の三声テクスチュアでの形です。上の隣接ペアをオクターヴ以内に保つことで和音はひとつながりに響きます。一方、最下ペアは広がってよく、バスの上に広い空間を取るのはバッハの鍵盤書法でもごく普通です。真ん中の和音ではアルトの F4 がバスの D3 から15半音離れていますが、問題ありません。和声プランがこの検査を有効にしている場合、検証器は各和音の開始点で間隔を検査します。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'bass', ja: 'バス' },
    upper: [{ key: 'e/5', color: GREEN }, { key: 'd/5' }, { key: 'c/5' }],
    middle: [{ key: 'g/4', color: GREEN }, { key: 'f/4' }, { key: 'e/4' }],
    lower: [{ key: 'c/3', color: GREEN }, { key: 'd/3' }, { key: 'e/3' }],
    issues: [
      { kind: 'vertical', label: 'within an octave', upperIndex: 0, middleIndex: 0, color: GREEN },
      {
        kind: 'vertical',
        label: 'bottom pair may spread',
        middleIndex: 1,
        lowerIndex: 1,
        color: AMBER,
      },
    ],
  },

  octaveInversion: {
    ruleIds: ['countersubject_invertible'],
    badge: { en: 'Invertible counterpoint', ja: '転回対位法' },
    title: { en: 'Inversion at the octave: 5 becomes 4', ja: '8度の転回 — 5度は4度になる' },
    diagnosis: {
      en: 'Line A never moves. Raise line B (blue) an octave and the fifth becomes a fourth, while the third becomes a sixth.',
      ja: '線A は動きません。線B（青）を1オクターヴ上げると、5度は4度に、3度は6度に変わります。',
    },
    caption: {
      en: 'Invertible counterpoint means two lines still work after swapping registers. Every interval maps to its complement: thirds become sixths, fifths become fourths, octaves become unisons. The third survives as a sixth. The fifth survives too, as a perfect fourth, but with only two voices sounding that fourth stands directly over the lowest note and counts as a dissonance. The engine reports a strong-beat fifth between a countersubject and the subject through `countersubject_invertible`, as information rather than a failure.',
      ja: '転回対位法とは、二つの旋律の上下を入れ替えても成立する書法のことです。転回するとすべての音程が補数に写り、3度は6度に、5度は4度に、オクターヴはユニゾンになります。3度は6度として生き残ります。5度も完全4度として残りますが、二声だけで鳴っているとその4度は最低音の真上に立つため、不協和として数えられます。エンジンは対主題と主唱のあいだの強拍上の5度を `countersubject_invertible` で報告しますが、これは失敗ではなく情報としての報告です。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upperLabel: { en: 'line A', ja: '線A' },
    lowerLabel: { en: 'line B', ja: '線B' },
    variantsHint: { en: 'raise line B an octave —', ja: '線Bを1オクターヴ上げる —' },
    upper: [{ key: 'c/5' }, { key: 'b/4' }],
    lower: [
      { key: 'f/4', color: SWAP_BLUE, annotation: 'P5' },
      { key: 'g/4', color: SWAP_BLUE, annotation: 'M3' },
    ],
    issues: [{ kind: 'vertical', label: 'P5', upperIndex: 0, lowerIndex: 0, color: AMBER }],
    variants: [
      { id: 'original', label: { en: 'original', ja: '原型' }, override: {} },
      {
        id: 'inverted',
        label: { en: 'inverted', ja: '転回' },
        override: {
          lower: [
            { key: 'f/5', color: SWAP_BLUE, annotation: 'P4' },
            { key: 'g/5', color: SWAP_BLUE, annotation: 'm6' },
          ],
          issues: [
            {
              kind: 'vertical',
              label: 'P4 over the bass',
              upperIndex: 0,
              lowerIndex: 0,
              color: AMBER,
            },
          ],
        },
      },
    ],
    verdict: 'caution',
  },

  invertibleSwap: {
    ruleIds: ['invertible_at_octave'],
    badge: { en: 'Invertible counterpoint', ja: '転回対位法' },
    title: {
      en: 'Lift one line an octave — and it still works',
      ja: '下の線を1オクターヴ上げても、成り立つ',
    },
    diagnosis: {
      en: 'Toggle the two: line A on top never moves; only line B (blue) rises an octave, and every third becomes a sixth.',
      ja: 'トグルで切り替えても、上の線A は動かない。下の線B（青）だけが1オクターヴ上がり、すべての3度が6度になる。',
    },
    caption: {
      en: 'Two short lines written to be invertible. Line A on top holds still in both views; only line B (blue) rises a whole octave when you switch to “inverted,” so the voices trade places and every interval maps to its octave complement — thirds become sixths — yet both versions stay consonant. That benign mapping is what `invertible_at_octave` relies on; the next example shows where it turns hostile.',
      ja: '転回できるように書いた、短い2本の線。上の線A は両方の表示で動かず、「転回」に切り替えると下の線B（青）だけが丸ごと1オクターヴ上がる。二声の上下が入れ替わり、音程はオクターヴの補数へ写る——3度は6度に——それでもどちらも協和のままです。この穏やかな写像こそ `invertible_at_octave` が当てにしているもので、次の譜例は、それが牙をむく場面です。',
    },
    time: '4/4',
    width: 460,
    upperClef: 'treble',
    lowerClef: 'treble',
    upperLabel: { en: 'line A', ja: '線A' },
    lowerLabel: { en: 'line B', ja: '線B' },
    verdict: 'good',
    variantsHint: { en: 'raise line B an octave —', ja: '線Bを1オクターヴ上げる —' },
    upper: [{ key: 'g/4' }, { key: 'a/4' }, { key: 'b/4' }, { key: 'g/4' }],
    lower: [
      { key: 'e/4', color: SWAP_BLUE, annotation: '3' },
      { key: 'c/4', color: SWAP_BLUE, annotation: '6' },
      { key: 'd/4', color: SWAP_BLUE, annotation: '6' },
      { key: 'e/4', color: SWAP_BLUE, annotation: '3' },
    ],
    variants: [
      { id: 'original', label: { en: 'original', ja: '原型' }, override: {} },
      {
        id: 'inverted',
        label: { en: 'inverted', ja: '転回' },
        override: {
          lower: [
            { key: 'e/5', color: SWAP_BLUE, annotation: '6' },
            { key: 'c/5', color: SWAP_BLUE, annotation: '3' },
            { key: 'd/5', color: SWAP_BLUE, annotation: '3' },
            { key: 'e/5', color: SWAP_BLUE, annotation: '6' },
          ],
        },
      },
    ],
  },

  bassSensitiveFourth: {
    ruleIds: ['vertical_dissonance'],
    badge: { en: 'Bass-sensitive consonance', ja: 'バス基準の協和判定' },
    title: { en: 'An upper-voice fourth can be legal', ja: '上声部間の4度は許される' },
    diagnosis: {
      en: 'C and F form a fourth, but both are consonant above the actual bass A.',
      ja: 'C と F は4度ですが、実際のバス A に対してはどちらも協和します。',
    },
    caption: {
      en: 'The validator classifies the whole sonority from its lowest sounding pitch. A fourth above the bass is dissonant unless a declared suspension or cadential 6/4 licenses it. This fourth lies between upper voices, so the F major chord in first inversion (A–C–F) is legal even on a structural accent. The soprano then steps down to E over the same bass, giving an A minor triad in root position.',
      ja: '検証器は、実際に鳴っている最低音を基準に響き全体を分類します。バス上の4度は、宣言された掛留または終止6/4でない限り不協和です。この4度は上声部間にあるので、ヘ長三和音の第1転回形（A–C–F）は構造的アクセント上でも合法です。続いてソプラノが同じバスの上で E へ下り、イ短三和音の基本形になります。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'bass', ja: 'バス' },
    verdict: 'good',
    upper: [
      { key: 'f/5', annotation: 'P4', color: GREEN },
      { key: 'e/5', color: GREEN },
    ],
    middle: [
      { key: 'c/5', color: GREEN },
      { key: 'c/5', color: GREEN },
    ],
    lower: [
      { key: 'a/3', color: GREEN },
      { key: 'a/3', color: GREEN },
    ],
    issues: [
      {
        kind: 'vertical',
        label: 'legal upper-voice 4th',
        upperIndex: 0,
        middleIndex: 0,
        color: GREEN,
      },
    ],
  },

  similarMotion: {
    ruleIds: [],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: 'Similar motion into an imperfect interval', ja: '不完全協和への並達' },
    diagnosis: {
      en: 'Both voices rise by different amounts, from a fifth to a sixth.',
      ja: '両声部が異なる幅で上行し、5度から6度へ移ります。',
    },
    caption: {
      en: 'The upper voice climbs a third while the lower voice steps up a second, so the interval changes from P5 to M6. Similar motion is only a risk when it lands on a perfect interval; arriving on a third or sixth this way is ordinary writing, and no rule looks at it.',
      ja: '上声が3度上がり、下声は2度上がるので、音程は完全5度から長6度に変わります。並達（同方向で幅の違う運動）が危険になるのは完全音程に着地するときだけです。3度や6度へこうして入るのはごく普通の書き方で、どのルールも検査しません。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'c/5', annotation: 'P5' },
      { key: 'e/5', annotation: 'M6', color: GREEN },
    ],
    lower: [{ key: 'f/4' }, { key: 'g/4', color: GREEN }],
    issues: [
      {
        kind: 'motion',
        label: 'similar, into M6',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
        color: GREEN,
      },
    ],
  },

  contraryPerfects: {
    ruleIds: ['anti_parallel_perfect', 'battuta'],
    badge: { en: 'Contrary motion', ja: '反行' },
    title: { en: 'Contrary motion into perfect intervals', ja: '反行で完全音程へ入る' },
    diagnosis: {
      en: 'A fifth moves to a twelfth in contrary motion: the same perfect class twice, so anti_parallel_perfect fires.',
      ja: '5度が反行で12度へ移ります。同じ完全音程クラスが2回続くので、anti_parallel_perfect が発火します。',
    },
    caption: {
      en: 'Contrary motion does not hide a repeated perfect interval: C–F to D–G is still fifth after fifth, an octave apart. The other two views show arrivals on an octave from a sixth. When the upper voice drops a third into the octave, the engine calls it `battuta` and rejects it; when the upper voice steps down instead, the same arrival is the normal way to close a phrase and passes.',
      ja: '反行しても、完全音程の反復は隠れません。C–F から D–G へ進むのは、オクターヴ違いとはいえ5度の連続です。ほかの二つの表示は、6度からオクターヴへの到達です。上声が3度下行してオクターヴに入ると、エンジンはこれを `battuta` として退けます。上声が順次下行する場合は、同じ到達でもフレーズを閉じるごく普通の形で、検査を通ります。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/5', annotation: 'P5' },
      { key: 'd/5', annotation: 'P12', color: RED, issue: true },
    ],
    lower: [{ key: 'f/4' }, { key: 'g/3', color: RED, issue: true }],
    issues: [
      {
        kind: 'motion',
        label: 'contrary, 5th to 5th',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
      },
    ],
    variantsHint: { en: 'three contrary arrivals —', ja: '三つの反行の到達——' },
    variants: [
      { id: 'anti', label: { en: 'fifth to fifth', ja: '5度→5度' }, override: {} },
      {
        id: 'battuta',
        label: { en: 'leap into 8ve', ja: '跳躍で8度へ' },
        override: {
          diagnosis: {
            en: 'From a sixth, the upper voice leaps down a third onto the octave while the bass rises: battuta.',
            ja: '6度から、バスが上がるあいだに上声が3度下行跳躍してオクターヴに入ります。これが battuta です。',
          },
          upper: [
            { key: 'e/5', annotation: 'M13' },
            { key: 'c/5', annotation: 'P8', color: RED, issue: true },
          ],
          lower: [{ key: 'g/3' }, { key: 'c/4', color: RED, issue: true }],
          issues: [
            {
              kind: 'motion',
              label: 'upper leaps down',
              fromUpper: 0,
              toUpper: 1,
              fromLower: 0,
              toLower: 1,
            },
          ],
        },
      },
      {
        id: 'step',
        label: { en: 'step into 8ve', ja: '順次で8度へ' },
        override: {
          diagnosis: {
            en: 'The same contrary arrival on an octave, but the upper voice steps down: allowed.',
            ja: '同じ反行のオクターヴ到達ですが、上声は順次下行します。これは許されます。',
          },
          upper: [
            { key: 'd/5', annotation: 'M13' },
            { key: 'c/5', annotation: 'P8', color: GREEN },
          ],
          lower: [{ key: 'f/3' }, { key: 'c/4', color: GREEN }],
          issues: [
            {
              kind: 'motion',
              label: 'upper steps down',
              fromUpper: 0,
              toUpper: 1,
              fromLower: 0,
              toLower: 1,
              color: GREEN,
            },
          ],
        },
      },
    ],
  },
}
