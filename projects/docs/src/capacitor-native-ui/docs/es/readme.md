---
title: "Primeros pasos"
sourceRevision: "9ec34ce9f004854e364e6100960095de3fbc8f2a5bcdb7cf217ec440d3cbc4cc"
---

# Capacitor Native UI

`@webview-native-ui/capacitor-plugin` renderiza de forma nativa los controles web compatibles en iOS, proporciona funcionalidades Android y Dynamic Color, y permite que las aplicaciones agreguen vistas personalizadas SwiftUI y Compose.

Para las aplicaciones de Capacitor 8, continúe utilizando `@rdlabo/capacitor-native-ui@2`.

Con Capacitor 9, las configuraciones predeterminadas de npm instalan el plugin con una advertencia de tipo "Engine peer". Las aplicaciones que utilizan una resolución de pares estricta necesitan la [sobreexecución de la dependencia de tipo "Engine peer"](/docs/migration#move-to-the-new-npm-package).

¿Ya está utilizando `@rdlabo/capacitor-native-ui`? Siga la [guía de migración para el cambio de nombre del paquete](/docs/migration#move-to-the-new-npm-package).

Para una configuración completa de una aplicación Ionic que combine la interfaz de usuario nativa de iOS con el color dinámico de Android, siga la [configuración estándar de la interfaz de usuario nativa de WebView](https://webview-native-ui.com/standard-setup).

## Guías individuales

Elija la guía para la función que necesita.

### 1. Utilice el Native UI del plugin.

El plugin renderiza los controles Ionic y HTML compatibles de forma nativa en iOS. Su aplicación mantiene su estado, enrutamiento y controladores.

| Tu app                             | Guía                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Ionic con el tema estándar de iOS 27 | [Configuración de Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)                        |
| Ionic con un tema web existente     | [Configuración de temas existentes](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars) |
| HTML sin Ionic                   | [Configuración HTML](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)         |

#### Cómo funciona la proyección

La interfaz nativa presenta el control web original de forma nativa, manteniendo su estado y los gestores correspondientes. Consulte [controles compatibles y comportamiento de proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui).

### 2. Utilice Dynamic Color

Lea la paleta de dispositivos de Android y aplíquela a su tema. Utilice la [Guía de colores dinámicos](https://webview-native-ui.com/projects/capacitor-native-ui/docs/dynamic-colors) para esta función, así como para las preferencias de apariencia y el mapeo de colores.

### 3. Construye tu propio Native UI.

Puedes renderizar tu propio contenido SwiftUI o Android Compose a través de [extensiones locales para la aplicación](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions). Esta función es experimental.

## Requisitos

La inicialización nativa requiere Capacitor 9 y un proyecto en iOS o Android. Las extensiones para Android requieren API 26+ y Kotlin/Compose. La renderización nativa tradicional requiere iOS 26+ y Xcode 26+. El adaptador Ionic declara que se necesita Ionic `>=8.8.1 <10`, con validación automática de todo el proceso en Ionic 9; el adaptador HTML `/core` no requiere ningún paquete de tema ni de Ionic. [Barras verticales](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars) y [ubicación de las extensiones](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#content-and-placement-are-independent) tienen requisitos adicionales del dispositivo.

Para controles estándar, siga la guía de configuración para su marcado; los adaptadores Ionic y HTML utilizan importaciones diferentes. Para contenido nativo personalizado, comience directamente con la [guía de extensiones](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions).

## Referencia

- [Controles Ionic compatibles](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#supported-markup) y comportamiento de fallo.
- [Configuración](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration): opciones predeterminadas, controles seleccionados, modo solo de raíles y cambios en tiempo real.
- [Apariencia de luz y oscuridad](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance): hereda el tema web, configura HTML personalizado y comprende la apariencia del marco compartido.
- [Barra Verticales](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars): características, apariencia y API de ejecución.
- [Migración](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration): nombres de paquetes, importaciones y actualizaciones del proyecto nativo.

## Desarrollo

```sh
npm ci
npm run build
npm test
npm run test:packages
```

La implementación del DOM compartido y del renderizador se mantiene en el espacio de trabajo local `packages/native-ui-core`. Este repositorio es responsable de la registración de Capacitor y de los adaptadores de host. `android/src/main/java/shared-core` se genera a partir de las fuentes locales de Core mediante `npm run sync:core`; edita las fuentes de Core, no esta copia. SwiftPM y CocoaPods compilan las fuentes Swift compartidas directamente desde `packages/native-ui-core/ios/Sources`. Los consumidores de SwiftPM basados en Git no necesitan Node.js. Los nombres de los módulos nativos existentes y los símbolos Kotlin se conservan para las extensiones locales de la aplicación.

La raíz del repositorio sigue siendo el plugin de npm: `src`, `ios`, `android` y `package.json` coexisten. Sus pruebas unitarias en TypeScript se encuentran en `tests`; las pruebas en Swift y Android también forman parte del plugin. `examples/native-ui-html` demuestra cómo se utiliza sin el tema de Ionic.

La compilación sigue el diseño del plugin Capacitor: `src/index.ts` se compila con TypeScript en `dist/esm`, y Rollup genera el paquete para el navegador (`dist/plugin.js`) y el paquete CommonJS (`dist/plugin.cjs`). La extensión `.cjs` es necesaria porque este paquete utiliza `type: module`. Las subpáginas de ESM públicas comparten los mismos módulos en `dist/esm`. Ejecute `npm run watch` para recompilar los cambios en TypeScript, o `npm run verify:web` para las verificaciones web.

## Pruebe con el tema Ionic.

La demostración completa de Ionic, las pruebas con capturas de pantalla, las pruebas de transición de temas y los ajustes de integración con el simulador permanecen en [ionic-theme-ios27](https://github.com/webview-native-ui/ionic-theme-ios27). Este plugin se instala como una dependencia de npm. No duplique la demostración aquí.

Para probar los cambios no publicados, construye y empaqueta este repositorio:

```sh
npm run build
npm pack --ignore-scripts --pack-destination /tmp
```

Desde la comprobación de una temática migrada, ejecute `npm run test:native-candidate -- /tmp/webview-native-ui-capacitor-plugin-VERSION.tgz --e2e`. La orden crea una copia aislada, instala el archivo para tanto la temática como la demostración, y luego ejecuta las comprobaciones del paquete, los tests unitarios de integración, la construcción de producción y los tests en el navegador. Añada `--simulator=UDID` para ejecutar las suites de simulador existentes. La comprobación original y sus archivos de bloqueo se conservan; la copia temporal sigue disponible para diagnósticos.

## Lanzamientos

El plugin tiene una versión independiente del tema. Ejecute `npm run release` desde una versión principal actualizada, siempre que esté autorizado para publicar. El flujo de trabajo de la etiqueta `vVERSION` publica únicamente este plugin (`next` para versiones preliminares, `latest` para versiones estables).

Anclar Pin Engine a la misma versión en los manifiestos de npm, `Package.swift`, el podspec y la dependencia de Android Gradle, y actualizar el archivo lockfile al mismo tiempo. Un rango de versión de npm flotante puede resolver una versión más nueva de Engine que las dependencias nativas, lo que puede causar problemas en la instalación.

Antes del primer lanzamiento, configure el editor de paquetes de npm como un editor de confianza para `@webview-native-ui/capacitor-plugin`, de modo que utilice el repositorio GitHub `webview-native-ui/capacitor-plugin`, el flujo de trabajo `release.yml` y el entorno `npm`. Configure también la política de revisor de ese entorno GitHub según sea necesario. Las versiones ya publicadas no pueden ser republicadas; seleccione una nueva versión para el primer lanzamiento desde este repositorio.

Este repositorio fue extraído de `webview-native-ui/ionic-theme-ios27`, en la commit `1831bde5`. La historia anterior se mantiene en ese repositorio.

## Desarrollo de Core compartido

Core se encuentra en `packages/native-ui-core` de este repositorio. Ejecute `npm ci`, `npm run build` y `npm test` desde la raíz del repositorio; no es necesario realizar una publicación o comprobación separada de Core. La construcción incrusta JavaScript y declaraciones de Core en el archivo de plugin. Core es un espacio de trabajo privado, no una dependencia de npm lanzada por separado.

Editar el TypeScript, Swift y Kotlin compartido en `packages/native-ui-core`. `npm run sync:core` regenera la copia para Android; `npm run check:core` detecta posibles desviaciones. Las pruebas del renderizador/DOM compartido se ejecutan junto con las pruebas del adaptador Capacitor a través de la orden de prueba principal. Las pruebas del Navegador Core permanecen en sus directorios `ios` y `android`.

Las migraciones de Capacitor se ejecutan desde la raíz de este repositorio. `package.json`, `Package.swift`, la descripción del pod y `android/` conservan sus ubicaciones estándar. Las compilaciones nativas deben validarse después de las migraciones de SDK; mantener el diseño original no garantiza la compatibilidad con futuras herramientas de migración.

### Consumidores de paquetes de Swift

Añada `https://github.com/webview-native-ui/capacitor-plugin.git` en Xcode y seleccione el producto `NativeUICore` para utilizar `import NativeUICore` sin vincular el adaptador Capacitor. Ambos productos comparten las etiquetas de lanzamiento del repositorio; SwiftPM aún puede obtener Capacitor al resolver las dependencias del paquete.

Las aplicaciones Capacitor utilizan el producto `WebviewNativeUiCapacitorPlugin` y `import NativeUIPlugin`. Ese módulo reexporta Core, por lo que las llamadas existentes de `NativeUI.register` siguen utilizando el mismo estado de registro que el adaptador. El manifiesto raíz posee ambos destinos; no existe un paquete Swift anidado separado.

CocoaPods compila el adaptador y las fuentes compartidas en el pod `WebviewNativeUiCapacitorPlugin`. Este cambio no publica un pod independiente de Core ni implementa un adaptador Cordova.
