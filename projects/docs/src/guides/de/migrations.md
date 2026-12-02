---
title: 'Migrationen'
sourceRevision: '25b6aed11adbd3a0cda1cbb866fa26f27e86b1805cc2896e94696e7cfb4325a4'
---

# Migrationen

Versionsspezifische Anleitungen zur Aktualisierung bestehender Native-UI-Apps.

## Von Capacitor 8 auf 9 wechseln

Prüfen Sie die in der App installierten Versionen. Wenn Sie bei Capacitor 8 bleiben, verwenden Sie weiterhin die Version 2.x des bisherigen Plugins.

```sh
npm ls @capacitor/core @rdlabo/capacitor-native-ui @webview-native-ui/capacitor-plugin
```

## Native Projekte aktualisieren

Folgen Sie für jede verwendete Plattform der [Anleitung für Capacitor 9](https://capacitorjs.com/docs/updating/9-0), bevor Sie die Vorabversionen installieren.

## Das bisherige Plugin ersetzen

Verwenden Sie für das Plugin und das iOS-27-Theme den npm-Kanal next. Aktualisieren Sie Abhängigkeiten, Importe und manuell eingebundene native Projekte gemäß der [Migrationsanleitung des Pakets](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package).

## Synchronisieren und prüfen

Bauen Sie die Web-Assets, synchronisieren Sie jede installierte Plattform und starten Sie die App erneut. Das neue Plugin sollte im Synchronisierungsprotokoll genau einmal erscheinen. Für ältere Stylesheets oder Layout-Handler lesen Sie die [empfohlene Konfiguration](/guides/migration).

```sh
npm run build
npx cap sync
```
