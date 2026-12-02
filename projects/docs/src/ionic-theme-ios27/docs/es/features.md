---
title: "Funciones"
sourceRevision: "300d42b266dcc159c7503d5c859c6635d2e12fede351fe71919753380106099d"
---

# Funciones

Personalice el tema con variables CSS y mixins de Sass, o adopte uno de ellos componente por componente. Las opciones específicas para el marcado se documentan en [Marcas y clases especiales](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/special-markup).

## Variables CSS

Para personalizar los estilos predeterminados de la biblioteca para que se adapten a tu diseño, se proporcionan varias variables CSS. Consulta este archivo para obtener más detalles:
[Variables predeterminadas](../src/styles/default-variables.scss)

| Variable                              | Predeterminado                                    | Propósito                                                           |
| ------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `--ios-theme-menu-background-rgb`     | Light: `225, 230, 240`; dark: `26, 31, 34` | La superficie del menú muestra los canales RGB; se configura en `ion-menu`.                     |
| `--ios-theme-menu-background-opacity` | `0.96`                                     | Opacidad de la superficie del menú; configurada en `ion-menu`.                          |
| `--ios-theme-button-press-duration`   | `380ms`                                    | La duración de la escala `:active` del botón tiene un ligero exceso. |

Utilizar `--ios-theme-button-press-duration` instead of the shared activated-transition duration variables to customize button press scaling.

## Mixin de Liquid Glass

Importa los archivos SCSS del paquete principal para utilizar el mixin liquid glass.

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/api.scss';

ion-textarea label.textarea-wrapper {
  @include api.glass-background;
}
```

## Native UI

Una vez que su tema funciona, [agregue una interfaz de usuario nativa](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/add-native-ui) para renderizar controles fijos compatibles con UIKit y SwiftUI en iOS. Mantenga los estilos del tema para el contenido web y los controles de respaldo. La interfaz de usuario nativa cuenta con soporte oficial a partir de la versión 2.0.0 y es una opción que puede activar o no; agregar estilos por sí solos no la habilita.

## Importaciones selectivas de componentes

Para una adopción gradual, puede importar componentes individuales en lugar de la carpeta de tema completa.

```css
@import '@rdlabo/ionic-theme-ios27/dist/css/utils/translucent';
@import '@rdlabo/ionic-theme-ios27/dist/css/components/ion-action-sheet';
@import '@rdlabo/ionic-theme-ios27/dist/css/components/ion-alert';
@import '@rdlabo/ionic-theme-ios27/dist/css/components/ion-button';
/* Import the remaining components your application uses. */
```

### Modo oscuro con componentes individuales

Use SCSS cuando importe componentes con soporte para el modo oscuro, ya que los selectores difieren entre los modos Always, System y Class.

Siempre:

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/theme-dark';

:root {
  @include theme-dark.default-variables;
}
@include theme-dark.ion-list;
@include theme-dark.ion-button;
@include theme-dark.ion-fab;
@include theme-dark.ion-tabs;
@include theme-dark.ion-segment;
```

Sistema:

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/theme-dark';

@media (prefers-color-scheme: dark) {
  :root {
    @include theme-dark.default-variables;
  }
  @include theme-dark.ion-list;
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

Clase:

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/theme-dark';

.ion-palette-dark {
  @include theme-dark.default-variables;
  @include theme-dark.ion-list;
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

## Ejemplos interactivos

[Consulte los ejemplos renderizados en la demostración](https://ionic-theme-ios27.rdlabo.dev/main/docs).
