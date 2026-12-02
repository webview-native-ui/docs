---
title: 'バージョン別の移行手順'
sourceRevision: '9ae66d99fd6b915e679adf36aa428efd6825821e07361ff490d890a6a5285fc3'
---

# バージョン別の移行手順

既存の Native UI アプリを更新するためのバージョン別の手順です。

## Capacitor 8 から 9 へ

アプリの旧 Native UI プラグインを Capacitor 9 対応版に入れ替えます。

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@next
```

import の `@rdlabo/capacitor-native-ui` を `@webview-native-ui/capacitor-plugin` に置き換えます。`/core` や `/integration` などのサブパスはそのまま使えます。
