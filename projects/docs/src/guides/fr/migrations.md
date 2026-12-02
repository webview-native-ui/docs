---
title: 'Migrations'
sourceRevision: '9ae66d99fd6b915e679adf36aa428efd6825821e07361ff490d890a6a5285fc3'
---

# Migrations

Procédures de mise à niveau par version pour les applications Native UI existantes.

## Passer de Capacitor 8 à 9

Dans votre application, remplacez l’ancien plugin Native UI par la version compatible avec Capacitor 9.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@next
```

Dans les imports, remplacez `@rdlabo/capacitor-native-ui` par `@webview-native-ui/capacitor-plugin`. Conservez les sous-chemins tels que `/core` ou `/integration`.
