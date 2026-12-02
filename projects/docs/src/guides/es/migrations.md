---
title: 'Migraciones'
sourceRevision: '9ae66d99fd6b915e679adf36aa428efd6825821e07361ff490d890a6a5285fc3'
---

# Migraciones

Pasos para actualizar una aplicación Native UI según la versión de origen.

## De Capacitor 8 a Capacitor 9

En tu aplicación, sustituye el antiguo plugin Native UI por la versión para Capacitor 9.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@next
```

En las importaciones, cambia `@rdlabo/capacitor-native-ui` por `@webview-native-ui/capacitor-plugin`. Conserva los subpaths que ya uses, como `/core` o `/integration`.
