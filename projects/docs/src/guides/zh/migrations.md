---
title: '版本迁移'
sourceRevision: 'adc7bcf9610ad6aae2640da1d6346421440bc5a74479a6cb02175e19b20c0d2c'
---

# 版本迁移

按版本查看现有 Native UI 应用的升级步骤。

## 从 Capacitor 8 迁移到 9

在应用中，将旧的 Native UI 插件替换为支持 Capacitor 9 的版本。

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@9
```

将 import 中的 `@rdlabo/capacitor-native-ui` 改为 `@webview-native-ui/capacitor-plugin`。`/core`、`/integration` 等子路径可以保持不变。
