import type { StaffExampleDef } from './types'
import { AMBER, GREEN, RED } from './types'

/**
 * Chapter 3 — Dissonance treatment.
 * Strong-beat consonance, weak-beat non-chord tones, and the four
 * declared suspension figures.
 */
export const dissonanceExamples: Record<string, StaffExampleDef> = {
  strongBeatDissonance: {
    ruleIds: ['strong_beat_dissonance'],
    badge: { en: 'Strong beat', ja: '強拍' },
    title: { en: 'Strong-beat non-chord tone', ja: '強拍の非和声音' },
    diagnosis: {
      en: 'The red downbeat note is not root, third, or fifth of the active triad.',
      ja: '赤い小節頭の音が、その場の三和音の根音・第3音・第5音ではありません。',
    },
    caption: {
      en: 'Downbeats are structural anchors. Generated notes are expected to belong to the active triad there.',
      ja: '小節頭は構造的な支点です。生成音はその場の三和音に属する必要があります。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [{ key: 'f/4', annotation: 'NCT', color: RED, issue: true }, { key: 'e/4' }],
    lower: [{ key: 'c/3' }, { key: 'c/3' }],
    issues: [{ kind: 'note', label: 'not in C-E-G', upperIndex: 0 }],
  },

  verticalDissonance: {
    ruleIds: ['vertical_dissonance'],
    badge: { en: 'Vertical', ja: '縦の響き' },
    title: { en: 'Unsupported vertical dissonance', ja: '支えのない垂直的不協和' },
    diagnosis: {
      en: 'The simultaneous red interval is dissonant on a structural accent, with no declared suspension or cadential 6/4 behind it.',
      ja: '赤い同時音程が構造的アクセント上で不協和になっていて、宣言された掛留や終止6/4の裏付けがありません。',
    },
    caption: {
      en: 'This check samples simultaneous voices on structural accents and blames the editable Compose side of the pair. A passing-tone shape does not help here: on an accent, only a declared suspension or cadential 6/4 licenses a dissonance.',
      ja: '構造的アクセントで同時に鳴る声部をサンプリングし、修正可能な Compose 側を問題として扱います。経過音の形をしていても、ここでは救われません。アクセント上の不協和を許すのは、宣言された掛留と終止6/4だけです。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [{ key: 'd/4', annotation: '2nd', color: RED, issue: true }, { key: 'e/4' }],
    lower: [{ key: 'c/3', color: RED, issue: true }, { key: 'c/3' }],
    issues: [{ kind: 'vertical', label: 'unsupported dissonance', upperIndex: 0, lowerIndex: 0 }],
  },

  passingTone: {
    ruleIds: ['unprepared_dissonance'],
    verdict: 'good',
    badge: { en: 'Allowed weak beat', ja: '許容される弱拍' },
    title: { en: 'Passing dissonance on a weak beat', ja: '弱拍の経過的不協和' },
    diagnosis: {
      en: 'The middle non-chord tone is approached and left by step.',
      ja: '中央の非和声音は、前後を順次進行でつないでいます。',
    },
    caption: {
      en: 'The same dissonance would be unsafe as a structural arrival; stepwise context makes it a passing tone.',
      ja: '同じ不協和でも、構造的な到達点なら危険です。順次進行の文脈があるため経過音として読めます。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'e/4', annotation: '3' },
      { key: 'd/4', annotation: 'PT', color: AMBER, issue: true },
      { key: 'c/4', annotation: '8' },
    ],
    lower: [{ key: 'c/3' }, { key: 'c/3', color: AMBER, issue: true }, { key: 'c/3' }],
    issues: [
      { kind: 'vertical', label: 'weak dissonance', upperIndex: 1, lowerIndex: 1 },
      { kind: 'motion', label: 'stepwise in/out', fromUpper: 0, toUpper: 2 },
    ],
  },

  neighborTone: {
    ruleIds: ['unprepared_dissonance'],
    verdict: 'good',
    badge: { en: 'Allowed weak beat', ja: '許容される弱拍' },
    title: { en: 'Neighbor tone', ja: '刺繍音' },
    diagnosis: {
      en: 'The line steps down to a dissonance and returns to the same note.',
      ja: '同じ音から半音下の不協和音へ降り、元の音へ戻っています。',
    },
    caption: {
      en: 'A neighbor tone decorates one pitch by stepping away and back. Like the passing tone, it is legible because both the approach and the departure are steps — the validator accepts it on a weak beat.',
      ja: '刺繍音は、一つの音から順次進行で離れてすぐ戻る装飾です。経過音と同じく、出入りがどちらも順次進行なので意味が聞き取れます。弱拍であれば検証器も許容します。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/4', annotation: '8' },
      { key: 'b/3', annotation: 'N', color: AMBER, issue: true },
      { key: 'c/4', annotation: '8' },
    ],
    lower: [{ key: 'c/3' }, { key: 'c/3', color: AMBER, issue: true }, { key: 'c/3' }],
    issues: [
      { kind: 'vertical', label: 'weak dissonance', upperIndex: 1, lowerIndex: 1 },
      { kind: 'motion', label: 'step away, step back', fromUpper: 0, toUpper: 2 },
    ],
  },

  unpreparedDissonance: {
    ruleIds: ['unprepared_dissonance'],
    badge: { en: 'Engine rejects', ja: 'エンジンは不可' },
    title: {
      en: 'Escape tone: a real figure the engine rejects',
      ja: '逸音 — 実在する音型をエンジンは退ける',
    },
    diagnosis: {
      en: 'The weak-beat D is entered by step but left by leap, so it is neither a passing nor a neighbor tone.',
      ja: '弱拍の D は順次進行で入りますが、跳躍で離れるため、経過音でも刺繍音でもありません。',
    },
    caption: {
      en: 'Stepping off a chord tone and then leaping away in the other direction is an escape tone (échappée), a figure Baroque composers use freely, often to decorate a cadence. The engine is more conservative than the style. `unprepared_dissonance` accepts a weak-beat non-chord tone only when it is both approached and left by step, so it rejects this one.',
      ja: '和声音から順次進行で離れ、反対方向へ跳躍して去るこの形は逸音（エシャペ）で、バロックの作曲家が終止の装飾などで自由に使う音型です。エンジンはこの様式より保守的です。`unprepared_dissonance` は、弱拍の非和声音を順次進行で入って順次進行で出る場合にだけ認めるので、この音は退けられます。',
    },
    time: '3/4',
    width: 520,
    upperClef: 'treble',
    lowerClef: 'bass',
    verdict: 'caution',
    upper: [
      { key: 'e/4' },
      { key: 'd/4', annotation: 'ET', color: AMBER, issue: true },
      { key: 'g/4', annotation: 'leap', color: AMBER },
    ],
    lower: [{ key: 'c/3' }, { key: 'c/3', color: AMBER }, { key: 'c/3' }],
    issues: [
      { kind: 'vertical', label: 'dissonance', upperIndex: 1, lowerIndex: 1 },
      { kind: 'motion', label: 'leaves by leap', fromUpper: 1, toUpper: 2 },
    ],
  },

  suspension43: {
    ruleIds: [
      'suspension_preparation',
      'suspension_metrical_accent',
      'suspension_resolution_step_down',
    ],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: '4-3 suspension', ja: '4-3の掛留' },
    diagnosis: {
      en: 'C is prepared on a weak beat, tied into the downbeat as a fourth over G, then falls to B, a third.',
      ja: 'C は弱拍で準備され、タイで小節頭へ持ち越されて G 上の4度になり、3度の B へ下行します。',
    },
    caption: {
      en: 'The most common suspension at cadences. Preparation: C sounds on the weak second beat as a consonant third above the bass A. Suspension: the tie carries it over the bar line while the bass moves to G, so the dissonant fourth arrives on the downbeat, the strongest beat in the bar. Resolution: on the next, weaker beat the voice falls one step to B, the third of the G chord, and the phrase closes on C. The dissonance must sit on the stronger beat; prepare on the downbeat and suspend on a weak beat, and the figure loses its weight.',
      ja: '終止で最もよく使われる掛留です。準備：C が弱い2拍目に、バス A の上の協和な3度として鳴ります。掛留：タイで小節線を越えて保持され、そのあいだにバスが G へ動くので、不協和な4度は小節で最も強い小節頭に現れます。解決：続く弱い拍で一音下がって G の和音の3度 B に落ち着き、フレーズは C で閉じます。不協和はより強い拍に置く必要があります。小節頭で準備して弱拍で掛留させると、この型の重みが失われます。',
    },
    time: '3/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'e/5' },
      { key: 'c/5', duration: 'h', annotation: 'prep', tie: true },
      { key: 'c/5', annotation: '4', color: AMBER, issue: true },
      { key: 'b/4', annotation: '3', color: GREEN },
      { key: 'c/5' },
    ],
    lower: [
      { key: 'c/4' },
      { key: 'a/3', duration: 'h' },
      { key: 'g/3', duration: 'h', color: AMBER, issue: true },
      { key: 'c/3' },
    ],
    issues: [
      { kind: 'bracket', label: 'prep - suspension - resolution', fromUpper: 1, toUpper: 3 },
      { kind: 'vertical', label: '4 -> 3', upperIndex: 2, lowerIndex: 2 },
      { kind: 'motion', label: 'step down', fromUpper: 2, toUpper: 3 },
    ],
  },

  suspension76: {
    ruleIds: [
      'suspension_preparation',
      'suspension_metrical_accent',
      'suspension_resolution_step_down',
      'suspension_seventh_sixth',
    ],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: '7-6 suspension', ja: '7-6の掛留' },
    diagnosis: {
      en: 'B is prepared as a sixth over D, held into the downbeat as a seventh over C, then falls to A, a sixth.',
      ja: 'B は D 上の6度として準備され、小節頭へ保持されて C 上の7度になり、6度の A へ下行します。',
    },
    caption: {
      en: 'The bass steps down from D to C under a held B: what was a consonant sixth becomes a seventh on the downbeat, and the upper voice resolves down to the sixth while the bass stays put. The bracket marks the three points the material declaration requires: preparation, suspension, resolution. The dedicated rule additionally verifies a genuine seventh above the bass that resolves to a genuine sixth.',
      ja: '保持された B の下でバスが D から C へ一歩下がります。協和の6度だった音が小節頭で7度になり、バスがそのまま留まるあいだに上声が6度へ下行して解決します。括弧は素材宣言が要求する三点、準備・掛留・解決を示します。専用ルールはさらに、バス上に本物の7度ができ、本物の6度へ解決することまで確認します。',
    },
    time: '3/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'a/4' },
      { key: 'b/4', duration: 'h', annotation: 'prep', tie: true },
      { key: 'b/4', annotation: '7', color: AMBER, issue: true },
      { key: 'a/4', duration: 'h', annotation: '6', color: GREEN },
    ],
    lower: [
      { key: 'd/3', duration: 'hd' },
      { key: 'c/3', duration: 'hd', color: AMBER, issue: true },
    ],
    issues: [
      { kind: 'bracket', label: 'prep - suspension - resolution', fromUpper: 1, toUpper: 3 },
      { kind: 'vertical', label: '7 -> 6', upperIndex: 2, lowerIndex: 1 },
      { kind: 'motion', label: 'step down', fromUpper: 2, toUpper: 3 },
    ],
  },

  suspension98: {
    ruleIds: [
      'suspension_preparation',
      'suspension_metrical_accent',
      'suspension_resolution_step_down',
    ],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: '9-8 suspension', ja: '9-8の掛留' },
    diagnosis: {
      en: 'D is prepared as a fifth over G, held into the downbeat as a ninth over C, then falls into the octave.',
      ja: 'D は G 上の5度として準備され、小節頭へ保持されて C 上の9度になり、オクターヴへ下行します。',
    },
    caption: {
      en: 'The bass moves from G to C, dominant to tonic, under a held D, which becomes a ninth on the downbeat and resolves down into the octave over the same bass. The 9-8 suspension resolves into a perfect interval, so it sounds more final than 7-6 or 4-3. Bach often reserves it for moments where the texture settles.',
      ja: '保持された D の下でバスが G から C へ、属音から主音へ動きます。D は小節頭で9度になり、同じバスの上でオクターヴへ下行して解決します。9-8の掛留は完全音程へ解決するため、7-6や4-3よりも収束感が強く響きます。テクスチュアが落ち着く場面でよく使われる型です。',
    },
    time: '3/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'b/4' },
      { key: 'd/5', duration: 'h', annotation: 'prep', tie: true },
      { key: 'd/5', annotation: '9', color: AMBER, issue: true },
      { key: 'c/5', duration: 'h', annotation: '8', color: GREEN },
    ],
    lower: [
      { key: 'g/3', duration: 'hd' },
      { key: 'c/3', duration: 'hd', color: AMBER, issue: true },
    ],
    issues: [
      { kind: 'bracket', label: 'prep - suspension - resolution', fromUpper: 1, toUpper: 3 },
      { kind: 'vertical', label: '9 -> 8', upperIndex: 2, lowerIndex: 1 },
      { kind: 'motion', label: 'step down', fromUpper: 2, toUpper: 3 },
    ],
  },

  suspensionChain: {
    ruleIds: [
      'suspension_seventh_sixth',
      'suspension_metrical_accent',
      'suspension_resolution_step_down',
    ],
    badge: { en: 'Allowed pattern', ja: '許容される型' },
    title: { en: 'The 7-6 chain', ja: '7-6の連鎖' },
    diagnosis: {
      en: 'Each resolution becomes the preparation of the next suspension as the bass walks down; every seventh lands on beat 1 or 3.',
      ja: 'バスが順次下行するあいだ、各解決音がそのまま次の掛留の準備音になります。7度はどれも1拍目か3拍目に来ます。',
    },
    caption: {
      en: 'Chained, the 7-6 figure becomes a vehicle: the upper voice is tied over each bass step, clashes at a seventh, resolves to a sixth — and that sixth is already the preparation for the next seventh. Each preparation sits on a weak beat (2 or 4) and each seventh on the accented beat after it (3 or 1), so every link keeps the dissonance on the stronger side of the tie. The syncopated upper line against the steadily falling bass is one of the most recognizable sounds in Baroque sequences.',
      ja: '連鎖させると 7-6 は乗り物になります。上声はバスの一歩ごとにタイで持ち越され、7度でぶつかり、6度へ解決します——そしてその6度が、もう次の7度の準備音です。準備音はどれも弱拍（2拍目か4拍目）にあり、7度はその次のアクセントのある拍（3拍目か1拍目）に来るので、どの鎖でも不協和はタイの強い側に置かれます。着実に下りるバスに対して上声がシンコペーションで遅れてゆくこの響きは、バロックのゼクエンツで最も耳に残る音のひとつです。',
    },
    time: '4/4',
    bars: 2,
    width: 680,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'e/5' },
      { key: 'c/5', annotation: 'prep', tie: true },
      { key: 'c/5', annotation: '7', color: AMBER },
      { key: 'b/4', annotation: '6', color: GREEN, tie: true },
      { key: 'b/4', annotation: '7', color: AMBER },
      { key: 'a/4', annotation: '6', color: GREEN, tie: true },
      { key: 'a/4', annotation: '7', color: AMBER },
      { key: 'g/4', annotation: '6', color: GREEN },
    ],
    lower: [
      { key: 'e/3', duration: 'h' },
      { key: 'd/3', duration: 'h' },
      { key: 'c/3', duration: 'h' },
      { key: 'b/2', duration: 'h' },
    ],
    issues: [
      {
        kind: 'bracket',
        label: '7-6 rides the falling bass',
        fromUpper: 2,
        toUpper: 7,
        color: AMBER,
      },
      { kind: 'motion', label: 'bass steps down', fromLower: 0, toLower: 3, color: GREEN },
    ],
  },

  suspension23: {
    ruleIds: ['suspension_resolution_step_down', 'suspension_interval'],
    badge: { en: 'Teaching example', ja: '理論の譜例' },
    title: { en: '2-3 suspension in the bass', ja: 'バスの2-3掛留' },
    diagnosis: {
      en: 'The bass holds B into the downbeat under the upper C, forming a ninth (a compound second), then falls to A, a tenth.',
      ja: 'バスが B を小節頭まで保持し、上声の C との間に9度（オクターヴを加えた2度）を作り、A へ下行して10度になります。',
    },
    caption: {
      en: 'In a 2-3 suspension the suspended note is in the bass. Preparation: B sounds on beat 3 as a consonant tenth below D. Suspension: the bass holds B over the bar line while the upper voice steps down to C, so the dissonant second (here a ninth) falls on the downbeat. Resolution: the bass falls one step to A and the interval opens to a tenth, a compound third. The upper C simply holds; the voice that resolves is the one that was suspended. The engine declares this as a `Sus2_3` pattern: the suspended voice must be the lowest voice, and all four suspension types resolve down. No form emits it today.',
      ja: '2-3掛留では、掛留される音はバスにあります。準備：B が3拍目に、D の下の協和な10度として鳴ります。掛留：バスが B を小節線越しに保持し、そのあいだに上声が C へ下りるので、不協和な2度（ここでは9度）は小節頭に来ます。解決：バスが一歩下がって A になり、音程は10度（オクターヴを加えた3度）に開きます。上声の C は保持されたままで、解決するのは掛留されていた声部のほうです。エンジンはこれを `Sus2_3` として宣言しており、掛留される声部は最低声部でなければならず、4種の掛留はすべて下行で解決します。現在、この型を生成する形式はありません。',
    },
    time: '4/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'e/4', duration: 'h' },
      { key: 'd/4', duration: 'h' },
      { key: 'c/4', duration: 'w' },
    ],
    lower: [
      { key: 'c/3', duration: 'h' },
      { key: 'b/2', duration: 'h', annotation: 'prep', tie: true },
      { key: 'b/2', duration: 'h', annotation: '2', color: AMBER, issue: true },
      { key: 'a/2', duration: 'h', annotation: '3', color: GREEN },
    ],
    issues: [
      { kind: 'bracket', label: 'prep - suspension - resolution', fromLower: 1, toLower: 3 },
      { kind: 'vertical', label: '9th (2)', upperIndex: 2, lowerIndex: 2 },
      { kind: 'motion', label: 'bass resolves down', fromLower: 2, toLower: 3, color: GREEN },
    ],
  },

  chordSeventhOnBeat: {
    ruleIds: ['strong_beat_dissonance', 'vertical_dissonance'],
    badge: { en: 'One chord test', ja: '共通の和音判定' },
    title: { en: 'A chord seventh on the downbeat', ja: '小節頭の和音の7度' },
    diagnosis: {
      en: 'F is the seventh of G7, and F against G is a pair of chord tones, so both accent rules accept it.',
      ja: 'F は G7 の第7音で、G に対する F は和音の構成音どうしの組なので、二つのアクセント規則はどちらも受け入れます。',
    },
    caption: {
      en: 'strong_beat_dissonance and vertical_dissonance read the same chord-membership test. When the plan declares a seventh, the seventh itself passes the first rule, and a pair whose two tones both belong to the chord passes the second: the seventh against the root, the tritone of V7, the fourth inside V4/3. In Baroque practice the seventh of V7 on a strong beat is normal, provided it resolves down by step, as F does to E here. Switch to the second figure for a fourth that belongs to no chord.',
      ja: 'strong_beat_dissonance と vertical_dissonance は、同じ和音所属の判定を使います。プランが7度を宣言していれば、7度そのものが前者を通り、二つの音がどちらも和音に属する組は後者を通ります。根音に対する7度、V7 の三全音、V4/3 の内部の4度がその例です。バロックの実践では、V7 の第7音を強拍に置くのはごく普通で、ここで F が E へ下りるように、順次下行して解決すれば問題ありません。二つ目の図では、どの和音にも属さない4度を示します。',
    },
    time: '2/4',
    bars: 2,
    width: 460,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'f/4', duration: 'h', annotation: '7', color: GREEN },
      { key: 'e/4', duration: 'h', annotation: '3', color: GREEN },
    ],
    lower: [
      { key: 'g/2', duration: 'h' },
      { key: 'c/3', duration: 'h' },
    ],
    issues: [
      {
        kind: 'vertical',
        label: 'm7 over G: chord tones',
        upperIndex: 0,
        lowerIndex: 0,
        color: GREEN,
      },
      { kind: 'motion', label: 'resolves down', fromUpper: 0, toUpper: 1, color: GREEN },
    ],
    variants: [
      { id: 'seventh', label: { en: 'V7 seventh', ja: 'V7 の7度' }, override: {} },
      {
        id: 'fourth',
        label: { en: 'Non-chord fourth', ja: '和音外の4度' },
        override: {
          diagnosis: {
            en: 'C is not a tone of G7, so the fourth over the bass has no chord behind it and no suspension license.',
            ja: 'C は G7 の構成音ではないため、バス上の4度は和音の裏付けも掛留の裏付けもありません。',
          },
          caption: {
            en: 'The chord test is not a blanket pass. A fourth over the bass outside the declared sonority still needs a suspension or a cadential 6/4 license; here C is neither a chord tone nor prepared, so both rules flag it even though it steps down to B.',
            ja: '和音の判定は無条件の許可ではありません。宣言された響きの外にあるバス上の4度には、掛留か終止6/4の裏付けが必要です。ここでは C が和音の構成音でも準備された音でもないため、B へ順次下行していても、二つの規則がどちらも検出します。',
          },
          upper: [
            { key: 'c/4', duration: 'h', annotation: '4th', color: RED, issue: true },
            { key: 'b/3', duration: 'h' },
          ],
          lower: [
            { key: 'g/2', duration: 'h', color: RED },
            { key: 'g/2', duration: 'h' },
          ],
          issues: [
            { kind: 'vertical', label: 'fourth over G', upperIndex: 0, lowerIndex: 0 },
            { kind: 'motion', label: 'steps down', fromUpper: 0, toUpper: 1, color: AMBER },
          ],
        },
      },
    ],
  },
}
