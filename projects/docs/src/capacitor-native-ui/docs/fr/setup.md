---
title: "Configurer Native UI dans une application Ionic"
sourceRevision: "120b981b6627892fea144b4c1eb22f9b1ee4a10d5f2f5219ccb09224de1f3b90"
---

# Configurer Native UI dans une application Ionic

Ce guide concerne les applications Ionic utilisant Capacitor 9 et le thème iOS 27. Pour conserver votre thème actuel, suivez le [guide du thème existant](ionic-vertical-bars.md).

Installez les packages, configurez le thème et démarrez Native UI. Les contrôles ordinaires et **Vertical Bars sont activés par défaut** ; l’appareil détermine si un rail natif est disponible.

Si votre app utilise `@rdlabo/capacitor-native-ui` — [Passer au nouveau paquet npm](migration.md#move-to-the-new-npm-package).

## 1. Installer les packages

```sh
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios27@beta @erkamyaman/capacitor-foldable@9
```

Utilisez une application Ionic existante avec Capacitor 9 et un projet iOS. La configuration standard utilise le préréglage du thème iOS 27 et Foldable 9.x.

## 2. Configurer le thème

Conservez le CSS de base d’Ionic. Utilisez cet unique point d’entrée comme feuille de style du thème et de la palette sombre de l’application :

```css
@import '@rdlabo/ionic-theme-ios27/styles/system.css';
```

Transmettez le préréglage à l’initialisation Ionic de l’application avant le rendu :

```ts
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...ios27ThemeConfig,
};
```

| Framework | Initialisation Ionic |
| --- | --- |
| Angular / Ionic 8 | `provideIonicAngular(ionicConfig)` depuis `@ionic/angular/standalone` |
| Angular / Ionic 9 | `provideIonicAngular(ionicConfig)` depuis `@ionic/angular` |
| React | `setupIonicReact(ionicConfig)` depuis `@ionic/react` |
| Vue | `app.use(IonicVue, ionicConfig)` avec `IonicVue` depuis `@ionic/vue` |

La feuille de style comprend la disposition du rail et la palette sombre système. Le préréglage fournit le mode et les animations Ionic, y compris la coordination de navigation Native UI.

## 3. Démarrer Native UI

Après le montage de la structure de l’application, démarrez le runtime par défaut :

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

await enableNativeUI();
```


La configuration standard comprend aussi cette connexion de disposition après le rendu de `ion-app`. Elle applique les espacements iPhone Duo / Vertical Bars et suit les changements d’écran actif :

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

Avec Angular, appelez `enableNativeUI()` après la résolution de `bootstrapApplication` et placez le code de disposition dans le callback `afterNextRender` existant de la coque. Avec React ou Vue, exécutez les deux après le rendu de la coque. Ces étapes comprennent les contrôles ordinaires et Vertical Bars adapté à l’appareil, sans option de rail supplémentaire.

## 4. Compiler, synchroniser et exécuter

Compilez les ressources Web de l’application, puis synchronisez le projet natif :

```sh
npx cap sync ios
```

Recompilez et exécutez dans Xcode sur iOS 26+ avec Xcode 26+. Le rendu natif du rail nécessite aussi [l’appareil et le système compatibles](vertical-bars.md#native-rendering) ; les autres appareils conservent la disposition ordinaire. SwiftPM résout Engine automatiquement. Les applications CocoaPods existantes utilisent la [configuration du projet natif](configuration.md#native-project-setup).

Vérifiez que les actions de barre d’outils et les onglets existants appellent leurs gestionnaires d’origine. Naviguez vers l’avant et l’arrière, annulez un geste de retour et changez l’écran actif sur un appareil avec rail. Vérifiez le repli Web dans le navigateur.

## Étapes suivantes

- [Utiliser un thème Web existant](ionic-vertical-bars.md) au lieu du préréglage standard.
- [Utiliser du HTML sans Ionic](framework-independent.md).
- [Configurer l’apparence et les personnalisations de l’application](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/configuration).
- [Contrôles pris en charge](native-ui.md) et [référence de configuration](configuration.md).
- [Mettre à jour une intégration antérieure](migration.md#simplify-an-existing-ios-setup).
