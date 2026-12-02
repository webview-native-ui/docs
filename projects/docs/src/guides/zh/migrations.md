---
title: '版本迁移'
sourceRevision: '9ae66d99fd6b915e679adf36aa428efd6825821e07361ff490d890a6a5285fc3'
---

# 版本迁移

按版本查看现有 Native UI 应用的升级步骤。

## 从 Capacitor 8 迁移到 9

在应用中，将旧的 Native UI 插件替换为支持 Capacitor 9 的版本。

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@next
```

将 import 中的 `@rdlabo/capacitor-native-ui` 改为 `@webview-native-ui/capacitor-plugin`。`/core`、`/integration` 等子路径可以保持不变。
