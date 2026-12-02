---
title: 'バージョン別の移行手順'
sourceRevision: '25b6aed11adbd3a0cda1cbb866fa26f27e86b1805cc2896e94696e7cfb4325a4'
---

# バージョン別の移行手順

既存の Native UI アプリを更新するためのバージョン別の手順です。

## Capacitor 8 から 9 へ

まず、アプリで使っているバージョンを確認します。Capacitor 8 を使い続ける場合は、旧プラグインの 2.x 系を維持してください。

```sh
npm ls @capacitor/core @rdlabo/capacitor-native-ui @webview-native-ui/capacitor-plugin
```

## ネイティブプロジェクトを更新する

[Capacitor 9 の移行ガイド](https://capacitorjs.com/docs/updating/9-0)に従い、アプリが使うプラットフォームを更新してから、プレビュー版のパッケージを導入します。

## 旧プラグインを置き換える

プラグインと iOS 27 テーマには npm の next 版を使います。[パッケージの移行手順](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package)に従って依存関係と import を更新し、手動でリンクしたネイティブプロジェクトも修正します。

## 同期して動作を確認する

Web アセットをビルドし、使用するプラットフォームを同期してアプリを再起動します。同期ログで新しいプラグインが一度だけ表示されることを確認してください。古いスタイルシートやレイアウト処理も更新する場合は、[推奨構成](/guides/migration)に進みます。

```sh
npm run build
npx cap sync
```
