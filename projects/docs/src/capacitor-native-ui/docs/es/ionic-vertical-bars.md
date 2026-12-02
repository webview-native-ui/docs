---
title: "Vertical Bars con tu tema actual"
sourceRevision: "a78f4dce1cc8cc638774950705a44709448b1dcda34f1da684f1105cf6a628d2"
---

Vertical Bars forma parte de la configuración predeterminada Native UI. Utilice esta guía para mantener el tema web existente de su aplicación, en lugar de adoptar el preestablecido de tema iOS 27. Elija la configuración adecuada para los componentes de su aplicación, independientemente de si utiliza Angular, React, Vue o otro framework.

Lea [cómo funciona la proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works) para entender la relación entre el DOM original, los controles proyectados y las acciones realizadas. Luego, elija su configuración a continuación.

## Elige tu configuración

| Tu app                                                                       | Comience aquí.                                                                                                                                                                                                                                                  | Lo que añadas                                                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Componentes Ionic con tu propio tema, los estilos predeterminados de Ionic o otro tema. | [Configuración de Ionic a continuación](#try-it-in-your-existing-ionic-app)                                                                                                                                                                                                     | Colocación del dispositivo Foldable, riel independiente CSS y adaptador Ionic Native UI. Mantén tu tema existente. |
| Sin componentes Ionic (HTML simple, React, Vue, Angular, etc.).                    | [Configuración HTML](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent), entonces es [Configuración de riel de dispositivo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#device-placement-for-vertical-bars) | `@webview-native-ui/capacitor-plugin/core` y Foldable. Tu app proporciona el diseño de tipo “rail”; no se utiliza un paquete de tema.     |
| Ya estoy utilizando el tema iOS 27 y el Native UI.                                   | [Colocación de dispositivos conectados](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#use-with-capacitor-foldable)                                                                                                                       | Reutilice su entorno de ejecución existente. No inicie otro.                                                    |

**Sin Ionic, siga la guía HTML en lugar de los pasos a continuación.** No es necesario utilizar `@rdlabo/ionic-theme-ios27`, `vertical-bars.css`, `ion-app` ni las animaciones de navegación de Ionic. Los botones HTML y los botones de retroceso marcados de forma explícita son compatibles; las pestañas HTML arbitrarias no se convierten automáticamente. Una vista previa en el navegador requiere un `webHost` con estilo de aplicación; la presentación nativa también requiere hardware y software iOS compatibles.

El resto de esta página está dedicado a **aplicaciones Ionic**. Se admiten tanto los modos `ios` como `md` de Ionic. Las pestañas y las acciones de la barra de herramientas compatibles se mueven a un lado; el contenido y los controles horizontales mantienen su aspecto actual.

El soporte para iPhone Duo y Vertical Bars es estable, a partir de la versión 2.0.0.

## Inténtelo en su aplicación Ionic existente.

### 1. Instalar y cargar la hoja de estilo independiente.

Comienza con tu aplicación Ionic existente (Ionic `>=9 <10`, Capacitor 9). Las instalaciones Foldable existentes deben cumplir con el [requisito de la API de dispositivos](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#use-with-capacitor-foldable): versión 9.x. Instala Native UI, el paquete de estilos de diseño y el complemento necesario para el estado del dispositivo.

```bash
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

Mantenga sus importaciones de temas existentes. Añándele a su archivo Sass global:

```scss
@use '@rdlabo/ionic-theme-ios27/dist/css/vertical-bars.css';
```

No es necesario utilizar las hojas de estilo completas para iOS 27. Se recomienda mantener esta hoja de estilo en lugar de la `ionic-tabs.css` de Foldable; cargar ambas al mismo tiempo causaría que las mismas pestañas se repositionen.

Adoptamos [Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable) como la herramienta estándar para la integración de dispositivos, ya que permite controlar la ubicación, la postura y los cambios en estas características, dejando las decisiones de diseño en manos de tu aplicación. Para resolver los problemas relacionados con los dispositivos, utiliza `resolveVerticalBarsLayout(Foldable)` y pasa el valor de borde, inserción y origen de la barra de herramientas devuelto al ayudante de diseño del tema. Las comprobaciones de la interfaz nativa verifican la disponibilidad de los rieles nativos de forma independiente.

### 2. Conectar tu animación de navegación

Configure `navAnimation` antes de que Ionic inicialice. Al iniciar el tiempo de ejecución de Rail, esta opción no se registra. El adaptador prepara controles nativos y coordina el progreso y cancelación de la navegación, manteniendo la animación de la página existente.

#### Mantener la animación predeterminada de Ionic

Si no has configurado `navAnimation`, utiliza los constructores estándar de Ionic. Selecciona el constructor basado en el `mode` de transición de Ionic, de modo que tanto `ios` como `md` mantengan su animación habitual.

```ts
import { iosTransitionAnimation, mdTransitionAnimation, type AnimationBuilder } from '@ionic/core';
import { withNativeUITransition } from '@rdlabo/ionic-theme-ios27';

const defaultTransition: AnimationBuilder = (baseEl, opts) =>
  (opts.mode === 'ios' ? iosTransitionAnimation : mdTransitionAnimation)(baseEl, opts);

const ionicConfig = {
  navAnimation: withNativeUITransition(defaultTransition),
};
```

Combine esta opción con su configuración Ionic existente antes de la inicialización: dele el valor a las opciones del plugin de Angular `provideIonicAngular()`, del React `setupIonicReact()`, o del Vue `IonicVue`. Mantenga las importaciones de la hoja de estilo del tema existente. No se requiere que la hoja de estilo del tema para iOS 27 esté incluida.

#### Uso de la animación iOS del tema

Si ya está utilizando la transición de iOS 27, mantenga esta configuración. Incluye el adaptador nativo y excluye el efecto del botón hacia atrás en los diseños verticales; no se necesita ningún otro envoltorio adicional. La importación de este punto de entrada JavaScript no carga las hojas de estilo del tema.

```ts
import { iosTransitionAnimation } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  navAnimation: iosTransitionAnimation,
};
```

Aplique esta opción a su configuración existente en modo iOS y mantenga su configuración MD.

#### Mantén tu animación personalizada

Si su aplicación utiliza otro constructor para `navAnimation`, enciérrelo en:

```ts
import type { AnimationBuilder } from '@ionic/core';
import { withNativeUITransition } from '@rdlabo/ionic-theme-ios27';

// Pass the animation builder your app already uses.
const configureNavigation = (existingTransition: AnimationBuilder) => ({
  navAnimation: withNativeUITransition(existingTransition),
});
```

El adaptador devuelve la `Animation` original, preservando sus efectos, duración y tipo de animación. Úselo únicamente para la navegación, no para animaciones en modal o popover. El constructor debe devolver una nueva `Animation` para cada navegación; Ionic la destruye después de la transición. Mantenga los eventos del ciclo de vida para el registro de control y las transiciones sin animación.

El adaptador conserva los objetivos de animación del constructor, incluyendo cualquier efecto de botón hacia atrás horizontal. Si necesita la transición de iOS 27 sin ese efecto en diseños verticales, utilice `iosTransitionAnimation` de `@rdlabo/ionic-theme-ios27` como su `navAnimation`. Ya incluye el adaptador, por lo que no es necesario un envoltorio adicional.

### 3. Conectar la ubicación del dispositivo y iniciar los controles.

Utilice [la configuración de inicio de la aplicación y el diseño del dispositivo](device-layout.md) para iniciar el `enableNativeUI()` de forma predeterminada y conectar el diseño inicial de Foldable y los eventos `layoutChange`. Aplique la hoja de estilos y las animaciones de Ionic de los pasos 1 y 2 como configuración de tema para esta aplicación.

Inicie Native UI una vez después de que se renderice la app shell. Pasar el diseño del dispositivo al tema; Native UI se encarga de la proyección. Un borde nulo restaura el diseño normal.

### Tiempo de programación para el diseño inicial

Ejecute el paso 3 desde el inicio de su aplicación tan pronto como `ion-app` se monte; no espere las solicitudes de datos de una página ruteada. `setVerticalBarsLayout()` requiere que ese elemento exista y no guarda la posición proporcionada antes de la montaje. Conecte la generación de informes de dispositivos en el shell de la aplicación, como se muestra en [inicio de la aplicación y diseño de dispositivos](device-layout.md).

La inicialización nativa, la colocación del dispositivo y la renderización del control son asincrónicas. La resolución de `enableNativeUI()` te proporciona el manejo en tiempo de ejecución, pero no garantiza que los controles hayan sido ya proyectados. Comenzar de inmediato evita esperas adicionales por parte de la aplicación, pero el diseño web inicial puede seguir siendo visible antes de que se produzca el proyección nativa.

### 4. Construir, sincronizar y ejecutar en iOS

Construye los recursos web de tu aplicación, luego sincroniza el proyecto nativo:

```sh
npx cap sync ios
```

Construya con Xcode 26 o una versión más reciente y ejecute en un simulador o dispositivo iOS 26 o superior, incluyendo un iPhone común. Mantenga su integración existente con SPM o CocoaPods; consulte [Configuración de la interfaz de usuario nativa](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup#4-build-sync-and-run). Asegúrese de que los controles compatibles utilicen la presentación nativa, mientras que los gestores de contenido y la navegación sigan funcionando. Si un dispositivo reporta un borde nulo, debe mantener el diseño normal: esta es una integración completa, no un problema con los rieles. Solo si está probando los rieles nativos, utilice hardware compatible, como el iPhone Duo con iOS 27.1 o superior, y un binario vinculado con el SDK iOS 27.1 o superior. Una vista previa de espaciado en el navegador no demuestra el soporte para rieles nativos.

**Lo que debería ver cuando el dispositivo reporta un error:** La barra de pestañas existente y las acciones de la barra de herramientas que son compatibles se mueven a un lado. El contenido mantiene su tema y conserva el espacio interno medido. Los rieles iOS compatibles utilizan SwiftUI; los formatos de presentación nativos no disponibles conservan el riel web. Los dispositivos que reportan un borde nulo mantienen su diseño normal. Utilice… [Previsualización en el navegador opcional](#optional-browser-preview) Para simular un ferrocarril sin un informe del dispositivo.

Mantén tus controladores de clics, rutas y asociaciones de formularios existentes. Por defecto, las acciones requieren un `ion-icon` o SVG con `slot="icon-only"` en una barra de herramientas fija. Todos los estilos de relleno (`default`, `clear`, `solid`, `outline`) siguen esta regla, incluyendo los botones de envío. Otras acciones permanecen horizontales. Utiliza `.ios-theme-horizontal-only` en un grupo de `ion-buttons` o en `ion-button` individuales para mantener una acción horizontal.

### Opcional: seleccionar el aspecto de botón nativo.

Consulte [Configurar el aspecto del botón](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#choose-button-appearance) para obtener información sobre las configuraciones de aspecto y las modificaciones locales.

Con la proyección `system` predeterminada, SwiftUI proporciona el fondo de vidrio. Establece el `color` de Ionic del botón para darle un tono a su icono. Para utilizar también el relleno del tema, actualiza la llamada de inicio existente:

```ts
const shell = await enableNativeUI({
  ionic: { verticalBars: { buttonProjection: 'source', buttonDefaultFill: 'solid' } },
});
```

El estilo `solid` es el predeterminado para los botones normales de Ionic. Sin embargo, los botones dentro de `ion-buttons` siguen teniendo un fondo claro por defecto. Para que muestren un fondo definido, se debe establecer `fill="solid"` de forma explícita. Para casos excepcionales, utilice las [configuraciones de proyección locales](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#override-individual-buttons-or-groups). Estas configuraciones afectan únicamente a los botones verticales nativos; los clones web mantienen su apariencia original.

### Si la vía no aparece

| Lo que ves                                | Qué verificar                                                                                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Diseño ordinario                             | Compruebe el borde reportado de Foldable. Un borde nulo mantiene intencionalmente un diseño normal.                                                                                                |
| Se informó sobre el borde, pero no hay espacio lateral.           | Carga `vertical-bars.css` y aplica el diseño inicial y los eventos `layoutChange` después de que `ion-app` se monta.                                                                         |
| Aparece un espacio, pero los controles siguen siendo horizontales. | Inicie la ejecución una vez. Utilice las pestañas existentes o las acciones compatibles con `slot="icon-only"` en una barra de herramientas de cabecera/pie fija.                                                             |
| Una acción permanece horizontal.                 | Compruebe su posición en la bandeja de iconos, se ha arreglado su ubicación y las exclusiones. Ver [Requisitos de control](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#toolbar-actions). |

## Previsualización opcional en el navegador

Para pruebas de diseño local sin un dispositivo de informe, omita temporalmente la suscripción Foldable en el paso 3 y aplique una colocación simulada después de que `ion-app` se monte:

```ts
setVerticalBarsLayout({ edge: 'trailing', inset: 80 });
```

Mantén la misma hoja de estilo y el único tiempo de ejecución Native UI. Utiliza `leading` para previsualizar el otro borde lógico, o `null` para restaurar el diseño normal. El ayudante gestiona `ios-theme-vertical-bars` y su variante con posición física a la izquierda; las clases manuales no forman parte de la configuración del dispositivo. Ver [Clases de diseño](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#reserve-the-vertical-rail) Para vistas previas solo en CSS.

Las pestañas de Web Rail muestran iconos y etiquetas al presionar y arrastrar. Las vistas previas del navegador verifican el diseño y las acciones de la página web, pero no la apariencia nativa de SwiftUI. Restaure la suscripción Foldable para la construcción del dispositivo.

## Utilice la postura de hinge sin proyectar los controles.

Si su tema existente solo necesita un panel dividido orientado a la postura o un cambio de diseño, no inicie una ejecución de proyección ni agregue `.ios-theme-vertical-bars`. Transmita los resultados de `Foldable.getFoldState()` y los eventos `foldStateChange` a `applyFoldStateClasses(root, fold)`, y elimine el listener cuando termine. No hay una llamada separada para monitorear el inicio o finalización.

Consulte [Lea el diseño del dispositivo](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#read-the-device-layout) para obtener información sobre el ejemplo de suscripción, los valores nulos y el ciclo de vida del monitoreo. Consulte también [Cómo adaptar el panel dividido](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#adapt-the-split-pane) para conocer las reglas de ancho de opción y el estado de semiabierto.

## Reglas de diseño compartido y API

El manejo de áreas seguras, superposiciones, orientación del texto en los lados derecho y izquierdo, elegibilidad para control, simulación web y la API de manejo están documentados en [Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars). Lea esa referencia cuando necesite personalizar esta configuración; no es un paso adicional de instalación.

## Resolución del diseño del dispositivo

El Paso 3 ya conecta al resolver; no agregue otra suscripción de dispositivo aquí. Mantenga esa conexión en un servicio o módulo de integración propio de la aplicación, inicializado después de que `ion-app` se monte. Las páginas enrutadas mantienen su formato de marcado original y los controladores de negocio.

Foldable reporta la geometría del dispositivo. `resolveVerticalBarsLayout` es un adaptador que no utiliza SDK; devuelve los valores `edge`, `inset` y `toolbarTop`. No inicia el proceso Native UI, no suscribe a eventos ni escribe datos CSS. El valor `setVerticalBarsLayout` del tema se encarga del diseño web y de los valores por defecto. El valor Native UI se encarga de la proyección y verifica la disponibilidad nativa de manera independiente. `layoutChange` cubre los cambios en la visualización que dejan los bordes y los inserciones sin cambiar. Suscribirse es necesario antes de la lectura inicial, y se debe eliminar el listener durante el desmontaje de la aplicación.

Las lecturas que faltan o fallan permanecen indefinidas, por lo que el tema aplicado conserva sus valores predeterminados. Los marcos y inserciones del proveedor utilizan píxeles CSS de la ventana de visualización del navegador. Los puntos de Foldable coinciden con la ventana de visualización habitual de dispositivo-width e initial-scale=1; otras escalas requieren un proveedor normalizado. El `dir` más cercano en `ion-app` o sus antepasados determina el lado físico del riel, que coincide con el tema.
