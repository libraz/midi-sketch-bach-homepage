---
title: "Counterpoint 2: Motion & Forbidden Parallels"
description: The four types of relative motion, how the validator treats strict and hidden perfect motion, voice crossing, spacing, and invertible counterpoint.
---

# 2. Motion & Forbidden Parallels

Chapter 1 classified single sonorities. This chapter adds time: how two voices move *between* sonorities, and which ways of moving into a perfect interval the validator rejects. In a few places the engine is stricter than common Baroque teaching; each one is pointed out where it comes up.

## The four types of relative motion

Between any two consecutive sonorities, a voice pair moves in one of four ways ([primer](/docs/music-primer#motion)):

| Motion | Definition | Risk level |
|--------|------------|-----------|
| Contrary | The voices move in opposite directions. | Safest — independence is audible. |
| Oblique | One voice holds while the other moves. | Safe — the held voice anchors the pair. |
| Similar | Both move in the same direction by different amounts. | Risky into perfect intervals (hidden parallels). |
| Parallel | Both move in the same direction while keeping the interval. | Fine for imperfect consonances; forbidden for perfects. |

<CounterpointStaff example="contraryOblique" locale="en" />

<CounterpointStaff example="similarMotion" locale="en" />

<CounterpointStaff example="parallelSixths" locale="en" />

Bach's Goldberg Variations 12 and 15 are canons by inversion, where the second voice is the first voice upside down. They are repertoire examples of contrary motion, not a universal rule for every passage:

<CounterpointStaff example="bachMirror" locale="en" />

## Forbidden perfect parallels

Parallel fifths and octaves make two voices sound like a single doubled line — the classic loss of voice independence. Play the two examples below and listen for it: the octave case in particular collapses into one thick voice.

::: info Why exactly fifths and octaves?
Perfect intervals blend so strongly (chapter 1) that when the *same* perfect interval is repeated by motion in both voices, the ear groups the two lines into one. A single fifth is fine; a fifth *moving to another fifth* is the violation.
:::

<CounterpointStaff example="parallelFifths" locale="en" />

<CounterpointStaff example="parallelOctaves" locale="en" />

::: info How the engine scopes the motion rules
Every rule on this page compares each voice pair at consecutive [union onsets](/docs/music-primer#motion), the ticks where any voice starts a note. Two exemptions recur in the tables below:

- **Cadence cells.** The engine writes the closing gesture of a phrase as a pre-built unit and stamps its notes `CadenceCellCommitted`. The strict, hidden, and contrary perfect-motion checks skip a pair when the note sounding as the current lower voice carries that bit. (The melodic-interval and consecutive-leap checks skip a marked current note, and the weak non-chord-tone walk skips a marked current note or the next cadence note.) The dedicated `cadence_voice_leading` rule (chapter 5) judges the cadence as a whole instead; there is no blanket exemption for every rule.
- **Fixed sources.** Findings on notes that are all `Material` or `Ornament` follow the [validation lifecycle](/docs/music-primer#fixed-material): exempted during `Generation`, audited again by `FinalScore`, with the form's vertical budget deciding whether they close the form.
:::

| Rule | Fires when |
|------|------------|
| `parallel_fifth` | Two voices move in the same direction and the previous and current vertical intervals are perfect fifths (or compound fifths). |
| `parallel_octave` | Two voices move in the same direction and the previous and current intervals are unisons or octaves. |
| Oblique escape | Oblique and static motion are allowed even on repeated perfect intervals — only *both voices moving* triggers the rule. |

## Contrary perfect motions

Moving in opposite directions does not hide a repeated perfect interval, and contrary motion into an octave can also sound abrupt. The validator keeps two contrary-motion cases separate from strict same-direction parallels:

<CounterpointStaff example="contraryPerfects" locale="en" />

`anti_parallel_perfect` fires when both voices move in opposite directions and repeat the same perfect interval class — a unison, fifth, or octave — across the two sonorities. `battuta` fires when contrary motion arrives on a unison or an octave (any compound octave counts) from some other interval, and the voice that is upper at the arrival leaps down by more than a major second. A stepwise arrival, or an upper voice that rises into the octave, passes.

## Hidden (direct) fifths and octaves

A hidden, or direct, perfect interval occurs when voices move in the same direction *into* a perfect fifth or octave. The parallel never literally happens — it is implied by the similar-motion arrival, which makes the hollow interval jump out of the texture. In this engine, the arrival is classified as hidden only when the upper voice leaps by more than a major second (more than 2 semitones); a stepwise upper voice is allowed. Toggle the hidden-fifth example to hear the difference.

::: tip Hidden means "arrived by similar motion"
In a hidden fifth, the first vertical interval is not the same perfect fifth. The previous interval can be another class — for example, a fifth moving to an octave is classified as a hidden octave when the upper voice makes the required leap.
:::

<CounterpointStaff example="hiddenFifth" locale="en" />

<CounterpointStaff example="hiddenOctave" locale="en" />

Historical teaching usually applies the direct-fifth and direct-octave warning to the outer voices only, and allows the arrival when the soprano moves by step ([Open Music Theory](https://viva.pressbooks.pub/openmusictheorycopy/chapter/composing-in-basso-continuo-style/)). The engine keeps the stepwise allowance but applies the rule to every voice pair at every union onset, a deliberately conservative scope.

| Rule | Scope |
|------|-------|
| `hidden_parallel_fifth` | Similar motion lands on a perfect fifth, the previous interval class differs, and the upper voice leaps more than 2 semitones. Cadence cells are skipped. |
| `hidden_parallel_octave` | Similar motion lands on a unison or octave under the same previous-class and upper-leap conditions. The engine checks every voice pair at every union onset, including weak positions. |

## Voice crossing and spacing

Vertical writing must remain readable as separate voices even before any interval question arises. Two layout rules cover it:

<CounterpointStaff example="voiceCrossing" locale="en" />

Bach himself crosses voices on purpose when a stricter contract demands it. The third Goldberg variation is a canon at the unison — the follower repeats the leader at the very same pitch, so both voices share one register and tangle the moment the second enters. The engine has no page of slurs and stems to keep tangled lines readable, so its ordinary crossing check refuses that trade; the explicit upper-trio exception appears below:

<CounterpointStaff example="bachVoiceCrossing" locale="en" />

<CounterpointStaff example="spacingWide" locale="en" />

In a real three-voice texture the rule splits cleanly in two — tight above, free below:

<CounterpointStaff example="spacingTrio" locale="en" />

| Rule | Scope |
|------|-------|
| `voice_crossing` | By convention, a lower voice index means a higher pitch (voice 0 is the soprano). A negative interval between any pair — every combination is checked, not just neighbors — means the voices have swapped; the momentary upper-trio exception below is the only policy allowance. |
| `spacing_adjacent_voices_within_octave` | In textures of three or more voices, adjacent *upper* pairs must stay within an octave (12 semitones). The bottom pair may be wider, matching four-part Bach practice. Checked at chord starts where the harmonic plan declares the chord (`has_degree`), and only when the plan opts in with `enforce_chordal_upper_voice_spacing`. No shipped form sets that switch today; a test fixture is the only caller. |

The trio-sonata policy has one explicit crossing allowance. When both upper notes are `TrioVoiceCarrier` material and the harmonic plan enables `AllowTrioUpperMomentary`, one union-onset exchange may cross the upper pair if the pair was ordered at the previous onset. A crossing that persists into the next onset still fails `voice_crossing`; the policy also requires the two upper register ranges to overlap, otherwise `trio_upper_register_overlap` is reported.

## Invertible counterpoint at the octave

Fugues reuse two-voice combinations with the voices swapped: what was on top moves below. For that to work, every interval must survive being replaced by its [interval inversion](/docs/music-primer#chord-positions), its complement within the octave. Toggle the example below: lift the lower line an octave and every third turns into a sixth, both versions equally consonant.

<CounterpointStaff example="invertibleSwap" locale="en" />

The interval numbers of a pair and its inversion always add up to 9, and the quality flips except for perfect intervals:

| Interval | Inverts to | Quality |
|----------|------------|---------|
| unison (1) | octave (8) | perfect stays perfect |
| 2nd | 7th | major ↔ minor |
| 3rd | 6th | major ↔ minor |
| 4th | 5th | perfect stays perfect |
| augmented | diminished | A4 ↔ d5 |

Not every interval survives so kindly. The perfect fifth — a stable consonance — inverts to a perfect fourth, which between two voices alone stands directly over the lowest note and counts as a dissonance:

<CounterpointStaff example="octaveInversion" locale="en" />

Bach cashes in on the benign cases constantly. In the C minor fugue of WTC I, the subject and its countersubject are written so that either can sit on top. Toggle between bar 7 and bar 20 and follow the blue countersubject as it moves from above the subject to below it. The amber mark on beat 4 is the hazard from the previous example in a real piece: a twelfth (a compound fifth) in bar 7 becomes a fourth in bar 20, and it stays legal because a third voice, omitted here, sounds below both:

<CounterpointStaff example="bachInvertible" locale="en" />

Composers also invert at other distances. At the **tenth**, the lower line moves up a tenth instead of an octave, and an interval *x* becomes 11 − *x*: parallel thirds turn into parallel octaves and parallel sixths into parallel fifths, so a line built on parallel thirds cannot be inverted this way. At the **twelfth**, *x* becomes 13 − *x*: fifths become octaves, which is safe, but the sixth becomes a seventh, so every sixth needs dissonance treatment once inverted.

One rule on this page touches the exchange:

| Rule | What it checks |
|------|----------------|
| `invertible_at_octave` | Parallel octaves in an adjacent upper-voice pair at a structural accent, which inversion would turn into parallel *unisons*. Oblique motion and weak positions are exempt, and the bottom pair is excluded. Outside cadence cells this duplicates `parallel_octave`; inside them, where `parallel_octave` is skipped, it still fires. It is not a test of invertibility: the fifth-to-fourth hazard is reported only as information, by `countersubject_invertible` in fugues (chapter 6). |

An **upper-voice pair** is a pair of adjacent voices that does not include the lowest voice: in a three-voice texture, the top two. A fourth is not intrinsically illegal there. The vertical validator finds the actual lowest sounding pitch: a fourth above that bass is dissonant unless a declared suspension or cadential 6/4 licenses it, while a fourth between upper voices is legal when both notes are consonant above the bass.

<CounterpointStaff example="bassSensitiveFourth" locale="en" />

## How the validator sees this chapter

All rules below are `MusicalFail`. "Lifecycle" means the fixed-source handling described in the callout above.

| Rule | Key exemptions |
|------|----------------|
| `parallel_fifth`, `parallel_octave` | oblique/static motion, cadence cells, lifecycle |
| `anti_parallel_perfect` | contrary motion checked separately from strict parallels; cadence cells, lifecycle |
| `battuta` | only a contrary arrival on a unison or octave with a downward leap in the arriving upper voice; cadence cells, lifecycle |
| `hidden_parallel_fifth`, `hidden_parallel_octave` | stepwise upper voice, cadence cells; all-pair/all-onset scope is an engine policy |
| `voice_crossing` | one momentary upper-trio exchange may be allowed by policy |
| `trio_upper_register_overlap` | only emitted when the momentary upper-trio policy is enabled |
| `spacing_adjacent_voices_within_octave` | opt-in per harmonic plan; bottom pair may exceed an octave; three or more voices only |
| `invertible_at_octave` | only adjacent upper pairs at structural accents; checks parallel octaves, not complete invertibility |

Continue with [Chapter 3 — Dissonance Treatment](/docs/counterpoint/dissonance).
