---
title: "Disposición de Vertical Bars"
sourceRevision: "fb2db46c55193d951ac652d1d9f688c16d1e3af05d3736f322c191e875facf87"
---

# Disposición de Vertical Bars

Esta hoja de estilo de tema opcional incluye espaciamientos y posicionamiento en la web alrededor de una barra vertical. Puede utilizarse con su tema existente sin cargar todo el aspecto de iOS 27. La renderización nativa y la sincronización de estados son proporcionadas por separado por [Capacitor Native UI](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/vertical-bars).

```sh
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

```scss
@use '@rdlabo/ionic-theme-ios27/dist/css/vertical-bars.css';
```

El comportamiento del diseño de abajo asume que esta hoja de estilo está cargada. Para la configuración de ejecución nativa y la colocación del dispositivo, siga la [guía de integración](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/ionic-vertical-bars).

## Reserve el riel vertical

Para la configuración del dispositivo, utilice el plugin Foldable instalado y aplique su posición inicial y los eventos a través de `setVerticalBarsLayout`; siga la [configuración estándar de las barra verticales de Ionic](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/ionic-vertical-bars). Las clases siguientes describen los ajustes de diseño de la hoja de estilos y la simulación opcional en el navegador, pero no describen los pasos manuales para la configuración del dispositivo.

Añada `.ios-theme-vertical-bars` a `ion-app` para reservar la región de barra en el lado derecho físico, o añada también `.ios-theme-vertical-bars-left` para utilizar el lado izquierdo físico:

```html
<ion-app class="ios-theme-vertical-bars">...</ion-app>
```

Las clases son físicas; `-left` siempre significa el borde izquierdo físico, ya que CSS y el renderizador nativo funcionan en coordenadas físicas. `setVerticalBarsLayout` aplica la `verticalBarEdge` lógica reportada por el plugin del dispositivo y la resuelve a través de la dirección del documento, por lo que una aplicación de tipo RTL no necesita su propia conversión.

### Ancho de vía

| Documentación del desarrollador                                   | Ancho reservado                                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Solo las clases, incluyendo las vistas previas de Chrome | `80px`; No se requiere ningún plugin nativo.                                                                  |
| `setVerticalBarsLayout({ edge, inset })` | El inserción proporcionada, incluso por debajo de `80px`.                                                              |
| Vista previa de CSS personalizado                       | Sobreescriba `--ios-theme-vertical-bars-safe-area-left` o `--ios-theme-vertical-bars-safe-area-right`. |

### Colocación de la barra de herramientas web

Sin la geometría del dispositivo, la barra de herramientas de la pantalla exterior del iPhone Duo se establece por defecto según las medidas: un origen superior de 174px, controles cuadrados de 48px, una distancia de 4px entre los controles de un grupo y una distancia de 12px entre los grupos. Los controles están a una distancia mínima de 24px del borde físico, o se centran en la barra reservada cuando esto requiere un desplazamiento mayor. Estos valores por defecto también se aplican a los controles de fondo que se encuentran detrás de un modal de hoja. Un botón “Atrás” ocupa un control seguido por el espacio entre grupos.

`--ios-theme-vertical-bars-toolbar-top` sobrepasa el origen superior. El posicionamiento de la barra de herramientas en modal sigue teniendo en cuenta el desplazamiento de la hoja. Cuando están disponibles las medidas nativas, prevalecen sobre estos valores predeterminados de la web.

### Aplicar valores de diseño de dispositivo

Resolver las métricas del dispositivo en el diseño inicial existente de la aplicación y en el gestor de cambios Foldable:

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

const metrics = await resolveVerticalBarsLayout(Foldable);
setVerticalBarsLayout(metrics);
```

El resolutor utiliza la entrada de integración Native UI, que no incluye el mecanismo SDK; por lo tanto, no inicia la proyección nativa. Se reutilizan las suscripciones de colocación, postura y redimensionamiento de la aplicación; el resolutor no suscribe ni inicia el proceso Native UI. Si las lecturas pueden superponerse, se descartan los resultados obsoletos utilizando el controlador existente.

El resolutor acepta un objeto que explica `getBarPlacement()` y `getReservedRegions()`, sin depender del propio Foldable. Devuelve los valores lógicos `edge`, `inset` y `toolbarTop`. Los campos APIs no son compatibles y las lecturas fallidas dejan esos campos sin definir. La vista actual y la dirección del documento resuelven el lado físico del riel. Los marcos de región utilizan los píxeles de la vista CSS y ya incluyen sus márgenes.

**Los valores por defecto permanecen en `setVerticalBarsLayout` para mantener la compatibilidad:** La posición faltante desactiva el riel web; el inserto omitido mantiene el ancho del riel de la hoja de estilos; y la barra de herramientas superior omitida preserva las configuraciones CSS/inline existentes, utilizando 174px solo cuando no se configura ningún valor. Borrar la geometría o desactivar el riel restaura la configuración anterior en línea/CSS, siempre que el valor y la prioridad en línea sigan coincidiendo con la escritura del helper. Las diferentes configuraciones posteriores de la aplicación se conservan; las escrituras de la aplicación idénticas no pueden distinguirse de la escritura del helper. Las regiones reservadas vacías o inutilizables dejan `toolbarTop` sin definir en lugar de inventar una medida de dispositivo. La posición medida de la barra de herramientas interna es de 124px; se pasa el resultado del proveedor para utilizar ese valor. El fallback externo fijo no reproduce la posición de la barra de herramientas interna cuando la geometría no está disponible.

El solucionador es un adaptador Native UI API, no un tema o dispositivo del motor API. Este ejemplo requiere una versión del adaptador exponiendo `resolveVerticalBarsLayout`; no está disponible en Capacitor Native UI 2.1.0. El tema acepta los valores de diseño plano sin importar un dispositivo SDK.

### Diseño de contenido y superposición

| Surface                                        | Diseño con la hoja de estilos de raíl                                                                                                                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rutinas y contextos de los componentes              | Mantener la vista completa.                                                                                                                                                                        |
| `ion-content`                                  | El insets de su desplazamiento se destaca en primer plano.                                                                                                                                                                |
| `ion-toolbar`                                  | El insets se coloca en primer plano dentro de su contenedor.                                                                                                                                                             |
| `ion-fab`                                      | Se ajusta solo cuando se coloca al lado del sistema UI.                                                                                                                                               |
| `ion-modal` que se superpone a la columna de raíles activa | Se aplica el efecto de inserción en primer plano. Con la ejecución en tiempo real activada, los controles de la barra de herramientas más superior se colocan en su propio riel; los rieles de hoja siguen los límites visibles a medida que cambia el punto de interrupción. |
| Modal para la columna de vías activa.          | Mantiene los botones de la barra de herramientas y no recibe ningún relleno en la barra de la página.                                                                                                                                       |
| `ion-menu` / `ion-popover`                     | Los componentes internos de primer plano conservan el manejo estándar de áreas seguras de Ionic, sin la conversión de la página principal.                                                                                 |
| Menú al lado del sistema UI                      | Mantiene su animación de visión completa; desplaza únicamente el contenedor visible en relación con el inseto.                                                                                                     |
| Menú en el lado opuesto                      | Sin cambios.                                                                                                                                                                                   |

La variable de área segura correspondiente de Ionic se restablece dentro de los componentes de primer plano inscritos, de modo que los descendientes no vuelvan a agregar el inscrito.

La elegibilidad del modal utiliza la posición y anchura del diseño del diálogo: los diálogos se superponen sobre los controles del proyecto en la columna activa, incluyendo las hojas de visualización flotantes. Los diálogos que se encuentran fuera de esa columna conservan sus controles de barra de herramientas. Las transformaciones de presentación no cambian esta decisión. Los diálogos de ancho completo mantienen su comportamiento actual cuando no se proporciona una métrica de inserción. En el formato RTL, los coordenados físicos de izquierda y derecha permanecen los mismos; los atributos `side="start"` y `side="end"` de Ionic siguen siendo lógicos.

Con el tema de iOS 27 cargado y las opciones `ios-theme-vertical-bars` o `ios-theme-fold-expanded` activadas en `ion-app`, los modales de tarjetas y hojas flotantes dejan al menos 8px en cada lado. Los viewports con una altura mínima de 600px utilizan una anchura de 653px; los viewports más cortos utilizan la anchura disponible menos 16px. Su altura máxima deja al menos 8px o el área superior segura por encima del modal. Los puntos de corte de hojas continúan controlando la altura visible. Los diálogos normales en estos diseños utilizan la misma anchura y espacio superior. Los valores predeterminados para teléfonos y tabletas permanecen sin cambios cuando ninguna clase de diseño está activada.

Utilice las propiedades `--width`, `--max-width` y `--height` de Ionic para el dimensionamiento específico de la aplicación. Una presentación explícitamente a pantalla completa puede establecer `--width: 100%`, `--max-width: none` y `--height: 100%`; su capacidad para ser mostrada en la barra de herramientas sigue la anchura resultante del diálogo.

El modo es independiente del modo de componentes: una aplicación puede mantener Ionic `mode: 'md'` en iOS y, al mismo tiempo, habilitar Vertical Bars. Ningún componente necesita `mode="ios"`.

## API de diseño

```ts
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

setVerticalBarsLayout({ edge: 'trailing', inset: 80 });
// Optionally supply a root element and explicit RTL boolean as the next arguments.
setVerticalBarsLayout({ edge: null }); // restore ordinary Web layout
```

El helper opera únicamente en Web CSS y funciona sin necesidad de inicio de Capacitor o Native UI. La aplicación proporciona el estado del dispositivo y posee suscripciones. El inicio, desactivación o destrucción de Native UI no cambia estas clases de diseño ni el espacio reservado. Los diseños nativos no compatibles mantienen el diseño Web elegido; si la aplicación desea un diseño horizontal, se debe elegir explícitamente `edge: null`.

## Lea el diseño del dispositivo

El tema estándar y las órdenes de configuración de Native UI instalan Foldable como una dependencia separada de la aplicación. Después de compilar los recursos web, sincronice el proyecto nativo.

```bash
npx cap sync
```

Utilice Capacitor 9 y construya con Xcode 27.1 o una versión más reciente para iPhone Duo, iOS 27.1 y APIs. Foldable proporciona la posición y la postura en la configuración estándar. La simulación en el navegador puede reemplazar temporalmente la suscripción por valores de diseño fijos. No importe el `ionic-tabs.css` del plugin junto con la proyección de raíles de este paquete; ambos cambiarán la posición de las mismas pestañas.

Después de que `ion-app` se monta, pasa el estado del dispositivo a `applyFoldStateClasses`. La aplicación es responsable de las suscripciones y la limpieza. No se necesita tiempo de ejecución de proyección para el diseño basado en la postura.

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { applyFoldStateClasses } from '@rdlabo/ionic-theme-ios27';

const root = document.querySelector('ion-app')!;
const listener = await Foldable.addListener('foldStateChange', (fold) => applyFoldStateClasses(root, fold));
applyFoldStateClasses(root, await Foldable.getFoldState());
```

Cuando el propietario de la aplicación fallece:

```ts
await listener.remove();
```

Suscríbete a los cambios y luego lee el estado actual. El mismo helper se encarga de los valores iniciales y de los eventos.

### Clases de postura

`applyFoldStateClasses` actualiza la raíz proporcionada, manteniendo las clases no relacionadas:

| Clase                        | Se aplica cuando                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `ios-theme-fold-flat`        | Postura plana.                                                                                                            |
| `ios-theme-fold-half-opened` | Postura de medio abierto.                                                                                                     |
| `ios-theme-fold-closed`      | Postura cerrada.                                                                                                          |
| `ios-theme-fold-expanded`    | Abierto a medias, o plano con geometría de bisagra. Disponible para uso plano sin geometría (incluyendo fallback web) y en postura cerrada. |

Solo una de las tres primeras clases se conserva. El ayudante no suscribe al plugin ni cambia la propiedad `when` del panel dividido de Ionic.

## Adaptar el panel dividido

Para un menú lado a lado en iPhone Duo, seleccione `ion-split-pane` en el diseño basado en la postura del tema. Esta hoja de estilo predetermina `320px` cuando está completamente desplegado y `50vw` cuando está a medias abierto. Estos son valores predeterminados del tema, no una garantía de los anchos elegidos en la aplicación de configuraciones del sistema. La aplicación proporciona la postura; ambos estados pueden tener el mismo ancho de ventana, por lo que una consulta de medios de ancho no puede distinguirlos.

```html
<ion-split-pane class="split-pane-fold-layout" contentId="main-content" when="(min-width: 900px)">
  <ion-menu contentId="main-content">...</ion-menu>
  <div id="main-content">...</div>
</ion-split-pane>
```

Conecte el ancho del panel dividido a la variable de tema en el hoja de estilo de la aplicación, y permita que la clase con el efecto de semiabierto cambie únicamente el valor de ancho:

```css
ion-split-pane.split-pane-fold-layout {
  --ios-theme-menu-width: var(--ios-theme-split-pane-width);
  --side-width: var(--ios-theme-menu-width);
  --side-max-width: var(--ios-theme-menu-width);
  transition: --ios-theme-split-pane-width 300ms ease;
}
```

El valor predeterminado para `--ios-theme-split-pane-width` es `320px`. La función `applyFoldStateClasses` establece `ios-theme-fold-half-opened` en `ion-app`; posteriormente, la hoja de estilos aplica solo a los paneles divididos con `split-pane-fold-layout` de `50vw`. Agregue esta clase de forma optativa una vez; no se necesita ningún vínculo de clase dependiente del estado. Los demás paneles divididos conservan su ancho actual.

`ios-theme-fold-expanded` describe el uso de la pantalla interna; no selecciona el ancho de la barra lateral. Una pantalla completamente desplegada mantiene el ancho normal. Solo `ios-theme-fold-half-opened` selecciona `50vw` para los paneles divididos que están activados.

La clase `when` de Ionic sigue controlando si el menú es persistente. El ejemplo selecciona un punto de interrupción fijo de 900px. Si su aplicación necesita puntos de interrupción diferentes para pantallas plegadas y normales, utilice la clase `ios-theme-fold-expanded` aplicada por el helper para seleccionar esa política en el código de diseño de su aplicación. El helper solo actualiza las clases de estado, no las clases `when`. Este diseño no habilita la función Vertical Bars ni mueve un menú sobrepuesto.

## Migración

Mueva las llamadas a `setVerticalControlAreaPlacement` desde el plugin a `setVerticalBarsLayout({ edge, inset })` desde el tema. También mueva las importaciones de `applyFoldStateClasses` al tema. Elimine `nativeEdge`: ya no indica la disponibilidad. Los antiguos ayudas del plugin están descontinuados; actualice las importaciones existentes utilizando la [guía de migración](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/migration#web-layout-ownership).
