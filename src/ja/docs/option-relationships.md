---
title: オプション関係
description: MIDI Sketch Bach の設定オプションの相互作用 - 依存関係、制約、検証ルール。
---

# オプション関係

MIDI Sketch Bach の設定オプションは特定の方法で相互に作用します。これらの関係を理解することで、望む結果を生む設定を作成する助けになります。

::: info オプションには二つの層があります
`form`、`isMinor`、`character` は内部の作曲結果に影響します。`character` は完成した出力の音符のアーティキュレーションと MIDI CC プロファイルにも影響します。`key` はその結果を出力時に移調し、`instrument`、`bpm`、`seed` はレンダリングや再現性に関わります。このページで使う音楽用語は[エンジニアのための音楽用語入門](/ja/docs/music-primer)で説明しています。
:::

## 依存関係の概要

![2 つの帯。form・character・isMinor・seed は音そのものを変え、key・instrument・bpm は出力だけを変える](/images/option-graph-ja.svg)

## 声部数は形式が決定

`form` は最も影響力のあるオプションです。声部数・拍子・基準長を**固定**し、既定の `instrument` を選択します。

![声部レーンで見る 3 つの形式。フーガのずれた 3 つの提示、チェロ前奏曲の 1 本の線、変奏・中声・グラウンドの 3 レーンを持つシャコンヌ](/images/form-texture-ja.svg)

::: warning `numVoices` は廃止されました
声部数オプションは存在しません。テクスチュアは形式で選びます（[楽曲形式](/ja/docs/forms)の表を参照）。JavaScript では `numVoices` は `BachConfig` のフィールドではなく、ラッパーがエラーなしに捨てます。`num_voices` を知っているのは C API に直接渡す JSON だけです。0〜255 の整数を受け付けて値を無視し、それ以外の未知のキーは `Unknown configuration field` で拒否します。
:::

### 既定の連鎖

形式を指定すると、エンジンが未指定フィールドを補完します。

```js
// 指定内容:
generator.generate({ form: 'fugue', key: 2, isMinor: true })

// エンジンが解決する値:
// {
//   form: 'fugue',
//   key: 2,
//   isMinor: true,
//   instrument: 'organ',  ← 形式既定
//   bpm: 100,             ← 既定
//   seed: 0,              ← ランダム（解決済みシードは getInfo().seedUsed）
//   character: 'severe',  ← 既定
//   scale: 'short',       ← 既定（基準長の 1 倍）
// }
// 声部数（3）、拍子（4/4）、基準長（44小節）は形式から決まります。
// scale: 'short'（1倍）なので、出力は44小節になります。
```

明示的に設定したフィールドは既定を上書きします。

```js
// BPMと長さを上書き
generator.generate({
  form: 'fugue',
  bpm: 72,          // 既定の100を上書き
  scale: 'medium'   // 既定の'short'を上書き
})
```

形式ごとの声部数は[楽曲形式](/ja/docs/forms)の表を、完全な既定テーブルは[プリセット一覧](/ja/docs/presets)をご覧ください。

## 楽器は形式が決める

各形式は特定の楽器のために書かれており、エンジンはその形式が想定する楽器しか受け付けません。

| 形式 | 既定楽器 | 他に選べる楽器 |
|------|----------|----------------|
| `fugue`、`prelude_and_fugue`、`trio_sonata`、`chorale_prelude`、`toccata_and_fugue`、`passacaglia`、`fantasia_and_fugue` | オルガン | -- |
| `cello_prelude` | チェロ | -- |
| `chaconne` | ヴァイオリン | -- |
| `goldberg_variations` | チェンバロ | ピアノ |

`instrument` の選択は、General MIDI プログラム、完成した出力を収める演奏可能音域、装飾処理の装飾密度に影響します。各形式には互換楽器が明示的に定義されています。その範囲外の楽器を指定すると例外になり、不明な楽器文字列も同様です。

::: tip
実際に選択肢があるのはゴルトベルク変奏曲だけです。`harpsichord` は歯切れのよい発音で変奏のテクスチュアを見通しよく保ち、`piano` は同じ素材をより暖かく持続的に響かせます。
:::

楽譜全体のオクターブ移動によって出力は楽器の音域内に収められます。音域から外れた音を個別に丸め込むのではなく、曲全体をオクターブ単位でずらすため、内部の声部進行はそのまま保たれます。

## scale と targetBars

`scale` と `targetBars` はどちらも出力の長さを設定します。`scale` は形式の基準長に掛ける倍率で、`targetBars` は小節数を直接指定します。`1`〜`65535` の `targetBars` は `scale` を上書きし、`0` なら `scale` に任せます。65535 を超える値、負の値、小数は例外になります。

![基準長に scale を掛け、形式の小節グリッドに丸め、範囲に収める。targetBars は素の目標値の段階で入り、丸めと範囲制限は同じく通る](/images/length-resolution-ja.svg)

| 設定 | 動作 |
|------|------|
| `scale` のみ | 基準長 × スケール倍率を、丸めて範囲に収める |
| `targetBars: 0` | `scale` を使う（0 は明示的な上書きなしを示す） |
| 正の `targetBars` | 指定値が倍率後の長さの代わりになり、同じ丸めと範囲制限を通る。`scale` は無視される |
| どちらも未指定 | `scale: "short"`、つまり基準長の 1 倍 |

処理は 3 段階で、`targetBars` が飛ばすのは最初の段階だけです。

1. **素の長さ。** 基準長に `short`、`medium`、`long`、`full` で 1、2、3、4 を掛けます（または `targetBars` の値そのもの）。
2. **丸め。** 形式の小節グリッドの最も近い倍数に丸めます。ちょうど中間なら切り上げです。グリッドは 4 小節で、`passacaglia` だけ 8 小節です。
3. **範囲制限。** 結果を `[形式の最小値, 128]` に収めます。

| 形式 | 基準長 | グリッド | 最小値 | `short` / `medium` / `long` / `full` |
|------|--------|----------|--------|--------------------------------------|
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

説明が要る点が 2 つあります。フーガの `long` は 3 × 44 = 132、`full` は 4 × 44 = 176 で、どちらも 128 に収められます。ただし上限でも scale どうしは区別されるので、ある scale が次の scale と同時に上限へ届く場合は、グリッド 1 つ分だけ下がります。そのため `long` は 128 ではなく 124 になります。もう 1 つがゴルトベルク変奏曲です。正の `targetBars` がない `full` は、4 × 20 = 80 小節ではなく、完全な 128 小節のレイアウト（アリア、30 の全変奏、アリア・ダ・カーポ）を選びます。

::: tip
サイズの目安には `scale`、特定の長さには `targetBars` を使ってください。丸めと範囲制限があるため、`targetBars` は要求であって保証ではありません。フーガに 13 小節を求めると 20 小節になり、129 小節を求めると 128 小節になります。解決後の長さは、JavaScript では `getInfo().totalBars` で、CLI では実行結果の表示で確認できます。
:::

```js
// 形式の基準長の倍率で長さを指定
generator.generate({ form: 'fugue', scale: 'long' })   // 3 × 44 = 132 を上限未満に抑えて 124 小節

// 特定の長さ（丸め・範囲制限あり）
generator.generate({ form: 'fugue', targetBars: 48 })  // 48 小節
generator.generate({ form: 'fugue', targetBars: 50 })  // 52 小節: グリッドは 4、中間は切り上げ
generator.generate({ form: 'fugue', targetBars: 10 })  // 20 小節: フーガの最小値

// 両方指定時はtargetBarsが優先
generator.generate({
  form: 'fugue',
  scale: 'short',      // 無視される
  targetBars: 48        // これが使用される
})
```

## シードの動作

`seed` パラメータは決定論的出力を制御します。

| シード値 | 動作 |
|---------|------|
| `0`（既定） | 非ゼロのランダムシードが選ばれ、解決値は `getInfo().seedUsed` で報告 |
| 正の整数 | 決定論的 — 同じ設定 + 同じシード = バイト単位で同一の出力 |

::: tip ランダム実行の再現
`seed: 0` の実行後に `getInfo().seedUsed` を読み取り、それを `seed` として渡し直すと、まったく同じ楽曲を再生成できます。
:::

::: warning 再現性
決定論的再現には同じバージョンのMIDI Sketch Bachが必要です。内部アルゴリズムはバージョン間で変更される可能性があるため、アップグレード後に同じシードが異なる出力を生成する場合があります。特定の出力を保存する必要がある場合は、バージョン間のシード再現性に頼るのではなく、生成されたMIDI ファイルを保存してください。
:::

```js
// 毎回ランダム
generator.generate({ form: 'fugue', seed: 0 })

// 常に同じ結果
generator.generate({ form: 'fugue', key: 2, isMinor: true, seed: 42 })

// key を変えると MIDI/getEvents は移調されるが、内部の generated.v1 は同じ
generator.generate({ form: 'fugue', key: 0, isMinor: true, seed: 42 })
```

## 調と旋法

エンジンは内部で C を基準に作曲します。`isMinor` は内部の C 長調または C 短調の和声プランを選びますが、`key` はそのプランを変更しません。`key` は完成した MIDI と `getEvents()` のノートピッチを移調し、出力調のメタデータを設定します。

::: info 調中心
**調中心**は、出力を聴いたときに「帰る場所」のように聞こえる音です。`key` がそのピッチクラスを選び、`isMinor` が内部の作曲プランと出力調の表記を長調にするか短調にするかを選びます。
:::

```js
// ニ長調
generator.generate({ key: 2, isMinor: false })

// ニ短調 — ピッチクラスでも正式名でも指定できる
generator.generate({ key: 2, isMinor: true })
generator.generate({ key: 'D', isMinor: true })
```

| パラメータ | 範囲 | 既定 |
|-----------|------|---------|
| `key` | 0--11（ピッチクラス）または正式名（`"C"`、`"C#"`、`"D"`、`"Eb"`、`"E"`、`"F"`、`"F#"`、`"G"`、`"Ab"`、`"A"`、`"Bb"`、`"B"`） | 0（C） |
| `isMinor` | `true` / `false` | `false`（長調） |

名前は完全一致で照合されるため、`"g"` と `"Db"` はどちらも例外になります。受け付ける綴りは `getKeys()` で列挙できます。

`key` だけを変えると、出力の移調と調のメタデータが変わります。和声語彙や転調プランは変わらないため、形式・旋法・性格・シードが同じなら、`getGenerated()` は同じ内部 C のピッチを返します。`getEvents()` は移調後の出力調のピッチを返します。

## 性格と形式

`character` パラメータ（`severe`、`playful`、`noble`、`restless`）は主要な主題素材を形作ります。影響は形式により異なり、一部の組み合わせは禁止されています。

::: info `character` はジャンルではありません
`character` は、主題や主要素材の旋律傾向を変えます。音程の大きさ、リズムの活発さ、半音階的な傾向、旋律の輪郭などです。さらに、すべての形式で音符のアーティキュレーションと MIDI CC プロファイルも変わります。`cello_prelude` では、小節ごとに使う音型パレットの順序も変わります。楽器ごとの表現出力は[楽器](/ja/docs/physical-models)を参照してください。形式そのものを切り替える設定ではありません。`restless` なフーガも、形式としてはフーガです。
:::

| 形式タイプ | 性格の影響 |
|-----------|-----------------|
| フーガ系形式（`fugue`、`prelude_and_fugue`、`toccata_and_fugue`、`fantasia_and_fugue`） | **強い** — フーガ主題を直接形作り、楽曲全体を定義 |
| 変奏形式（`passacaglia`、`chaconne`、`goldberg_variations`） | **中程度** — 固定バス上の変奏に色付け |
| コラール前奏曲 | **中程度** — 対位法声部に影響、定旋律は固定 |
| トリオ・ソナタ | **中程度** — 上声部の動機素材を形作る |
| チェロ前奏曲 | **中程度** — 音型パターンに影響 |

::: warning 禁止された性格と形式の組み合わせ（例外を投げます）
- `chorale_prelude` は `playful` と `restless` を拒否します。
- `toccata_and_fugue` は `noble` を拒否します。

禁止された組み合わせを要求すると、暗黙的に性格を差し替えるのではなく例外を投げます。
:::

::: tip
`severe` はほとんどの状況で堅実な既定です。トッカータとフーガには `restless` を、コラール前奏曲には `noble` を試してみてください。
:::

## 検証ルール

すべての設定フィールドの完全な検証制約。いくつかのフィールドは丸め込みではなく無効入力で**例外を投げる**ようになりました。

::: info config 検証と音楽上の検証
この表は API 設定の検証、つまりオプション値が受理されるかを扱います。対位法や形式構造の失敗は別の音楽上の検証器ルールです。[検証器ルール一覧](/ja/docs/validator-rules)を参照してください。
:::

| フィールド | 型 | 範囲 | 既定 | 検証 |
|-----------|------|------|---------|------|
| `form` | number または string | 0--9 / 名前 | `"fugue"` | 不明な名前・範囲外の番号では例外 |
| `key` | number または string | 0--11 / 正式名 | 0 | 範囲外の番号・不明な名前では例外 |
| `isMinor` | boolean | true/false | false | boolean 以外では例外 |
| `bpm` | number | 0 または 40--200 | 100 | 0 は既定値 100を使用；それ以外の範囲外では例外 |
| `seed` | number | 0+ | 0 | 0 = ランダム；解決値は `getInfo().seedUsed` |
| `character` | string または number | 名前 / 0--3 | `"severe"` | 不明な値では例外；禁止された形式の組み合わせでは例外 |
| `instrument` | string または number | 名前 / 受理されるのは 0--4 | 形式既定 | 不明な値では例外；その形式が受け付けない楽器でも例外。`guitar`（5）は予約済みで常に拒否される |
| `scale` | string または number | 名前 / 0--3 | `"short"` | 不明な値では例外 |
| `targetBars` | integer | 0--65535 | 0 | 0 は `scale` を使用；正の値は上書き後に形式のグリッドへ丸め、`[最小, 128]` に収める；65535 超・負・小数では例外 |

この表にないプロパティは、`numVoices` を含めて JavaScript ラッパーがエラーなしに捨てます。エラーメッセージは失敗ごとに異なり（`Invalid BPM (must be 0 or 40-200)`、`Incompatible instrument for this form` など）、どのフィールドが原因かを判別できます。
