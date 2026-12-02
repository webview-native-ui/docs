---
title: 'Migraciones'
sourceRevision: 'adc7bcf9610ad6aae2640da1d6346421440bc5a74479a6cb02175e19b20c0d2c'
---

# Migraciones

Pasos para actualizar una aplicación Native UI según la versión de origen.

## De Capacitor 8 a Capacitor 9

En tu aplicación, sustituye el antiguo plugin Native UI por la versión para Capacitor 9.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@9
```

En las importaciones, cambia `@rdlabo/capacitor-native-ui` por `@webview-native-ui/capacitor-plugin`. Conserva los subpaths que ya uses, como `/core` o `/integration`.
