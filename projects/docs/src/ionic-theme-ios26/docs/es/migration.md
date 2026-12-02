---
title: "Migración"
sourceRevision: "ffdf5f0b3f847737ba5f52689f4435990c3a8abab0a1c6b8a6b77e91fe560811"
---

# Migración

Revisar cada sección que sea más nueva que la versión que se está instalando actualmente, en orden ascendente. Por ejemplo, al actualizar de 1.x a 9.0.0, complete los pasos de migración de 2.0.0 y 3.0.0 antes de revisar 9.0.0.

La sección de configuración opcional explica cómo adoptar los envoltorios. Secciones con versión.
Documentación sobre cambios en la actualización del desarrollador y guía de compatibilidad.

## Opcional: simplifica la configuración.

Se sigue soportando las rutas CSS individuales existentes y las exportaciones de animaciones. Puedes
Aprovisione `ios26ThemeConfig` y una hoja de estilos de tema combinada al simplificar su configuración. Nuevo
Las aplicaciones pueden seguir [configurar el tema](setup.md).

Reemplaza las importaciones de tema manual y de paleta oscura de Ionic con la hoja de estilo correspondiente.
Tu política actual de modo oscuro. En una aplicación con un color oscuro por defecto, aplique este cambio.
Después del CSS base de Ionic y antes de las sobrerutas de la aplicación.

```diff
- @import '@ionic/core/css/palettes/dark.system.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/md-remove-ios-class-effect.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26-dark-system.css';
+ @import '@rdlabo/ionic-theme-ios26/styles/system.css';
```

Para el modo oscuro manual, utilice `styles/class.css` y mantenga el root de su documento.
Opción `ion-palette-dark`. Para un aspecto siempre oscuro, utilice `styles/always.css`.
La hoja de estilo incluye la paleta de colores Ionic correspondiente. Conservar estilos selectivos adicionales.
Como `md-ion-list-inset.css`, de acuerdo con las necesidades existentes de tu aplicación.

Reemplaza la configuración montada manualmente con una configuración distribuida. Este ejemplo
Se mantiene una opción de aplicación concreta, `animated: false`, después de la configuración.

```diff
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

 const ionicConfig = {
-   mode: 'ios',
-   navAnimation: iosTransitionAnimation,
-   popoverEnter: popoverEnterAnimation,
-   popoverLeave: popoverLeaveAnimation,
+   ...ios26ThemeConfig,
   animated: false,
 };
```

Pasar el objeto a la misma `provideIonicAngular`, `setupIonicReact`, o
`app.use(IonicVue, ...)` ya se utiliza en tu aplicación. Las propiedades que vienen después de esto…
La opción “spread” tiene prioridad sobre la configuración, incluyendo animaciones personalizadas y opciones explícitas.
Se proporcionaron valores `undefined`. Mantenga sus opciones personalizadas después del paréntesis.

La configuración establece `mode: 'ios'` e incluye animaciones para iOS. Se conserva una configuración basada en la plataforma.
Política de modo que se distribuye condicionalmente la configuración solo para el modo iOS efectivo.
Este ejemplo mantiene la selección de plataforma existente de la aplicación.

```diff
 import { isPlatform, type IonicConfig } from '@ionic/core';
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

 const mode = isPlatform('ios') ? 'ios' : 'md';
 const ionicConfig: IonicConfig = {
-   ...(mode === 'ios'
-     ? { navAnimation: iosTransitionAnimation, popoverEnter: popoverEnterAnimation, popoverLeave: popoverLeaveAnimation }
-     : {}),
+   ...(mode === 'ios' ? ios26ThemeConfig : {}),
   mode,
 };
```

Al cambiar `mode` después de una configuración incondicional, se mantiene la animación.
Funciones. Seleccione la configuración y el modo al mismo tiempo antes de que Ionic inicialice. Mantenga su
La política de modo oscuro existente al elegir la hoja de estilos de tema combinado. Para CSS individual y
Para más información sobre las opciones de animación y las recetas de tema mixto, consulte [Configuración](configuration.md).

## Migración a 9.2.0

### Nombres de temas independientes de la versión

La clase de exclusión del tema y las variables CSS han sido renombradas para eliminar la versión OS de sus nombres públicos. Los nombres antiguos están descontinuados; utilice los nombres nuevos en el nuevo código y realice la migración de las personalizaciones existentes cuando sea conveniente.

| Nombre desuetado                     | Nuevo nombre                             |
| ----------------------------------- | ------------------------------------ |
| `ios26-disabled`                    | `ios-theme-disabled`                 |
| `--ios26-content-box-shadow-rgb`    | `--ios-theme-content-box-shadow-rgb` |
| `--ios26-*` (otras variables de tema) | `--ios-theme-*` (mismo sufijo)        |

```diff
- <ion-button class="ios26-disabled">Standard Ionic button</ion-button>
+ <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

```diff
ion-content {
-  --ios26-content-box-shadow-rgb: 255, 255, 255;
+  --ios-theme-content-box-shadow-rgb: 255, 255, 255;
}
```

`ios26-disabled` sigue siendo compatible como alias. Las viejas variables CSS siguen siendo compatibles como alternativas, y la nueva variable tiene prioridad cuando ambas están definidas. Por lo tanto, las aplicaciones existentes pueden seguir utilizando los nombres obsoletos durante la migración. Los nombres de los paquetes y las rutas de las hojas de estilo no cambian.

## Migración a 9.0.0

La versión 9 alinea la versión principal del tema con Ionic Framework 9. No introduce cambios drásticos adicionales, aparte de los que están documentados en las secciones de migración anteriores.

Tanto Ionic 8 como Ionic 9 siguen siendo compatibles. La versión 9 requiere `@ionic/core >=8.8.1 <10`.

## Migración a 3.0.0

### Cambie el nombre de `.header-item-group` a `.item-group-header`.

La clase para un `ion-item-group`, utilizada como encabezado de sección, ha sido renombrada para mantener la coherencia con el elemento al que modifica. Reemplace toda ocurrencia de `.header-item-group` en los plantillas y estilos de la aplicación.

```diff
- <ion-item-group class="header-item-group">
+ <ion-item-group class="item-group-header">
    ...
  </ion-item-group>
```

La clase antigua ya no está estilizada por el tema. Este cambio de nombre también aplica a los marcadores compartidos con `@rdlabo/ionic-theme-md3`.

## Migración a 2.0.0

### Configurar `iosTransitionAnimation`

La versión 2 requiere la transición de navegación de paquetes. Se sigue la transición iOS predeterminada de Ionic, pero sin el comportamiento obsoleto de `animateBackButton()`, que animaba un título grande hacia la etiqueta de la botón de retroceso.

```ts
import { isPlatform } from '@ionic/core'; // or @ionic/angular/standalone, @ionic/react, @ionic/vue
import { iosTransitionAnimation } from '@rdlabo/ionic-theme-ios26';

// Angular
provideIonicAngular({
  // ...
  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
});

// React
setupIonicReact({
  // ...
  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
});

// Vue
createApp(App).use(IonicVue, {
  // ...
  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
});
```

Con esta transición configurada, se puede utilizar `<ion-buttons><ion-back-button></ion-back-button></ion-buttons>` sin los efectos secundarios no deseados causados por la antigua animación.

## Migración a 1.0.0

### Actualizar las rutas de importación de SCSS

Los archivos de origen se movieron a `src/styles` cuando se agregaron archivos de JavaScript al paquete.

```diff
- @import '@rdlabo/ionic-theme-ios26/src/default-variables.scss';
+ @import '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss';
```

Los caminos CSS generados en la carpeta `dist` no han cambiado.

### Renombre `--ios26-color-background-rgb`

```diff
  :root {
-   --ios26-color-background-rgb: 255, 255, 255;
+   --ios26-content-box-shadow-rgb: 255, 255, 255;
  }
```

### Cambie los nombres de las variables de brillo.

Reemplace cada variable `--ion-color-*-brightness-rgb` por `--ion-color-*-brightness` y utilice un valor de color en lugar de una lista de canales RGB.

```diff
  :root {
-   --ion-color-primary-brightness-rgb: 130, 255, 255;
+   --ion-color-primary-brightness: #96feff;
  }
```
