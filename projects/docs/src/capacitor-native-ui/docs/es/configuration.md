---
title: "Configuración"
sourceRevision: "67855a4a575832e35aa2824ae7bc41d08dce5eb4e979aa8f9fb1eec95941cb1f"
---

# Configurar Native UI

Para la instalación, utilice el mínimo [Configuración estándar](setup.md)`enableNativeUI()` incluye, por defecto, controles ordinarios y Vertical Bars. Esta página es una referencia de configuraciones; no copie sus opciones expandidas como parte del código de instalación. Comience por… [Cómo funciona la proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works), entonces [Configuración de Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup) o [Configuración HTML](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent) Para la instalación.

Llame a `enableNativeUI()` una vez después de que el DOM de su aplicación se haya montado. Los controles HTML marcados explícitamente por Ionic comparten los renderizadores estándar de Swift. El tema es opcional; el diseño web, las áreas seguras y el espaciado pertenecen a su aplicación o al tema.

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const shell = await enableNativeUI();
```

Sin Ionic, importa la misma API desde `@webview-native-ui/capacitor-plugin/core`. Ese archivo no carga la integración opcional de popover de Ionic. Consulte [HTML simple](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent).

## Comportamiento de la plataforma

| Características                                 | iOS compatibles                             | Android               | Navegador / iOS antiguo   |
| --------------------------------------- | ----------------------------------------- | --------------------- | --------------------- |
| Controles automáticos de Ionic (`ionic.auto`) | Nativo                                    | Controles web originales | Controles web originales |
| Botones de elementos explícitos                | Nativo                                    | Controles web originales | Controles web originales |
| Extensión de elementos                      | SwiftUI                                   | Kotlin / Compose      | Contenido web original  |
| Vertical Bars                           | Nativo cuando está disponible; de lo contrario, Web Rail. | Web rail              | Web rail              |
| Extenciones de `tab-accessory`              | Soportado solo como anfitrión de pestañas en iOS.               | Contenido web original  | Contenido web original  |

Web Rails requiere el diseño de Ionic o un `webHost` HTML propio de la aplicación. Las configuraciones nunca crean una capacidad del dispositivo.

Para el comportamiento de luz/oscuridad derivado de HTML, consulte [Apariencia de luz y oscuridad](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance). La apariencia se configura en CSS web, no a través de una opción de inicio.

## Todas las configuraciones

`controls` selecciona los valores predeterminados de selección y agrupación. `verticalBars` configura el marco. `ionic` configura el aspecto y la apariencia de Ionic. Los campos omitidos tienen valor predeterminado como `true` en `controls`, incluyendo objetos parciales.

```ts
const shell = await enableNativeUI({
  root: document.body,
  controls: {
    buttonGroup: true,
    button: true,
    backButton: true,
    tabs: true,
    segment: true,
    fab: true,
  },
  verticalBars: {
    enabled: true,
    // Optional: placement: { edge: 'trailing', webHost: appOwnedHost },
  },
  extensions: [],
  ionic: {
    auto: true,
    verticalBars: {
      buttonProjection: 'system',
      buttonDefaultFill: 'glass',
      popover: false,
    },
  },
  debug: false,
});
```

### Valores por defecto de selección

Cada control acepta `ControlProjection`. `controls` en sí mismo acepta los mismos valores que una abreviatura para los seis campos.

| Valor              | Colocación ordinaria | Colocación de la viga vertical |
| ------------------ | ------------------ | ----------------------- |
| `true` (predeterminado)   | Seleccionado           | Seleccionado                |
| `false`            | No seleccionado       | No seleccionado            |
| `'horizontalOnly'` | Seleccionado           | No seleccionado            |
| `'verticalOnly'`   | No seleccionado       | Seleccionado                |

Los términos “horizontal” y “vertical” describen la **ubicación de los controles**, no la orientación de la pantalla ni el modelo del dispositivo. Estos valores por defecto no cambian la ubicación de un control, no proporcionan funcionalidades que no están disponibles en el dispositivo, ni hacen que los marcadores no compatibles sean válidos.

| Control       | Responsabilidad                                                                   |
| ------------- | -------------------------------------------------------------------------------- |
| `buttonGroup` | Acciones ya seleccionadas cuando el grupo cumple con los requisitos. Nunca selecciona hijos. |
| `button`      | Seleccionar botones ordinarios y botones de menú de Ionic.                                  |
| `backButton`  | Seleccione la navegación hacia atrás, independientemente de su grupo padre.                       |
| `tabs`        | Seleccionar las pestañas y sus presentaciones de búsqueda registradas.                            |
| `segment`     | Seleccionar segmentos compatibles.                                                       |
| `fab`         | Seleccionar botones de acción flotantes compatibles.                                        |

Local `data-horizontal-bars="true|false"` y `data-vertical-bars="true|false"` override the matching selection default. On `ion-buttons` they control grouping only. Explicit `data-native-ui` sources are independent of these defaults. Structural exclusions and rail availability still apply. See [Selección y agrupación de barras de herramientas](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#toolbar-selection-and-grouping).

### Correspondencia de botones en la barra de herramientas

Los botones de la barra de herramientas nativos reciben identidades de presentación automáticamente. Los botones ordinarios se corresponden en su barra de herramientas, slot lógico y orden entre los botones proyectados. Los botones de menú y retroceso, en posición principal, se corresponden tanto en barras horizontales como verticales. Cambiar el eje de diseño preserva las identidades de presentación y el orden de los grupos. Cada superficie tiene sus propias posiciones secundarias, por lo que agregar o eliminar botones dentro de un grupo no cambia las identidades de las superficies posteriores o de sus botones. Las etiquetas y los controladores de clic pueden cambiar sin necesidad de un atributo ID. Las barras de herramientas de encabezado y pie de página son ámbitos separados.

Opcionalmente, establezca `data-transition-id` en un botón individual cuando debe seguir una acción específica a través de un reordenamiento dentro de su superficie correspondiente:

```html
<!-- Source page -->
<ion-button data-transition-id="edit">Edit</ion-button>
<!-- Destination page -->
<ion-button data-transition-id="edit">Done</ion-button>
```

Una clave explícita anula la posición automática en la barra de herramientas correspondiente. No cambia el `id` HTML, el enrutamiento ni la entrega por clic. Mantén el controlador original en el botón de la fuente de cada página. Los valores en blanco utilizan una correspondencia automática; las claves explícitas duplicadas dentro de una barra de herramientas se tratan como fuentes separadas y sin coincidencia. Añade el atributo a cada botón, incluyendo a los hijos de un grupo `ion-buttons`. Las claves hijas coinciden dentro de una superficie correspondiente; no cambian la acción entre diferentes grupos. Para preservar un grupo completo mediante un reordenamiento, también asigna una clave de superficie al elemento `ion-buttons` del grupo. La clave del grupo identifica el fondo compartido, y las claves hijas identifican sus botones, incluso cuando solo queda un hijo.

Estas identidades controlan la barra de herramientas Vertical Bars de SwiftUI. Con el adaptador de animación de navegación del tema, las superficies horizontales fijas de la barra de herramientas permanecen nativas y siguen el progreso de la animación de la página Ionic, incluyendo una inversión interactiva. La geometría y el contenido cambian durante la reproducción; la propiedad de las acciones cambia solo después de que se realice la navegación. Una desactivación del deslizamiento restaura la barra de herramientas original. Las acciones de la barra de herramientas horizontal que se mantienen se ignoran hasta que se finaliza la navegación y la actualización del destino.

Los controles salientes sin las identidades superficiales correspondientes siguen siendo nativos y desaparecen en su lugar con el progreso de la página; la cancelación invierte el desfase. Esta animación de opacidad no reproduce el efecto de desenfoque de la barra de navegación del sistema. Los nuevos controles de destino se preparan de forma nativa antes de la reproducción y crecen en su lugar, manteniendo la misma vista nativa cuando se completa la navegación. Los botones y grupos individuales utilizan las mismas posiciones numeradas dentro de cada ranura de la barra de herramientas, contando desde el borde externo lógico: comienzan desde el inicio de la línea y terminan desde el final de la línea. LTR esto significa comenzar por la izquierda y terminar por la derecha; RTL Un grupo en la posición final 0 puede convertirse en un solo botón en la posición final 0; cambiar su cuenta de hijos o relleno no rompe la correspondencia ni renumera la siguiente superficie. El fondo se redimensiona mientras los botones añadidos o eliminados crecen o se encogen. `data-transition-id` en una superficie anula su identidad posicional. Mover el contenido de la página, suspensión explícita del tiempo de ejecución, controles no soportados, rechazo nativo y sobreponerse también utilizan presentación web. Ionic botones claros dentro `ion-buttons` compartir una superficie de vidrio, incluidos los botones que se omiten `fill` resuelve despejar.

Las actualizaciones de progreso utilizan una capacidad opcional reconocida por el plugin nativo. Los binarios nativos más antiguos que no reconocen esta capacidad no reciben el nuevo método de puente: las superficies de la barra de herramientas que se envían, incluidas las que no coinciden, permanecen visibles hasta el momento de la transferencia de finalización. Los adaptadores de transición más antiguos mantienen su comportamiento actual. Actualizar tanto el tema como el plugin nativo permite la sincronización del progreso.

Vertical Bars reflejan la jerarquía de la página web en un formato SwiftUI `NavigationStack`, para utilizar sus animaciones estándar de barra de herramientas push/pop. El enrutamiento web y cada botón de origen aún determinan la navegación y las acciones; la pila nativa no introduce otro historial de navegación. La navegación cancelada restaura el camino anterior, y las páginas de tabulación y modal conservan su propio árbol genealógico. Durante un deslizamiento interactivo, Vertical Bars mantiene la barra de herramientas de origen mientras el dedo permanece presionado, lo que coincide con el comportamiento nativo de la barra de herramientas vertical. Un deslizamiento cancelado deja la situación inalterada. Cuando el dedo se levanta y el gesto se ejecuta, la transición de la barra de herramientas estándar comienza junto con la página web que se ajusta al lugar correspondiente. Las fuentes de la barra de herramientas web proyectadas permanecen ocultas y la entrada nativa se suspende hasta que el deslizamiento se estabilice. Las baras de herramientas horizontales, en cambio, siguen el progreso de la animación de la página, fotograma a fotograma. Las identidades posicionales automáticas requieren una correspondencia por posición; por lo tanto, utilice una clave explícita cuando una acción deba seguir un reordenamiento.

### Otras configuraciones

| Configuración                                | Predeterminado         | Significado                                                                                                                                                     |
| -------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`                                 | `document.body` | Subárbol de fuente conectado. Los controles fuera de él no se proyectan.                                                                                            |
| `verticalBars.enabled`                 | `true`          | Permite la proyección de raíles cuando esté disponible.                                                                                                                       |
| `verticalBars.placement`               | omitido         | Optional `{ edge: 'leading' \| 'trailing', webHost?: HTMLElement }`. Edge is a preference, not a capability declaration.                                    |
| `extensions`                           | `[]`            | **Experimental.** Extensión SwiftUI / Compose específicas para la aplicación. Independientes de `controls` y `ionic.auto`; la aplicación decide cuándo su lector devuelve contenido.   |
| `ionic.auto`                           | `true`          | Habilitar el descubrimiento automático de Ionic. `false` deshabilita esta función, incluyendo las opciones de diseño local. Las fuentes y extensiones explícitas de `data-native-ui` permanecen independientes. |
| `ionic.verticalBars.buttonProjection`  | `'system'`      | `'system'` utiliza el estilo nativo; `'source'` proyectos soportan el estilo Ionic. Las override de apariencia local tienen prioridad.                                    |
| `ionic.verticalBars.buttonDefaultFill` | `'glass'`       | `'glass'` o `'solid'` para botones independientes de Ionic en estilo fuente, sin relleno explícito. Los rellenos explícitos y el relleno predeterminado en los grupos tienen prioridad. |
| `ionic.verticalBars.popover`           | `false`         | Optar por los popovers de Ionic anclados a botones de barra nativos. Requiere la entrada de Ionic y sus pares opcionales.                                                   |
| `debug`                                | `false`         | Registre los elementos de origen y las razones de reemplazo en la consola del desarrollador.                                                                                          |

### Host de host de raíles de respaldo HTML

`webHost` es una opción de fallback HTML estilo aplicación. Sus requisitos son:

- Conectado al mismo documento que `root`.
- Fuera de `root`; ningún elemento puede contener al otro.
- Estilizado y posicionado por la aplicación, incluyendo cualquier espacio reservado para el contenido.

Utilice un `root` limitado, como su `<main>`, con un host hermano; el `document.body` por defecto no puede tener tal host. Sin un host, el HTML Rails no disponible deja los controles originales visibles. El diseño de Rails existente de Ionic utiliza su propio adaptador de reemplazo.

El HTML actualmente soporta botones y botones de retroceso. Los lectores de tabulación, segmentos y FAB siguen siendo adaptadores de Ionic; la activación de dichas configuraciones no implica estructuras equivalentes en HTML arbitrario.

## Configuraciones comunes

```ts
// Ionic or HTML: all supported controls, rail support enabled by default.
const shell = await enableNativeUI();

// Alternative: automatic selection only in the rail.
const railOnly = await enableNativeUI({ controls: 'verticalOnly' });

// Alternative: automatically select only tabs.
const tabsOnly = await enableNativeUI({
  controls: { buttonGroup: false, button: false, backButton: false, tabs: true, segment: false, fab: false },
});
```

Estas son las alternativas: iniciar solo una shell. La repetición de la configuración de inicio equivalente devuelve su handle; las configuraciones diferentes requieren la destrucción de la shell anterior.

`controls: false` desactiva toda la selección y agrupación predeterminada, mientras que los atributos locales aún pueden activarse. `ionic: { auto: false }` desactiva completamente el descubrimiento automático de Ionic. Ninguno de estos parámetros desactiva las fuentes HTML explícitas o las extensiones.

`verticalBars.enabled: false` deja los controles de barra vertical en la web, independientemente de la selección. No afecta a los controles normales. `data-native-ui-placement="element"` preserva la posición original de un control, incluso con `controls: 'verticalOnly'`. En grupos Ionic, asegúrese de que la posición se aplique a todo el grupo `ion-buttons`, de modo que su superficie nativa compartida tenga una única posición.

## Seleccionar controles de forma explícita en una aplicación Ionic personalizada

Desactivar la proyección automática de Ionic mientras se mantienen las funcionalidades nativas de Rail y las extensiones personalizadas:

```ts
const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#content')!,
  ionic: { auto: false },
  verticalBars: {
    enabled: true,
    placement: {
      webHost: document.querySelector<HTMLElement>('#rail')!,
    },
  },
  extensions: [myExtension],
});
```

```html
<main id="content">
  <ion-button>Keep this on the Web</ion-button>
  <ion-button data-native-ui="button" data-native-ui-placement="rail">Project this action</ion-button>
  <button data-native-ui="button">Project at its original position</button>
</main>
<aside id="rail" aria-label="Actions"></aside>
```

Mantén tus controladores originales en cada fuente. El atributo `ion-button` utiliza el lector de botones estándar, por lo que los contenidos y reglas de estilo compatibles siguen aplicándose; el atributo no permite el uso de marcadores personalizados arbitrariamente. El atributo `data-native-ui-placement="rail"` solicita que el sistema utilice los rieles disponibles. Estiliza el `webHost` opcional y reserva espacio en tu aplicación; sin él, los rieles disponibles mantienen sus controles originales visibles. Los controles de Ionic sin marcar se renderizan en la web para evitar que ese control se vea dos veces. Un grupo automáticamente proyectado que contiene un control marcado de forma explícita se mantiene en la web para evitar que ese control se vea dos veces.

Explicit built-in sources support individual `button`, `ion-button`, y `[role="button"]` elements with `data-native-ui="button"` o `"back-button"`. This does not opt existing `ion-back-button`, `ion-menu-button`, button groups, tabs, segments, or FABs into their Ionic-specific readers. Keep automatic projection enabled for the corresponding kind, use a standard explicit button with your own click handler, or register an extension for custom UI.

`verticalBars.enabled` sigue controlando la disponibilidad de las barras verticales. Para dejar una fuente específica activa en la web, elimine su marcador explícito o utilice `data-native-ui="disabled"`.

## Cambiar el uso de la barra de rail después de la inicio.

```ts
await shell.disableVerticalControlArea();
await shell.enableVerticalControlArea();
```

Estos métodos cambian el valor de `verticalBars.enabled` en este shell y preservan el aspecto, los controles y la ubicación. Retiran la proyección existente antes de transferir la propiedad, sin crear otro shell. Las llamadas se serializan. Llamar a cualquiera de estos métodos después de `destroy()` resultará en un rechazo.

```ts
const lease = await shell.suspend(); // temporarily restore all Web controls
await lease.resume();
await shell.destroy(); // stop the shell and restore sources
```

Desactivar la proyección de raíles no elimina el CSS de la aplicación ni cambia el espaciado propio de la aplicación. Si es necesario, actualice su propio diseño junto con esta configuración.

## Solicitar un cheque después de un cambio no observado

```ts
shell.markForCheck();
```

Utilice esto después de cambiar una propiedad o el estado del lector que no cause una mutación en el DOM. Programa una verificación, agrupa las solicitudes repetidas y envía solo las instantáneas nativas que han cambiado. Devuelve `void`; no espera a que la operación nativa se complete ni a que se renderice el DOM de su framework. Las llamadas realizadas después de la destrucción se ignoran. Consulte [verificaciones de fuentes y observaciones](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#schedule-a-source-check).

## Comprenda por qué una fuente permanece en la Web.

Añada temporalmente `debug: true` a sus opciones de inicio existentes, luego vuelva a compilar la aplicación web. No inicie un segundo shell para activar el diagnóstico.

```ts
const shell = await enableNativeUI({ debug: true, extensions: [myExtension] });
console.info(shell.getStatus());
```

Open the WebView developer console and filter for `[Native UI]`. Diagnostics include the DOM source when available. Each reason is logged once per source during that activation, so scrolling or repeated `markForCheck()` calls do not flood the console. Props, action payloads and application exception messages are not logged.

| Diagnóstico                                            | Qué verificar                                                                                                        |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `web-fallback`                                        | Soporte para plataformas, registro de plugins nativos, sincronización y reconstrucción nativa.                                               |
| `unregistered-extension`                              | El nombre de registro nativo coincide con la definición del DOM y se ejecuta antes del inicio del sistema. También se verifican las fuentes nuevamente insertadas. |
| `reader-error` / `invalid-props`                      | Implementación del lector, valores únicamente en formato JSON y límite de tamaño de 64K.                                                      |
| `unsupported-placement` / `missing-tab-owner`         | Plataforma y host nativo para alojar accesorios en forma de pestaña.                                                             |
| `source-hidden` / `source-clipped` / `source-focused` | Visibilidad, antepasados transformados o un descendiente web enfocado.                                             |
| `reader-opt-out`                                      | El lector devolvió un valor nulo.                                                                                           |
| `unsupported-control`                                 | Documentación del desarrollador soportada, nombre accesible, posición y estilo corregidos.                                                      |
| `native-rejected`                                     | Decodificación de propiedades nativas, ubicación o soporte del dispositivo. El puente informa sobre rechazos, no sobre excepciones nativas.          |

`getStatus()` resume la situación en el shell; no es un informe de diagnóstico por elemento. La navegación normal, la suspensión y el contenido no compatible pueden mantener la presentación web intencionalmente. Desactiva el debug después de investigar; esto no cambia la elegibilidad de la proyección.

## Aplicaciones existentes

La función independiente `enableVerticalControlArea()` establece la selección predeterminada en `'verticalOnly'`. Su ayudante `setPlacement()` es un adaptador CSS Web obsoleto; utilice `setVerticalBarsLayout({ edge, inset })` de la temática para el diseño web. La disponibilidad nativa proviene de las métricas de dispositivo del plugin.

Consulte [actualización desde 1.2.1](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration) para información sobre la separación de paquetes, opciones eliminadas y cambios en los valores predeterminados de control parcial.

## Configuración nativa del proyecto

SwiftPM resuelve el Engine de forma automática. En el caso de una aplicación existente en CocoaPods, agregue el [Engine peer override](migration.md#move-to-the-new-npm-package) al archivo `package.json` raíz de la aplicación antes de instalar Engine como dependencia directa. Utilice la versión requerida por el plugin instalado.

```sh
npm install "@webview-native-ui/engine@$(node -p "require('./node_modules/@webview-native-ui/capacitor-plugin/package.json').dependencies['@webview-native-ui/engine']")"
```

Añada Engine al destino de la aplicación existente en `ios/App/Podfile`, fuera del bloque generado `def capacitor_pods`:

```ruby
target 'App' do
  capacitor_pods
  pod 'WebViewNativeUIEngine', :path => '../../node_modules/@webview-native-ui/engine'
  # Keep your other application pods here.
end
```

Ajuste la ruta para el diseño de su proyecto y repita el alineamiento de las versiones al actualizar Native UI. Esta es una configuración de compatibilidad con CocoaPods, no una lógica de aplicación UI.

## Captura experimental de Liquid Glass

En iOS 26 y versiones posteriores, el valor `experimentalInPlaceFilteringEnabled` está fijado en `true`. Esto habilita una solución **privada de la API de Apple** experimental para la ejecución de snapshots de Glass en modo cold-launch. Para deshabilitarlo a través de la API de inicio del plugin Capacitor:

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const ui = await enableNativeUI({ experimentalInPlaceFilteringEnabled: false });
```

La misma opción está disponible desde `/core`, en el inicio independiente de Vertical Bars, y en el nivel básico de `NativeUI.configure`. Android la ignora. El inicio envía el valor booleano a través del puente Capacitor y al núcleo nativo compartido, a `NativeUICoveredSnapshots.experimentalInPlaceFilteringEnabled`. Se activa si se omite o se establece como `true`; se desactiva explícitamente con `false`. Se rechaza un inicio contradictorio mientras el tiempo de ejecución está activo: se destruye el control existente antes de iniciar con una nueva configuración.

Se trata de una política nativa del motor que afecta a todo el proceso. Por lo tanto, debe configurarse antes de registrar controles provenientes de otras integraciones del motor. La reconfiguración restablece los controles y las capturas almacenadas en caché; no restablece los cachés de otras integraciones. No son necesarias las modificaciones nativas de `AppDelegate`. La ruta habilitada espera a que se actualicen las pantallas, lo que puede aumentar la latencia de captura. El uso no público de API conlleva riesgos de revisión en el App Store y compatibilidad futura con OS; deshabilitar esta opción no elimina el código auxiliar del archivo compilado.
