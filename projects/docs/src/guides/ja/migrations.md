---
title: 'バージョン別の移行手順'
sourceRevision: 'adc7bcf9610ad6aae2640da1d6346421440bc5a74479a6cb02175e19b20c0d2c'
---

# バージョン別の移行手順

既存の Native UI アプリを更新するためのバージョン別の手順です。

## Capacitor 8 から 9 へ

アプリの旧 Native UI プラグインを Capacitor 9 対応版に入れ替えます。

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@9
```

import の `@rdlabo/capacitor-native-ui` を `@webview-native-ui/capacitor-plugin` に置き換えます。`/core` や `/integration` などのサブパスはそのまま使えます。
