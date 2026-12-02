---
title: "Configuración del tema"
sourceRevision: "3bd549a3c1dbed82dc6a7a49de2e46052aa608d7be3ab8990828eba2fd5926cf"
---

# Configuración del tema

La [guía de configuración](setup.md) utiliza la hoja de estilos del tema MD3 combinada con `md3ThemeConfig`.
Las hojas de estilo individuales y las exportaciones de animaciones admiten composiciones personalizadas.

## Cargar hojas de estilo individuales

Coloque estas importaciones después del CSS del núcleo de Ionic y de la paleta de colores oscuros que haya elegido para Ionic:

```css
@import '@rdlabo/ionic-theme-md3/dist/css/default-variables.css';
@import '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
```

Estos dos archivos forman `styles/theme.css`. Puede utilizar la hoja de estilos del tema o los archivos individuales.
Importaciones. Coloque las override de CSS de la aplicación después del tema.

Ionic posee la selección de colores oscuros. Elija `dark.system.css`, `dark.class.css` o
`dark.always.css` de `@ionic/core/css/palettes/` según el aspecto de tu aplicación.
Política. [Android Dynamic Color](dynamic-colors.md) gestiona `ion-palette-dark` y utiliza
`dark.class.css`.

## Configurar animaciones directamente

Utilice la transición MD3 para el modo de diseño Material de Ionic en su inicializador existente:

```ts
import { isPlatform } from '@ionic/core';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  navAnimation: isPlatform('ios') ? undefined : mdTransitionAnimation,
};
```

Pase este objeto a `provideIonicAngular(ionicConfig)` de Angular, React.
`setupIonicReact(ionicConfig)` o `app.use(IonicVue, ionicConfig)` de Vue. Angular
Importa `provideIonicAngular` de `@ionic/angular` en Ionic 9 y de
`@ionic/angular/standalone` en Ionic 8. React importa `setupIonicReact` desde
`@ionic/react`, y Vue importa `IonicVue` desde `@ionic/vue`.

[Configuración combinada de temas](#use-md3-and-ios-27-together) muestra basada en plataforma
Transiciones cuando ambos temas están instalados.

## Preservar la selección de modo existente

`md3ThemeConfig` incluye tanto `mode: 'md'` como la transición MD3. Seleccione su…
Configuración cuando la aplicación selecciona el modo Material Design:

```ts
import { isPlatform } from '@ionic/core';
import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  ...(isPlatform('ios') ? { mode: 'ios' as const } : md3ThemeConfig),
  // animated: false,
};
```

La rama iOS utiliza el aspecto y las animaciones estándar de iOS de Ionic. Opciones después de…
La propagación anula los valores por defecto seleccionados, incluyendo una indicación explícita.
`navAnimation: undefined` es la transición predeterminada de Ionic. Ver
[migración](migration.md#optional-simplify-the-setup) para un antes y después
Ejemplo.

## Utilizar MD3 junto con iOS 27

Instale el tema iOS 27 para estilizar ambos modos de Ionic desde la misma aplicación.

Las versiones actuales de ambos temas requieren `@ionic/core` 8.8.1 o posterior. Actualice Ionic antes de utilizar esta configuración si su aplicación está en la versión 8.8.0 o anterior.

```bash
npm install @rdlabo/ionic-theme-ios27
```

Cuando tu hoja de estilo global utiliza Sass, inicializa los temas en este orden:

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/default-variables.scss' as ios27-vars;
@use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27.scss';
@use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class.scss';
@use '@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect.scss';
@use '@rdlabo/ionic-theme-md3/dist/css/default-variables.css' as md3-vars;
@use '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
```

El ejemplo utiliza el modo oscuro basado en clases de Ionic. Tu hoja de estilo global también debe cargar la paleta de colores oscura correspondiente de Ionic, como `@ionic/angular/css/palettes/dark.class.css` para Angular. Cuando uses `dark-system` o `dark-always`, selecciona la misma variante tanto para la paleta de Ionic como para el tema iOS 27. Consulta la [documentación sobre el modo oscuro de Ionic](https://ionicframework.com/docs/theming/dark-mode). Los espacios de nombres explícitos `ios27-vars` y `md3-vars` evitan que los dos módulos de variables utilicen el mismo espacio de nombres por defecto.

Configurar ambas implementaciones de transición cuando ambos temas estén instalados:

```ts
import { isPlatform } from '@ionic/core';
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

const ios = isPlatform('ios');
const ionicConfig = {
  // Add application options here.
  navAnimation: ios ? iosTransitionAnimation : mdTransitionAnimation,
  popoverEnter: ios ? popoverEnterAnimation : undefined,
  popoverLeave: ios ? popoverLeaveAnimation : undefined,
};
```

Pase este objeto al iniciador de su framework existente utilizando las importaciones descritas.
En [Configurar animaciones directamente](#configure-animations-directly).

Los objetos de configuración de tema exportados también pueden seleccionar ambos modos:

```ts
import { isPlatform } from '@ionic/core';
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  ...(isPlatform('ios') ? ios27ThemeConfig : md3ThemeConfig),
  // animated: false,
};
```
