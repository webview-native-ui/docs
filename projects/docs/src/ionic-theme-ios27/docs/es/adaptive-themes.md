---
title: "Temas adaptativos"
sourceRevision: "8d406fd1f0d213624cc2138082aad25e33bfcc8242da812b4ea7509005c5fec9"
---

# Se utiliza temas de iOS 26, iOS 27 y MD3.

Utilice esta configuración opcional cuando desee que las capacidades del navegador seleccionen estilos iOS, o cuando desee utilizar MD3 en modo Material Design. Para obtener un aspecto único para iOS 27, siga la [configuración de temas](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/setup). Estos pasos reemplazan la configuración de hojas de estilo y animaciones en esa guía.

## 1. Instalar los temas.

Instale ambos temas en una aplicación existente de Ionic 8 o 9 (`@ionic/core` 8.8.1 o posterior):

```bash
npm install @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

## 2. Cargar estilos

En tu hoja de estilo Sass global (por ejemplo, `src/styles.scss`), carga los estilos según la capacidad del navegador:

```scss
@use 'sass:meta';

@supports (overflow-anchor: auto) {
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect');
}

@supports (text-wrap: pretty) and (not (overflow-anchor: auto)) {
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect');
}
```

Si la compilación reporta `Can't find stylesheet to import.` para una llamada a `meta.load-css()`, haga que `node_modules` esté disponible para Sass. En Angular, agregue esto en la sección de construcción de la aplicación en `options`, en `angular.json`:

```json
"stylePreprocessorOptions": {
  "includePaths": ["node_modules"]
}
```

Como alternativa, utilice una ruta relativa desde el archivo Sass que contiene `meta.load-css()` hasta el paquete instalado, como `../node_modules/@rdlabo/ionic-theme-ios27/src/styles/default-variables` desde `src/styles.scss`. Ajuste el prefijo `../` según la ubicación de su archivo y realice el mismo cambio en cada import de tema.

### ¿Qué estilos se han seleccionado?

Las verificaciones seleccionan las capacidades del navegador, no las versiones de iOS:

| Capacidad del navegador en el modo `ios` de Ionic               | Resultado:                          |
| ---------------------------------------------------- | ------------------------------- |
| `overflow-anchor: auto`                              | Tema de iOS 27.                   |
| `text-wrap: pretty`, sin `overflow-anchor: auto` | Tema iOS 26.                   |
| Ni una función                                      | Apariencia predeterminada de iOS de Ionic. |

El ejemplo utiliza el modo oscuro basado en clases: también cargue la paleta de colores oscuros de [Ionic](https://ionicframework.com/docs/theming/dark-mode). Para el modo oscuro del sistema o siempre, reemplace ambas importaciones `-dark-class` con la variante correspondiente; consulte [pares de modos oscuros](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/configuration#dark-mode). Los estilos `md-remove-ios-class-effect` evitan que las clases específicas de iOS afecten el modo de diseño Material Design.

## 3. Configurar animaciones

Mantener las animaciones de transición y popover en la página de iOS 27 para ambas generaciones con estilo. Resolver estas opciones antes de que Ionic se inicialice. Para Angular:

```ts
import { isPlatform, provideIonicAngular } from '@ionic/angular/standalone'; // Ionic 8
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';

function loadIOSAnimations() {
  if (typeof CSS === 'undefined') return {};
  if (!CSS.supports('overflow-anchor: auto') && !CSS.supports('text-wrap: pretty')) return {};

  return {
    navAnimation: iosTransitionAnimation,
    popoverEnter: popoverEnterAnimation,
    popoverLeave: popoverLeaveAnimation,
  };
}

provideIonicAngular(isPlatform('ios') ? loadIOSAnimations() : {});
```

Para Ionic 9 Angular, import `isPlatform` y `provideIonicAngular` desde `@ionic/angular`. React y Vue pueden pasar las mismas opciones a `setupIonicReact` o `IonicVue` durante la inicialización. En aplicaciones renderizadas en el servidor, ejecute la selección durante la inicialización del navegador.

El radio de transición de la página está configurado por defecto en `0`. Las aplicaciones nativas pueden actualizarlo después de medir el WebView.

```ts
import { setConfig } from '@rdlabo/ionic-theme-ios27';

setConfig({ radius });
```

## 4. Verifique el tema

Prueba en iOS. Al previsualizar en el escritorio, configure el modo Ionic como `ios` en la configuración de inicialización de tu framework existente (por ejemplo, `mode: 'ios'`).

Utilice esta marcaación para previsualizar el aspecto de la lista agrupada. Para la estructura de la lista que espera el tema, vea [Uso de ion-item-group](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/using-ion-item-group).

```html
<ion-list mode="ios" inset="true">
  <ion-item-group>
    <ion-item><ion-label>Notifications</ion-label></ion-item>
    <ion-item><ion-label>Appearance</ion-label></ion-item>
  </ion-item-group>
</ion-list>
```

## Se utiliza con el tema MD3.

Instale los tres temas para utilizar iOS 27 en las versiones de Safari compatibles. En las versiones anteriores de Safari, se puede recurrir a iOS 26. Además, utilice MD3 siempre que Ionic se ejecute en modo Material Design. Todos los tres temas requieren de `@ionic/core` 8.8.1 o posterior.

```bash
npm install @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-ios27@next @rdlabo/ionic-theme-md3 @erkamyaman/capacitor-foldable@9
```

Mantenga los dos temas para iOS bajo las mismas verificaciones de funcionalidad del navegador utilizadas en el paso 2 anterior, luego cargue MD3 incondicionalmente. El uso de `meta.load-css()` en todo el código también mantiene los estilos de MD3 después de los estilos condicionales de iOS en el CSS generado.

```scss
@use 'sass:meta';

@supports (overflow-anchor: auto) {
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect');
}

@supports (text-wrap: pretty) and (not (overflow-anchor: auto)) {
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect');
}

@include meta.load-css('@rdlabo/ionic-theme-md3/dist/css/default-variables.css');
@include meta.load-css('@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css');
```

Los estilos para iOS se aplican únicamente en el modo `ios` de Ionic, mientras que MD3 se aplica en el modo `md`. La hoja de estilos `md-remove-ios-class-effect` en cada rama de iOS evita que las clases de utilidad exclusivas de iOS se filtren al modo MD. MD3 ya incluye sus estilos para listas interiores, por lo que no se debe cargar la hoja de estilos opcional `md-ion-list-inset` de ningún paquete de iOS en esta configuración.

Carga también la paleta de colores oscuros de Ionic. El ejemplo utiliza el modo oscuro basado en clases; para el modo oscuro del sistema o siempre oscuro, seleccione la variante correspondiente para Ionic y los dos temas de iOS.

Mantenga la transición de iOS 27 para ambas generaciones de temas de iOS y seleccione la transición MD3 en el modo Material Design. Extienda la configuración de la animación de la siguiente manera:

```ts
import { isPlatform, provideIonicAngular } from '@ionic/angular/standalone'; // Ionic 8
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

function loadAnimations() {
  if (!isPlatform('ios')) return { navAnimation: mdTransitionAnimation };
  if (typeof CSS === 'undefined') return {};
  if (!CSS.supports('overflow-anchor: auto') && !CSS.supports('text-wrap: pretty')) return {};

  return {
    navAnimation: iosTransitionAnimation,
    popoverEnter: popoverEnterAnimation,
    popoverLeave: popoverLeaveAnimation,
  };
}

provideIonicAngular(loadAnimations());
```

Para Ionic 9 Angular, import `isPlatform` y `provideIonicAngular` de `@ionic/angular`. React y Vue pueden pasar las mismas opciones devueltas a `setupIonicReact` o `IonicVue`. Si Sass no puede resolver un paquete en `meta.load-css()`, utilice la configuración de `stylePreprocessorOptions.includePaths` o de ruta relativa descrita anteriormente.
