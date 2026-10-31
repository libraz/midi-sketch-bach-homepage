---
title: Option Relationships
description: How MIDI Sketch Bach configuration options interact - dependencies, constraints, and validation rules.
---

# Option Relationships

MIDI Sketch Bach's configuration options interact with each other in specific ways. Understanding these relationships helps you craft configurations that produce the results you want.

::: info Two layers of options
`form`, `isMinor`, and `character` affect the internal composition. `character` also affects note articulation and the MIDI CC profile in the finished output. `key` transposes that result for output, while `instrument`, `bpm`, and `seed` control rendering or reproducibility. The [Music Primer for Engineers](/docs/music-primer) explains the musical terms used here.
:::

## Dependency Overview

![Two bands: form, character, isMinor and seed change the notes; key, instrument and bpm change only the output](/images/option-graph.svg)

## Form Decides the Voice Count

The `form` is the most influential option. It **fixes** the number of voices, the meter, and the natural length, and it selects the default `instrument`.

![Three forms as voice lanes: the fugue's three staggered entries, the cello prelude's single line, and the chaconne's three declared lanes for variation, middle material and ground](/images/form-texture.svg)

::: warning `numVoices` was removed
There is no voice-count option anymore. Pick the form to pick the texture (see the [Forms](/docs/forms) table). In JavaScript, `numVoices` is not a `BachConfig` field, and the wrapper drops it without an error. Only the raw C JSON interface knows `num_voices`: it accepts an integer from 0 to 255 and ignores the value, and it rejects every other unknown key with `Unknown configuration field`.
:::

### Default Cascade

When you specify a form, the engine fills in unspecified fields:

```js
// You specify:
generator.generate({ form: 'fugue', key: 2, isMinor: true })

// Engine resolves to:
// {
//   form: 'fugue',
//   key: 2,
//   isMinor: true,
//   instrument: 'organ',  ← form default
//   bpm: 100,             ← default
//   seed: 0,              ← random (resolved seed in getInfo().seedUsed)
//   character: 'severe',  ← default
//   scale: 'short',       ← default (1x the natural length)
// }
// Voice count (3), meter (4/4), and natural length (44 bars) come from the form.
// scale: 'short' (1x) therefore resolves to 44 bars.
```

Any field you explicitly set overrides the default:

```js
// Override BPM and length
generator.generate({
  form: 'fugue',
  bpm: 72,          // overrides default 100
  scale: 'medium'   // overrides default 'short'
})
```

See the [Forms](/docs/forms) table for per-form voice counts and the [Presets Reference](/docs/presets) for the full default table.

## Instrument Is Chosen by the Form

Each form is written for a specific instrument, and the engine accepts only what that form was written for:

| Form | Default Instrument | Also accepted |
|------|--------------------|---------------|
| `fugue`, `prelude_and_fugue`, `trio_sonata`, `chorale_prelude`, `toccata_and_fugue`, `passacaglia`, `fantasia_and_fugue` | Organ | -- |
| `cello_prelude` | Cello | -- |
| `chaconne` | Violin | -- |
| `goldberg_variations` | Harpsichord | Piano |

The `instrument` choice affects the General MIDI program, the playable range used to fit the completed output, and the ornament density of the post-pass. Each form has an explicit set of compatible instruments; requesting one outside that set throws, as does an unknown instrument string.

::: tip
The Goldberg Variations is the one form with a real choice. `harpsichord` gives the crisp attack that keeps the variation texture transparent; `piano` gives a warmer, more sustained reading of the same material.
:::

Whole-score octave displacement keeps the output inside the instrument's compass: rather than clamping individual notes that fall outside the range, the engine shifts the entire piece by octaves so the internal voice leading survives intact.

## Scale and targetBars

`scale` and `targetBars` both set the output length. `scale` multiplies the form's natural length; `targetBars` names a bar count directly. Any `targetBars` from `1` to `65535` overrides `scale`, and `0` leaves `scale` in charge. Values above 65535, negative values and fractions throw.

![The natural length is multiplied by scale, snapped to the form's bar grid, then clamped; targetBars enters at the raw-target stage and still passes through both](/images/length-resolution.svg)

| Configuration | Behavior |
|--------------|----------|
| `scale` only | Natural length × the scale multiplier, then snapped and clamped |
| `targetBars: 0` | Uses `scale` (zero is the sentinel for no explicit override) |
| Positive `targetBars` | The request replaces the scaled length and is snapped and clamped the same way; `scale` is ignored |
| Neither specified | `scale: "short"`, one times the natural length |

The pipeline has three steps, and `targetBars` skips only the first:

1. **Raw length.** Natural length × 1, 2, 3 or 4 for `short`, `medium`, `long`, `full` (or the `targetBars` value itself).
2. **Snap.** Round to the nearest multiple of the form's bar grid, ties rounding up: 4 bars for every form except `passacaglia`, which uses 8.
3. **Clamp.** Hold the result inside `[form minimum, 128]`.

| Form | Natural | Grid | Minimum | `short` / `medium` / `long` / `full` |
|------|---------|------|---------|--------------------------------------|
| `fugue` | 44 | 4 | 20 | 44 / 88 / 124 / 128 |
| `prelude_and_fugue` | 24 | 4 | 24 | 24 / 48 / 72 / 96 |
| `trio_sonata` | 16 | 4 | 8 | 16 / 32 / 48 / 64 |
| `chorale_prelude` | 16 | 4 | 8 | 16 / 32 / 48 / 64 |
| `toccata_and_fugue` | 32 | 4 | 16 | 32 / 64 / 96 / 128 |
| `passacaglia` | 24 | 8 | 16 | 24 / 48 / 72 / 96 |
| `fantasia_and_fugue` | 32 | 4 | 16 | 32 / 64 / 96 / 128 |
| `cello_prelude` | 8 | 4 | 8 | 8 / 16 / 24 / 32 |
| `chaconne` | 16 | 4 | 8 | 16 / 32 / 48 / 64 |
| `goldberg_variations` | 20 | 4 | 12 | 20 / 40 / 60 / 128 |

Two cases need explaining. A fugue's `long` would be 3 × 44 = 132 and its `full` 4 × 44 = 176, and both clamp to 128. Scales stay distinct at the cap, so when a scale reaches the cap together with the next one, it drops one grid step: `long` resolves to 124, not 128. Goldberg Variations is the other special case: `full` without a positive `targetBars` selects the complete 128-bar layout (aria, all 30 variations, aria da capo) instead of 4 × 20 = 80.

::: tip
Use `scale` for a size category and `targetBars` for a length. Because of the snap and clamp, `targetBars` is a request: ask for 13 bars in a fugue and you get 20, ask for 129 and you get 128. The resolved length is reported by `getInfo().totalBars` in JavaScript and printed by the CLI.
:::

```js
// Length as a multiple of the form's natural length
generator.generate({ form: 'fugue', scale: 'long' })   // 3 x 44 = 132, held below the cap: 124 bars

// Specific length (snapped and clamped)
generator.generate({ form: 'fugue', targetBars: 48 })  // 48 bars
generator.generate({ form: 'fugue', targetBars: 50 })  // 52 bars: the grid is 4, and ties round up
generator.generate({ form: 'fugue', targetBars: 10 })  // 20 bars: the fugue minimum

// targetBars wins when both specified
generator.generate({
  form: 'fugue',
  scale: 'short',      // ignored
  targetBars: 48        // this is used
})
```

## Seed Behavior

The `seed` parameter controls deterministic output:

| Seed Value | Behavior |
|-----------|----------|
| `0` (default) | A random non-zero seed is chosen; the resolved value is reported via `getInfo().seedUsed` |
| Any positive integer | Deterministic — same config + same seed = byte-identical output |

::: tip Reproducing a random run
After a `seed: 0` run, read `getInfo().seedUsed` and pass it back as `seed` to regenerate the exact same piece.
:::

::: warning Reproducibility
Deterministic reproduction requires the same version of MIDI Sketch Bach. The internal algorithms may change between versions, so the same seed may produce different output after an upgrade. If you need to preserve specific outputs, save the generated MIDI files rather than relying on seed reproducibility across versions.
:::

```js
// Random each time
generator.generate({ form: 'fugue', seed: 0 })

// Always produces the same result
generator.generate({ form: 'fugue', key: 2, isMinor: true, seed: 42 })

// Different key = transposed MIDI/getEvents output; internal generated.v1 is unchanged
generator.generate({ form: 'fugue', key: 0, isMinor: true, seed: 42 })
```

## Key and Mode

The engine composes internally in C. `isMinor` selects the internal C-major or C-minor harmonic plan; `key` does not alter that plan. Instead, `key` transposes the finished MIDI and `getEvents()` note pitches and labels their output-key metadata.

::: info Tonal center
The **tonal center** is the pitch that feels like home in the output. `key` chooses its pitch class, while `isMinor` chooses whether the internally composed plan and the output-key label are major or minor.
:::

```js
// D major
generator.generate({ key: 2, isMinor: false })

// D minor — by pitch class or by canonical name
generator.generate({ key: 2, isMinor: true })
generator.generate({ key: 'D', isMinor: true })
```

| Parameter | Range | Default |
|-----------|-------|---------|
| `key` | 0--11 (pitch class) or a canonical name (`"C"`, `"C#"`, `"D"`, `"Eb"`, `"E"`, `"F"`, `"F#"`, `"G"`, `"Ab"`, `"A"`, `"Bb"`, `"B"`) | 0 (C) |
| `isMinor` | `true` / `false` | `false` (major) |

Names are matched exactly — `"g"` and `"Db"` both throw. Use `getKeys()` to enumerate the accepted spellings.

Changing only `key` changes the output transposition and key metadata. It does not change the harmonic vocabulary or modulation plan, so `getGenerated()` keeps the same internal-C pitches for the same form, mode, character, and seed. `getEvents()` exposes the transposed/output-key pitches instead.

## Character and Form

The `character` parameter (`severe`, `playful`, `noble`, `restless`) shapes the primary thematic material. Its impact varies by form, and some combinations are forbidden:

::: info Character is not genre
`character` changes the melodic profile of the subject or primary material: interval size, rhythmic energy, chromatic tendency, and contour. It also changes note articulation and the MIDI CC profile in every form. In `cello_prelude`, it orders the figure palette used for each bar. See [Instruments](/docs/physical-models) for the instrument-specific expression output. It does not switch the form. A `restless` fugue is still a fugue.
:::

| Form Type | Character Impact |
|-----------|-----------------|
| Fugal forms (`fugue`, `prelude_and_fugue`, `toccata_and_fugue`, `fantasia_and_fugue`) | **Strong** — directly shapes the fugue subject, which defines the entire piece |
| Variation forms (`passacaglia`, `chaconne`, `goldberg_variations`) | **Moderate** — colours the variations over the fixed bass |
| Chorale Prelude | **Moderate** — affects the contrapuntal voice; cantus firmus is fixed |
| Trio Sonata | **Moderate** — shapes the motivic material for the upper voices |
| Cello Prelude | **Moderate** — influences figuration patterns |

::: warning Forbidden character/form pairs (these throw)
- `chorale_prelude` rejects `playful` and `restless`.
- `toccata_and_fugue` rejects `noble`.

Requesting a forbidden pair throws instead of silently substituting a character.
:::

::: tip
`severe` is a solid default for most situations. Try `restless` for Toccata and Fugue, or `noble` for Chorale Prelude.
:::

## Validation Rules

Complete validation constraints for all configuration fields. Note that several fields now **throw** on invalid input rather than clamping:

::: info Config validation vs musical validation
This table covers API/config validation: whether option values are accepted. Counterpoint and form-structure failures are separate musical validator rules; see [Validator Rule Reference](/docs/validator-rules).
:::

| Field | Type | Range | Default | Validation |
|-------|------|-------|---------|------------|
| `form` | number or string | 0--9 / name | `"fugue"` | Unknown name / out-of-range number throws |
| `key` | number or string | 0--11 / canonical name | 0 | Out-of-range number or unknown name throws |
| `isMinor` | boolean | true/false | false | Non-boolean throws |
| `bpm` | number | 0 or 40--200 | 100 | 0 uses default 100; any other out-of-range value throws |
| `seed` | number | 0+ | 0 | 0 = random; resolved value in `getInfo().seedUsed` |
| `character` | string or number | name / 0--3 | `"severe"` | Unknown value throws; forbidden form pairs throw |
| `instrument` | string or number | name / 0--4 accepted | Form default | Unknown value throws; an instrument the form does not accept throws. `guitar` (5) is reserved and always rejected |
| `scale` | string or number | name / 0--3 | `"short"` | Unknown value throws |
| `targetBars` | integer | 0--65535 | 0 | 0 uses `scale`; positive values override it, then snap to the form's grid and clamp to `[min, 128]`; above 65535, negative or fractional values throw |

Properties outside this table, `numVoices` included, are dropped by the JavaScript wrapper without an error. Each rejection carries its own message — `Invalid BPM (must be 0 or 40-200)`, `Incompatible instrument for this form`, and so on — so a failure identifies the field that caused it.
