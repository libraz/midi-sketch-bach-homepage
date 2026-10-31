import type { StaffExampleDef } from './types'
import { AMBER, GREEN, RED } from './types'

/**
 * Chapter 6 — Fugal devices.
 * Subject/answer mapping, countersubject continuity, sequences,
 * imitation, stretto, and pedal points.
 */
export const fugueExamples: Record<string, StaffExampleDef> = {
  realVsTonalAnswer: {
    ruleIds: ['tonal_answer_dominant_mapping', 'imitation_entry_match'],
    badge: { en: 'Fugal device', ja: 'フーガ技法' },
    title: { en: 'Subject, real answer, tonal answer', ja: '主唱・実応・変応' },
    diagnosis: {
      en: "Both answers start on G. The real answer then copies the subject's leap to D; the tonal answer bends that one note to C.",
      ja: 'どちらの応唱も G で始まります。実応は主唱の跳躍をそのまま写して D へ進み、変応はその一音だけを C へ曲げます。',
    },
    caption: {
      en: "Play the three lines in turn. Copied a fifth higher, the subject's leap from scale degree 1 to 5 (C–G) becomes 5 to 2 (G–D), which leans toward the dominant key. The tonal answer replies to 5 with 1 (G–C) and copies the rest. The first notes are the same in both answers, so `tonal_answer_dominant_mapping`, which reads only the first note, cannot tell them apart; `imitation_entry_match` reads the whole answer window and can.",
      ja: '三つの線を順に再生してください。5度上へそのまま写すと、主唱の第1音度から第5音度への跳躍（C–G）は第5音度から第2音度（G–D）になり、属調の側へ傾きます。変応は第5音度に第1音度で応え（G–C）、残りはそのまま写します。最初の音はどちらの応唱でも同じなので、最初の音だけを読む `tonal_answer_dominant_mapping` には両者を区別できません。応唱の区間全体を読む `imitation_entry_match` なら区別できます。',
    },
    time: '4/4',
    width: 620,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'treble',
    upperLabel: { en: 'subject', ja: '主唱' },
    middleLabel: { en: 'real', ja: '実応' },
    lowerLabel: { en: 'tonal', ja: '変応' },
    playback: 'sequential',
    upper: [
      { key: 'c/4', annotation: '1' },
      { key: 'g/4', annotation: '5', color: AMBER },
      { key: 'e/4' },
      { key: 'f/4' },
    ],
    middle: [
      { key: 'g/4', annotation: '5' },
      { key: 'd/5', annotation: '2', color: AMBER, issue: true },
      { key: 'b/4' },
      { key: 'c/5' },
    ],
    lower: [
      { key: 'g/4', annotation: '5' },
      { key: 'c/5', annotation: '1', color: GREEN, issue: true },
      { key: 'b/4' },
      { key: 'c/5' },
    ],
    issues: [
      { kind: 'note', label: 'literal copy: D', middleIndex: 1, color: AMBER },
      { kind: 'note', label: 'bent to the tonic', lowerIndex: 1, color: GREEN },
    ],
  },

  countersubjectContinuous: {
    ruleIds: ['countersubject_continuous'],
    badge: { en: 'Fugal device', ja: 'フーガ技法' },
    title: { en: 'Declared countersubject keeps sounding', ja: '宣言された対主題が鳴り続ける' },
    diagnosis: {
      en: 'When a countersubject is declared, it fills every beat of the answer window without resting.',
      ja: '対主題を宣言した場合、その声部が応唱の区間を休みなく満たします。',
    },
    caption: {
      en: 'A countersubject is a recurring companion in some fugues, not a requirement of every fugue. When material declares one, this engine contract samples every quarter-beat of the answer window and fails if the countersubject voice falls silent.',
      ja: '対主題は一部のフーガで使われる反復的な相方の線で、すべてのフーガに必須ではありません。素材が対主題を宣言した場合、このエンジン契約は応唱の区間を4分音符単位で調べ、対主題声部が途切れると失敗にします。',
    },
    time: '4/4',
    width: 620,
    upperClef: 'treble',
    lowerClef: 'treble',
    upperLabel: { en: 'answer', ja: '応唱' },
    lowerLabel: { en: 'CS', ja: '対主題' },
    upper: [{ key: 'g/4' }, { key: 'a/4' }, { key: 'b/4' }, { key: 'c/5' }],
    lower: [
      { key: 'e/4', duration: '8', color: GREEN },
      { key: 'd/4', duration: '8', color: GREEN },
      { key: 'c/4', duration: '8', color: GREEN },
      { key: 'd/4', duration: '8', color: GREEN },
      { key: 'g/3', duration: '8', color: GREEN },
      { key: 'b/3', duration: '8', color: GREEN },
      { key: 'a/3', duration: '8', color: GREEN },
      { key: 'c/4', duration: '8', color: GREEN },
    ],
    issues: [
      { kind: 'bracket', label: 'no gaps in the window', fromUpper: 0, toUpper: 3, color: GREEN },
    ],
  },

  sequenceSteps: {
    ruleIds: ['sequence_pattern_consistency'],
    badge: { en: 'Episode', ja: '嬉遊部' },
    title: { en: 'Descending sequence', ja: '下行ゼクエンツ' },
    diagnosis: {
      en: 'Bar 2 repeats bar 1 one scale step lower; the half step C–B becomes the whole step B–A.',
      ja: '2小節目が1小節目を音階上で1度下に繰り返します。半音の C–B は全音の B–A になります。',
    },
    caption: {
      en: 'Sequences are a common way for Baroque episodes to travel between keys. This is a tonal (diatonic) sequence: the pattern slides down the C major scale, its interval sizes adjust, and no accidental appears. `sequence_pattern_consistency` checks this form: each step moves the seed by scale degrees in the key. Switch to the chromatic copy to see what it rejects.',
      ja: 'ゼクエンツは、バロックの嬉遊部が調から調へ移動するときによく使う方法です。これは調的（全音階的）ゼクエンツです。音型がハ長調の音階に沿って下がるので、音程の幅は少しずつ変わり、臨時記号は現れません。`sequence_pattern_consistency` が検査するのはこの形で、各段は種を調の音階上の度数で動かします。半音単位の複写に切り替えると、何が退けられるかを確認できます。',
    },
    time: '3/4',
    bars: 2,
    width: 680,
    upperClef: 'treble',
    lowerClef: 'treble',
    upper: [
      { key: 'c/5', annotation: 'seed', color: AMBER },
      { key: 'b/4', color: AMBER },
      { key: 'a/4', color: AMBER },
      { key: 'b/4', annotation: '-1 step', color: GREEN },
      { key: 'a/4', color: GREEN },
      { key: 'g/4', color: GREEN },
    ],
    lower: [
      { key: 'a/3' },
      { key: 'g/3' },
      { key: 'f/3' },
      { key: 'g/3' },
      { key: 'f/3' },
      { key: 'e/3' },
    ],
    issues: [
      { kind: 'bracket', label: 'seed', fromUpper: 0, toUpper: 2, color: AMBER },
      { kind: 'bracket', label: 'one scale step lower', fromUpper: 3, toUpper: 5, color: GREEN },
    ],
    variants: [
      { id: 'tonal', label: { en: 'Diatonic', ja: '全音階的' }, override: {} },
      {
        id: 'real',
        label: { en: 'Chromatic copy', ja: '半音単位の複写' },
        override: {
          diagnosis: {
            en: 'Bar 2 copies bar 1 exactly two semitones lower: C–B–A becomes B♭–A–G, and the flats lead out of C major.',
            ja: '2小節目が1小節目をちょうど2半音下へ写します。C–B–A は B♭–A–G になり、フラットがハ長調の外へ連れ出します。',
          },
          caption: {
            en: "A real sequence copies every interval to the semitone, which Bach uses when he modulates on purpose. The engine's check is diatonic: a step that moves the seed by the wrong number of scale degrees, or a semitone-exact copy that leaves the key, fails `sequence_pattern_consistency`. Here B♭ and E♭ are not in C major, so the copy is rejected. The fugue builder declares its episodes step by step as diatonic sequences, which pass.",
            ja: '実ゼクエンツは、すべての音程を半音単位で写します。バッハは意図して転調するときにこの形を使います。エンジンの検査は全音階的です。種を誤った度数だけ動かした段や、調から外れる半音単位の複写は `sequence_pattern_consistency` に落ちます。ここでは B♭ と E♭ がハ長調にないため、複写は退けられます。フーガビルダーは嬉遊部を全音階的ゼクエンツとして段ごとに宣言し、それらは通ります。',
          },
          upper: [
            { key: 'c/5', annotation: 'seed', color: AMBER },
            { key: 'b/4', color: AMBER },
            { key: 'a/4', color: AMBER },
            { key: 'bb/4', accidental: 'b', annotation: '-2 semitones', color: RED, issue: true },
            { key: 'a/4', color: GREEN },
            { key: 'g/4', color: GREEN },
          ],
          lower: [
            { key: 'a/3' },
            { key: 'g/3' },
            { key: 'f/3' },
            { key: 'g/3' },
            { key: 'f/3' },
            { key: 'eb/3', accidental: 'b', color: RED, issue: true },
          ],
          issues: [
            { kind: 'bracket', label: 'seed', fromUpper: 0, toUpper: 2, color: AMBER },
            {
              kind: 'bracket',
              label: 'chromatic copy leaves the key',
              fromUpper: 3,
              toUpper: 5,
              color: RED,
            },
          ],
        },
      },
    ],
    variantsHint: { en: 'one step lower —', ja: '1段下げる——' },
  },

  motifInversion: {
    ruleIds: ['episode_motif_derived'],
    badge: { en: 'Episode', ja: '嬉遊部' },
    title: { en: 'Motif inversion: the seed upside down', ja: '動機の反行形 — 種を上下逆さに' },
    diagnosis: {
      en: 'Each move of the seed comes back in the opposite direction, measured in scale steps.',
      ja: '種の動きの一つひとつが、音階上の歩数で測って反対方向に返ってきます。',
    },
    caption: {
      en: "Inversion turns a line upside down. Measured along the scale (a diatonic mirror), a step up becomes a step down and a third up becomes a third down, so the mirror stays in C major even though some sizes change: the seed's B–D is a minor third, the mirror's E–C a major third. Bach inverts this way, and so does the engine: `episode_motif_derived` mirrors scale degrees in the key in force, as the fugue builder does for its inverted middle entry.",
      ja: '反行は線を上下逆さにします。音階に沿って測る（全音階的な鏡映）と、1度上がる動きは1度下がる動きに、3度上がる動きは3度下がる動きになります。いくつかの幅は変わりますが、鏡像はハ長調にとどまります。種の B–D は短3度、鏡像の E–C は長3度です。バッハはこの方法で反行させ、エンジンも同じです。`episode_motif_derived` は、その時点の調で音階上の度数を鏡映して期待値を作り、フーガビルダーも反行形の中間入りをこの方法で作ります。',
    },
    time: '4/4',
    width: 620,
    upperClef: 'treble',
    lowerClef: 'treble',
    upperLabel: { en: 'seed', ja: '動機' },
    lowerLabel: { en: 'inverted', ja: '反行形' },
    playback: 'sequential',
    upper: [
      { key: 'g/4', annotation: 'seed', color: AMBER },
      { key: 'a/4', color: AMBER },
      { key: 'b/4', color: AMBER },
      { key: 'd/5', color: AMBER },
    ],
    lower: [
      { key: 'g/4', annotation: 'mirror', color: GREEN },
      { key: 'f/4', color: GREEN },
      { key: 'e/4', color: GREEN },
      { key: 'c/4', color: GREEN },
    ],
    issues: [
      { kind: 'motion', label: 'up: step, step, third', fromUpper: 0, toUpper: 3, color: AMBER },
      { kind: 'motion', label: 'down: step, step, third', fromLower: 0, toLower: 3, color: GREEN },
    ],
    variants: [
      { id: 'diatonic', label: { en: 'Diatonic mirror', ja: '全音階的な鏡映' }, override: {} },
      {
        id: 'exact',
        label: { en: 'Chromatic mirror', ja: '半音単位の鏡映' },
        override: {
          diagnosis: {
            en: 'Every interval is mirrored to the semitone: up 2, 2 and 3 semitones becomes down 2, 2 and 3.',
            ja: 'すべての音程が半音単位で鏡映されます。2・2・3半音の上行が、2・2・3半音の下行になります。',
          },
          caption: {
            en: 'The chromatic mirror flips every interval semitone for semitone around a pivot pitch, here G. It lands on E♭, outside C major. When material declares an inverted episode fragment, `episode_motif_derived` recomputes the diatonic mirror and compares it note by note (pitch, duration and tick), so this copy fails.',
            ja: '半音単位の鏡映は、軸となる音（ここでは G）を中心に、すべての音程を半音ずつ正確に反転させます。結果はハ長調の外の E♭ に着きます。素材が反行形の嬉遊部断片を宣言したとき、`episode_motif_derived` は全音階的な鏡映を再計算して音高・音価・ティックで一音ずつ照合するため、この複写は落ちます。',
          },
          lower: [
            { key: 'g/4', annotation: 'mirror', color: GREEN },
            { key: 'f/4', color: GREEN },
            { key: 'eb/4', accidental: 'b', color: RED, issue: true },
            { key: 'c/4', color: GREEN },
          ],
          issues: [
            { kind: 'motion', label: 'up 2, 2, 3', fromUpper: 0, toUpper: 3, color: AMBER },
            { kind: 'motion', label: 'down 2, 2, 3', fromLower: 0, toLower: 3, color: GREEN },
          ],
        },
      },
    ],
    variantsHint: { en: 'mirror by —', ja: '鏡映の単位——' },
  },

  middleEntry: {
    ruleIds: ['middle_entry_in_related_key'],
    badge: { en: 'Development', ja: '展開' },
    title: { en: 'Middle entry in the relative key', ja: '平行調での中間入り' },
    diagnosis: {
      en: 'The subject returns transposed into vi — every note diatonic in the related key.',
      ja: '主題が vi の調に移されて戻り、すべての音がその近親調の音階に収まっています。',
    },
    caption: {
      en: 'After the exposition the subject travels: here the C major subject returns in A minor, the relative key. The validator restricts the declared entry key to the related family (dominant, relative, subdominant, supertonic) and then checks every note of the entry against that key; an A minor entry may also use the raised seventh G♯. Play them in sequence: the same theme in a darker light.',
      ja: '提示部のあと、主題は旅に出ます。譜例ではハ長調の主題が平行調のイ短調で戻ってきます。検証器は宣言されたエントリの調を近親調の一族（属調・平行調・下属調・上主調）に制限したうえで、エントリのすべての音をその調に照らして確認します。イ短調のエントリでは、上げた第7音の G♯ も使えます。順に再生してみてください。同じ主題が、少し暗い光の中で響きます。',
    },
    time: '4/4',
    width: 620,
    upperClef: 'treble',
    lowerClef: 'treble',
    upperLabel: { en: 'subject', ja: '主唱' },
    lowerLabel: { en: 'vi entry', ja: '中間入り' },
    playback: 'sequential',
    upper: [
      { key: 'c/4', annotation: 'C major', color: AMBER },
      { key: 'e/4', color: AMBER },
      { key: 'd/4', color: AMBER },
      { key: 'g/4', color: AMBER },
    ],
    lower: [
      { key: 'a/3', annotation: 'A minor', color: GREEN },
      { key: 'c/4', color: GREEN },
      { key: 'b/3', color: GREEN },
      { key: 'e/4', color: GREEN },
    ],
    issues: [
      {
        kind: 'bracket',
        label: 'same subject, related key',
        fromLower: 0,
        toLower: 3,
        color: GREEN,
      },
    ],
  },

  imitationEntry: {
    ruleIds: ['imitation_entry_match'],
    badge: { en: 'Imitation', ja: '模倣' },
    title: { en: 'Imitative entry at the fourth below', ja: '4度下の模倣エントリ' },
    diagnosis: {
      en: "The follower restates the leader's figure one bar later, a fourth lower.",
      ja: '後続声部が、先行声部の音型を1小節遅れ・4度下で再現しています。',
    },
    caption: {
      en: 'Imitation declares a contract: the follower must enter exactly at the declared time distance and exactly at the declared interval. The validator checks the entry tick and the pitch offset, then compares every note of the declared window with the leader. Here C4 is answered by G3, a perfect fourth below, one bar later.',
      ja: '模倣は契約です。後続声部は宣言された時間差と音程差のとおりに入らなければなりません。検証器はエントリの時刻と音程オフセットを確認し、さらに宣言された区間の全音を先行声部と照合します。ここでは C4 に対して、1小節後に完全4度下の G3 が応えます。',
    },
    time: '2/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'leader', ja: '先行声部' },
    lowerLabel: { en: 'follower', ja: '後続声部' },
    upper: [
      { key: 'c/4', annotation: 'leader', color: AMBER },
      { key: 'd/4', color: AMBER },
      { key: 'e/4' },
      { key: 'f/4' },
    ],
    lower: [
      { key: 'd/3', duration: 'h', rest: true },
      { key: 'g/3', annotation: 'follower', color: GREEN },
      { key: 'a/3', color: GREEN },
    ],
    issues: [
      { kind: 'bracket', label: '+1 bar, a 4th below', fromLower: 1, toLower: 2, color: GREEN },
    ],
  },

  strettoOverlap: {
    ruleIds: ['stretto_overlap_valid'],
    badge: { en: 'Development', ja: '展開' },
    title: { en: 'Stretto: entries overlap', ja: 'ストレッタ — 重なり合う主題' },
    diagnosis: {
      en: 'The follower starts the subject before the leader has finished it.',
      ja: '先行声部が主題を歌い終わる前に、後続声部が主題を開始しています。',
    },
    caption: {
      en: "In a stretto the subject chases itself: the second entry begins inside the first one's window. It is the classic intensification device near a fugue's climax. The validator requires a genuine overlap and an exact transposition of the subject.",
      ja: 'ストレッタでは主題が主題を追いかけます。第2のエントリが第1のエントリの途中で始まる、フーガの頂点付近を熱くする常套手段です。検証器は本当に重なっていること、そして主題が正確に移調されていることを要求します。',
    },
    time: '2/4',
    bars: 2,
    width: 620,
    upperClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'leader', ja: '先行声部' },
    lowerLabel: { en: 'follower', ja: '後続声部' },
    upper: [
      { key: 'c/4', annotation: 'subject', color: AMBER },
      { key: 'e/4', color: AMBER },
      { key: 'g/4', color: AMBER },
      { key: 'e/4', color: AMBER },
    ],
    lower: [
      { key: 'd/3', duration: 'q', rest: true },
      { key: 'c/3', annotation: 'enters early', color: GREEN },
      { key: 'e/3', color: GREEN },
      { key: 'g/3', color: GREEN },
    ],
    issues: [{ kind: 'bracket', label: 'overlap zone', fromUpper: 1, toUpper: 3, color: GREEN }],
  },

  pedalPoint: {
    ruleIds: ['pedal_point_tonic_or_dominant'],
    badge: { en: 'Development', ja: '展開' },
    title: { en: 'Tonic pedal point', ja: '主音の保続音' },
    diagnosis: {
      en: 'The bass holds C while the two upper voices move I–IV–V–I above it.',
      ja: 'バスが C を保持し、その上で二つの上声が I–IV–V–I と動きます。',
    },
    caption: {
      en: 'A pedal point suspends the harmonic clock: the held bass lets the harmony above it change without moving. On beat 3 the dominant harmony (B and D) clashes with the held C, then resolves to the tonic chord. The validator does not police those clashes; it checks that the pedal pitch itself is the tonic or the dominant, the two degrees that can bear this weight.',
      ja: '保続音は和声の時計を一時停止させます。保持されたバスは動かないまま、その上の和声を変えさせます。3拍目では属和音（B と D）が保持された C とぶつかり、そのあと主和音へ解決します。検証器はこの衝突を取り締まりません。検査するのは、保続される音そのものが主音か属音か——この重みに耐えられる二つの音度か——という点です。',
    },
    time: '4/4',
    width: 620,
    upperClef: 'treble',
    middleClef: 'treble',
    lowerClef: 'bass',
    upperLabel: { en: 'soprano', ja: 'ソプラノ' },
    middleLabel: { en: 'alto', ja: 'アルト' },
    lowerLabel: { en: 'pedal', ja: '保続音' },
    upper: [
      { key: 'e/5', annotation: 'I' },
      { key: 'f/5', annotation: 'IV' },
      { key: 'd/5', annotation: 'V', color: AMBER },
      { key: 'e/5', annotation: 'I' },
    ],
    middle: [{ key: 'g/4' }, { key: 'a/4' }, { key: 'b/4', color: AMBER }, { key: 'c/5' }],
    lower: [{ key: 'c/3', duration: 'w', annotation: 'pedal', color: GREEN }],
    issues: [
      {
        kind: 'bracket',
        label: 'harmony moves over a held tonic',
        fromUpper: 0,
        toUpper: 3,
        color: GREEN,
      },
      { kind: 'note', label: 'B and D against C', middleIndex: 2, color: AMBER },
    ],
  },
}
