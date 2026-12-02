---
title: "Empezar a usar Cordova"
sourceRevision: "55d276c960fcb2656787871e306b1fe9e82df2a1a4481c0912a900d5df439950"
---

# Empezar a usar Cordova

Utilice la versión publicada `@webview-native-ui/cordova-plugin` v0.1.7 para agregar Native UI a una aplicación Cordova. El adaptador comparte el núcleo Native UI con el plugin Capacitor; no requiere el entorno de ejecución Capacitor ni JavaScript. El estándar HTML está soportado a través de `/core`, mientras que el paquete root añade la integración Ionic.

En iOS, las acciones de la barra vertical con una `color` explícita de Ionic mantienen el fondo de vidrio del sistema y utilizan el color seleccionado para el icono.

Cuando una lista virtual se actualiza continuamente después de un cambio de pestaña, Core prepara la imagen para la presentación en la web una vez que termina la animación de transferencia nativa.

## Requisitos y soporte

- Cordova CLI 13, con cordova-ios 8.1 o superior, utilizando Swift Package Manager, o cordova-android 15 o superior.
- Los controladores nativos de iOS requieren iOS 26 o superior y Xcode 26 o superior. Las versiones anteriores de iOS mantienen la presentación web. CocoaPods y las versiones anteriores de Cordova no son compatibles.
- La integración con Ionic requiere `@ionic/core >=8.8.1 <10`. El HTML estándar a través de `/core` no requiere Ionic.
- Android requiere API 24+; SDK 36; JDK 21, Kotlin 2.2.20, y Compose. Los controles estándar mantienen la presentación web; las extensiones de Compose locales en la aplicación son compatibles por separado. No se debe asumir que iOS cuenta con una barra de herramientas o funcionalidades de búsqueda iguales a las de la versión anterior.

## Instale la misma versión en ambos proyectos.

Ejecute esta orden en el proyecto Cordova:

```sh
cordova plugin add @webview-native-ui/cordova-plugin@0.1.7
```

Para una aplicación web empaquetada, también ejecute esta orden en el proyecto npm que genera los activos web:

```sh
npm install --save-exact @webview-native-ui/cordova-plugin@0.1.7
```

La ordenación Cordova instala el complemento nativo. La dependencia npm proporciona importaciones al compilador web. Asegúrese de que las versiones sean consistentes. Mantenga `<script src="cordova.js"></script>` en el archivo HTML de entrada de Cordova. Luego, compile los activos web en `www`, y ejecute `cordova prepare` para reconstruir la aplicación nativa. Recarga los activos web, pero esto no actualiza el código nativo. La instalación directa a través de una URL de Git no es compatible.

Añada estas preferencias a `config.xml` para Android:

```xml
<preference name="GradlePluginKotlinEnabled" value="true" />
<preference name="GradlePluginKotlinVersion" value="2.2.20" />
<preference name="AndroidGradlePluginVersion" value="8.13.0" />
<preference name="AndroidJavaSourceCompatibility" value="21" />
<preference name="AndroidJavaTargetCompatibility" value="21" />
<preference name="AndroidKotlinJVMTarget" value="21" />
```

## Comience después de que Cordova esté listo.

Para la API de navegador incluida, mantén el manejo y comienza después de `deviceready`:

```js
let nativeUI;

document.addEventListener('deviceready', async () => {
  nativeUI = await window.NativeUI.enableNativeUI();
}, { once: true });
```

Llamar a `await nativeUI.destroy()` cuando la aplicación deje de utilizar Native UI de forma permanente. Inspeccionar `nativeUI.getStatus()` al diagnosticar problemas de fallback web. En iOS, proporcionar espaciamientos en áreas seguras en su CSS, como `env(safe-area-inset-top)`; los ajustes automáticos de la vista de desplazamiento están deshabilitados.

Para una aplicación ESM, importe `enableNativeUI` de `@webview-native-ui/cordova-plugin/core` para HTML estándar, o de `@webview-native-ui/cordova-plugin` para Ionic. Utilice un único estilo de entrada de tiempo de ejecución. No combine el inicio de npm con el inicio de `window.NativeUI`.

## Android Dynamic Color

Utilice Android 12 o una versión posterior para leer la paleta de dispositivos una vez que Cordova esté listo. Puede utilizar la API de colores de forma independiente de los controles nativos.

```ts
import { getDynamicColorScheme } from '@webview-native-ui/cordova-plugin/core';

const scheme = await getDynamicColorScheme();
```

## Tema opcional para iOS

Instale el tema para iOS por separado si su aplicación lo utiliza. Consulte [Configuración de temas Cordova](/ionic-theme-ios27/docs/cordova).

**iPhone Duo:** Cordova no tiene un equivalente para `@erkamyaman/capacitor-foldable`; esta configuración no es compatible con iPhone Duo.

## Iconos de botones en la barra de herramientas

Coloque `ion-badge` directamente dentro de un `ion-button` en un `ion-toolbar`.

```html
<ion-toolbar>
  <ion-buttons slot="end">
    <ion-button aria-label="3 notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge color="primary">3</ion-badge>
    </ion-button>
  </ion-buttons>
</ion-toolbar>
```

En los dispositivos iOS nativos compatibles con Vertical Bars, el badge sigue el texto fuente, así como el fondo y los colores de texto de Ionic. El fallback de la barra web también conserva su estado de visualización. Los cambios en el conteo y los colores, así como la ocultación y eliminación del badge, actualizan la acción existente. Para indicar que algo está sin leer, utilice un `<ion-badge></ion-badge>` completamente vacío, sin espacios ni saltos de línea dentro. Incluya el estado de la notificación en la etiqueta accesible. Actualice ambas instalaciones del plugin, ejecute `cordova prepare` y vuelva a compilar la aplicación nativa.

## Pasos siguientes

- [Conceptos y límites del motor](/webview-native-ui-engine/docs/concepts) explican el modelo de presentación compartido.
- El [archivo README](https://github.com/webview-native-ui/cordova-plugin/blob/v0.1.7/README.md) cubre temas como archivos locales, solución de problemas, fuentes compartidas y verificaciones de desarrollo.
- Informe sobre problemas de instalación de Cordova, llamadas a callback y ciclo de vida en el repositorio de Cordova: [Cordova repository](https://github.com/webview-native-ui/cordova-plugin/issues).
