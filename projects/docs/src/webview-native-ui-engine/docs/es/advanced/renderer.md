---
title: "Superficies de página y modales"
sourceRevision: "b410017ab9773a01d2552e663b0f20ffb8d0a52667fe1eff2253dc11d2de8b8d"
---

# Avanzado: Coordinar páginas y modales en un renderizador existente

Aquí, un **renderizador** se refiere a la parte de tu plugin que crea vistas nativas y
Actualizan su diseño y apariencia. Utilice esta guía cuando maneja múltiples productos nativos.
Controlan, procesan sus actualizaciones en lotes y saben a qué página o modal pertenecen.
La motora se encarga de la preparación de imágenes, la reutilización del alcance y la limpieza del traspaso, así que esas
Las preocupaciones no necesitan implementaciones separadas para cada superposición.

Para una vista nativa única, comienze con [Capacitor](../getting-started/capacitor.md) o
[Cordova](../getting-started/cordova.md) para el registro. En cuanto al modelo compartido y las limitaciones…
Lea [conceptos](../concepts.md). Las API a continuación son para un renderizador existente, no
Pasos adicionales requeridos por las guías de los plugins. Consulte [inicialización nativa](../getting-started/initialization.md).
Para la API básica y sus configuraciones opcionales antes de elegir este camino.

## Grupos de controles según el ciclo de vida que comparten

Los controles de **surface** que deben ser transferidos juntos, como los botones, son controlados por grupos.
Una página o modal. No necesariamente es una vista o imagen nativa.
`createWebProjectionSurface` gestiona sus imágenes preparadas y los escenarios de respaldo;
La función `createWebProjectionSurfaces` gestiona la vida útil de múltiples superficies de este tipo.

Los grupos separados son importantes porque cubrir una página de fondo no es necesariamente suficiente.
Cubrir los controles del modal de primer plano. Si compartiera un único ciclo de vida, eso haría que esos…
Las decisiones de presentación independientes se interfieren entre sí.

Por ejemplo, una barra de herramientas de renderizado de plugins y una barra de pestañas pueden utilizar separadamente
Superficies para una página de fondo y cada modal:

| Surface         | Contenido nativo              | Cuando una imagen web es útil                                                 |
| --------------- | --------------------------- | -------------------------------------------------------------------------- |
| Página de fondo | Botones de la barra de herramientas y barra de fichas | Un modal o popover web debe cubrir los controles de la página.                     |
| Modal           | Botones de cerrar y confirmar   | El modal se mueve durante un arrastre, o bien, otra superposición web cubre sus controles. |

Cuando se abre un modal, la superficie de fondo puede cambiar a sus imágenes preparadas mientras que
Los controles propios del modal permanecen en su versión nativa cuando es apropiado. Cerrar el modal solicita…
Restauración de los controles de fondo a sus posiciones actuales; sus imágenes son
Eliminado después de la actualización nativa aceptada. Las superficies separadas evitan una partida.
Imágenes de la modal o respuestas tardías sobre la toma de posesión de la página recién expuesta.

## Conectar el renderizador existente

Conecte cada fase al evento correspondiente en su renderizador. Estos fragmentos
Mostrar puntos de ciclo de vida separados, no llamadas que se ejecutan juntas durante la inicialización.
El renderizador proporciona `transport`, IDs de fuente y marcos, revisiones aceptadas y
Su actual planificador de actualizaciones. En este ejemplo, `ownerOf(element)` es el
La búsqueda existente del renderer de la página o modal que posee un control.

### Crear una superficie cuando su propietario esté disponible

Asignar fuentes de control nativas a los contenedores de respaldo existentes. La colección reutiliza
La superficie para actualizaciones repetidas por el mismo propietario. El propietario se pasó a `ensure`.
Es una clave de ciclo de vida, no un filtro de fuente: `surfaces.consider` emite el lote.
A cada superficie. Cada superficie utiliza `eligible` para seleccionar solo sus propios controles;
Dos superficies no deben gestionar el mismo contenedor de respaldo:

```ts
import { createWebProjectionSurface, createWebProjectionSurfaces, type WebProjectionSurface } from '@webview-native-ui/engine';

const surfaces = createWebProjectionSurfaces<HTMLElement, WebProjectionSurface>();
const projection = await surfaces.ensure(page, () =>
  createWebProjectionSurface(transport, {
    namespace: 'my-renderer',
    target: (source) => source.element,
    eligible: (source) => ownerOf(source.element) === page,
    wake: scheduleUpdate,
    blocked: () => transitionIsActive,
  }),
);
```

### Prepararse durante las actualizaciones normales, transferir la responsabilidad al momento de la presentación.

Una actualización nativa aceptada proporciona el aspecto necesario para prepararse. Comienza el traspaso.
Utiliza esa imagen preparada; al final, se solicita la restauración en lugar de una resolución inmediata.
Eliminarlo. Mientras una superficie posee la imagen, excluya su `owners` de lo ordinario.
Rendimiento nativo, por lo que los controles en vivo no aparecen por encima de la capa web que los cubre.
Utilice `visibleOwners` para gestionar la propiedad de la imagen mientras se realiza la restauración. Retire la imagen.
Solo después de que se reconozca la actualización nativa normal.

```ts
// After accepting an ordinary native update:
surfaces.consider(acceptedRevision, sources);

// When the framework reports coverage or motion for this owner:
projection?.begin();

// When that coverage or motion ends:
projection?.end();
// Send the renderer's normal native update, then on its acknowledgement:
surfaces.updated(token, restoredIDs, acceptedRevision);
```

### Retirar una página o el renderizador

Eliminar a un propietario evita que se creen o restauren controles tarde.
Destruye la colección cuando el propio renderizador se elimina.

```ts
await surfaces.delete(page); // Page retirement.
// At renderer teardown:
await surfaces.destroy();
```

## Colocación y monitoreo compartido

El renderizador proporciona IDs nativos y marcos, la propiedad de la fuente, la política de colocación y
Reconocimientos de actualizaciones aceptados. Los eventos del ciclo de vida del framework permanecen fuera de
Motor; no infiere semántica modal a mutaciones arbitrarias del DOM.

Para proxies de respaldo propiedad del renderizador, `canRelocate(target)` permite explícitamente
`begin(layer)` para colocar esos hosts en un layer de superposición proporcionado. El Motor restaura
Orden de parentesco y hermanos después de la restauración, fallo o eliminación. Aplicación
El DOM no se reubicará por defecto, y una aplicación que reencarne un proxy requiere
La precedencia sobre la restauración de su antigua ubicación.

La colección comparte aspecto, cambio de tamaño, orientación y visibilidad del documento.
Escucha a los oyentes a través de sus superficies, e ignora los eventos de imágenes propiedad del Motor. Los renderizadores pueden
Excluye los eventos de proxy propios con `ignoreTarget`. `followMotion(moving, target)`
Utiliza el mapa de elementos en movimiento existente del renderizador para realizar cambios en las imágenes únicamente cuando...
Los anfitriones propios animan; los antepasados transforman y ya mueven las imágenes sin necesidad de realizar pruebas.
Todos los escuchadores y marcos programados se eliminan de la lista.

Llamadas repetidas a `ensure` comparten la creación pendiente o la proyección existente. Eliminación,
La desconexión del DOM o la eliminación del renderizador impide que un resultado tardío se active;
En cambio, el Motor lo destruye. Una creación fallida puede ser reintentada. El renderizador
La página de señales se retira a través de su ciclo de vida existente y se puede inspeccionar `keys()`.
Y `values()` durante su paso de actualización normal. La colección no instala un
Un segundo observador de mutaciones del DOM o una bucle de polling continuo.

## Verificar la transferencia en el renderizador consumidor

Ejecutar una superposición de apertura, desmontaje, un modal en movimiento y eliminación del propietario durante
Restauración. El fondo y el primer plano deben conservar sus propios controles; un tarde
La reconocimiento no debe restaurar al propietario fallecido. Cambie la posición sin cambiar
Se realiza una revisión de la apariencia para verificar la reutilización de imágenes, luego se cambia el contenido o las dimensiones para verificar.
Anulación. También ejercite las imágenes faltantes: el recurso de respaldo ordinario debe permanecer
Disponible sin retrasar el inicio de la superposición.

El Motor coordina la propiedad, pero solo la aplicación que la consume puede verificarla.
Sus opciones de capa y colocación nativa. Implemente el lado nativo utilizando el
[Contrato de transferencia nativo](native-handoff.md), utilizando `NativeUICoveredSnapshots.handle` en iOS y `NativeUISnapshots.handle` en
Android. Se permiten ocultar los límites nativos válidos y las vistas completas; Motor
Valida las solicitudes y convierte las coordenadas de destino. Tu renderizador aún
Se aplica el diseño nativo normal y se reportan los reconocimientos de actualizaciones aceptados.

Para diferentes necesidades de propiedad, consulte [proyección web de nivel básico](web-projection.md).
La programación de actualizaciones es independiente: se puede utilizar la [cola de actualizaciones](update-queue.md) opcional.
Solo cuando se ajuste a la política de reconciliación del renderizador.
