---
title: "Compatibilidad con contenedores de proyección"
sourceRevision: "2b43932d67b363d7b94387fa7a9040a0c925ee4962f62b0c30bd2debf064a431"
---

# Compatibilidad con contenedores de proyección

Elija el elemento DOM existente que ocupa la ubicación prevista de la superficie nativa y del nivel web. Estas tablas se aplican a `projectionSelector` y al elemento pasado a `createWebProjectionScope`, tanto en Capacitor como en Cordova.

**⭕️** significa que el elemento puede contener la imagen proyectada por el Motor bajo las condiciones indicadas. **❌** significa que no es un destino directo admitido; por lo tanto, se debe seleccionar un contenedor adecuado en su lugar. Se trata de un contrato de presentación DOM, no de una promesa de que el Motor implementará las funciones de control, interacciones o animaciones nativas de ese componente. La elegibilidad para la captura nativa es un requisito separado.

## Requisitos compartidos

- Proporcione un elemento HTML conectado con un tamaño, posición y capa que pertenezcan a la aplicación. Para hosts en línea, utilice `display: inline-block` o `block` y asigne las dimensiones deseadas.
- `projectionSelector` utiliza selectores CSS de documento (ID, clase, atributo o descendiente). Debe coincidir exactamente con un elemento y no entra en el Shadow DOM. Un elemento que falte puede crearse más tarde; cero o múltiples coincidencias mantienen el elemento nativo oculto.
- La imagen retenida se inserta en el elemento ShadowRoot abierto, o como un hijo ligero de DOM de otra manera. El contenido de sombra cerrado debe heredar la visibilidad del host y exponer un slot que pueda mostrar la imagen.
- Un sobreimpuesto, un elemento contraído o una página inactiva son elegibles solo cuando tienen un cuadro de diseño visible. No se debe forzar la renderización de elementos de configuración ocultos solo para utilizarlos como destinos.
- El recorte del host/ancestor, la opacidad, las transformaciones y los filtros todavía afectan la imagen. La imagen no es interactiva y congela el aspecto capturado. Consulte la [referencia de proyección](projection.md#dom-and-native-surface-requirements) para conocer los límites de captura nativos y la [guía del renderer](../advanced/web-projection.md) para información sobre exclusiones del observador de mutaciones DOM.

## Contenedores HTML

| Elemento de contenedor                                         | Ejemplo:                                                              | Soporte | Notas:                                                                                                                                     |
| --------------------------------------------------------- | -------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Contenedor de bloques                                           | `div`, `section`, `nav`, `article`, `header`, `footer`               | ⭕️      | Dale al contenedor el tamaño deseado y el capa web correspondiente.                                                                                       |
| Contenedor en línea                                          | `span`, `a`, `label`                                                 | ⭕️      | Use `inline-block` o `block`; el texto enmarcado no es una sola superficie de proyección.                                                    |
| Botón                                                    | `button`                                                             | ⭕️      | El botón original, los escuchadores y los valores permanecen; la imagen no recibe clics.                                                      |
| Elemento personalizado sin Shadow DOM                         | `native-ad`                                                          | ⭕️      | Proporcione una caja de diseño y permita que contenga una imagen.                                                                                            |
| Elemento personalizado con un Shadow DOM abierto                       | `native-control`                                                     | ⭕️      | El Motor inserta la imagen directamente en la raíz abierta y oculta el contenido de reemplazo durante la proyección.                                      |
| Element personalizado con un Shadow DOM cerrado y un slot adecuado. | `native-control` con un slot predeterminado                                 | ⭕️      | La imagen debe tener un espacio visible; el contenido interno debe heredar la visibilidad del host. El Motor no puede imponer reglas dentro de la raíz cerrada. |
| Elemento personalizado con contenido de renderización inaccesible        | Cierre de raíz sin una posición adecuada                                  | ❌      | Utilice un contenedor externo; una imagen de tipo light-DOM no se renderizaría.                                                                          |
| Control de formulario nativo                                       | `select`, `input`, `textarea`                                        | ❌      | Los escenarios directos son rechazados. Envuelve el control; su valor y los escuchadores se conservan.                                                      |
| Sustitución de la superficie de medios o dibujo                         | `img`, `canvas`, `video`, `audio`, `iframe`, `embed`, `object`       | ❌      | Los escenarios directos son rechazados. Utilice un contenedor alrededor del contenido.                                                                           |
| Elemento nulo                                              | `br`, `hr`, `area`, `base`, `link`, `meta`, `source`, `track`, `wbr` | ❌      | Se rechazan los ámbitos directos; estos no pueden contener una imagen proyectada.                                                                       |
| Configuración o elemento especial de renderizado de hijos          | `option`, `optgroup`, `template`                                     | ❌      | La aceptación por parte de una comprobación de HTMLElement no hace que una imagen sea renderable como un elemento subordinado. Utilice un contenedor normal.                                       |
| Elemento no HTML                                          | `svg`, SVG `g`, MathML `math`                                        | ❌      | Utilice un envoltorio HTML, no el propio nodo SVG/MathML.                                                                                      |
| Elemento sin una caja utilizable                              | `display: none`, `display: contents`, tamaño cero                      | ❌      | Elija un contenedor visible con las dimensiones deseadas.                                                                                  |
| Elemento pseudo                                            | `::before`, `::after`                                                | ❌      | No son elementos DOM y no pueden ser seleccionados como un alcance. Ambos permanecen disponibles para el CSS de la aplicación.                                       |

## Elementos Ionic

El siguiente inventario cubre todos los componentes del [Índice de la API de Ionic](https://ionicframework.com/docs/api), con una fila por elemento. Se verificó contra la versión `@ionic/core` **9.0.9**; el `ion-icon` es proporcionado por Ionicons. La tabla final enumera por separado los componentes internos adicionales que se incluyeron en esa versión.

Los elementos personalizados de Ionic no son los mismos que los elementos HTML con nombres similares: `ion-select`, `ion-input`, `ion-textarea` y `ion-img` pueden ser contenedores de imágenes, mientras que los elementos HTML `select`, `input`, `textarea` y `img` no pueden. Cada componente ⭕️ requiere las condiciones de diseño compartidas mencionadas anteriormente, así como el contexto normal del componente en Ionic.

### Botones y barra de herramientas

| Elemento de contenedor   | Ejemplo:                         | Soporte | Notas:                                                                                |
| ------------------- | ------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| `ion-button`        | `ion-button#native-slot`        | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                   |
| `ion-buttons`       | `ion-buttons#native-slot`       | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                   |
| `ion-back-button`   | `ion-back-button#native-slot`   | ⭕️      | Requiere un destino de reenvío o un defaultHref para que permanezca visible.                        |
| `ion-menu-button`   | `ion-menu-button#native-slot`   | ⭕️      | Requiere un menú disponible, o autoHide=false.                                       |
| `ion-toolbar`       | `ion-toolbar#native-slot`       | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                   |
| `ion-header`        | `ion-header#native-slot`        | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                   |
| `ion-footer`        | `ion-footer#native-slot`        | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                   |
| `ion-title`         | `ion-title#native-slot`         | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                   |
| `ion-ripple-effect` | `ion-ripple-effect#native-slot` | ⭕️      | Una superficie decorativa capturada, no un botón. Se recomienda utilizar el botón que la posee como control. |

### Formularios y selección

| Elemento de contenedor           | Ejemplo:                                 | Soporte | Notas:                                                                                               |
| --------------------------- | --------------------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `ion-checkbox`              | `ion-checkbox#native-slot`              | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-input`                 | `ion-input#native-slot`                 | ⭕️      | El host es compatible; su entrada HTML interna no es un destino.                                |
| `ion-input-otp`             | `ion-input-otp#native-slot`             | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-input-password-toggle` | `ion-input-password-toggle#native-slot` | ⭕️      | Se utiliza dentro de ion-input; se le da al host un cuadro de tipo inline-block para evitar desplazamientos de la línea base en el interior del cuadro.           |
| `ion-textarea`              | `ion-textarea#native-slot`              | ⭕️      | El host es compatible; su área de texto HTML interna no es un destino.                             |
| `ion-radio`                 | `ion-radio#native-slot`                 | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-radio-group`           | `ion-radio-group#native-slot`           | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-range`                 | `ion-range#native-slot`                 | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-searchbar`             | `ion-searchbar#native-slot`             | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-select`                | `ion-select#native-slot`                | ⭕️      | El host está soportado. Las opciones que se presentan por separado no forman parte de la imagen del host.      |
| `ion-select-option`         | `ion-select-option#native-slot`         | ❌      | Configuración para ion-select; no hay una caja de renderizado independiente. Seleccione ion-select en lugar de eso.                |
| `ion-toggle`                | `ion-toggle#native-slot`                | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-datetime`              | `ion-datetime#native-slot`              | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-datetime-button`       | `ion-datetime-button#native-slot`       | ⭕️      | Conecte el ion-datetime deseado; el selector abierto es una superficie separada.                         |
| `ion-picker`                | `ion-picker#native-slot`                | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-picker-column`         | `ion-picker-column#native-slot`         | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                  |
| `ion-picker-column-option`  | `ion-picker-column-option#native-slot`  | ⭕️      | Una opción de selección renderizada, a diferencia de la opción ion-select-option no renderizada. Conserva su padre de columna de selección. |

### Contenido y diseño

| Elemento de contenedor | Ejemplo:                      | Soporte | Notas:                                                                                          |
| ----------------- | ---------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `ion-app`         | `ion-app#native-slot`        | ⭕️      | Se dirige a toda la caja del tamaño de una aplicación, no a un solo control anidado.                                       |
| `ion-content`     | `ion-content#native-slot`    | ⭕️      | Se dirige al contenido externo; para un control deslizante, seleccione su propio contenedor. |
| `ion-grid`        | `ion-grid#native-slot`       | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                             |
| `ion-row`         | `ion-row#native-slot`        | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                             |
| `ion-col`         | `ion-col#native-slot`        | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                             |
| `ion-split-pane`  | `ion-split-pane#native-slot` | ⭕️      | Se dirige al diseño completo dividido; seleccione un contenedor para un panel.                          |

### Tarjetas, texto y medios

| Elemento de contenedor   | Ejemplo:                         | Soporte | Notas:                                                                                 |
| ------------------- | ------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `ion-card`          | `ion-card#native-slot`          | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-card-content`  | `ion-card-content#native-slot`  | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-card-header`   | `ion-card-header#native-slot`   | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-card-title`    | `ion-card-title#native-slot`    | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-card-subtitle` | `ion-card-subtitle#native-slot` | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-text`          | `ion-text#native-slot`          | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-label`         | `ion-label#native-slot`         | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-note`          | `ion-note#native-slot`          | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-badge`         | `ion-badge#native-slot`         | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-chip`          | `ion-chip#native-slot`          | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-avatar`        | `ion-avatar#native-slot`        | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-thumbnail`     | `ion-thumbnail#native-slot`     | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-img`           | `ion-img#native-slot`           | ⭕️      | Seleccione el host de Ionic, no la imagen HTML interna. Espere el tamaño de la imagen deseado.   |
| `ion-icon`          | `ion-icon#native-slot`          | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                    |
| `ion-skeleton-text` | `ion-skeleton-text#native-slot` | ⭕️      | La imagen conserva un estado capturado; no continúa la animación del indicador. |
| `ion-spinner`       | `ion-spinner#native-slot`       | ⭕️      | La imagen conserva un estado capturado; no continúa la animación del indicador. |
| `ion-progress-bar`  | `ion-progress-bar#native-slot`  | ⭕️      | La imagen conserva un estado capturado; no continúa la animación del indicador. |

### Listas y gestos

| Elemento de contenedor             | Ejemplo:                                   | Soporte | Notas:                                                                                   |
| ----------------------------- | ----------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `ion-accordion`               | `ion-accordion#native-slot`               | ⭕️      | Se dirige a la caja acordeón actual; los cambios en la expansión requieren una actualización de la geometría.         |
| `ion-accordion-group`         | `ion-accordion-group#native-slot`         | ⭕️      | Se dirige al cuadro de grupo, incluyendo su estado de expansión actual.                           |
| `ion-list`                    | `ion-list#native-slot`                    | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                      |
| `ion-list-header`             | `ion-list-header#native-slot`             | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                      |
| `ion-item`                    | `ion-item#native-slot`                    | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                      |
| `ion-item-divider`            | `ion-item-divider#native-slot`            | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                      |
| `ion-item-group`              | `ion-item-group#native-slot`              | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                      |
| `ion-item-sliding`            | `ion-item-sliding#native-slot`            | ⭕️      | Se dirige a toda la fila deslizante; la imagen no implementa la gestión de deslizamiento.          |
| `ion-item-options`            | `ion-item-options#native-slot`            | ⭕️      | Solo cuando las opciones se revelan mediante el elemento deslizante padre.                         |
| `ion-item-option`             | `ion-item-option#native-slot`             | ⭕️      | Solo cuando las opciones de la entidad principal se muestran.                                         |
| `ion-infinite-scroll`         | `ion-infinite-scroll#native-slot`         | ⭕️      | Requiere un cuadro visible y no nulo; el comportamiento de carga y desplazamiento sigue siendo del tipo Ionic.           |
| `ion-infinite-scroll-content` | `ion-infinite-scroll-content#native-slot` | ⭕️      | La imagen detiene el indicador de carga actual.                                        |
| `ion-refresher`               | `ion-refresher#native-slot`               | ⭕️      | Solo en su estado activo visible dentro de ion-content; el estado oculto de inactividad no es válido. |
| `ion-refresher-content`       | `ion-refresher-content#native-slot`       | ⭕️      | Se debe utilizar en un dispositivo activo para que la imagen mantenga el indicador actual.                |
| `ion-reorder`                 | `ion-reorder#native-slot`                 | ⭕️      | Mantén el contexto de item/reorder-group; la imagen no implementa la función de arrastre.             |
| `ion-reorder-group`           | `ion-reorder-group#native-slot`           | ⭕️      | Se dirige a toda la aplicación; el ordenamiento y el comportamiento de arrastre permanecen con Ionic.                  |

### Navegación y pestañas

| Elemento de contenedor     | Ejemplo:                           | Soporte | Notas:                                                                                        |
| --------------------- | --------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `ion-breadcrumb`      | `ion-breadcrumb#native-slot`      | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                           |
| `ion-breadcrumbs`     | `ion-breadcrumbs#native-slot`     | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                           |
| `ion-nav`             | `ion-nav#native-slot`             | ⭕️      | Se dirige a la ventana de navegación; utiliza el contenedor de la página actual para una superficie específica de la página. |
| `ion-nav-link`        | `ion-nav-link#native-slot`        | ⭕️      | Dale a este envoltorio de acción un marco de tipo inline-block/block.                                          |
| `ion-router`          | `ion-router#native-slot`          | ❌      | Configuración de enrutamiento, no una superficie visible. Seleccione el contenedor de página renderizado.            |
| `ion-router-link`     | `ion-router-link#native-slot`     | ⭕️      | Dale a este envoltorio de acción un marco de tipo inline-block/block.                                          |
| `ion-router-outlet`   | `ion-router-outlet#native-slot`   | ⭕️      | Se dirige a la ventana de visualización del destino; utilice el contenedor de página activo para la ubicación específica de la página.      |
| `ion-route`           | `ion-route#native-slot`           | ❌      | Definición de ruta, no una superficie visible. Seleccione el contenedor de página renderizado.                 |
| `ion-route-redirect`  | `ion-route-redirect#native-slot`  | ❌      | Definición de redirección, no una superficie visible. Seleccione el contenedor de página renderizado.              |
| `ion-tabs`            | `ion-tabs#native-slot`            | ⭕️      | Se dirige a las pestañas en la ventana de visualización. Utilice ion-tab-bar solo para la barra.                                 |
| `ion-tab`             | `ion-tab#native-slot`             | ⭕️      | Solo las pestañas activas y visibles son elegibles.                                                    |
| `ion-tab-bar`         | `ion-tab-bar#native-slot`         | ⭕️      | La barra es una sola superficie; utilice ion-tab-button para las pestañas individuales.                              |
| `ion-tab-button`      | `ion-tab-button#native-slot`      | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                           |
| `ion-segment`         | `ion-segment#native-slot`         | ⭕️      | El segmento es una sola superficie; utilice ion-segment-button para un control individual.                |
| `ion-segment-button`  | `ion-segment-button#native-slot`  | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                           |
| `ion-segment-view`    | `ion-segment-view#native-slot`    | ⭕️      | Se dirige a la vista de visualización; las páginas individuales utilizan ion-segment-content.                         |
| `ion-segment-content` | `ion-segment-content#native-slot` | ⭕️      | Utilice la página visible, no una página en segundo plano.                                         |

### Superposiciones, menús y FAB

| Elemento de contenedor  | Ejemplo:                        | Soporte | Notas:                                                                                                                                         |
| ------------------ | ------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `ion-action-sheet` | `ion-action-sheet#native-slot` | ⭕️      | Solo cuando se presenta. Se dirige al cuadro de anfitrión de la superposición, no automáticamente a su panel interno; se recomienda utilizar un contenedor dentro de la superposición para un control. |
| `ion-alert`        | `ion-alert#native-slot`        | ⭕️      | Solo cuando se presenta. Se dirige al cuadro de anfitrión de la superposición, no automáticamente a su panel interno; se recomienda utilizar un contenedor dentro de la superposición para un control. |
| `ion-modal`        | `ion-modal#native-slot`        | ⭕️      | Solo cuando se presenta. Se dirige al cuadro de anfitrión de la superposición, no automáticamente a su panel interno; se recomienda utilizar un contenedor dentro de la superposición para un control. |
| `ion-popover`      | `ion-popover#native-slot`      | ⭕️      | Solo cuando se presenta. Se dirige al cuadro de anfitrión de la superposición, no automáticamente a su panel interno; se recomienda utilizar un contenedor dentro de la superposición para un control. |
| `ion-loading`      | `ion-loading#native-slot`      | ⭕️      | Solo cuando se presenta. Se dirige al cuadro de anfitrión de la superposición, no automáticamente a su panel interno; se recomienda utilizar un contenedor dentro de la superposición para un control. |
| `ion-toast`        | `ion-toast#native-slot`        | ⭕️      | Solo cuando se presenta. Se dirige al cuadro de anfitrión de la superposición, no automáticamente a su panel interno; se recomienda utilizar un contenedor dentro de la superposición para un control. |
| `ion-backdrop`     | `ion-backdrop#native-slot`     | ⭕️      | Una superficie de revestimiento decorativa. Esta no configura la detección de superposiciones ni el orden de z nativo.                                                   |
| `ion-menu`         | `ion-menu#native-slot`         | ⭕️      | Solo cuando se presenta una caja visible; su comportamiento de apertura/cierre sigue siendo el mismo que en Ionic.                                                          |
| `ion-menu-toggle`  | `ion-menu-toggle#native-slot`  | ⭕️      | Requiere contenido visible; utilice el estilo inline-block/block y tenga en cuenta autoHide.                                                                    |
| `ion-fab`          | `ion-fab#native-slot`          | ⭕️      | Utilice el host visible con su caja de diseño prevista.                                                                                            |
| `ion-fab-button`   | `ion-fab-button#native-slot`   | ⭕️      | El botón es una superficie independiente de su grupo FAB padre.                                                                                |
| `ion-fab-list`     | `ion-fab-list#native-slot`     | ⭕️      | Solo cuando está expandido; debe mantener su posición como padre de ion-fab y su colocación lateral.                                                                            |

### Componente interno

| Elemento de contenedor  | Ejemplo:                         | Soporte | Notas:                                                                                                                              |
| ------------------ | ------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ion-select-modal` | Contenido de superposición de selección interna | ❌      | Se envía con Ionic 9.0.9, pero no se utiliza un contrato de destino público. Se debe seleccionar un host de ion-select o un contenedor propio de la aplicación. |

## Envolver un elemento no compatible

Selecciona `#seat-projection`, no el `select` HTML:

```html
<span id="seat-projection" style="display: inline-block; width: 12rem; height: 2.75rem">
  <select aria-label="Seat" style="width: 100%; height: 100%">
    <option>Any seat</option>
  </select>
</span>
```

El DOM del control, su valor y los listeners de eventos persisten durante la transferencia; la imagen preparada
No acepta entradas. El comportamiento nativo y los eventos de la aplicación permanecen con el
Plugin. Las [asignaciones de valores](../configuration/values.md) opcionales reflejan los valores nativos en el
Host seleccionado. Con el wrapper mencionado anteriormente, ese host es el span, no el select interno.
El adaptador de componentes del envoltorio debe reenviar los valores reflejados a su control.

## Alcance de verificación

Las sondas temporales de Chromium y WebKit ejercitan el inventario de Ionic con un cuadro de diseño explícito, padres requeridos y estados visibles. Una imagen de color sólido se utiliza para verificar la ubicación y la cobertura de píxeles visibles; las sondas también verifican la preservación de la identidad/valor del hijo original y la eliminación de las imágenes del motor al finalizar. Se verifican los elementos de configuración para asegurar que no haya cuadros renderables. La sonda de actualización selecciona su estado CSS activo; no valida la gestión de la acción de extracción. Los indicadores de carga animados pueden cambiar entre las capturas antes y después.

En ambos navegadores, todos los 90 elementos públicos de Ionic soportados presentaron una diferencia cero en el marco de la imagen, una cobertura completa en color sólido en el interior inspeccionado, conservación de los elementos hijos/valores originales y ninguna imagen del motor retenida después de la destrucción. Los cuatro elementos de configuración públicos no tenían cajas renderables. También se probó el componente interno, pero permanece fuera del contrato público soportado. Las sondas HTML cubren 41 combinaciones de elementos/diseños, incluyendo raíces de sombra abiertas y cerradas.

Estas son comprobaciones de contenedores DOM, no captura nativa, elegibilidad para el SDK o pruebas completas de interacción con Ionic. No garantizan la compatibilidad con todos los temas, implementaciones de sombras cerradas ni hojas de estilos de aplicación. Estas pruebas no forman parte del conjunto de pruebas permanente de la biblioteca.
