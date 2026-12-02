---
title: 'Migrationen'
sourceRevision: 'adc7bcf9610ad6aae2640da1d6346421440bc5a74479a6cb02175e19b20c0d2c'
---

# Migrationen

Versionsspezifische Anleitungen zur Aktualisierung bestehender Native-UI-Apps.

## Von Capacitor 8 auf 9 wechseln

Ersetzen Sie in Ihrer App das bisherige Native-UI-Plugin durch die Version für Capacitor 9.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@9
```

Ersetzen Sie in den Importen `@rdlabo/capacitor-native-ui` durch `@webview-native-ui/capacitor-plugin`. Behalten Sie Unterpfade wie `/core` oder `/integration` bei.
