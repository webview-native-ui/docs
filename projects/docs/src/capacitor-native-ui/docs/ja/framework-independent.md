---
title: Ionic なしで Native UI を使う
---

# Ionic なしで Native UI を使う

Vertical Bars は Native UI のデフォルト構成に含まれます。Web レイアウトはアプリが所有し、Ionic やテーマ CSS は不要です。

Ionic やテーマ CSS を使わず、既存の Web アプリにネイティブボタンを追加します。ラベル、状態、クリックハンドラーは通常の HTML 要素に維持します。標準ボタンに独自の Swift 登録は不要です。

iOS プロジェクトを持つ Capacitor 9 アプリ、Xcode 26 以降、iOS 26 以降のデバイス・シミュレーターを使います。ブラウザーと Android は Web コントロールを維持します。独自の Android ネイティブ内容には [Kotlin/Compose 拡張](native-ui-extensions.md#2b-register-compose-content-on-android)を使用してください。

まず[投影の仕組み](../README.md#how-projection-works)を参照してください。HTML 要素をソースとして維持し、ネイティブコントロールや Web プロキシが表示を担当します。

**Vertical Bars は標準構成に含まれます。** 以下の手順 1–4 と[デバイス配置の設定](#device-placement-for-vertical-bars)に従います。手順 3 のランタイムは固定の配置希望値なしで再利用します。Web に残すボタンからは明示的なマーカーを削除します。Ionic、`@rdlabo/ionic-theme-ios27`、`vertical-bars.css` は不要です。

独自テーマで `ion-tabs`、`ion-toolbar` などの Ionic コンポーネントを使うアプリの Vertical Bars には、[Ionic Vertical Bars 設定](ionic-vertical-bars.md#try-it-in-your-existing-ionic-app)を使用してください。Angular・React・Vue というフレームワークだけでアダプターは決まりません。

## 1. プラグインをインストールする

デバイス状態の標準連携には [Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable) を使用します。配置と折りたたみ状態の API でレイアウトの適応をアプリが制御できます。インストール後に初期値と変更イベントを接続してください。

既存の Capacitor 環境を維持し、Native UI と Foldable を一緒に追加します。

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

`/core` には `@capacitor/core` が必要ですが Ionic 依存はありません。現在ブラウザー専用の場合は、ネイティブコントロールの実行前に Capacitor 9 iOS プロジェクトを設定してください。

## 2. ソースコントロールを指定する

```html
<main id="app">
  <button type="button" data-native-ui="button" data-native-ui-placement="element">Add</button>
  <button type="button" data-native-ui="back-button" data-native-ui-placement="rail">Back</button>
</main>
<aside id="rail" aria-label="Navigation"></aside>
```

| 属性 | 値 | 効果 |
| -------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `data-native-ui` | `button` | 標準の操作ボタンを投影。 |
| `data-native-ui` | `back-button` | 標準の戻るボタンを投影。ナビゲーションはソースのクリックハンドラーが管理し、プラグインは `history.back()` を呼ばない。 |
| `data-native-ui` | `button-submit` | 目立つガラスの強調表示でボタンを投影します。色調は解決済みの前景色から決まります。 |
| `data-native-ui` | `disabled` | 要素と部分木を投影から除外。 |
| `data-native-ui-placement` | `element`（既定値） | ソース要素の矩形を使用。 |
| `data-native-ui-placement` | `rail` | Vertical Bars を要求。ネイティブレールが利用不可なら任意の Web レールホストを使用。 |

`button` と `back-button` は `<button>`、明示的に指定した `ion-button`、または `role="button"` とクリック動作を持つ要素に適用します。指定のない HTML をコントロールと推測しません。`data-native-ui-placement` は宣言済みソースの配置を選択し、未指定 HTML を投影対象にはしません。

コントロールのデータと動作をソースに維持します。

| ソースのプロパティ | 投影の動作 |
| -------------------- | ------------------------------------------------------------------------------------------ |
| アクセシブルな名前 | `aria-labelledby`、`aria-label`、テキストの順に解決。 |
| 画像 | 対応する静的 SVG を使用。 |
| 無効状態 | ネイティブの `disabled`、無効な fieldset、`aria-disabled="true"` を尊重。 |
| 表示と範囲 | 非表示・削除・除外・範囲外のソースを終了し、古い操作は拒否。 |
| アプリのハンドラー | 元の要素に維持。 |

ネイティブと Web プロキシの操作は元の要素をクリックします。そのため通常の `<button type="submit">` は元のフォーム動作を維持します。送信しない操作は `type="button"` を使います。ネイティブブリッジはポップアップを開く API などのブラウザーのユーザー操作権限を維持しません。

## 3. コントロールのマウント後に起動する

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin/core';

const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#app')!,
});
```

ソースルートが存在してから一度呼びます。プラグインはページ余白やセーフエリア規則を追加しないため、アプリの CSS を維持します。Angular・React・Vue は `/core` インポートで[アプリの起動とデバイス配置](device-layout.md)を使用します。アニメーション付き遷移は[完了・キャンセルまでの中断](native-ui.md#custom-overlay-suspension)を参照してください。

### Vertical Bars のデバイス配置

標準の導入手順1には Foldable が含まれます。レイアウト API には Foldable 9.xが必要です。手順3のランタイムは `verticalBars.placement` なしで再利用します。Native UI はデバイスの edge を使うため、固定の `edge: 'trailing'` は leading のレールを拒否する可能性があります。

[アプリ所有の CSS 向け連携](vertical-bars.md#with-application-owned-css-or-without-ionic)に従います。

1. `layoutChange` を購読してから、初期の `resolveVerticalBarsLayout(Foldable)` を読み取ります。
2. `edge`、`inset`、`toolbarTop` をアプリのレイアウト状態と CSS へ適用します。undefined はアプリ既定値を維持します。null の edge では通常の余白へ戻して `shell.disableVerticalControlArea()` を呼び、edge が戻ったら `shell.enableVerticalControlArea()` を呼びます。レイアウト更新と直列化します。
3. アプリの破棄時に購読を解除し、アプリが所有するランタイムを破棄します。

この連携はアプリの起動処理に置きます。Foldable はデバイス情報を報告し、リゾルバーは値を返し、アプリは CSS へ適用し、Native UI は投影を担当します。位置と寸法はビューポートの CSS ピクセルへ揃えてください。

手順2の明示的なソースマーカーを維持します。マーカーがコントロールと要求する配置を宣言します。Back だけを投影する場合は Add の `data-native-ui="button"` を外します。`controls` は明示宣言を無効にしません。Web レールホストがない場合、ネイティブレールが利用できなければ元の Web の位置を維持します。テーマパッケージは不要です。

## 4. iOS でビルドして実行する

CocoaPods プロジェクトでは、まず [Engine の Podfile 設定](configuration.md#native-project-setup)を完了してください。SwiftPM は Engine を自動で解決します。

Web アプリをビルドして `npx cap sync ios` を実行し、Xcode から iOS プロジェクトを起動します。手順 3 の設定では Add はソース位置に描画され、元のクリックハンドラーを実行します。Back は利用可能ならデバイスが報告するネイティブレールを要求します。手順3のデバイス接続が Web の余白を同期します。ブラウザーでは同じボタンが通常の Web ボタンのままです。マーカーのない HTML は変わりません。

対応 iOS で Web のままなら、設定した root 内で表示され、アクセシブルな名前があり、直接依存のプラグインを同期して iOS アプリを再ビルドしたことを確認します。

Ionic も使うアプリで明示的ソースと登録拡張だけを投影するには `ionic: { auto: false }` を設定します。[選択的な Ionic 投影](configuration.md#select-controls-explicitly-in-a-customized-ionic-app)を参照してください。

### カスタムオーバーレイ

背景を操作できなくするカスタムモーダルを表示する前に `await shell.suspend({ covered: true })` を呼び出し、閉じた後に返されたリースを再開します。準備済みのネイティブ画像は、HTML にネイティブの寸法を強制せず、背景の外観を維持します。レールの画像は `webHost` 内のプロキシに固定されるため、元のソースをスクロールしても移動しません。ソースとプロキシのボタンの CSS サイズが異なっても、画像の幅と高さは Native から取得します。Web 上でコントロールを操作可能に保つ必要がある場合は、オプションなしで `shell.suspend()` を呼び出してください。ライフサイクルとフォールバックの動作は[カスタムオーバーレイの中断](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#custom-overlay-suspension)を参照してください。

### HTML テーマに合わせる

独自 HTML テーマでは Web パレットを選ぶ同じ CSS に `color-scheme: light` または `color-scheme: dark` を宣言します。背景色だけではネイティブ外観は選択されません。手動切り替えの例、Ionic・テーマ変数の優先順位、共有レールの動作は[ライト・ダーク外観](appearance.md)を参照してください。

### ソースルートを置き換えるアプリ

アプリがこのルートをアンマウント・置換する場合だけ、Foldable の購読ハンドルを保持し、購読を解除してから `await shell.destroy()` を呼びます。ランタイムの置き換えは[設定リファレンス](configuration.md#common-configurations)を参照してください。

## 任意のブラウザーレールプレビュー

ブラウザーのみのレイアウト確認では、一時的に手順 3 の起動とデバイス購読の代わりに固定の Web レールを使います。固定配置を標準のデバイス設定へコピーしないでください。ソースルートとホストのマウント後に一度呼び、所有元の破棄時に `await shell.destroy()` を呼びます。

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin/core';

const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#app')!,
  verticalBars: {
    placement: {
      edge: 'trailing',
      webHost: document.querySelector<HTMLElement>('#rail')!,
    },
  },
});
```

プラグインはデバイスが報告するレールの利用可否を使い、ドキュメント方向で leading/trailing を解決します。配置希望値で非対応システムレールを強制できません。ネイティブが拒否すると Web を復元します。`webHost` があれば明示的なレール HTML コントロールに Web プロキシを作り、なければ元要素を表示します。ホストのスタイル・位置・内容余白はアプリが管理します。ホストはソースルートの外に置きます。

配置は明示的マークアップで選びます。Back はプレビューレール、Add は元の位置です。レール投影の無効化は通常のネイティブ投影を破棄せず、元のレールコントロールを復元し Web プロキシを削除します。デバイス向けビルド前に手順 3 のランタイムと前述の Foldable 購読へ戻してください。

現在の HTML アダプターはボタンと戻るボタンに対応します。任意の HTML タブ、セグメント、検索バー、FAB 構造は変換しません。Ionic アダプターは既存の対応コントロールを維持します。独自 element 拡張は同じ範囲限定の root で動作し、`tab-accessory` 配置には引き続き Ionic タブバーの所有元が必要です。

## 使用例

[通常の HTML の例](https://github.com/webview-native-ui/capacitor-plugin/tree/v2.1.12/examples/native-ui-html)は Add、ルーターなしの Home/Details/Back 遷移、任意の Web レール投影、クリーンアップを示します。Ionic・テーマ CSS は使いません。
