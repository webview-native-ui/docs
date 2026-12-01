---
title: "Native UI in einer Ionic-App einrichten"
sourceRevision: "1d42db0eae1b4f0c818c9e4d650cf5bd2a46403333b4beef030648e10cb77985"
---

# Native UI in einer Ionic-App einrichten

Diese Anleitung gilt für Ionic-Apps mit Capacitor 9 und dem iOS-27-Theme. Um Ihr Theme beizubehalten, folgen Sie der [Anleitung für bestehende Themes](ionic-vertical-bars.md).

Installieren Sie die Pakete, konfigurieren Sie das Theme und starten Sie Native UI. Gewöhnliche Bedienelemente und **Vertical Bars sind standardmäßig aktiviert**; das Gerät bestimmt, ob eine native Rail verfügbar ist.

Für Apps mit `@rdlabo/capacitor-native-ui` — [Zum neuen npm-Paket wechseln](migration.md#move-to-the-new-npm-package).

## 1. Pakete installieren

```sh
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

Verwenden Sie eine bestehende Ionic-App mit Capacitor 9 und einem iOS-Projekt. Die Standardeinrichtung verwendet das iOS-27-Theme-Preset und Foldable 9.x.

## 2. Theme konfigurieren

Behalten Sie das Ionic-Basis-CSS. Verwenden Sie diesen einzelnen Einstiegspunkt als Theme- und Dunkelpaletten-Stylesheet der Anwendung:

```css
@import '@rdlabo/ionic-theme-ios27/styles/system.css';
```

Übergeben Sie das Preset vor dem Rendern an die Ionic-Initialisierung der Anwendung:

```ts
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...ios27ThemeConfig,
};
```

| Framework | Ionic-Initialisierung |
| --- | --- |
| Angular / Ionic 8 | `provideIonicAngular(ionicConfig)` aus `@ionic/angular/standalone` |
| Angular / Ionic 9 | `provideIonicAngular(ionicConfig)` aus `@ionic/angular` |
| React | `setupIonicReact(ionicConfig)` aus `@ionic/react` |
| Vue | `app.use(IonicVue, ionicConfig)` mit `IonicVue` aus `@ionic/vue` |

Das Stylesheet enthält das Rail-Layout und die systemabhängige Dunkelpalette. Das Preset liefert Ionic-Modus und Animationen einschließlich der Native-UI-Navigationskoordination.

## 3. Native UI starten

Starten Sie nach dem Einbinden der App-Shell die standardmäßige Runtime:

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

await enableNativeUI();
```


Zur Standardeinrichtung gehört auch diese Layoutverbindung nach dem Rendern von `ion-app`. Sie wendet die Abstände für iPhone Duo / Vertical Bars an und folgt Änderungen des aktiven Displays:

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

const updateLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};

void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
  .then(updateLayout)
  .catch(console.error);
```

Rufen Sie unter Angular `enableNativeUI()` nach Abschluss von `bootstrapApplication` auf und platzieren Sie den Layoutcode im vorhandenen `afterNextRender`-Callback der App-Shell. Führen Sie unter React oder Vue beides nach dem Rendern der App-Shell aus. Damit sind normale Steuerelemente und geräteabhängige Vertical Bars enthalten; eine zusätzliche Rail-Option ist nicht erforderlich.

## 4. Erstellen, synchronisieren und ausführen

Erstellen Sie die Web-Assets der Anwendung und synchronisieren Sie anschließend das native Projekt:

```sh
npx cap sync ios
```

Erstellen Sie die App erneut und starten Sie sie mit Xcode 26+ unter iOS 26+. Natives Rail-Rendering benötigt zusätzlich das [unterstützte Gerät und Betriebssystem](vertical-bars.md#native-rendering); andere Geräte behalten das gewöhnliche Layout. SwiftPM löst Engine automatisch auf. Bestehende CocoaPods-Anwendungen verwenden die [native Projekteinrichtung](configuration.md#native-project-setup).

Prüfen Sie, dass bestehende Werkzeugleistenaktionen und Tabs ihre ursprünglichen Handler aufrufen. Navigieren Sie vorwärts und zurück, brechen Sie eine Zurück-Geste ab und wechseln Sie die aktive Anzeige auf einem Rail-Gerät. Prüfen Sie den Web-Fallback im Browser.

## Nächste Schritte

- [Ein bestehendes Web-Theme verwenden](ionic-vertical-bars.md) statt des Standard-Theme-Presets.
- [HTML ohne Ionic verwenden](framework-independent.md).
- [Darstellung und anwendungsspezifische Überschreibungen konfigurieren](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/configuration).
- [Unterstützte Bedienelemente](native-ui.md) und [Konfigurationsreferenz](configuration.md).
- [Eine frühere Integration aktualisieren](migration.md#simplify-an-existing-ios-setup).
