---
title: インストール
description: MIDI Sketch Bach のインストール方法 - npm、CLI、ブラウザでの利用。
---

# インストール

::: warning アルファ版 — npm では未公開
このパッケージはアルファ版であり、**まだ npm レジストリに公開されていません**。このページの npm パッケージ用コマンドは最初の公開リリースまで動作しません。それまでは本サイトの[ライブデモ](/ja/)で JavaScript/WASM ライブラリを試せます。
:::

## npmパッケージ

Node.js プロジェクトの依存関係としてインストールします。

::: code-group

```bash [npm]
npm install @libraz/midi-sketch-bach
```

```bash [yarn]
yarn add @libraz/midi-sketch-bach
```

```bash [pnpm]
pnpm add @libraz/midi-sketch-bach
```

```bash [bun]
bun add @libraz/midi-sketch-bach
```

:::

インポートして使用します。

```js
import { init, BachGenerator } from '@libraz/midi-sketch-bach'

await init()
const generator = new BachGenerator()
```

## WASM を自分でビルドする

ライブラリは、C++ エンジンの WebAssembly ビルドと小さな JavaScript ラッパーでできています。ソースから両方を作るには次のようにします。

```bash
git clone https://github.com/libraz/midi-sketch-bach.git
cd midi-sketch-bach
yarn install
yarn build   # emcmake + cmake で build-wasm/ にビルドし、続いて JS バンドルを作る
```

Makefile から `make wasm` でも同じ結果になります。成果物は `dist/` に出力され、`index.mjs`、`index.cjs`、`index.d.ts`、`bach.js`、`bach.wasm` が入ります。[Emscripten](https://emscripten.org/)（`emcmake` が `PATH` にあること）、CMake 3.15 以降、Node.js、Yarn が必要です。

## ネイティブ CLI

npm パッケージはコマンドライン実行ファイルを提供しません。ソースからネイティブ CLI をビルドします。

```bash
git clone https://github.com/libraz/midi-sketch-bach.git
cd midi-sketch-bach
make build
./build/bin/bach_cli --form fugue -o fugue.mid
```

## ブラウザでの利用

MIDI Sketch Bach はWebAssemblyを介してブラウザ上で動作します。ブラウザ環境で使用する場合は、WASM ファイルのパスを指定してください。

```js
import { init, BachGenerator } from '@libraz/midi-sketch-bach'

// ブラウザ環境ではWASM ファイルの場所を指定
await init({ wasmPath: '/wasm/bach.wasm' })

const generator = new BachGenerator()
generator.generate({ form: 'fugue', key: 0 })

const midi = generator.getMidi()
// ダウンロードリンクを作成
const blob = new Blob([midi], { type: 'audio/midi' })
const url = URL.createObjectURL(blob)
// ダウンロード処理の全体は JavaScript API ページを参照
```

::: tip WASM パスについて
Node.jsではWASM ファイルは自動的に解決されます。ブラウザ環境では、`.wasm` ファイルが配信されている場所を `wasmPath` オプションで指定する必要があります。
:::

## バンドラーの設定

::: warning 未検証の設定例
以下の 2 つは、`.wasm` アセットを読み込むときの一般的な出発点です。このパッケージでの動作は確認していないため、設定の足がかりとして扱ってください。
:::

### Vite

Vite プロジェクトでは、WASM ファイルが正しく配信されるように設定します。

```js
// vite.config.js
export default {
  optimizeDeps: {
    exclude: ['@libraz/midi-sketch-bach']
  }
}
```

### Webpack

Webpack の場合、`.wasm` ファイルのアセット処理を設定する必要があります。

```js
// webpack.config.js
module.exports = {
  experiments: {
    asyncWebAssembly: true
  }
}
```

## システム要件

- **Node.js**: 16.0以降
- **ネイティブ CLI のビルド**: Make、CMake 3.15 以降、C++17 コンパイラ
- **WASM の自前ビルド**: 上記に加えて Emscripten と Yarn
- **ブラウザ**: WebAssembly対応の現代的なブラウザ（Chrome、Firefox、Safari、Edge）
- **JavaScript/WASM パッケージ**: ネイティブの実行時依存関係なし
