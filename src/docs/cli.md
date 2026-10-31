---
title: CLI Reference
description: Command-line interface reference for MIDI Sketch Bach.
---

# CLI Reference

MIDI Sketch Bach includes a command-line tool for generating Bach-style MIDI files directly from the terminal.

::: info Reading musical options
CLI options such as `--form`, `--key`, `--character`, `--scale`, and `--bars` are music-structure choices. If the terminology is unfamiliar, start with the [Music Primer for Engineers](/docs/music-primer).
:::

## Build

```bash
git clone https://github.com/libraz/midi-sketch-bach.git
cd midi-sketch-bach
make build
```

The npm package is unpublished and does not expose a CLI executable. Run the native binary from the source tree.

## Usage

```
./build/bin/bach_cli [options]
```

## Options

| Option | Alias | Type | Default | Description |
|--------|-------|------|---------|-------------|
| `--form <value>` | | string | `fugue` | Musical form name |
| `--key <value>` | | string | `c_major` | `<tonic>_<major\|minor>`, case-insensitive: `c_major`, `g_minor`, `F_major`. Tonics are `c`, `c#`, `d`, `eb`, `e`, `f`, `f#`, `g`, `ab`, `a`, `bb`, `b` only, so `db_major` is rejected |
| `--character <value>` | | string | `severe` | Subject character (`severe`, `playful`, `noble`, `restless`). Shapes the musical material, note articulation, and MIDI expression levels; see [Instruments](/docs/physical-models). |
| `--instrument <value>` | | string | Form default | Instrument the form accepts (`organ`, `harpsichord`, `piano`, `violin`, `cello`). `guitar` is reserved and always rejected |
| `--bpm <value>` | | number | `100` | Starting tempo in BPM: `0` (the default of 100) or 40--200 |
| `--seed <value>` | | number | `0` | Random seed, 0 to 4294967295 (0 = random; the resolved seed is printed). With `--composer-phase` the limit is 2147483647 |
| `--scale <value>` | | string | `short` | Length multiplier (`short`, `medium`, `long`, `full`). For the Goldberg Variations, `full` selects the complete 128-bar layout |
| `--bars <value>` | | number | -- | Integer 0--65535. `0` uses `--scale`; a positive value overrides it, is rounded to the form's bar grid and clamped to `[form minimum, 128]`, so 200 simply gives 128. The summary line prints the resolved count; see [Option Relationships](/docs/option-relationships#scale-and-targetbars) |
| `--free-counterpoint` | | boolean | `false` | Experimental: generate the Passacaglia secondary counterline by scored search. Other forms exit with an unavailable diagnostic |
| `-o <path>` | | string | `output.mid` | Output file path |
| `--json` | | boolean | `false` | Write event data beside the MIDI file (see [sidecar names](#sidecar-files)) |
| `--generated-json` | | boolean | `false` | Emit `generated.v1` + `provenance.v1` JSON for scoring (developer). `generated.v1` keeps notated durations; MIDI and event JSON use played, articulated durations |
| `--composer-phase <value>` | | string | -- | Developer harness mode for pinned composer phases. Cannot be combined with `--form`, `--character`, `--instrument`, `--bpm`, `--scale`, `--bars`, `--free-counterpoint` or `--generated-json` |
| `--help` | `-h` | boolean | -- | Show usage |

::: warning Removed flags
`--voices`, `--minor`, `--analyze`, `--strict`, and `--toccata-style` no longer exist. The voice count is decided by the form, and mode is encoded in `--key` (`c_major`, `d_minor`, etc.). Invalid `--form`/`--key`/`--character`/`--instrument`/`--scale` values, an option with a missing value, and out-of-range `--bpm` exit with an error instead of falling back to a default.
:::

::: info The form picks the instrument
Each form is written for one instrument — organ for forms 0--6, cello for the Cello Prelude, violin for the Chaconne, harpsichord or piano for the Goldberg Variations. `--instrument` selects among what the form accepts; anything else exits with an incompatible-instrument error.
:::

## Names Accepted by the Options

Names are matched exactly, in lowercase.

| Option | Accepted values |
|--------|-----------------|
| `--form` | `fugue`, `prelude_and_fugue`, `trio_sonata`, `chorale_prelude`, `toccata_and_fugue`, `passacaglia`, `fantasia_and_fugue`, `cello_prelude`, `chaconne`, `goldberg_variations` |
| `--character` | `severe`, `playful`, `noble`, `restless` |
| `--instrument` | `organ`, `harpsichord`, `piano`, `violin`, `cello` (`guitar` is reserved and always rejected) |
| `--scale` | `short`, `medium`, `long`, `full` |

## Examples

### Basic Generation

Generate the default piece (Fugue in C major):

```bash
./build/bin/bach_cli -o fugue.mid
```

### Fugue in D Minor

```bash
./build/bin/bach_cli --form fugue --key d_minor --character severe --bpm 76 -o fugue-dm.mid
```

### Prelude and Fugue in C Major

```bash
./build/bin/bach_cli --form prelude_and_fugue --key c_major -o prelude-fugue.mid
```

### Trio Sonata in F Major

```bash
./build/bin/bach_cli --form trio_sonata --key f_major --bpm 90 -o trio-sonata.mid
```

### Chorale Prelude in A Major

```bash
./build/bin/bach_cli --form chorale_prelude --key a_major --character noble --bpm 66 -o chorale.mid
```

### Toccata and Fugue in D Minor

```bash
./build/bin/bach_cli --form toccata_and_fugue --key d_minor --character restless -o toccata-fugue.mid
```

### Passacaglia in C Minor

```bash
./build/bin/bach_cli --form passacaglia --key c_minor --scale long -o passacaglia.mid
```

### Fantasia and Fugue in G Minor

```bash
./build/bin/bach_cli --form fantasia_and_fugue --key g_minor -o fantasia-fugue.mid
```

### Cello Prelude in G Major

```bash
./build/bin/bach_cli --form cello_prelude --key g_major --instrument cello -o cello-prelude.mid
```

### Chaconne in D Minor

```bash
./build/bin/bach_cli --form chaconne --key d_minor --instrument violin -o chaconne.mid
```

### Goldberg Variations in G Major

```bash
./build/bin/bach_cli --form goldberg_variations --key g_major --instrument harpsichord -o goldberg.mid
```

### Deterministic Output with Seed

```bash
./build/bin/bach_cli --form fugue --key g_minor --seed 42 -o fugue-seed42.mid
```

### Full-Scale Passacaglia

```bash
./build/bin/bach_cli --form passacaglia --key d_minor --scale full -o passacaglia-full.mid
```

### Target a Specific Bar Count

```bash
./build/bin/bach_cli --form fugue --key c_major --bars 24 -o fugue-24bars.mid
```

### Output JSON Event Data

```bash
./build/bin/bach_cli --form fugue --key d_minor --bpm 80 --seed 12345 --json -o fugue.mid
```

This writes `fugue.mid` and `fugue.json`. Add `--generated-json` for the `generated.v1` and `provenance.v1` documents.

### Sidecar files

The sidecars take the output name with its extension replaced. When `-o` already ends in `.json`, the suffix is appended instead, so the output file is never overwritten by its own sidecar.

| Flag | `-o fugue.mid` | `-o x.json` |
|------|----------------|-------------|
| `--json` | `fugue.json` | `x.json.events.json` |
| `--generated-json` | `fugue.generated.json`, `fugue.provenance.json` | `x.json.generated.json`, `x.json.provenance.json` |
| `--generated-json`, on validation failure | `fugue.diagnostic.json` | `x.json.diagnostic.json` |

## JSON Output Format

The `--json` sidecar follows the [EventData](/docs/api-js#eventdata) structure. Its pitches are the same output-key pitches as the `.mid` file, including any octave shift for the instrument's range, and every note carries a `source` tag (`"material"`, `"compose"` or `"ornament"`). The [`generated.v1` sidecar](/docs/api-js#generated-v1-fields) keeps the engine's internal C pitches, and the [`provenance.v1` sidecar](/docs/api-js#getprovenance) records how each generated note was chosen.

The excerpt below is the output of the command above, cut down to one track, one controller event and one note. `note_count` is the complete count for that track.

```json
{
  "form": "fugue",
  "key": "D_minor",
  "bpm": 80,
  "seed": 12345,
  "total_ticks": 84480,
  "total_bars": 44,
  "description": "Fugue in D_minor",
  "tempos": [
    { "tick": 0, "bpm": 80 },
    { "tick": 80640, "bpm": 78 },
    { "tick": 81600, "bpm": 76 },
    { "tick": 82560, "bpm": 74 },
    { "tick": 83520, "bpm": 72 }
  ],
  "time_signatures": [
    { "tick": 0, "numerator": 4, "denominator": 4 }
  ],
  "tracks": [
    {
      "name": "Voice 0",
      "channel": 0,
      "program": 19,
      "note_count": 270,
      "control_changes": [
        { "tick": 0, "controller": 7, "value": 75 }
      ],
      "notes": [
        {
          "pitch": 62,
          "velocity": 80,
          "start_tick": 0,
          "duration": 240,
          "voice": 0,
          "source": "material"
        }
      ]
    }
  ]
}
```

`bpm` is only the starting tempo — see [Converting Ticks to Seconds](/docs/api-js#converting-ticks-to-seconds) for placing these ticks on the clock.

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Success |
| `2` | Parse/configuration error — unknown or invalid option, missing or out-of-range value, or incompatible option combination |
| `3` | Generation error — incompatible character/instrument, unavailable free counterpoint, or composer validation failure |
| `4` | Output error — the MIDI file or a JSON sidecar could not be written |

When `--generated-json` is set and validation fails, the `.diagnostic.json` sidecar is written before the run exits with code `3`.
