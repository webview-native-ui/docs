---
title: 'Migrationen'
sourceRevision: '9ae66d99fd6b915e679adf36aa428efd6825821e07361ff490d890a6a5285fc3'
---

# Migrationen

Versionsspezifische Anleitungen zur Aktualisierung bestehender Native-UI-Apps.

## Von Capacitor 8 auf 9 wechseln

Ersetzen Sie in Ihrer App das bisherige Native-UI-Plugin durch die Version für Capacitor 9.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@next
```

Ersetzen Sie in den Importen `@rdlabo/capacitor-native-ui` durch `@webview-native-ui/capacitor-plugin`. Behalten Sie Unterpfade wie `/core` oder `/integration` bei.
