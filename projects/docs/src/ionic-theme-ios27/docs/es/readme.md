---
title: "Ionic Theme iOS27"
sourceRevision: "d9b84b84e1894a274320c2d9901a66b9b662357b8241589e6a82a1bbfadbcc67"
---

Aplique el estilo y las animaciones de iOS 27 Liquid Glass a los componentes Ionic.

[Configurar](setup.md) · [Demostración en navegador](https://ionic-theme-ios27.rdlabo.dev/)

La guía de configuración utiliza Ionic 9. En Ionic 8, las aplicaciones Angular importan `provideIonicAngular` desde `@ionic/angular/standalone`.

<!-- rdlabo-docs-pick -->

<p>
  <img src="https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/ios27-settings.png" width="32%" alt="iOS 27 theme: Settings in light mode with a Liquid Glass search bar" />
  <img src="https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/ios27-settings-dark.png" width="32%" alt="iOS 27 theme: Settings in dark mode" />
  <img src="https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/ios27-library.png" width="32%" alt="iOS 27 theme: Library with Liquid Glass buttons and tab bar" />
</p>

<!-- /rdlabo-docs-pick -->

<a id="get-started"></a>

## ¿Qué le gustaría hacer?

Con Cordova, primero se pasa `ios27ThemeConfig` a Ionic, y luego se configura la integración de Cordova [en el archivo cordova.md](cordova.md).

| Objetivo                                                    | Guía                                                                                                       |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Diseñar un estilo para una aplicación Ionic existente                             | [Primeros pasos](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/setup)                                |
| Seleccionar estilos iOS 26/27 y, opcionalmente, utilizar MD3.          | [Temas adaptativos](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/adaptive-themes)                  |
| Añadir controles nativos de iOS a una aplicación Capacitor              | [Añadir Native UI](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/add-native-ui)                      |
| Añada una barra lateral a Ionic, manteniendo su propio tema.   | [Vertical Bars, paso a paso.](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars) |
| Opcional: utilice el tema y Native UI junto con Cordova.      | [Configuración de Cordova](cordova.md)                                                                            |
| Configurar estilos, modo oscuro y animaciones de forma individual. | [Configuración](docs/configuration.md)                                                                      |
| Actualizar una instalación existente                        | [Migración](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/migration)                              |

## Personalice su aplicación

Utilice la [configuración](docs/configuration.md) para establecer ajustes individuales en CSS y animaciones. Las aplicaciones existentes pueden optar por simplificar su configuración utilizando la [guía de migración](docs/migration.md#optional-simplify-the-setup).

- [Características](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/features): variables CSS, Liquid Glass y importación selectiva de componentes.
- [Marcas y clases especiales](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/special-markup): comportamiento de componentes con opción de activación.
- [Uso de ion-item-group](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/using-ion-item-group): marcado para listas inseridas.
- [Animación](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/animation): efectos de pestañas, segmentos y búsqueda.
- [ESLint](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/eslint): detecta estructuras de listas no compatibles.
- [Disposición de barras verticales](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout): espaciado, orientación del texto en dirección contraria, ubicación del dispositivo, postura y paneles divididos.

## Límites del repositorio

El complemento Capacitor se mantiene en el repositorio [webview-native-ui/capacitor-plugin](https://github.com/webview-native-ui/capacitor-plugin). Este repositorio es el responsable de la temática de Ionic, de la demostración combinada, de las capturas de pantalla del navegador y de los tests de integración con el simulador. La demostración instala el complemento `@webview-native-ui/capacitor-plugin` a través de npm; las versiones de la temática no publican ni cambian la versión del complemento.

Instale el tema para iOS por separado si su aplicación lo utiliza. Consulte [Configuración de temas Cordova](cordova.md).

Para verificar un archivo de plugin no publicado con respecto a la demostración real, ejecute:

```sh
npm run test:native-candidate -- /absolute/path/webview-native-ui-capacitor-plugin-VERSION.tgz --e2e
```

Esto crea una zona de prueba temporal y aislada, y deja los manifiestos y archivos de bloque sin cambios. Agregue `--shard=1/2` junto con `--e2e` para ejecutar un shard de Playwright; ejecute cada shard para cubrir toda la suite de pruebas. Cada shard conserva las comprobaciones de paquetes, las pruebas unitarias y la versión de producción. Agregue `--simulator=UDID` para las suites de pruebas nativas UI, búsqueda y simulador de edge. Los diagnósticos y la demostración temporal se conservan en la ruta impresa. Las pruebas unitarias y de bibliotecas nativas que solo involucran plugins se encuentran en el repositorio de plugins. CI prueba cada archivo de candidato contra la rama principal de este repositorio.

## Mantenimiento

Libera el paquete del tema raíz con `npm run release` desde una carpeta `main` limpia y actualizada. El flujo de trabajo de etiqueta `ios27-v…` publica únicamente el tema, utilizando `next` para los prelanzamientos y `latest` para los lanzamientos estables.

Las versiones del tema y de los plugins son independientes. Para el paquete independiente `@rdlabo/ionic-theme-ios27`, Capacitor Native UI es una dependencia obligatoria, por lo que el tema y la aplicación comparten una misma instancia de plugin. npm 7 o superior lo instala automáticamente para aplicaciones que solo utilizan el tema; otros gestores de paquetes deben instalar las dependencias necesarias. Las aplicaciones que utilizan controles nativos también deben declarar el plugin directamente para que Capacitor lo reconozca. Una versión publicada en npm no puede ser sobrescrita.
