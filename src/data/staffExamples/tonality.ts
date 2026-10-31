import type { StaffExampleDef } from './types'
import { AMBER, GREEN, RED } from './types'

/**
 * Chapter 5 — Tonal grammar.
 * Cadence types, leading-tone and seventh doubling, cross relations,
 * applied dominants, and pivot modulation.
 */
export const tonalityExamples: Record<string, StaffExampleDef> = {
  cadence: {
    ruleIds: ['cadence_voice_leading'],
    badge: { en: 'Engine cadence cell', ja: 'エンジン終止セル' },
    title: { en: 'Engine perfect-cadence pattern', ja: 'エンジンの完全終止パターン' },
    diagnosis: {
      en: 'This cell shows the engine’s narrow leading-tone-to-tonic and bass V-to-I pattern.',
      ja: 'このセルは、エンジンが使う限定的な導音→主音とバスの V→I の型を示します。',
    },
    caption: {
      en: 'In standard theory, a perfect authentic cadence is V–I with both chords in root position and scale degree 1 in the highest voice of the final tonic. A soprano 7→1 approach is one common realization, not a requirement. This figure shows the narrower 7→1 pattern used by the validator, which checks the declared cadence type rather than chord labels alone.',
      ja: '標準的な完全正格終止は、V→I、両和音の根位置、そして最後の主和音の最高声部が第1音度、という条件を満たします。ソプラノの 7→1 はよくある実現例の一つで、必須条件ではありません。この譜例は、検証器が使うより狭い 7→1 の型を示し、和音名だけでなく宣言された終止型も確認します。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'b/4', annotation: 'LT' },
      { key: 'c/5', annotation: 'I', color: GREEN, issue: true },
    ],
    lower: [
      { key: 'g/2', annotation: 'V' },
      { key: 'c/3', annotation: 'I', color: GREEN, issue: true },
    ],
    issues: [
      {
        kind: 'motion',
        label: 'engine 7 -> 1 / V -> I',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
      },
      { kind: 'vertical', label: 'cadence', upperIndex: 1, lowerIndex: 1, color: GREEN },
    ],
  },

  imperfectCadence: {
    ruleIds: ['cadence_voice_leading'],
    badge: { en: 'Cadence cell', ja: '終止型' },
    title: { en: 'Imperfect authentic cadence', ja: '不完全正格終止' },
    diagnosis: {
      en: 'V moves to I in root position, but the soprano ends on the third of the tonic chord.',
      ja: 'V から根位置の I へ進みますが、ソプラノは主和音の第3音で終わります。',
    },
    caption: {
      en: "An authentic V–I close that misses one condition of the perfect cadence. Here the soprano rises 2→3 and ends on E, while the leading tone resolves in the alto. The close still sounds like an arrival, only less final. The engine's imperfect cell checks the bass V→I and asks only that the upper voice land on a tone of the tonic triad.",
      ja: '完全正格終止の条件を一つ欠いた V–I の終止です。ここではソプラノが 2→3 と上がって E で終わり、導音はアルトで解決します。到着感はありますが、終わり方はやや柔らかくなります。エンジンの不完全終止セルは、バスの V→I と、上声が主和音の構成音に着地することだけを確認します。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'bass', ja: 'バス' },
    upper: [
      { key: 'd/5', annotation: '2' },
      { key: 'e/5', annotation: '3', color: AMBER, issue: true },
    ],
    middle: [
      { key: 'b/4', annotation: 'LT' },
      { key: 'c/5', color: GREEN },
    ],
    lower: [
      { key: 'g/2', annotation: 'V' },
      { key: 'c/3', annotation: 'I', color: GREEN },
    ],
    issues: [
      { kind: 'note', label: 'ends on 3, not 1', upperIndex: 1, color: AMBER },
      { kind: 'motion', label: 'V -> I', fromLower: 0, toLower: 1, color: GREEN },
    ],
    variants: [
      { id: 'third', label: { en: 'Soprano on 3', ja: 'ソプラノが第3音' }, override: {} },
      {
        id: 'inverted',
        label: { en: 'V6 → I', ja: 'V6 → I' },
        override: {
          diagnosis: {
            en: 'The soprano ends on the tonic, but the dominant stands on its third, B, so the bass rises by step instead of falling a fifth.',
            ja: 'ソプラノは主音で終わりますが、属和音は第3音 B の上に立つため、バスは5度下がる代わりに順次上がります。',
          },
          caption: {
            en: 'The other way to miss a perfect cadence: the dominant chord is inverted. With B in the bass (V6) the bass line rises B→C; the soprano still closes 2→1. Standard theory calls this imperfect, and the engine agrees: the perfect cell needs the root-position dominant (5→1 in the bass), so V6 belongs to the imperfect authentic type, which accepts the inversion the plan declares.',
            ja: '完全終止を外すもう一つの形は、属和音の転回です。B がバスにある V6 では、バスは B→C と上がり、ソプラノは 2→1 で終わります。標準的な理論ではこれを不完全終止と呼び、エンジンも同じ扱いです。完全終止セルは根位置の属音（バスの 5→1）を求めるため、V6 は不完全正格終止の型に属し、こちらはプランが宣言する転回形を受け入れます。',
          },
          upper: [
            { key: 'd/5', annotation: '2' },
            { key: 'c/5', annotation: '1', color: GREEN },
          ],
          middle: [{ key: 'g/4' }, { key: 'g/4', color: GREEN }],
          lower: [
            { key: 'b/2', annotation: 'V6', color: AMBER, issue: true },
            { key: 'c/3', annotation: 'I', color: GREEN },
          ],
          issues: [
            { kind: 'note', label: 'inverted V', lowerIndex: 0, color: AMBER },
            { kind: 'motion', label: 'bass rises a step', fromLower: 0, toLower: 1, color: AMBER },
          ],
        },
      },
    ],
  },

  plagalCadence: {
    ruleIds: ['cadence_voice_leading'],
    badge: { en: 'Cadence cell', ja: '終止型' },
    title: { en: 'Plagal cadence (IV - I)', ja: '変格終止（IV - I）' },
    diagnosis: {
      en: 'The bass falls from the subdominant to the tonic while the upper voice holds the tonic.',
      ja: 'バスが下属音から主音へ進み、上声は主音を保持します。',
    },
    caption: {
      en: 'The "Amen" cadence. There is no leading tone, so the sense of closure comes from the bass motion IV to I. The validator recognizes the plagal type from the declared cadence event, checks the bass IV → I, and requires the upper voice to land on a tone of the tonic chord.',
      ja: 'いわゆる「アーメン終止」です。導音を含まないため、終止感はバスの IV→I の進行から生まれます。検証器は宣言された終止イベントから変格終止と認識し、バスの IV→I と、上声が主和音の構成音に着地していることを確認します。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/5', annotation: 'common tone' },
      { key: 'c/5', annotation: 'I', color: GREEN },
    ],
    lower: [
      { key: 'f/3', annotation: 'IV' },
      { key: 'c/3', annotation: 'I', color: GREEN, issue: true },
    ],
    issues: [
      { kind: 'motion', label: 'IV -> I', fromLower: 0, toLower: 1, color: GREEN },
      { kind: 'vertical', label: 'plagal close', upperIndex: 1, lowerIndex: 1, color: GREEN },
    ],
  },

  halfCadence: {
    ruleIds: ['cadence_voice_leading'],
    verdict: 'good',
    badge: { en: 'Cadence cell', ja: '終止型' },
    title: { en: 'Half cadence (ends on V)', ja: '半終止（V で止まる）' },
    diagnosis: {
      en: 'The phrase stops on the dominant — a musical comma, not a period.',
      ja: 'フレーズが属和音の上で止まります。句点ではなく読点にあたる終止です。',
    },
    caption: {
      en: 'A half cadence parks the music on V and leaves it expecting continuation. Inside a generated piece it articulates phrase boundaries without closing the paragraph; the final cadence of a section is authentic instead.',
      ja: '半終止は音楽を V の上に留め、続きを期待させたまま区切ります。生成曲の内部ではフレーズの切れ目を作りつつ段落は閉じない役割を持ち、セクションの最後では代わりに正格終止が置かれます。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'c/5', annotation: 'I' },
      { key: 'b/4', annotation: 'V', color: AMBER },
    ],
    lower: [{ key: 'c/3' }, { key: 'g/2', annotation: 'V', color: AMBER, issue: true }],
    issues: [
      { kind: 'motion', label: 'comes to rest on V', fromLower: 0, toLower: 1, color: AMBER },
      { kind: 'vertical', label: 'open ending', upperIndex: 1, lowerIndex: 1, color: AMBER },
    ],
  },

  deceptiveCadence: {
    ruleIds: ['cadence_voice_leading'],
    badge: { en: 'Cadence cell', ja: '終止型' },
    title: { en: 'Deceptive cadence (V - vi)', ja: '偽終止（V - vi）' },
    diagnosis: {
      en: 'The leading tone still resolves up, but the bass sidesteps to the sixth degree.',
      ja: '導音は上行解決しますが、バスは主音ではなく第6音へ逸れます。',
    },
    caption: {
      en: 'Everything promises a final close — then the bass moves to vi instead of I. Bach uses the deception to extend a phrase that seemed finished. The validator accepts the declared deceptive type only when the bass really arrives on the sixth degree.',
      ja: 'すべてが完全な終止を予感させたところで、バスが I ではなく vi へ進みます。終わったように見せたフレーズを引き延ばす、バッハ常用の手法です。検証器は宣言が偽終止のとき、バスが本当に第6音へ到達したかを確認します。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'b/4', annotation: 'LT' },
      { key: 'c/5', annotation: 'resolves', color: GREEN },
    ],
    lower: [
      { key: 'g/2', annotation: 'V' },
      { key: 'a/2', annotation: 'vi', color: AMBER, issue: true },
    ],
    issues: [
      { kind: 'motion', label: 'bass evades I', fromLower: 0, toLower: 1, color: AMBER },
      { kind: 'vertical', label: 'V -> vi', upperIndex: 1, lowerIndex: 1, color: AMBER },
    ],
  },

  phrygianCadence: {
    ruleIds: ['cadence_voice_leading'],
    badge: { en: 'Cadence cell', ja: '終止型' },
    title: { en: 'Phrygian cadence (iv6 - V in minor)', ja: 'フリギア終止（短調の iv6 - V）' },
    diagnosis: {
      en: 'The bass descends by half step onto the dominant while the upper voice rises by step.',
      ja: 'バスが半音下行して属音に到達し、上声は順次上行します。',
    },
    caption: {
      en: 'The signature Baroque ending for a slow minor movement: the half-step descent in the bass against contrary stepwise rise above. It ends on V like a half cadence, but the half-step bass approach gives it a distinct, archaic color. In A minor the bass falls F→E (♭6→5) and the upper voice rises D→E (4→5). In polyphony the engine checks both: the bass must fall exactly one semitone and the top voice must rise by at most two.',
      ja: '短調の緩徐楽章を締めくくる、バロック特有の型です。バスの半音下行に対して上声が反行で順次上がります。半終止と同じく V で止まりますが、半音で迫るバスが独特の古雅な色合いを与えます。イ短調ではバスが F→E（♭6→5）と下がり、上声が D→E（4→5）と上がります。多声の場合、エンジンは両方を検査します。バスはちょうど半音下がり、最上声は2半音以内で上がらなければなりません。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'd/4', annotation: 'step up' },
      { key: 'e/4', annotation: 'V', color: GREEN },
    ],
    lower: [
      { key: 'f/3', annotation: 'iv6' },
      { key: 'e/3', annotation: 'half step', color: AMBER, issue: true },
    ],
    issues: [
      {
        kind: 'motion',
        label: 'contrary steps onto V',
        fromUpper: 0,
        toUpper: 1,
        fromLower: 0,
        toLower: 1,
        color: AMBER,
      },
    ],
  },

  picardyThird: {
    ruleIds: ['cadence_voice_leading', 'picardy_third'],
    badge: { en: 'Cadence cell', ja: '終止型' },
    title: { en: 'Picardy third', ja: 'ピカルディ3度' },
    diagnosis: {
      en: 'An A minor close lands on A major: the leading tone G♯ rises to A, and the seventh D falls to C♯, the raised third.',
      ja: 'イ短調の終止が A の長和音に着地します。導音 G♯ は A へ上がり、第7音の D は上げられた第3音 C♯ へ下がります。',
    },
    caption: {
      en: 'The final chord of a minor-mode work brightens to major. In A minor the dominant seventh E–G♯–D resolves with every tendency tone keeping its promise: G♯ rises to A, D falls to C♯, the bass moves E→A. The raised third needs an accidental. The cadence check accepts either the leading-tone resolution or a step onto the raised third in the upper voice; the separate `picardy_third` rule checks that the final chord sounds C♯ and never C♮ while it lasts.',
      ja: '短調作品の最後の和音だけが長和音に転じます。イ短調の属七 E–G♯–D は、傾向音がそれぞれ約束どおりに解決します。G♯ は A へ上がり、D は C♯ へ下がり、バスは E→A と進みます。上げられた第3音には臨時記号が必要です。終止の検査は、上声が導音を解決しても、上げられた第3音へ順次進んでも受け入れます。別の `picardy_third` ルールが、最後の和音が鳴っているあいだ C♯ を鳴らし、C♮ を一度も鳴らさないことを確認します。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'bass', ja: 'バス' },
    upper: [
      { key: 'g#/4', accidental: '#', annotation: 'LT' },
      { key: 'a/4', annotation: '1', color: GREEN },
    ],
    middle: [
      { key: 'd/4', annotation: '7th' },
      { key: 'c#/4', accidental: '#', annotation: 'major 3rd', color: GREEN, issue: true },
    ],
    lower: [
      { key: 'e/3', annotation: 'V7' },
      { key: 'a/2', annotation: 'I (major)', color: GREEN },
    ],
    issues: [
      { kind: 'motion', label: 'LT rises', fromUpper: 0, toUpper: 1, color: GREEN },
      {
        kind: 'motion',
        label: '7th falls to the raised 3rd',
        fromMiddle: 0,
        toMiddle: 1,
        color: GREEN,
      },
    ],
  },

  doublingLeadingTone: {
    ruleIds: ['doubling_no_leading_tone'],
    badge: { en: 'Doubling', ja: '重複' },
    title: { en: 'Doubled leading tone', ja: '導音の重複' },
    diagnosis: {
      en: 'The leading-tone pitch class appears in more than one voice.',
      ja: '導音のピッチクラスが複数声部に現れています。',
    },
    caption: {
      en: 'Doubling the leading tone creates multiple voices demanding the same resolution.',
      ja: '導音を重複すると、同じ解決要求を持つ声部が複数できます。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [{ key: 'b/4', annotation: 'LT', color: RED, issue: true }, { key: 'c/5' }],
    lower: [{ key: 'b/2', annotation: 'LT', color: RED, issue: true }, { key: 'c/3' }],
    issues: [{ kind: 'vertical', label: 'doubled leading tone', upperIndex: 0, lowerIndex: 0 }],
  },

  doublingSeventh: {
    ruleIds: ['doubling_no_seventh'],
    badge: { en: 'Doubling', ja: '重複' },
    title: { en: 'Doubled seventh', ja: '第7音の重複' },
    diagnosis: {
      en: 'The chordal seventh appears in more than one voice.',
      ja: '和音の第7音が複数声部に現れています。',
    },
    caption: {
      en: 'The seventh is a tendency tone. Seventh-quality chords keep it single to avoid competing resolutions.',
      ja: '第7音は解決を要求する傾向音です。七の和音では重複させません。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [{ key: 'f/4', annotation: '7th', color: RED, issue: true }, { key: 'e/4' }],
    lower: [{ key: 'f/3', annotation: '7th', color: RED, issue: true }, { key: 'e/3' }],
    issues: [{ kind: 'vertical', label: 'doubled seventh', upperIndex: 0, lowerIndex: 0 }],
  },

  crossRelation: {
    ruleIds: ['cross_relation'],
    badge: { en: 'Chromatic', ja: '半音階' },
    title: { en: 'Cross relation', ja: '対斜' },
    diagnosis: {
      en: 'Different voices contradict the same scale degree chromatically in close succession.',
      ja: '近い位置で、別声部が同じ音度を半音階的に食い違わせています。',
    },
    caption: {
      en: 'The red notes sound the same scale degree with different inflections at the same time. The completed-score validator also checks adjacent onsets when neither voice starts another note between them; natural E-F and B-C half steps are different degrees and are excluded.',
      ja: '赤い音は同じ音度を異なる変化記号で同時に鳴らしています。完成したスコアでは、どちらの声部にも途中の開始位置がない隣接する開始位置も検査します。E-F や B-C の自然な半音は異なる音度なので除外されます。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'f#/4', accidental: '#', annotation: 'F#', color: RED, issue: true },
      { key: 'g/4' },
    ],
    lower: [{ key: 'f/3', annotation: 'F', color: RED, issue: true }, { key: 'e/3' }],
    issues: [{ kind: 'vertical', label: 'chromatic conflict', upperIndex: 0, lowerIndex: 0 }],
  },

  secondaryDominant: {
    ruleIds: ['secondary_dominant_resolution'],
    badge: { en: 'Applied harmony', ja: '借用和音' },
    title: { en: 'Secondary dominant resolving (V/V - V)', ja: '副次ドミナントの解決（V/V - V）' },
    diagnosis: {
      en: 'The chromatic F sharp acts as a local leading tone and resolves up to G.',
      ja: '半音階的な嬰ヘ音が一時的な導音として働き、Gへ上行解決します。',
    },
    caption: {
      en: "A secondary dominant borrows dominant function for a chord other than the tonic. In C major, F♯ is foreign to the key; inside the declared V/V region the validator reads it as G's leading tone, which must rise to G, and `secondary_dominant_resolution` checks that the next chord really is V. The region also suspends the forbidden-leap rules, so a leap inside the D major chord such as C→F♯, a tritone, would pass there.",
      ja: '副次ドミナントは、主和音以外の和音に対して一時的にドミナントの機能を借りる和音です。ハ長調では F♯ は調の外の音です。宣言された V/V の圏内では、検証器はこれを G の導音として読み、G へ上行することを求めます。さらに `secondary_dominant_resolution` が、次の和音が本当に V であることを確認します。この圏内では禁止跳躍のルールも外れるため、D の和音の内側での跳躍、たとえば三全音の C→F♯ もそこでは通ります。',
    },
    time: '2/4',
    width: 440,
    upperClef: 'treble',
    lowerClef: 'bass',
    upper: [
      { key: 'f#/4', accidental: '#', annotation: 'V/V', color: AMBER, issue: true },
      { key: 'g/4', annotation: 'resolves', color: GREEN },
    ],
    lower: [
      { key: 'd/3', annotation: 'D' },
      { key: 'g/2', annotation: 'G', color: GREEN },
    ],
    issues: [
      { kind: 'motion', label: 'local LT rises', fromUpper: 0, toUpper: 1, color: GREEN },
      { kind: 'motion', label: 'V/V -> V', fromLower: 0, toLower: 1, color: GREEN },
    ],
  },

  pivotModulation: {
    ruleIds: ['modulation_pivot_chord_required'],
    badge: { en: 'Modulation', ja: '転調' },
    title: {
      en: 'Pivot-chord modulation (C major to G major)',
      ja: 'ピボット転調（ハ長調からト長調へ）',
    },
    diagnosis: {
      en: 'Bar 1 settles C major; the A minor chord that opens bar 2 is vi in C and ii in G, and the D major chord after it belongs only to G.',
      ja: '第1小節でハ長調が定まり、第2小節冒頭のイ短調の和音はハ長調の vi であり、ト長調の ii でもあります。続く D の長和音はト長調にしか属しません。',
    },
    caption: {
      en: 'A pivot chord belongs to both the old key and the new one, so the ear can reinterpret it mid-phrase. Bar 1 states C major with I–IV6–V–I. Am (vi in C, ii in G) then turns toward a D major chord whose F♯ only makes sense in G, and the arrival on G confirms the new key. The validator requires the declared pivot chord to be diatonic in both keys.',
      ja: 'ピボット和音は元の調と新しい調の両方に属するため、聴き手はフレーズの途中でその意味を読み替えられます。第1小節は I–IV6–V–I でハ長調を示します。続く Am（ハ長調の vi ＝ト長調の ii）から、F♯ を含みト長調でしか説明できない D の和音へ進み、G への到着が新しい調を確定します。検証器は宣言されたピボット和音が両方の調で全音階的であることを要求します。',
    },
    time: '4/4',
    bars: 2,
    width: 680,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'bass', ja: 'バス' },
    upper: [
      { key: 'e/5', annotation: 'C: I' },
      { key: 'f/5', annotation: 'IV6' },
      { key: 'd/5', annotation: 'V' },
      { key: 'e/5', annotation: 'I' },
      { key: 'e/5', annotation: 'vi = ii', color: AMBER, issue: true },
      { key: 'f#/5', accidental: '#', annotation: 'G: V', color: AMBER },
      { key: 'g/5', duration: 'h', annotation: 'G: I', color: GREEN },
    ],
    middle: [
      { key: 'c/5' },
      { key: 'c/5' },
      { key: 'b/4' },
      { key: 'c/5' },
      { key: 'c/5', color: AMBER },
      { key: 'a/4', color: AMBER },
      { key: 'b/4', duration: 'h', color: GREEN },
    ],
    lower: [
      { key: 'c/3', annotation: 'C' },
      { key: 'a/2', annotation: 'F/A' },
      { key: 'g/2', annotation: 'G' },
      { key: 'c/3', annotation: 'C' },
      { key: 'a/2', annotation: 'Am', color: AMBER },
      { key: 'd/3', annotation: 'D', color: AMBER },
      { key: 'g/2', duration: 'h', annotation: 'G', color: GREEN },
    ],
    issues: [
      { kind: 'bracket', label: 'C major', fromUpper: 0, toUpper: 3, color: GREEN },
      { kind: 'bracket', label: 'reinterpreted mid-phrase', fromUpper: 4, toUpper: 6 },
      { kind: 'motion', label: 'new key confirmed', fromLower: 5, toLower: 6, color: GREEN },
    ],
  },
}
