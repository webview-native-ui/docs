---
title: "Migración del tema"
sourceRevision: "f5d6c4096e7e93eb1f351f0d62edce8099964fca021b1eadc11cfb7fb2333cb2"
---

Esta guía abarca las actualizaciones del tema para iOS 27 y su integración con Capacitor. Para Cordova, instale el tema por separado y siga la [guía de configuración de Cordova](cordova.md).

## Opcional: simplifica la configuración.

Los estilos de tema incluido y la `ios27ThemeConfig` son API adicionales que proporcionan conveniencia. Su adopción es opcional, y los caminos CSS individuales y las exportaciones de animaciones siguen estando disponibles. Sigue [setup](setup.md) para una nueva aplicación y [configuration](configuration.md) para las configuraciones individuales.

### Sustituya el grupo de hoja de estilo correspondiente.

Mantenga la política de apariencia actual de la aplicación al elegir una hoja de estilos. Por ejemplo, una aplicación que utiliza el modo oscuro basado en clases puede reemplazar este grupo después del CSS base de Ionic.

```diff
- @import '@ionic/core/css/palettes/dark.class.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/md-remove-ios-class-effect.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27-dark-class.css';
+ @import '@rdlabo/ionic-theme-ios27/styles/class.css';
```

Utilice `styles/system.css` para el modo oscuro del sistema existente y `styles/always.css` para el modo siempre oscuro existente. Mantenga el CSS base de Ionic y las sobreescrituras de la aplicación, con las sobreescrituras de la aplicación siguiendo la hoja de estilos. Las aplicaciones basadas en clases mantienen su interruptor `ion-palette-dark` existente. Reemplace las importaciones correspondientes para evitar cargar una segunda paleta o estilos de tema duplicados. Las aplicaciones con composición de hojas de estilos parciales personalizadas pueden continuar utilizando las [importaciones individuales](configuration.md#compose-individual-stylesheets).

### Sustituir los valores predeterminados de la animación y conservar las opciones de la aplicación.

Sustituya los valores predeterminados de la animación que se configuran manualmente por la configuración proporcionada. Mantenga los ajustes específicos de la aplicación después de la configuración, para que tengan prioridad.

```diff
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

 const ionicConfig = {
-   mode: 'ios' as const,
-   navAnimation: iosTransitionAnimation,
-   popoverEnter: popoverEnterAnimation,
-   popoverLeave: popoverLeaveAnimation,
+   ...ios27ThemeConfig,
   animated: false, // Keep this application's reduced-motion setting.
 };
```

La configuración proporciona el modo iOS en todas las plataformas. Si la aplicación ya seleccionó un modo por plataforma, seleccione la configuración como un todo antes de aplicarla. Esto mantiene los ajustes de diseño Material de Ionic fuera de iOS.

```ts
import { isPlatform } from '@ionic/core';
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...(isPlatform('ios') ? ios27ThemeConfig : { mode: 'md' as const }),
  animated: false, // Optional application preference on both platforms.
};
```

Utilice la función de selección de modo propia de la aplicación, si esta utiliza una política diferente. Al cambiar únicamente `mode` después de distribuir la configuración, se conservarán las propiedades de animación de la configuración. Mantenga el inicializador del framework existente y pasémosle la configuración montada antes de renderizar.

Las animaciones personalizadas y los valores de animación `undefined` explícitos también pueden proporcionarse después del paréntesis. Por ejemplo, esta configuración deja la selección de animación de entrada del popover a Ionic.

```ts
const ionicConfig = {
  ...ios27ThemeConfig,
  popoverEnter: undefined, // Use Ionic's default enter animation.
  // navAnimation: myNavigationAnimation, // Your application's custom transition.
};
```

Al adoptar esta configuración, reemplaza las antiguas asignaciones del tema default por la nueva. Mantén las sobrerrogas de aplicación intencionales después de esto. Las condiciones de capacidades del navegador y la selección de múltiples temas pueden mantenerse como antes. [configuración adaptativa](adaptive-themes.md).

Después de la adopción, verifique los mismos modos y estados de luz/oscuridad que su aplicación soportaba anteriormente. Luego, verifique la navegación y los popovers. El diseño del dispositivo y el inicio de Native UI continúan utilizando sus respectivos modos APIs.

## Actualización desde 2.1.0

Esta sección abarca la misma actualización tanto en las guías del tema como en Native UI; seguir cualquiera de ellas es suficiente. Se deben mantener las importaciones de temas existentes, las hojas de estilo y la configuración de animaciones. Native UI sigue siendo opcional. Si se habilita, se mantienen el llamado existente de `enableNativeUI()`, la selección de control y el tiempo de ejecución de la aplicación-raíz. La migración anterior de separación de paquetes no necesita ser repetida.

### Actualizar dependencias

En aplicaciones que solo se basan en temas, actualice el tema:

```sh
npm install @rdlabo/ionic-theme-ios27@next
```

Para aplicaciones que utilizan la geometría de rieles del dispositivo o Native UI, actualice los tres paquetes, incluyendo Foldable. Estos están versiónados de forma independiente; utilice versiones compatibles de acuerdo con las dependencias entre temas.

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

La importación del resolutor a continuación proporciona valores de diseño sin activar la proyección nativa. Las aplicaciones exclusivamente temáticas que no cuentan con un riel de dispositivos pueden omitir el paso de geometría de dispositivos.

### Actualizar la geometría del dispositivo

Si su aplicación asigna `getBarPlacement()` directamente a `setVerticalBarsLayout({ edge, inset })`, utilice el resolver para incluir el origen de la barra de herramientas desde las regiones reservadas:

```diff
- import { Foldable, type BarPlacement } from '@erkamyaman/capacitor-foldable';
+ import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
 import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

- const applyPlacement = ({ verticalBarEdge, inset }: BarPlacement) =>
-   setVerticalBarsLayout({ edge: verticalBarEdge, inset });
- const listener = await Foldable.addListener('barPlacementChange', applyPlacement);
- applyPlacement(await Foldable.getBarPlacement());
+ const updateLayout = async () => {
+   setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
+ };
+ const listener = await Foldable.addListener('layoutChange', () => void updateLayout());
+ await updateLayout();
```

Sustituya el antiguo escuchador de cambios de disposición en lugar de agregar un segundo camino de actualización. Mantenga `await listener.remove()` en el desmontaje de la aplicación existente. Si ya tiene un controlador `layoutChange`, coloque la llamada al resolver allí. Mantenga la conexión existente entre `foldStateChange` y `applyFoldStateClasses` para la postura; el resolver solo proporciona la geometría de los rieles.

Utilice directamente el diseño de vías reportado, sin necesidad de aplicar filtros basados en `isDeviceFoldable()`, nombre del dispositivo o tamaño de la ventana. Elimine las soluciones temporales que se utilizaban para imitar la geometría del dispositivo. La aplicación intencional de override de CSS sigue siendo compatible. Los valores por defecto se mantienen en el `setVerticalBarsLayout` del tema, no en el resolutor. El valor por defecto de display externo del tema es de 174px; la geometría del dispositivo reportada puede proporcionar la posición de origen del display interno, que es de 124px. Consulte [valores de diseño y comportamiento de fallback](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/vertical-bars-layout#apply-device-layout-values).

### Correcciones en el modal y apariencia de la opción de envío

Las tarjetas y hojas flotantes ahora utilizan límites medidos para evitar la superposición con la vía Duo. Además, Native UI reconoce correctamente las diálogos flotantes que se superponen a la vía. Esto corrige el diseño de los modales y el manejo de los controles nativos; no se requiere ningún cambio en el código de la aplicación. Si agregó CSS específicamente para solucionar este error, puede eliminar esa solución. Se debe mantener el tamaño explícito a pantalla completa cuando sea un requisito del producto. Con `ios-theme-vertical-bars` o `ios-theme-fold-expanded` en `ion-app`, las tarjetas y hojas flotantes dejan al menos 8px en cada lado. Los viewport con una altura mínima de 600px limitan su ancho a 653px; los viewport más cortos utilizan el ancho disponible menos 16px. El espacio libre superior sigue el área segura, con un mínimo de 8px. Los puntos de ruptura de la hoja aún controlan la altura visible. El ajuste del tamaño de la aplicación a través de `--width`, `--max-width` y `--height` sigue siendo compatible. Los valores predeterminados para teléfonos y tabletas no cambian cuando ninguna clase de diseño está activa.

Los botones de envío de Solid Ionic utilizan automáticamente el vidrio nativo y destacado.

```html
<ion-button type="submit" fill="solid">Save</ion-button>
```

El mismo aspecto se aplica a las acciones `.button-submit` existentes con relleno sólido. Esta clase proporciona el estilo, no la submisión de formularios. Los rellenos claros y sin contorno no obtienen énfasis en la submisión. Las declaraciones explícitas de `data-native-ui="button-submit"` siguen siendo compatibles.

Los controles nativos mantienen la propiedad durante la navegación, las animaciones de modal y el intercambio de imágenes. La imagen que se muestra en WebView sigue siendo la presentación de la proyección nativa, no un retorno al botón web original. Revisar y eliminar soluciones temporales específicas para transiciones que obligan a esos controles a volver al web. Mantener las opciones de exclusión intencionales y el manejo de controles no compatibles o fallos nativos; no se necesitan flags de animación adicionales ni una segunda ejecución.

Verifique ambos bordes de la vía, la desaparición de la vía, la plegación/rotación, la presentación en tarjeta/hoja/full-screen, y las acciones de envío sólido. También verifique los fallos ordinarios en iPhone y en el navegador.

## Separación de paquetes Native UI

Se sigue soportando los estilos de tema y las importaciones de la API de tema normal. Si anteriormente utilizabas controles nativos a través de este paquete, las entradas `/native` y `/vertical-bars` han sido eliminadas.

| Importación anterior                           | Sustitución                                 |
| ----------------------------------------- | ------------------------------------------- |
| `@rdlabo/ionic-theme-ios27/native`        | `@webview-native-ui/capacitor-plugin`               |
| `@rdlabo/ionic-theme-ios27/vertical-bars` | `@webview-native-ui/capacitor-plugin/vertical-bars` |

Añada el paquete nativo como una dependencia de aplicación directa, actualice las importaciones, reconstruya los activos web y ejecute `npx cap sync ios`. Siga la [guía de migración de UI nativa](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/migration) para las configuraciones de inicio de 1.2.1 y los cambios en el proyecto nativo. Las aplicaciones solo de tema no necesitan configuración de inicio nativa ni de plugins.

## Diseño del dispositivo en 2.0

Instale Foldable junto con el tema como parte de la configuración estándar:

```sh
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

Sustituye la disposición del dispositivo anterior, APIs, por las suscripciones Foldable:

| API anterior                         | Sustitución                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| `DeviceLayout`, `HingeStatus`        | `BarPlacement`, `FoldState` y `HingeStatus` de `@erkamyaman/capacitor-foldable` |
| `getDeviceLayout()`                  | `Foldable.getBarPlacement()` y `Foldable.getFoldState()`                          |
| `deviceLayoutChange`                 | Escuchadores para `barPlacementChange` y `foldStateChange`                                |
| Inicio/parada del monitoreo de la disposición del dispositivo  | Suscribirse con `addListener()`; eliminar cada listener en el teardown.                    |
| One-shot WebView corner-radius se lee como | Native UI’s `getWebViewMetrics()`                                                   |

Aplique la posición con `setVerticalBarsLayout` y la postura con `applyFoldStateClasses`, ambas importadas desde el tema. Lea el estado inicial, así como suscríbese a los cambios. Consulte [diseño del dispositivo y paneles divididos](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/vertical-bars-layout#read-the-device-layout) y [proyección en rieles](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/vertical-bars#use-with-capacitor-foldable) para la configuración actual. La instalación de los paquetes por sí sola no suscribe a los eventos del dispositivo ni activa la proyección.

## Desde el tema iOS 26

Para una aplicación que utiliza `@rdlabo/ionic-theme-ios26`, la migración recomendada mantiene ese paquete y añade `@rdlabo/ionic-theme-ios27`. La [configuración de temas adaptativos](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/adaptive-themes) selecciona los estilos iOS 27 o iOS 26 según las capacidades del navegador, y deja el aspecto predeterminado de iOS de Ionic en los navegadores más antiguos.

### 1. Agregue el nuevo paquete.

Mantenga el paquete iOS 26 y agregue iOS 27. El nuevo tema requiere `@ionic/core` 8.8.1 o posterior (Ionic 8 o 9).

```bash
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

### 2. Hacer que los estilos sean adaptables.

Reemplaza las importaciones incondicionales de iOS 26 en tu hoja de estilo Sass global por dos ramas mutuamente excluyentes. Este ejemplo utiliza el modo oscuro basado en clases:

```diff
+ @use 'sass:meta';
+
- @use '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect.scss';
+ @supports (overflow-anchor: auto) {
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/default-variables');
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27');
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class');
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect');
+ }
+
+ @supports (text-wrap: pretty) and (not (overflow-anchor: auto)) {
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/default-variables');
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26');
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class');
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect');
+ }
```

Mantén la paleta de colores oscuros de Ionic. En el modo sistema o siempre oscuro, reemplaza ambas importaciones de `-dark-class` por la variante correspondiente. Si utilizas `md-ion-list-inset`, carga la hoja de estilo del paquete correspondiente dentro de cada rama. Los navegadores que no tengan ninguna de estas características conservarán el estilo predeterminado de Ionic.

### 3. Cambie las animaciones.

Sustituir la importación de animaciones para iOS 26 y gestionar las animaciones para iOS 27 en las mismas características del navegador. Resolver las opciones antes de que Ionic se inicialice.

```diff
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
+ import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
+
+ function loadIOSAnimations() {
+  if (typeof CSS === 'undefined') return {};
+  if (!CSS.supports('overflow-anchor: auto') && !CSS.supports('text-wrap: pretty')) return {};
+
+  return {
+    navAnimation: iosTransitionAnimation,
+    popoverEnter: popoverEnterAnimation,
+    popoverLeave: popoverLeaveAnimation,
+  };
+ }

  provideIonicAngular({
-  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
-  popoverEnter: isPlatform('ios') ? popoverEnterAnimation : undefined,
-  popoverLeave: isPlatform('ios') ? popoverLeaveAnimation : undefined,
+  ...(isPlatform('ios') ? loadIOSAnimations() : {}),
  });
```

Las animaciones de transición y popover en iOS 27 sirven tanto a las generaciones con estilos diferentes. Los navegadores más antiguos mantienen los ajustes predeterminados de Ionic. El ejemplo utiliza Angular; se pueden pasar las mismas opciones a `setupIonicReact` de React o a `IonicVue` de Vue.

### 4. Actualizar las personalizaciones

Cambia los nombres de las variables de tema y las clases de exclusión utilizadas por tu aplicación. Por ejemplo:

```diff
  ion-content {
-  --ios26-content-box-shadow-rgb: 0, 0, 0;
+  --ios-theme-content-box-shadow-rgb: 0, 0, 0;
  }

- <ion-button class="ios26-disabled">Standard Ionic button</ion-button>
+ <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

Los nombres antiguos siguen siendo alternativas obsoletas. Compruebe las pantallas resultantes en modos claro y oscuro en los navegadores que admite.

### Solo para iOS 27

Para cambiar completamente a iOS 27, elimine el paquete de iOS 26 y reemplace su hoja de estilo y las importaciones de animaciones. Los cambios en la hoja de estilo son:

```diff
- @use '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/default-variables.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect.scss';
```

Cambie la importación de animaciones de `@rdlabo/ionic-theme-ios26` a `@rdlabo/ionic-theme-ios27`; la configuración existente `isPlatform('ios')` puede permanecer. Consulte la [configuración de iOS 27](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/setup). Las importaciones incondicionales aplicarán los nuevos estilos en todos los navegadores que utilizan el modo iOS de Ionic.

## Nomenclatura de iOS 27

Para la rama iOS 27 o una app exclusivamente para iOS 27, utilice `@rdlabo/ionic-theme-ios27`. Sus hojas de estilo son `ionic-theme-ios27.scss` o `ionic-theme-ios27.css`, incluyendo las variantes `-dark-always`, `-dark-system` y `-dark-class`. Mantenga los nombres de las hojas de estilo de iOS 26 en la rama iOS 26 de una configuración adaptativa.

| Personalización       | Nombre actual                                                      | Comportamiento heredado                                                                                   |
| ------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Variables CSS       | `--ios-theme-*`, por ejemplo `--ios-theme-content-box-shadow-rgb` | Los nombres correspondientes a `--ios26-*` siguen siendo alternativas obsoletas. Los nombres actuales son los que se utilizan cuando ambos valores se establecen. |
| Clase de exclusión del tema | `ios-theme-disabled`                                              | `ios26-disabled` sigue siendo un alias obsoleto; migre los marcadores existentes cuando sea conveniente.             |

Utilice los nombres independientes de la versión para las nuevas personalizaciones.

Consulte [Marcas y etiquetas especiales](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/special-markup) y [Variables predeterminadas](../src/styles/default-variables.scss) para conocer los nombres actuales.

Las notas de migración anteriores se conservan en la [guía de migración a iOS 26](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/migration).

## Apariencia del botón de envío

Los botones de envío ahora utilizan el valor de contraste estándar de cada color de Ionic y un tratamiento de borde direccional para iOS 27. Se eliminan las variables de brillo específicas del tema.

```diff
  :root {
-  --ion-color-primary-brightness-rgb: 130, 255, 255;
-  --ion-color-primary-brightness: #96feff;
  }
```
