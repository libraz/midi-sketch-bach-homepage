---
title: Music Primer for Engineers
description: Minimal music vocabulary needed to read the MIDI Sketch Bach documentation - notation, beats, intervals, and keys.
---

# Music Primer for Engineers

This page defines the music terms used throughout the documentation. It assumes you can read code and data structures, but not necessarily staff notation.

::: tip How to read this page
Think of a composition as several time-aligned streams. A **voice** is one stream of notes. A **chord** is the vertical snapshot made when several streams sound together. Most counterpoint rules ask whether the streams stay independent while the vertical snapshots remain stable.
:::

## Mental Model

| Music term | Engineering analogy | Where it appears |
|------------|---------------------|------------------|
| Voice | A time-ordered stream | One MIDI track in `events.tracks` |
| Bar | A fixed-size time window | `total_bars`, `targetBars` |
| Beat | A pulse inside a bar | Meter-specific strong, medium, and weak positions |
| Structural accent | A strong or medium metric position — checked strictly | `strong_beat_dissonance`, `vertical_dissonance` |
| Chord | A vertical state at a time point | Harmonic plan and chord-tone checks |
| Form | A template or state machine | `form`, voice count, meter, natural length |
| Material | Immutable or semi-fixed source data | `source: "material"` |
| Ornament | A post-processing decoration | `source: "ornament"` |

::: info The validator's basic question
For most local rules, the validator asks three things: which voices are sounding, what interval or chord they create, and whether that situation is allowed at this beat. The staff examples in the course visualize exactly that.
:::

## Reading the Staff Figures

Every figure in the course is a small score with two or three staves. You do not need fluent notation reading — five conventions cover everything:

1. **Vertical position is pitch.** Higher on the staff means higher pitch. The upper staff is the higher voice, the lower staff the lower voice; the clef at the start of each staff says which pitch each line stands for (next section).
2. **Left to right is time.** Notes aligned vertically sound at the same moment — that vertical pair is what "interval" rules inspect.
3. **The note shape is the duration.** A hollow head with no stem is a whole note; hollow with a stem is a half note; filled is a quarter; filled with a flag or beam is an eighth.
4. **Symbols before a note bend its pitch.** A sharp (♯) raises the note one semitone, a flat (♭) lowers it one, a natural (♮) cancels a previous alteration.
5. **Colors and marks are analysis, not music.** Red marks a violation, amber a scoped or conditional sonority, green a correct resolution. Rings, boxes, arrows, and brackets show where the validator is looking.

| Duration | Beats (quarter = 1) | In event JSON |
|----------|---------------------|---------------|
| Whole note | 4 | `duration: 1920` |
| Half note | 2 | `duration: 960` |
| Quarter note | 1 | `duration: 480` |
| Eighth note | 1/2 | `duration: 240` |
| Sixteenth note | 1/4 | `duration: 120` |

A **dot** after a note multiplies its length by 1.5: a dotted half lasts 3 beats (1440 ticks), a dotted quarter 1.5 (720). A **rest** is a silence with the same set of durations; the event JSON has no rest events, only gaps between notes.

A **tie** is a curved line joining two notes of the same pitch: they sound as one continuous note held across the boundary. Suspensions (course chapter 3) depend on this — a note is *held over* while the harmony changes underneath it.

## Clefs and Octave Numbers

A staff has five lines, and on its own it does not say which pitch each line is. The **clef** at its left edge fixes that. The **treble clef** (𝄞) curls around the line for G4; the **bass clef** (𝄢) puts its two dots around the line for F3. Notes too high or too low for the staff get short **ledger lines** of their own.

Pitches are named with a letter and an **octave number**: C4 is **middle C** (MIDI 60), and the number goes up by one at each C, so the B just below C4 is B3 and the D just above it is D4. Each octave is 12 MIDI numbers, so `pitch / 12 - 1` (integer division) gives the octave number. Middle C sits on one ledger line between the two staves: below the treble staff, above the bass staff.

![The octave-number ladder from C2 to C6 with MIDI numbers, and middle C written on a ledger line in both the treble and the bass clef](/images/cp-clefs-octaves.svg)

<CounterpointStaff example="clefsMiddleC" locale="en" />

The course text names notes this way too: "G4 over C3" means the G above middle C against the C an octave below it.

## Notes, Beats, and Bars

A **note** has a pitch and a duration. In MIDI Sketch Bach event JSON, this becomes a `pitch`, a `start_tick`, and a `duration`.

A **beat** is the regular pulse inside the music. A **bar** or **measure** groups beats into a repeated pattern. The **time signature** says how: `4/4` means four quarter-note beats per bar; `3/4` means three quarter-note beats per bar. The engine clocks one quarter-note beat at 480 ticks, so a 4/4 bar is 1920 ticks and a 3/4 bar is 1440.

## Strong and Weak Beats

Beats inside a bar are not equal. The first beat of each bar — the **downbeat** — is strongest, but meter can assign secondary accents elsewhere. Play this 4/4 example and count along:

<CounterpointStaff example="beatHierarchy" locale="en" />

The validator assigns three levels: **Strong**, **Medium**, and **Weak**. A **structural accent** is any position that is not Weak. The grid comes from the time signature and, for a Sarabande, the form's meter profile:

| Meter | Strong | Medium | Weak |
|-------|--------|--------|------|
| 4/4 | beat 1 | beat 3 | beats 2 and 4, plus subdivisions |
| 2/4, 2/2, 3/8, and 3/4 outside a Sarabande | beat 1 | none | every other beat and subdivision |
| Compound meter (6/8, 9/8, 12/8) | first dotted pulse | later dotted pulses | the intervening eighth-note subdivisions |
| Sarabande 3/4 | beat 1 | beat 2 | beat 3 and subdivisions |
| Longer even simple meter | beat 1 | midpoint of the bar | other beats and subdivisions |

In an ordinary 3/4 bar, then, beats 2 and 3 are both weak: the downbeat is the only structural accent.

The implementation reduces that hierarchy to one predicate for the rules:

```cpp
bool isStructuralAccent(const HarmonicPlan& plan, Tick tick) {
  return metricalStrengthAt(plan, tick) != MetricalStrength::Weak;
}
```

Why the rules care:

- **Structural accents demand stability.** Generated notes there must belong to the active chord, and simultaneous voice pairs must form consonant intervals (chapter 3).
- **Weak positions tolerate passing tension.** A dissonance between accents can sound like motion from one stable point to the next — that is what passing and neighbor tones are.
- **Some rules only fire on structural accents.** `invertible_at_octave` checks those checkpoints and ignores weak positions.

## Voice

A **voice** is an independent melodic line, whether it is sung or played by an instrument. A three-voice fugue has three simultaneous lines. In MIDI Sketch Bach, each voice is exported as a separate MIDI track.

::: info Voice is not the same as instrument
An organ can play three voices at once. A solo cello can imply multiple voices by jumping between low and high registers. The documentation uses **voice** for the musical line, and **instrument** for the playback sound.
:::

The course also speaks of **upper voices** and **outer voices**. The lowest voice is the **bass**; everything above it is an upper voice. The **outer voices** are the highest and lowest lines — the ones listeners track most easily, which is why cadence rules inspect them specifically.

## Pitch, Key, and Scale

A **pitch** is the height of a note, such as C, D, or E. The smallest distance between two pitches is a **semitone** — one MIDI number; two semitones make a **whole tone**. An **octave** is 12 semitones, and notes an octave apart share a letter name. `pitch % 12` gives the **pitch class** — the pitch identity modulo the octave. It does not retain letter spelling or accidental notation, and many validator checks work on pitch classes.

A **key** is the tonal center: C major means C feels like home; D minor means D feels like home in a minor mode.

A key name has two parts: the tonic pitch class and the **mode** — **major** or **minor**. The mode is the pattern of whole tones (W) and semitones (H) the scale climbs from the tonic. Play the major version and watch where the two semitones fall:

<CounterpointStaff example="majorScaleSteps" locale="en" />

The minor mode rearranges the same seven steps into a different pattern:

```
major  W W H W W W H  →  C major:  C D E F G A B
minor  W H W W H W W  →  A minor:  A B C D E F G
```

That step pattern is the entire structural difference, yet major keys read as bright and grounded while minor keys read as darker and more tense. Hear it directly — the same scale on the same tonic, major first, then minor:

<CounterpointStaff example="majorVsMinor" locale="en" />

C major and A minor in the pattern table share all seven notes and differ only in which one is home — such pairs are called **relative keys** (they return in chapter 6, where fugues modulate to them). Any of the 12 pitch classes can be the tonic, and each supports both modes, so there are 24 keys in total; MIDI Sketch Bach generates in all of them (`key` plus `isMinor` in the JS API, `c_major` / `d_minor` style values in the CLI). On a printed staff, the key is announced by the **key signature** — the sharps or flats stacked at the start of each line so they need not be repeated on every note.

In practice the minor mode is not one fixed scale. Counterpoint often raises its 7th degree to supply a leading tone (**harmonic minor**), and the familiar textbook pattern raises degrees 6 and 7 when ascending and lowers them when descending (**melodic minor**). In Bach's music, these degrees can be altered in either direction when harmony and voice leading call for it, so the ascending/descending pattern is a teaching description rather than a mechanical rule. See this [common-practice scale overview](https://open.lib.umn.edu/musiccomposition/chapter/common-practice-era-scales-intervals-and-chord-functions/); Chapter 4 of the course shows what the validator does with the distinction.

A **scale** is the ordered set of pitches used around that center — the major and natural-minor patterns above are useful reference patterns, not a complete description of Baroque scale practice. One API caveat: in MIDI Sketch Bach, `scale` means the length multiplier (`short`, `medium`, `long`, `full`), not a musical scale. The musical key is selected by `key`.

## Scale Degrees

Positions in the scale are numbered from the tonic — a 1-based index into the scale array. Each degree has a name, and two of them carry obligations the validator enforces:

| Degree | Name | In C major | Role |
|--------|------|------------|------|
| 1 | Tonic | C | Home — phrases want to end here. |
| 2 | Supertonic | D | |
| 3 | Mediant | E | |
| 4 | Subdominant | F | Bass of the plagal cadence. |
| 5 | Dominant | G | The strongest pull back to the tonic; cadences run V → I. |
| 6 | Submediant | A | The deceptive cadence lands here. |
| 7 | Leading tone | B | One semitone below the tonic — obligated to resolve up to it. |

Roman numerals (**I**, **IV**, **V**, **vi**...) name the *chords built on* these degrees: in C major, **V** is the chord G-B-D rooted on degree 5. Uppercase numerals are major chords, lowercase minor.

Degree numbers turn real scores into readable data. The opening bar of the C major prelude from WTC I — the most famous arpeggio in keyboard music — reduces to three of them:

<CounterpointStaff example="bachScaleDegrees" locale="en" />

## Chord and Harmony

A **chord** is a group of notes understood as one vertical sonority. A C major triad contains C, E, and G — its **root**, **third**, and **fifth**. A **seventh chord** adds a fourth note a seventh above the root: G-B-D-F is G7, the dominant seventh in C major. **Harmony** is the sequence of chords over time.

::: info Chord tone and non-chord tone
A **chord tone** belongs to the active chord. In C major, C, E, and G are chord tones. A **non-chord tone** does not belong to the chord; it can still be valid when it behaves as a passing tone, suspension, or other controlled tension.
:::

### Chord positions

The same triad can stand on any of its three notes. Which note is in the bass sets the chord's **position**:

<CounterpointStaff example="chordInversions" locale="en" />

| Position | Bass note (C triad) | Figures | Intervals above the bass |
|----------|---------------------|---------|--------------------------|
| Root position | C | 5/3 | third and fifth |
| First inversion | E | 6 | third and sixth |
| Second inversion | G | 6/4 | fourth and sixth |

The figures are the intervals above the bass, the shorthand of Baroque figured bass. The 6/4 contains a fourth over the bass, which is why it is the unstable position. Its most common job is the **cadential 6/4**: the tonic triad sounding over the dominant bass on a strong beat (C-E over G in C major), whose sixth and fourth then fall to the fifth and third of V over the same bass. It is really a decorated dominant chord.

::: info "Inversion" means three different things
**Interval inversion** flips two notes so the lower one goes up an octave: a third becomes a sixth, a fifth a fourth. **Chord inversion** puts a note other than the root in the bass (above). **Melodic inversion** turns a line upside down, so every step up becomes a step down (chapter 2's Goldberg canons, chapter 6's fugal devices). Invertible counterpoint (chapter 2) is built on the first meaning.
:::

## Interval and Degree

An **interval** is the distance between two notes. The documentation often means a vertical interval: the distance between two voices sounding at the same time.

The word **degree** in "5th" or "8th" means counted scale-letter positions, not semitones. C to G is a fifth because counting C-D-E-F-G gives five letters. C to the next C is an octave or eighth because counting C-D-E-F-G-A-B-C gives eight letters. (Do not confuse this with *scale degrees* above: an interval number counts the span between two notes; a scale degree numbers one note's position in the key.)

::: tip Why fifths and octaves matter
Fifths and octaves sound especially fused. If two voices move in parallel fifths or octaves, they can stop sounding like independent lines. That is why the validator treats parallel perfect intervals as a structural problem.
:::

## Interval Names and Qualities

The labels in the staff figures use standard shorthand: a quality letter plus the degree number — `P5`, `M3`, `m10`, `A4`. The degree number counts letters (previous section); the quality letter pins down the exact semitone count:

| Letter | Quality | Applies to | Example |
|--------|---------|------------|---------|
| P | Perfect | unison, 4th, 5th, octave | P5 = 7 semitones |
| M | Major | 2nd, 3rd, 6th, 7th | M3 = 4 semitones |
| m | Minor | one semitone narrower than major | m3 = 3 semitones |
| A | Augmented | one semitone wider than perfect/major | A4 = 6 semitones |
| d | Diminished | one semitone narrower than perfect/minor | d5 = 6 semitones |

The full lookup for one octave:

```
semitones  0   1   2   3   4   5   6      7   8   9   10  11  12
name       P1  m2  M2  m3  M3  P4  A4/d5  P5  m6  M6  m7  M7  P8
```

Four things worth noticing:

- **P1 (unison)** is two voices on the same pitch — distance zero.
- **6 semitones** has two spellings, `A4` and `d5`. Either way it is the **tritone**: three whole tones, the F-to-B distance, and dissonant under both spellings.
- **Other counts are ambiguous too**: 9 semitones is usually a major sixth but can be spelled as a diminished seventh (`d7`); 3 is a minor third or an augmented second (`A2`). MIDI cannot tell spellings apart. In the one case where the difference changes a verdict — `A2` is a forbidden melodic leap, `m3` is fine — the validator reconstructs the spelling from the key's scale degrees (course chapter 4).
- **Compound intervals add 12**: `M10` = `M3` + octave (16 semitones). The validator classifies intervals mod 12, so a tenth behaves like a third.

## Steps and Leaps

A melodic interval — one voice moving to its own next note — is either a **step** or a **leap**. A step moves to the adjacent scale note (1–2 semitones); anything larger is a leap.

<CounterpointStaff example="stepsAndLeaps" locale="en" />

The distinction does real work in the rules: dissonant non-chord tones must be approached *and* left by step (chapter 3), and consecutive large leaps are rejected because the line stops sounding like a singable voice (chapter 4).

The first bar of the First Cello Suite spends both kinds of motion exactly this way — leaps to outline the chord, steps to decorate it:

<CounterpointStaff example="bachStepsLeaps" locale="en" />

## Consonance and Dissonance

A **consonance** is a stable-sounding interval or chord. A **dissonance** is a tense interval or chord that usually needs placement and resolution.

In this documentation, dissonance is not "bad sound." It is controlled tension. The validator rejects dissonance when it appears in the wrong metric position, lacks preparation, or fails to resolve.

## Motion

When two voices move from one note to the next, their relationship is called **motion**.

| Term | Meaning |
|------|---------|
| Parallel motion | Both voices move in the same direction and keep the same vertical interval number (a sixth to a sixth, a fifth to a fifth). |
| Similar motion | Both voices move in the same direction, and the interval between them changes. |
| Contrary motion | The voices move in opposite directions. |
| Oblique motion | One voice holds while another moves. |

::: tip Motion is about pairs of time steps
A single vertical fifth is not automatically a problem. A parallel fifth needs two snapshots: the previous interval and the current interval are both fifths, and both voices moved in the same direction.
:::

The engine takes those snapshots at **union onsets**: the sorted list of every tick at which any voice starts a note. Each voice pair is compared at consecutive union onsets, so a voice that holds a long note still takes part, sounding the same pitch at each onset.

## Cadence

A **cadence** is a phrase ending. In tonal music, the strongest common ending moves from **V** to **I**: dominant to tonic.

::: info What are I and V?
Roman numerals name chords by their position in the key. In C major, **I** is the tonic chord C-E-G. **V** is the dominant chord G-B-D. A V-to-I cadence is roughly "away from home, then home."
:::

## Diatonic and Chromatic

A note is **diatonic** when it belongs to the current key's scale, and **chromatic** when it falls outside that scale, whether written with a sharp, flat, or natural. A natural sign can therefore make a pitch chromatic by cancelling a key-signature accidental. Baroque counterpoint is mostly diatonic; chromatic notes are allowed where a device licenses them — secondary dominants borrow a chromatic leading tone, and the minor mode raises its seventh degree. Unlicensed chromatic contradictions between voices are rejected as cross relations (chapter 5).

## Fugue Terms

A **fugue** is a contrapuntal procedure built from a main theme that enters in different voices.

| Term | Meaning |
|------|---------|
| Subject | The main theme of a fugue. |
| Answer | The subject restated in another voice, usually shifted toward the dominant. |
| Countersubject | A recurring accompanying line used in some fugues. |
| Episode | A comparatively freer passage between subject entries, often developing subject material or another salient idea. |
| Stretto | Overlapping subject entries before the previous entry has finished. |

## Fixed Material

Some forms contain material the engine treats as fixed.

| Term | Meaning |
|------|---------|
| Ground bass | A repeating bass pattern used as the foundation of variations. |
| Cantus firmus | A fixed long-note melody, often a chorale tune. |
| Pedal point | A held or repeated bass note while harmony changes above it. |

Fixed carrier lines and their default supporting material are marked as `"material"` in event data. Notes emitted by the opt-in scored search (currently the Passacaglia free-counterpoint path) are marked as `"compose"`, and decorative post-pass notes are marked as `"ornament"`.

That source label decides how the validator treats a finding, because validation runs at two points. During **Generation**, a finding whose notes are all `Material` or `Ornament` is counted but exempted: the composer cannot repair fixed input. The **FinalScore** pass audits every source again; findings on authored material are recorded as information, and the form's vertical budget decides whether the rest close the form. The course chapters refer to this as the validation lifecycle.

## Where to Go Next

This page is chapter 0 of the [Counterpoint Course](/docs/counterpoint) — the natural continuation is [Chapter 1: Intervals & Consonance](/docs/counterpoint/intervals).

For the engine side instead:

1. [Features](/docs/features) for what the generator can produce.
2. [Forms](/docs/forms) to choose a composition template.
3. [Voice Architecture](/docs/voice-architecture) to see how voices become MIDI tracks.
4. [Generation Pipeline](/docs/generation-pipeline) to connect the musical terms to the engine stages.
