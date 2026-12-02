---
title: "Proyección web y procesamiento por lotes"
sourceRevision: "0131428ef645a9f2ff4db71fc35a790e7574fdcf6f1cec4bc5402b8defc8ae78"
---

# Proyección web de bajo nivel

Utilice los primitivos a continuación solo si los ayudantes de superficie no se ajustan al renderizador de su aplicación.
Modelo de propiedad existente. `createWebProjectionSurface` ya gestiona los ámbitos y…
Traslados en grupo; crear manualmente otro gerente para el mismo recurso alternativo.
Introducir una propiedad competitiva.

Por ejemplo, un renderizador ya posee un contenedor de respaldo por panel nativo.
Acepta actualizaciones nativas a través de su propio protocolo de revisión. Un alcance de proyección permite
Retienen esas decisiones de propiedad mientras delegan la preparación de las imágenes y su devolución.
Coordinación. Prefiera los ayudantes de superficie si el agrupamiento de páginas o modales ya es adecuado.
Un segundo gerente en el mismo contenedor competiría por sus píxeles.

Un scope vincula un elemento de fallback web existente durante su vida útil. Obtén ese elemento del DOM de tu plugin; el motor no crea un host de reemplazo ni selecciona una página, un orden de apilamiento o un z-index. Un elemento de fallback diferente requiere un nuevo scope. Su Documento se deriva de `element.ownerDocument`.

```ts
import { createWebProjectionScope, createWebProjection } from '@webview-native-ui/engine';

const fallback = container.querySelector<HTMLElement>('[data-web-fallback]');
if (!fallback) throw new Error('Web fallback is missing');
const scope = createWebProjectionScope(fallback, 'my-plugin');
const projection = await createWebProjection(
  scope,
  {
    send: (request) => plugin.snapshot(request),
    listen: (listener) => plugin.addListener('snapshotInteraction', listener),
  },
  {
    wake: () => schedulePluginUpdate(),
    blocked: () => overlayIsActive(),
    revision: () => lastSentRevision,
  },
);
```

Los callback de container, bridge y update mencionados anteriormente pertenecen al plugin que los consume. No se pasa ningún selector de `document`, `target`, `layer`, CSS ni ningún resolutor de capas al gestor de proyección.

1. Después de una actualización nativa aceptada, llama a `projection.consider(revision, sources)`. Las fuentes asocian los IDs nativos y los marcos de vista con su DOM de origen; no necesitan estar dentro del elemento fallback. Las imágenes se capturan y se decodifican de antemano.
2. Llame a `projection.changed()` para cambios de apariencia, o a `projection.changed(scrollElement)` para invalidar la geometría de desplazamiento. Las actualizaciones de diseño se procesan a través de `consider`; utilice `invalidate()` para otros cambios de geometría.
3. Antes de abordar la compatibilidad nativa con una superposición web, llama a `projection.begin()`. Muestra los píxeles ya preparados en el fallo fijo. No se inicia ninguna captura o decodificación nueva aquí. Si no hay imagen lista, no se adquiere ninguna concesión de píxeles. El plugin mantiene su propiedad existente y decide cómo manejar las imágenes no disponibles.
4. Excluya `projection.owners` de las actualizaciones nativas normales, mientras que sus píxeles se delegan a la imagen. `visibleOwners` mantiene sus píxeles de retorno mientras se restaura la capacidad nativa; `preparedOwners` identifica fuentes con imágenes preparadas. Estos arreglos son instantáneas de solo lectura.
5. Llame a `projection.end()`, envíe la actualización nativa normal, y luego llame a `projection.updated(snapshotToken, acceptedIDs, revision)`. Una confirmación más reciente que contiene todos los IDs capturados eliminará la imagen.
6. Llame a `projection.destroy()` al deshacerse de la superficie. Esto libera solo sus propias imágenes y escuchas; el plugin es el dueño del restablecimiento final en Native y de su DOM.

Las solicitudes de imágenes, los cambios de píxel y la propiedad del renderizador son cosas separadas. `begin()` solicita una imagen; no libera la propiedad de la plataforma nativa ni implica que los píxeles estén listos. La solicitud persiste durante la inicialización y preparación, hasta que `end()` la cancela. Una pausa en el documento mantiene la misma solicitud de forma independiente.

| Estado de la imagen                     | `owners`         | `visibleOwners`            | Acción del renderizador                                                                           |
| ------------------------------- | ---------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| Inactivo / preparándose                | Vacío            | Vacío                      | Mantener la renderización nativa normal. Una caché preparada por sí sola no transfiere píxeles.            |
| Cubierta pendiente (píxeles preparados) | Fuentes capturadas | Vacío                      | Utilice el transporte de cubierta ordenado; la copia de entrada de Native conecta su reconocimiento.         |
| Imagen mostrada                 | Fuentes capturadas | Fuentes capturadas           | Temporalmente, se omiten estos controles de las actualizaciones nativas, manteniendo la propiedad de la fuente del renderizador. |
| Restauración nativa                | Vacío            | Fuentes previamente visibles | Envíe los controles nativos nuevamente. Mantenga la imagen hasta que se reciba una confirmación completa y más actualizada.   |

El estado de la imagen es la única fuente de estos arrays de solo lectura. Los movimientos, las fallas en la memoria caché y el final del traspaso de una imagen no devuelven la fuente del renderizador a Web. El renderizador consumidor toma esa decisión para fuentes eliminadas/inelegibles, controles nativos rechazados o disposiciones. La notificación `painted` marca el final de una oportunidad de renderización antes de retirar la copia de entrada del control nativo; no es una API de finalización de composición.

For composite controls, `sources` declares the exact DOM elements represented by the image and replaces the default `[element]`. El `element` remains the control/layout anchor; include it explicitly only when the image also represents that whole element. For a partial button group, list only the selected children so unselected siblings retain their own presentation. For searchable tabs, include the represented trigger/footer companions. `options.current(sources)` receives this same captured source set when validating presentation and restoration, so moving a companion to another context invalidates its old image even if the layout anchor remains connected.

El motor prepara una imagen `img` no interactiva dentro del contenedor de respaldo (directamente dentro de su ShadowRoot abierto, cuando este esté presente), mientras que el elemento Native esté visible. Reutiliza la imagen decodificada y el nodo DOM durante las transferencias de datos, y los libera cuando el escenario se retira o se destruye. La imagen es `inert`; está oculta de la accesibilidad y excluida de los tests de hit. El contenedor de respaldo existente y sus subelementos nunca se clonan, se reemplazan, se eliminan o se asignan a otros elementos `inert`/`aria-hidden`; sus receptores de eventos, valores y cambios en la aplicación sobreviven durante la proyección. Tanto `::before` como `::after` permanecen disponibles para la aplicación.

Proporcione un contenedor existente, como `div`, `button` o un elemento personalizado. Los elementos reemplazados o eliminados, como `img`, `input` y `video`, siguen sin ser soportados como escenarios; utilice su contenedor de respaldo existente. El renderizador puede mover el mismo contenedor entre padres, pero no debe reemplazar el elemento de un escenario de bajo nivel ni permitir que dos gestores lo controlen simultáneamente. Notifique al gestor a través de `moved()` cuando cambie su ubicación durante la proyección.

La imagen está posicionada de forma absoluta dentro del contenedor de respaldo, lo que mantiene su caja de diseño. Los anfitriones estáticos se posicionan cuando la imagen es visible. Los clics, transformaciones y filtros de anfitrión y sus antepasados aún se aplican. La inserción de Open ShadowRoot evita los envoltorios internos de la ranura, no el clicking propio del anfitrión. Las raíces de sombra cerradas no pueden ser inspeccionadas; es necesario proporcionar un contenedor de respaldo que pueda renderizar la imagen.

Los nodos pertenecientes al motor llevan el atributo `data-native-ui-projection-node` durante toda su vida útil. Los renderizadores que inspeccionan los elementos secundarios de relleno deben excluir estos nodos de la detección de contenido en la aplicación. Un renderizador que utiliza un MutationObserver para invalidar las capturas también debe ignorar las inserciones/eliminaciones y los cambios de atributos de estos nodos, así como los cambios dentro de ellos, y los atributos `data-native-ui-snapshot-*` pertenecientes al motor. Se debe continuar observando los cambios en el contenido autogenerado, las dimensiones y el estado de deshabilitación; ignorar todas las mutaciones en un host de proyección ocultaría las actualizaciones reales. De lo contrario, la preparación de imágenes puede invalidarse por sí misma, causando ciclos de captura/liberación repetidos. El motor elimina únicamente sus propios nodos al finalizar su vida útil. La inserción de elementos secundarios puede afectar a los selectores estructurales dentro del relleno, pero no añade elementos junto con él en listas flexibles, de cuadrícula o virtuales.

### Notificaciones del plugin existente

El gerente de nivel bajo puede suscribirse a los eventos del plugin existente a través de `options.events`:

```ts
events: {
  addListener: (name, listener) => plugin.addListener(name, listener),
  update: ['setColors', 'setTabs', 'tabSelected'],
  projection: {
    native: ['shown'],
    web: ['transitionStarted'],
    none: ['hidden'],
  },
}
```

Estos son **notificaciones**, no nombres de métodos interceptados. El plugin emite eventos de actualización después de que sus cambios nativos se hayan realizado con éxito. Un evento de proyección web debe llegar antes de que comience el movimiento; utiliza la imagen preparada previamente. Un evento nativo solicita la restauración, pero la imagen permanece hasta que el renderizador normal confirma que el modo nativo está listo. Un evento oculto sigue la operación de ocultamiento nativa del plugin y elimina la imagen; no invoca `hide()` ni cambia el DOM de respaldo propio de la aplicación. Las actualizaciones de apariencia conservan el destino solicitado, incluido `none`.

Para plugins con varias superficies, proporcione `accepts(event)` para seleccionar la identidad de la superficie estable de este alcance. Los eventos compartidos por `update` y un destino se suscriben una vez y se procesan juntos. Los destinos conflictantes para el mismo evento se rechazan antes de la suscripción. La destrucción del gestor elimina todas sus suscripciones, incluidas las registraciones que se resuelven tarde después de que la inicialización falla. No se envolverán ni reproducirán métodos públicos de plugins.

El gerente utiliza internamente la conversión de URL de recursos del host de tiempo de ejecución (Capacitor o Cordova). Los autores de plugins no proporcionan un resolutor de URL.

Esta sección describe el gestor de nivel inferior para los renderizadores que ya cuentan con la reconciliación por lotes, en lugar de una única registración de vista nativa. Se recomienda la registración nativa en las guías de plugins para una nueva integración; esta es responsable del inicio, las mediciones y los reconocimientos de dibujo.

### Múltiples alternativas en una única transacción nativa

Por ejemplo, una barra de herramientas contiene dos grupos de botones con hosts alternativos separados.
Pero el renderizador los oculta y los restaura en una sola transacción nativa. Independiente.
Los gerentes podrían exponer un grupo antes que otro. Un lote utiliza un token de transferencia.
Para los grupos, para que puedan cruzar la línea de renderización juntos.

Utilice `createWebProjectionBatch(transport, options)` cuando varios elementos de respaldo deban cambiar al mismo tiempo. Utiliza el mismo motor de imágenes, un único escuchador y un token de captura/cubierta/restauración. Para cada entrada, pasar `{ scope, element, control, ... }` a `batch.consider(revision, sources)`. Varios elementos nativos IDs pueden compartir un mismo alcance, como un grupo de botones.

El lote deriva su Documento de la primera instancia no vacía `consider`; todos los escenarios y fuentes posteriores deben pertenecer a ese Documento. Antes de esta primera actualización, `begin()` no hace nada y `destroy()` es seguro. Un cambio en el fallback requiere un nuevo escenario. La identidad del escenario participa en la invalidación de la caché; una presentación activa conserva sus escenarios capturados hasta que se complete la restauración.

`WebProjectionRequest` es una unión discriminada por acción. `prepare` requiere `revision`, `viewportWidth` y `ids`; `cover` requiere `token` e incluye `viewportWidth` y `parts` de destino para el movimiento transitorio; `restore` requiere `token`, `viewportWidth` y `parts` de destino; `painted`, `restored` y `release` requieren `token`; `reset` no toma ningún payload. Resultados de preparación vacíos y `{ shown: false }` significan que el plugin debe utilizar su fallback web normal. Utilice el puente ordenado existente del plugin; el motor no intenta nuevas acciones por parte del usuario.
