---
title: Instruments
description: How MIDI Sketch Bach handles instruments - General MIDI program, output compass, and ornament density per instrument.
---

# Instruments

The engine represents an instrument with a General MIDI program, an output compass, and an ornament-density profile. It does not simulate performer ergonomics such as bow direction, hand span, fret position, or fatigue.

## What an Instrument Selects

Choosing an `instrument` affects five things:

1. **General MIDI program** — the sound written into the MIDI file.
2. **Output compass** — the range the finished score is placed in. Notes are never clamped one by one; the engine moves whole octaves instead (see [Compass placement](#compass-placement)).
3. **Ornament density** — how heavily the ornament pass decorates the line (combined with the `character`).
4. **Velocity curve** — organ and harpsichord keep the fixed default velocity; piano, violin, cello, and guitar receive the phrase-aware curve.
5. **Controller profile** — organ and harpsichord use CC 7 level events, piano, violin, and cello use CC 11 expression events, and guitar has no continuous-expression profile.

The voice count, meter, and structure come from the `form`, not from the instrument. Each form has an explicit set of compatible instruments — see [Default Instrument per Form](#default-instrument-per-form).

::: info Instrument vs voice
An **instrument** is the playback sound and range profile. A **voice** is the musical line being generated. A single instrument, such as organ, can carry several voices.
:::

## General MIDI Programs

| Instrument | String | GM Program | Sound |
|------------|--------|-----------|-------|
| Organ | `"organ"` | 19 | Church Organ |
| Harpsichord | `"harpsichord"` | 6 | Harpsichord |
| Piano | `"piano"` | 0 | Acoustic Grand Piano |
| Violin | `"violin"` | 40 | Violin |
| Cello | `"cello"` | 42 | Cello |
| Guitar | `"guitar"` | 24 | Acoustic Guitar (Nylon) |

An unknown instrument string is rejected (it throws) rather than silently falling back to a default.

## Output Compasses

These are the MIDI ranges used by the product's instrument profiles. The violin and cello profiles are intentionally broad so a complete generated texture or ground-bass movement can remain on one output instrument; they are not claims about the lowest comfortable note of an unaccompanied solo part.

| Instrument | MIDI compass |
|------------|--------------|
| Organ | C1–C6 (24–84) |
| Harpsichord | C2–C7 (36–96) |
| Piano | A0–C8 (21–108) |
| Violin | C2–C7 (36–96) |
| Cello | C1–C7 (24–96) |
| Guitar | E2–B5 (40–83) |

The organ span is the union of the two keyboards the engine models: manuals C2–C6 (36–84) and pedal C1–D3 (24–50). No manual key exists above C6, so the engine never writes one, and the ornament pass keeps its added tones at or below C6 as well.

## Compass placement

The composer writes in C and the MIDI writer adds the requested key plus a whole-octave displacement. A placement stage between the ornament pass and `FinalScore` validation decides that displacement, so it sees the transposition the writer will apply without applying it. It tries three placements in order and takes the first that works:

| Tier | What moves | Taken when |
|------|------------|------------|
| 1. Whole-score shift | The entire score by whole octaves | One shift fits every note into the compass |
| 2. Local octave move | One bar of the offending voice, one octave inward, together with the neighbouring voices that would cross or double it | Final validation accepts the moved score |
| 3. Nearest shift | The entire score, by the displacement that leaves the least excess outside the compass | Nothing else was accepted; no note moves |

A tier-2 move keeps the intervals inside the moved group and the register order against the rest of the texture. Notes that a declaration pins to an absolute pitch (a sequence step, a suspension, a cadence formula) move only when nothing else places the score, and a moved note carries its authored pitch with it. Every instrument goes through the same stage.

If no displacement keeps the score inside the MIDI pitch range at all, generation fails with `MidiFailed`.

## Default Instrument per Form

| Form | Default Instrument | Also accepted |
|------|--------------------|---------------|
| `fugue`, `prelude_and_fugue`, `trio_sonata`, `chorale_prelude`, `toccata_and_fugue`, `passacaglia`, `fantasia_and_fugue` | Organ | -- |
| `cello_prelude` | Cello | -- |
| `chaconne` | Violin | -- |
| `goldberg_variations` | Harpsichord | Piano |

Guitar has a General MIDI program and a range profile but is not currently accepted by any form. Requesting an instrument outside a form's row throws an incompatible-instrument error.

## Ornament Density

The deterministic ornament pass adds trills, appoggiaturas, turns, slides, and mordents. A **Nachschlag** is the closing figure of a trill: main note, lower neighbour, main note. How densely the pass decorates depends on both the `character` and the `instrument`: the character sets a base density, then the harpsichord adds one tier (capped at two) and the violin, cello, and guitar subtract one (floor zero). Density never removes a site; a higher tier only adds figures to the lower tier's sites.

Which figure goes where is part of the character's design table. A *boundary* is a note at a phrase or bar edge; an *interior* note sits inside the bar.

| Character | Boundary | Interior |
|-----------|----------|----------|
| Severe | appoggiatura | nothing |
| Noble | appoggiatura after a matched approach, turn otherwise | turn on half notes or longer |
| Restless | short trill on quarter notes or longer, mordent on shorter | downbeat mordent |
| Playful | slide after a rising leap, turn on long notes, mordent on quarters and eighths | trill on strong-beat quarters or longer every other bar, slide after leap arrivals, downbeat quarter mordent |

When figures compete for one note the priority is cadential trill, appoggiatura, turn, slide, mordent. The cadential trill is the exception to the density rules: it is placed for every character.

Protections, in addition to the subject, ground, and cantus rules below:

- The lowest-sounding voice stays plain (except a solo pedal entry, which may take a downbeat mordent), and so does each voice's final attack.
- In the last two bars only the top line is ornamented, because simultaneous trills in two voices clash.
- The cadential trill lands on the longest top-line tone of a quarter note or more in the penultimate bar, on whichever beat it starts. Interior section cadences, such as the end of a fugue exposition, take a short trill the same way.

::: info Ornament vocabulary and protection

By line type:

- Subject, answer, stretto, augmented, diminished, and inverted subject statements stay plain so the theme keeps its identity; middle entries remain eligible.
- Ground-bass lines (passacaglia, chaconne, Goldberg bass) are never ornamented.
- Cantus-firmus bar heads stay plain, while eligible within-bar notes of a quarter or longer can take a turn (a short trill for Restless). `Severe` keeps the whole cantus line plain.
- The Goldberg aria is an ornament showcase: its long tones take an appoggiatura or turn for every character.

The ornaments are added after the composition is validated, so the notes carry `source: "ornament"` rather than `"material"` or `"compose"`.

## Articulation

After final-score validation and the velocity pass, the engine applies a character-dependent release to eligible notes. The declared separation is measured on a 480-tick quarter-note grid:

| Character | Declared separation |
|-----------|---------------------|
| Noble | 24 ticks |
| Severe | 40 ticks |
| Playful | 56 ticks |
| Restless | 72 ticks |

Eligibility follows the next onset in the same voice: it must start at the current note's end or earlier, so it immediately follows or overlaps the note. A repeated pitch is eligible at any duration. A move wider than two semitones is eligible only when the current duration is at least an eighth (240 ticks). One- or two-semitone steps, wider moves on shorter notes, notes followed by a rest, and each voice's final onset keep their full notated duration.

Cello Prelude and Chaconne use half these values because their default instruments are bowed. Cantus-firmus voices use zero separation. For notes shorter than an eighth (240 ticks at this grid), the declared release scales with the note; a final guard retains at least half of the note's duration. Validation and analysis use the notated durations; MIDI and public event data use the shortened playback gates.

## Velocity

Organ and harpsichord notes keep the fixed default velocity. Piano, violin, cello, and guitar use a deterministic curve computed from each note's start tick. It starts at a base of 70 and adds the terms below; the sum is clamped to 50–110. This is MIDI shaping, not a model of touch, bow pressure, or registration changes.

Beat accent, by beat of the bar (quarter-note beats):

| Meter (where it applies) | Beat 1 | Accented middle beat | Other beats |
|--------------------------|--------|----------------------|-------------|
| 4/4 (`cello_prelude`, Goldberg on piano) | +10 | beat 3: +5 | -5 |
| 3/4 with the sarabande profile (`chaconne`) | +10 | beat 2: +5 | -5 |

Two phrase terms apply on top, where a phrase starts at tick 0 and at every cadence:

| Term | Value | Where |
|------|-------|-------|
| Phrase start | +8 | Notes starting in the first bar of a phrase |
| Pre-cadence | -3 | Notes starting in the two beats before a cadence tick |

## Expression Output

Beyond ornaments, the engine writes deterministic MIDI control and tempo events from the selected instrument and form profiles, and all of it is readable from the event data as well as the MIDI file:

- **MIDI level and expression** — organ and harpsichord receive CC 7 arc points and discrete level terraces; piano, violin, and cello receive CC 11 phrase events. These are playback automation events, not physical organ-stop selection, and the harpsichord profile does not use continuous key-touch dynamics. The guitar receives the velocity curve without a continuous-expression profile. All events are reported per track as `control_changes` with duplicates already merged.
- **Tempo map** — a closing ritardando for every form except `trio_sonata`, plus a section tempo change at the fugue entry of `prelude_and_fugue`, `toccata_and_fugue`, and `fantasia_and_fugue`. Reported as `tempos`; the steps are tabulated [below](#tempo-map).
- **Time signature** — 3/4 for passacaglia and chaconne, 4/4 otherwise. Reported as `time_signatures`.

Character shifts the whole controller curve without changing its shape. The offsets are relative to `Severe`:

| Character | Level offset |
|-----------|--------------|
| Noble | +5 |
| Severe | 0 |
| Playful | -7 |
| Restless | +2 |

For organ and harpsichord these offsets shift CC 7 channel-volume levels; for piano, violin, and cello they shift CC 11 expression levels. CC 7 changes MIDI playback level; it does not select organ stops, which depend on the synthesizer's instrument setup.

### Tempo map

The section change is a single step to 108% of `bpm` at the fugue entry, one bar after the first section-cadence tick (the end of the prelude, toccata, or fantasia). The ritardando is four steps over the last two bars, as percentages of the tempo in force where it starts, so it follows the section tempo when there is one. The second and fourth steps fall on the half bar (the third beat in 3/4).

| Style | Forms | Steps (penultimate bar, +half, final bar, +half) |
|-------|-------|---------------------------------------------------|
| None | `trio_sonata` | no change |
| Gentle | `fugue`, `prelude_and_fugue`, `chorale_prelude`, `passacaglia`, `cello_prelude`, `chaconne`, `goldberg_variations` | 98%, 96%, 93%, 90% |
| Rhetorical | `toccata_and_fugue`, `fantasia_and_fugue` | 94%, 90%, 85%, 78% |

Because tempo varies within a piece, use the tempo map rather than `bpm` when placing events on the clock — see [Converting Ticks to Seconds](/docs/api-js#converting-ticks-to-seconds).

::: tip
See [Voice Architecture](/docs/voice-architecture) for how voices map to instruments and tracks, and the [Generation Pipeline](/docs/generation-pipeline) for where the ornament and expression passes sit.
:::
