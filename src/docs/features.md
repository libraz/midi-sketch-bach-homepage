---
title: Features
description: Feature overview of MIDI Sketch Bach - algorithmic Bach-style MIDI generation.
---

# Features

::: info New to music terms?
If terms such as **voice**, **bar**, **chord**, **fifth**, **cadence**, or **fugue subject** are unfamiliar, read the [Music Primer for Engineers](/docs/music-primer) first. This page still gives short explanations where the terms first matter.
:::

## 10 Musical Forms

MIDI Sketch Bach generates compositions in ten distinct Baroque instrumental forms, organized into three systems. Each form fixes its own voice count, meter, and natural length — there is no voice-count option.

::: info Form, voice, meter, natural length
A **form** is a composition plan such as fugue or passacaglia. A **voice** is one independent melodic line. **Meter** is the beat pattern, such as `4/4` or `3/4`. **Natural length** is the reference bar count used before `scale` or `targetBars`; the result is then snapped to the form's bar grid. For example, the fugue's natural length is 44 bars, so its default output is 44 bars.
:::

::: tip Quick chooser
Choose `fugue` to hear strict line-against-line writing, `prelude_and_fugue` for a flowing prelude followed by a fugue, `chorale_prelude` for slower hymn-based material, `passacaglia` or `chaconne` for variation over a repeating bass, and `cello_prelude` for a single flowing solo line. If you omit `form`, the default is `fugue`.
:::

### Organ System (Forms 0--6)

| ID | Form | Voices | Description |
|----|------|--------|-------------|
| 0 | Fugue | 3 | Pure contrapuntal fugue with subject, answer, and episodes |
| 1 | Prelude and Fugue | 3 | Flowing prelude paired with an elaborate fugue |
| 2 | Trio Sonata | 3 | Three independent voices: two upper parts over a bass line |
| 3 | Chorale Prelude | 3 | Hymn melody with figuration and an independent bass |
| 4 | Toccata and Fugue | 3 | Dramatic virtuosic toccata followed by a strict fugue |
| 5 | Passacaglia | 3 | Variations and a counterline over a repeating ground bass (3/4) |
| 6 | Fantasia and Fugue | 3 | Free-form fantasia paired with a structured fugue |

### Solo Instrument System (Forms 7--8)

| ID | Form | Voices | Description |
|----|------|--------|-------------|
| 7 | Cello Prelude | 1 | Flowing single-line prelude for solo cello |
| 8 | Chaconne | 3 | Monumental ground-bass variation form with V0 variation, V1 middle material where it fits, and V2 ground for solo violin (3/4) |

### Variation System (Form 9)

| ID | Form | Voices | Description |
|----|------|--------|-------------|
| 9 | Goldberg Variations | 3 | Aria and variations over an immutable bass, incl. canons |

::: tip
See [Forms](/docs/forms) for detailed descriptions and Baroque historical context for each form.
:::

## Counterpoint and Polyphony

- **Form-decided voice count** (1--3 voices) with proper voice leading
- Rule-based counterpoint validated against per-beat chord-tone anchoring
- Authentic voice independence -- each voice has its own melodic identity
- Proper interval handling: consonance, dissonance, and resolution
- Subject-answer relationships in fugal forms
- Forbidden parallel fifths and octaves avoidance
- Chaconne and passacaglia grounds repeat exactly as declared, and the Goldberg bass stays an immutable carrier
- Organ output stays inside the C1--C6 compass (MIDI 24--84) in every key
- In minor keys, some seeds close on a major tonic chord (the Picardy third)

::: info Counterpoint and polyphony
**Polyphony** means several independent lines sounding at once. **Counterpoint** is the rule system for making those lines fit together: each line should make melodic sense, and the vertical intervals between lines should stay controlled.
:::

::: info
See [Counterpoint Course](/docs/counterpoint) for the full set of rules governing voice interaction.
:::

## Multiple Instruments

Five instruments shape the MIDI output, each accepted by the forms written for it. A sixth, guitar, is reserved: no form accepts it.

| Instrument | Accepted by |
|-----------|-------------|
| Organ | Fugue, Prelude and Fugue, Trio Sonata, Chorale Prelude, Toccata and Fugue, Passacaglia, Fantasia and Fugue |
| Harpsichord | Goldberg Variations |
| Piano | Goldberg Variations |
| Violin | Chaconne |
| Cello | Cello Prelude |
| Guitar | Reserved; no form accepts it |

Each instrument maps to a General MIDI program number and a playable range, and shapes how densely the ornament pass decorates the line. The range is used to fit the completed output by whole-octave displacement. Instrument compatibility is defined per form: the Goldberg Variations is the only form offering a choice.

## Subject Characters

Four character types influence the melodic character of fugue subjects and thematic material:

::: info Subject
A **subject** is the main theme of a fugue. The `character` option changes the contour and rhythmic profile of that theme and related material; it also changes note articulation and the MIDI CC profile in every form. In `cello_prelude`, it orders the figure palette used for each bar. See [Instruments](/docs/physical-models) for the instrument-specific expression output.
:::

| Character | Style |
|-----------|-------|
| `severe` | Strict, intellectually rigorous (default) |
| `playful` | Light, agile, rhythmically lively |
| `noble` | Stately, broad, dignified |
| `restless` | Driving, chromatic, dramatically charged |

::: info
Some character/form combinations are forbidden and throw: `chorale_prelude` rejects `playful`/`restless`, and `toccata_and_fugue` rejects `noble`.
:::

## Deterministic Generation

Every generation is controlled by a **seed** value. The same configuration with the same seed always produces byte-identical output:

```js
// These two calls produce identical MIDI
generator.generate({ form: 'fugue', key: 0, seed: 42 })
generator.generate({ form: 'fugue', key: 0, seed: 42 })
```

Set `seed: 0` (or omit it) for random generation; the resolved seed is reported via `getInfo().seedUsed` so you can reproduce the run.

::: warning
Deterministic reproduction requires the same version of MIDI Sketch Bach. Different versions may produce different output for the same seed due to algorithm improvements.
:::

## Multiple Output Formats

### MIDI File

Get standard MIDI file data as a `Uint8Array`, ready to write to disk or create a download link:

```js
const midi = generator.getMidi()
```

### Structured Event Data

Get detailed event data including track information, note events, and metadata:

```js
const events = generator.getEvents()
// events.form             - "fugue"
// events.key              - "C_major" (the selected output key)
// events.bpm              - 100 (starting tempo)
// events.total_bars       - 44 (the fugue's natural length)
// events.tempos           - tempo map, including the closing ritardando
// events.time_signatures  - meter map
// events.tracks           - output-key pitches; each note carries a "source" tag
```

Each note's `source` records its provenance: `"material"` (subjects, grounds, cantus firmus), `"compose"` (candidate search, currently used by the opt-in Passacaglia free-counterpoint path), or `"ornament"` (the ornament pass). Default form generation replays authored carrier material rather than emitting `"compose"` notes.

For scoring and analysis rather than playback, `getGenerated()` and `getProvenance()` return the flat `generated.v1` note list and the index-parallel `provenance.v1` record of how each note was chosen. Unlike `getEvents()`, `generated.v1` keeps the composer's internal C pitches.

## Duration Control

Four scale modes set the length as a multiple of each form's natural length:

| Scale | Multiplier |
|-------|------------|
| Short | 1x (default) |
| Medium | 2x |
| Long | 3x |
| Full | 4x; Goldberg uses its complete 128-bar layout |

The result is rounded to the form's bar grid and held between the form's minimum and 128 bars, so a fugue resolves to 44 / 88 / 124 / 128 bars. You can also set a bar count with `targetBars`: `0` uses `scale`, and a positive value overrides it. See [Option Relationships](/docs/option-relationships#scale-and-targetbars) for the per-form table and the exact rules.

## Additional Capabilities

- **All 12 keys** supported (C through B), both major and minor
- **Tempo control** from 40 to 200 BPM
- **Cross-platform**: runs in Node.js and all modern browsers via WebAssembly
- **Standard MIDI output**: compatible with every DAW and MIDI tool
- **Dual-licensed**: AGPL-3.0 — free to use, modify, and redistribute, including commercially, under its copyleft terms; a separate commercial license is available for closed-source products and proprietary SaaS. Generated MIDI is yours to use freely, including commercially
