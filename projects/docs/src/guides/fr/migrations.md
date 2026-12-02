---
title: 'Migrations'
sourceRevision: 'adc7bcf9610ad6aae2640da1d6346421440bc5a74479a6cb02175e19b20c0d2c'
---

# Migrations

Procédures de mise à niveau par version pour les applications Native UI existantes.

## Passer de Capacitor 8 à 9

Dans votre application, remplacez l’ancien plugin Native UI par la version compatible avec Capacitor 9.

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @webview-native-ui/capacitor-plugin@9
```

Dans les imports, remplacez `@rdlabo/capacitor-native-ui` par `@webview-native-ui/capacitor-plugin`. Conservez les sous-chemins tels que `/core` ou `/integration`.
