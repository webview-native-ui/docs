---
title: "Configuración del tema"
sourceRevision: "36061e46f2985d65dcea4943c29d94916962f784c7c91f1a11fd8bba6e2ba08d"
---

# Configurar el tema para iOS 26

Utilice estas hojas de estilo individuales y exportaciones de animación al personalizar el tema.
Para una breve introducción a la configuración, consulte [Configurar el tema](setup.md).

## Cargar estilos de forma individual.

Mantenga los estilos base de Ionic primero, luego cargue los archivos de paleta y temas de Ionic.
Este orden. Este ejemplo sigue el aspecto oscuro del sistema.

```css
@import '@ionic/core/css/palettes/dark.system.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/default-variables.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/md-remove-ios-class-effect.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26-dark-system.css';
```

El archivo `md-remove-ios-class-effect.css` maneja las clases de utilidad específicas de iOS cuando…
La aplicación utiliza el modo Material Design. Carga la aplicación después de estos pasos.
Importaciones. Para el diseño de lista agrupada en Android, puede agregar opcionalmente
`@rdlabo/ionic-theme-ios26/dist/css/md-ion-list-inset.css`. MD3 incluye esas listas.
Estilos ya existentes.

Empareje una paleta de Ionic con la variante de tema correspondiente.

| Política      | Paleta Ionic bajo `@ionic/core/css/palettes/` | Tema en la carpeta `dist/css/`             | Estilo de hoja de estilo combinado |
| ----------- | ----------------------------------------------- | ----------------------------------- | ------------------- |
| Sistema      | `dark.system.css`                               | `ionic-theme-ios26-dark-system.css` | `styles/system.css` |
| Manual de usuario      | `dark.class.css`                                | `ionic-theme-ios26-dark-class.css`  | `styles/class.css`  |
| Siempre oscuro | `dark.always.css`                               | `ionic-theme-ios26-dark-always.css` | `styles/always.css` |

El modo oscuro manual utiliza `ion-palette-dark` en `document.documentElement`. Cada hoja de estilos combinada
Incluye su paleta Ionic correspondiente y las cinco importaciones mostradas anteriormente. Sustituya lo siguiente:
Importaciones individuales correspondientes al momento de adoptar una hoja de estilo combinada.

## Configurar las animaciones de forma individual.

Resuelve el modo de la aplicación antes de que Ionic se inicialice y proporcione animaciones para
Ese modo. Este ejemplo mantiene el modo Material Design en otras plataformas.

```ts
import { isPlatform, type IonicConfig } from '@ionic/core';
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';

const mode = isPlatform('ios') ? 'ios' : 'md';
const ionicConfig: IonicConfig = {
  ...(mode === 'ios'
    ? { navAnimation: iosTransitionAnimation, popoverEnter: popoverEnterAnimation, popoverLeave: popoverLeaveAnimation }
    : {}),
  mode,
  // animated: false,
};
```

Añada opciones de Ionic específicas para la aplicación a este objeto. Pasar `ionicConfig` a su
Inicializador existente del framework.

| Marco         | Inicializador                        | Importación                      |
| ----------------- | ---------------------------------- | --------------------------- |
| Angular / Ionic 9 | `provideIonicAngular(ionicConfig)` | `@ionic/angular`            |
| Angular / Ionic 8 | `provideIonicAngular(ionicConfig)` | `@ionic/angular/standalone` |
| React             | `setupIonicReact(ionicConfig)`     | `@ionic/react`              |
| Vue               | `app.use(IonicVue, ionicConfig)`   | `@ionic/vue`                |

## Configuración y personalización del tema

`ios26ThemeConfig` es un objeto de configuración de Ionic con `mode: 'ios'`.
Y las animaciones de navegación y popover en iOS. Incluídas en tus opciones de Ionic.
Luego, agregue las sobrerreglas.

```ts
import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

const ionicConfig = {
  ...ios26ThemeConfig,
  // animated: false,
};
```

Las propiedades definidas después de la expansión tienen prioridad, incluyendo la personalizada `navAnimation`.
Funciones `popoverEnter` y `popoverLeave`. También existe una propiedad explícita `undefined`.
Sobrepone el valor de configuración a través de la semántica normal de la propagación de objetos en JavaScript.
El objeto no lee globales del navegador y puede ser importado en una aplicación renderizada en el servidor.

Para la selección del modo basado en plataforma, distribuya la configuración solo cuando el modo efectivo
Es iOS. Cambiar solo `mode` mantiene las funciones de animación de spread, así que elige el
Configurar y elegir el modo juntos antes de inicializar Ionic.

```ts
import { isPlatform, type IonicConfig } from '@ionic/core';
import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

const mode = isPlatform('ios') ? 'ios' : 'md';
const ionicConfig: IonicConfig = {
  ...(mode === 'ios' ? ios26ThemeConfig : {}),
  mode,
  // animated: false,
};
```

Para reemplazar una configuración manual existente, consulte [Adopción opcional del envoltorio](migration.md#optional-simplify-the-setup).

## Opcional: utilizar los temas iOS 26 y MD3 juntos.

Instale MD3 para estilizar ambos modos de Ionic en la misma aplicación. Ambos temas requieren
`@ionic/core` 8.8.1 o posterior.

```sh
npm install @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-md3
```

Cuando la hoja de estilo global utiliza Sass, cargue los temas en este orden. Este ejemplo
Utiliza un modo oscuro basado en clases. Para un aspecto del sistema o siempre oscuro, seleccione el
Variante coincidente tanto para la paleta de Ionic como para el tema iOS 26.

```scss
@use '@ionic/core/css/palettes/dark.class.css';
@use '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss' as ios26-vars;
@use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26.scss';
@use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class.scss';
@use '@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect.scss';
@use '@rdlabo/ionic-theme-md3/dist/css/default-variables.css' as md3-vars;
@use '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
```

Los espacios de nombres explícitos `ios26-vars` y `md3-vars` evitan que los módulos de variables sean utilizados de forma incorrecta.
Se utiliza el mismo espacio de nombres por defecto. MD3 proporciona sus estilos de lista de inserciones.
Configurar las transiciones adecuadas antes de que Ionic se inicialice.

```ts
import { isPlatform, type IonicConfig } from '@ionic/core';
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

const mode = isPlatform('ios') ? 'ios' : 'md';
const ios = mode === 'ios';
const ionicConfig: IonicConfig = {
  navAnimation: ios ? iosTransitionAnimation : mdTransitionAnimation,
  popoverEnter: ios ? popoverEnterAnimation : undefined,
  popoverLeave: ios ? popoverLeaveAnimation : undefined,
  mode,
  // animated: false,
};
```

Pase este objeto al inicializador de su framework utilizando la tabla anterior.
