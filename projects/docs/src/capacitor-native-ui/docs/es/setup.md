---
title: "Configuración de Ionic"
sourceRevision: "1d42db0eae1b4f0c818c9e4d650cf5bd2a46403333b4beef030648e10cb77985"
---

# Configurar Native UI en una aplicación Ionic

Utilice esta guía para una aplicación Ionic con Capacitor 9 y el tema iOS 27. Para mantener su tema actual, siga [Configurar barras verticales con un tema existente](ionic-vertical-bars.md). Los controles ordinarios y las **barras verticales están habilitados por defecto**; el dispositivo determina si hay una barra vertical nativa disponible.

## 1. Instala los paquetes

Si su aplicación ya depende de `@rdlabo/capacitor-native-ui`, siga la [guía de migración para el cambio de nombre del paquete](migration.md#move-to-the-new-npm-package).

```sh
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

La versión para iOS requiere un proyecto iOS. Esta configuración utiliza el tema predeterminado de iOS 27 y Foldable 9.x.

## 2. Configurar el tema

Mantén el CSS base de Ionic. Utiliza esta entrada única como el tema de la aplicación y la hoja de estilo de paleta oscura:

```css
@import '@rdlabo/ionic-theme-ios27/styles/system.css';
```

Lleve el preset al inicializador de Ionic de la aplicación antes de renderizar:

```ts
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...ios27ThemeConfig,
};
```

| Marco         | Inicializador Ionic                                                   |
| ----------------- | ------------------------------------------------------------------- |
| Angular / Ionic 8 | `provideIonicAngular(ionicConfig)` de `@ionic/angular/standalone` |
| Angular / Ionic 9 | `provideIonicAngular(ionicConfig)` de `@ionic/angular`            |
| React             | `setupIonicReact(ionicConfig)` de `@ionic/react`                  |
| Vue               | `app.use(IonicVue, ionicConfig)` con `IonicVue` de `@ionic/vue`.  |

La hoja de estilo incluye el diseño de las vías y la paleta de colores oscuros del sistema. El ajuste predeterminado proporciona el modo Ionic y las animaciones, incluyendo la coordinación de la navegación en Native UI.

## 3. Inicie Native UI

Después de que la app shell se monta, inicie el entorno de ejecución predeterminado:

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

await enableNativeUI();
```

En la misma configuración estándar, conecte el diseño del dispositivo después de que `ion-app` se haya renderizado. Esto permite el uso de espaciamientos iPhone Duo/Vertical Bars y actualiza dichos espaciamientos cuando cambia la pantalla activa.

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

En el caso de Angular, llama a `enableNativeUI()` después de que `bootstrapApplication` se resuelva, y coloca el código de diseño en el callback existente de `afterNextRender` del app shell. En caso de usar React o Vue, ejecuta ambos después de que el app shell se muestre. Estos pasos incluyen controles ordinarios y Vertical Bars adaptativos al dispositivo; no se necesita ninguna opción adicional de riel.

## 4. Construir, sincronizar y ejecutar

Construye los recursos web de la aplicación, luego sincroniza el proyecto nativo:

```sh
npx cap sync ios
```

Reconstruye y ejecuta en Xcode en iOS 26+ con Xcode 26+. La renderización nativa de vistas verticales también requiere el [dispositivo y sistema operativo compatibles](vertical-bars.md#native-rendering); otros dispositivos mantienen el diseño normal. SwiftPM resuelve el motor automáticamente. Las aplicaciones CocoaPods existentes utilizan la [configuración del proyecto nativo](configuration.md#native-project-setup).

Verifique que las acciones y pestañas de la barra de herramientas existentes invoquen sus controladores originales. Navegue hacia adelante y hacia atrás, cancele una gestión de retroceso y cambie la visualización activa en un dispositivo de barra. Verifique el fallback web en el navegador.

## Pasos siguientes

- [Usar un tema web existente](ionic-vertical-bars.md) En lugar del preajuste de tema estándar.
- [Usar HTML sin Ionic](framework-independent.md).
- [Configurar la apariencia y las override de la aplicación](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/configuration).
- [Controles compatibles](native-ui.md) y [referencia de configuración](configuration.md).
- [Actualizar una integración anterior](migration.md#simplify-an-existing-ios-setup).
