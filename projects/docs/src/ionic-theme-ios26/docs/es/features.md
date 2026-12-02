---
title: "Funciones"
sourceRevision: "32202243b31dd709b70ccffb8055fd0059e18e7213a5a6255ac63792ccb7752f"
---

# Funciones

Personalice el tema con variables CSS y mixins de Sass, o adopte uno de ellos componente por componente. Las opciones específicas para el marcado se documentan en [Marcas y clases especiales](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/special-markup).

## Variables CSS

Para personalizar los estilos predeterminados de la biblioteca para que se adapten a tu diseño, se proporcionan varias variables CSS. Consulta este archivo para obtener más detalles:
https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios26-v9.5.0/src/styles/default-variables.scss

## Mixin de Liquid Glass

Importa los archivos SCSS del paquete principal para utilizar el mixin liquid glass.

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/api.scss';

ion-textarea label.textarea-wrapper {
  @include api.glass-background;
}
```

## Importaciones selectivas de componentes

Para una adopción gradual, puede importar componentes individuales en lugar de la carpeta de tema completa.

```css
@import '@rdlabo/ionic-theme-ios26/dist/css/utils/translucent';
@import '@rdlabo/ionic-theme-ios26/dist/css/components/ion-action-sheet';
@import '@rdlabo/ionic-theme-ios26/dist/css/components/ion-alert';
@import '@rdlabo/ionic-theme-ios26/dist/css/components/ion-button';
/* Import the remaining components your application uses. */
```

### Modo oscuro con componentes individuales

Use SCSS cuando importe componentes con soporte para el modo oscuro, ya que los selectores difieren entre los modos Always, System y Class.

Siempre:

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/theme-dark';

:root {
  @include theme-dark.default-variables;
}
@include theme-dark.ion-button;
@include theme-dark.ion-fab;
@include theme-dark.ion-tabs;
@include theme-dark.ion-segment;
```

Sistema:

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/theme-dark';

@media (prefers-color-scheme: dark) {
  :root {
    @include theme-dark.default-variables;
  }
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

Clase:

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/theme-dark';

.ion-palette-dark {
  @include theme-dark.default-variables;
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

## Ejemplos interactivos

[Consulte los ejemplos renderizados en la demostración](https://ionic-theme-ios26.rdlabo.dev/main/docs).
