---
title: "Contrato y ciclo de vida de la proyección"
sourceRevision: "d6e205890bb47cc1f699356a5bad18552de59a45acff1f2d38b356df21572027"
---

# Referencia de proyección

Utilice esta documentación del desarrollador para verificar los contratos de integración y los límites de la plataforma. Comience con
[Conceptos y opciones de integración](../concepts.md) para decidir si el Motor es adecuado
Usa tu UI. [Inicialización nativa](../getting-started/initialization.md) Para distinguir lo que es obligatorio
Si se utilizan entradas, configuraciones opcionales y funciones avanzadas de APIs, entonces sigan lo indicado. [Capacitor](../getting-started/capacitor.md),
Guía sobre [Cordova](../getting-started/cordova.md) o [renderer](../advanced/renderer.md).

Esta página aborda la vida útil del DOM, la precedencia de destino, los requisitos del host y las funcionalidades nativas.
Elegibilidad. Para detalles sobre las limitaciones, vea [límites de la plataforma](platforms.md) y [estado de la proyección](state.md).
Para el atributo intent, y [Soporte para contenedores](containers.md) Para hosts HTML/Ionic.

Utilice este contrato cuando decida qué debe sobrevivir una transición. Por ejemplo, un
La modal se cierra mientras que una restauración de respuesta nativa aún está en proceso, y el framework
Sustituye el DOM de la página. La respuesta antigua no debe revelar los controles de la página desaparecida;
Las reglas de vida útil y destino a continuación definen ese límite.

## DOM y vida útil de la página

El registro nativo es independiente del framework de JavaScript. Su selector identifica un único contenedor de respaldo en el documento actual, que puede aparecer después del registro. Si el framework elimina o reemplaza el contenedor, el Engine retira la proyección anterior y vincula el elemento que ahora coincide con el selector. Un arrastre pendiente o una confirmación de dibujo nativo del contenedor retirado no deben retrasar su reemplazo. Al mover el mismo elemento a otro padre se actualizan sus vínculos de desplazamiento, sin que el plugin tenga que registrarlo de nuevo.

Una navegación completa en HTML crea un nuevo documento y una sesión de ejecución. El nativo
La registración instala el tiempo de ejecución en el nuevo documento y conserva el plugin.
Destino de proyección explícito; las imágenes y respuestas pertenecen a su origen.
document. Mantenga las registraciones durante toda la vida del renderizador nativo, en lugar de…
Recreándolas para cada página de framework.

Estas reglas se aplican al registro nativo basado en selector. Un nivel inferior…
`createWebProjectionScope(element)` vincula intencionalmente ese elemento en particular;
El renderizador sigue siendo responsable de reemplazar el alcance cuando cambia los elementos.

El Motor no puede inferir la semántica de transición o modal de cada framework a partir del DOM.
Mutaciones. Utilice las notificaciones de proyección existentes para esas transiciones, y un
Integración explícita de superposición cuando sea necesario. El soporte de Ionic es opcional; no es obligatorio.
Para el manejo habitual de la vida útil del DOM. Los eventos específicos del framework no están instalados.
De forma automática. Creación de vista nativa, restricciones de diseño y SDK.
El ciclo de vida sigue estando propiedad del plugin.

## Contrato de proyección

Una notificación especifica **dónde pertenece la superficie**, no cómo capturarla. El Motor elige el paso a la plataforma específica sin requerir que el plugin mantenga otra copia del estado de proyección.

| Destino previsto | Comportamiento requerido                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `native`             | Mostrar la vista nativa interactiva en la geometría confirmada. Durante el movimiento, utilice el seguimiento nativo compatible o una imagen preparada.              |
| `web`                | Mantenga el contenido nativo por debajo de la capa web que lo cubre, eliminando su proyección nativa; utilice una imagen preparada o la opción de respaldo web del plugin. |
| `none`               | Retire el contenido nativo, las imágenes proyectadas y el contenido de respaldo. Las llamadas de callback para actualizaciones o capturas posteriores no deben mostrarlo nuevamente.                   |

La cobertura sobrepuesta puede temporalmente cambiar `native` a `web`; nunca sobrepasa `none`. Un fallo en la captura no cambia la destino previsto. `failedFallback: native` solo es válido para consumidores que mantienen la colocación nativa por sí mismos, y nunca sobrepasa explícitamente `web`, `none` o la cobertura sobrepuesta.

El Motor se encarga de la preparación de las imágenes y del reconocimiento de su restauración. No debe ocultar los píxeles nativos antes de que los píxeles de reemplazo estén listos, ni retirar los píxeles de reemplazo antes de que la restauración nativa tenga éxito. El movimiento de posición únicamente reutiliza el contenido preparado; los cambios en apariencia, tamaño e identidad del renderizador lo invalidan. Una imagen faltante utiliza inmediatamente el recurso de respaldo declarado, en lugar de esperar a capturarla durante una transición.

El reenvío de registros y notificaciones mantiene la última intención al inicio y al reencuentro; no reproduce los eventos de negocio. La destrucción retira el registro y las imágenes almacenadas en caché. Las notificaciones son una intención, no promesas de finalización: una API que promete la ocultación completa debe esperar el reconocimiento explícito de retiro descrito en los requisitos de superficie DOM y nativo.

Un renderizador existente que verifica la visibilidad en CSS puede llamar a `getUnprojectedVisibility(element)` desde el paquete npm. Este renderizador lee la visibilidad actual, tanto la creada por el desarrollador como la heredada, sin tener en cuenta las reglas de ocultamiento del motor. Además, restaura la propiedad de proyección antes de devolver el resultado. No se deben utilizar los atributos del marcador del motor para inferir la propiedad de proyección, ni se deben modificarlos en un plugin que consume el resultado. Para evitar que las mutaciones realizadas por el motor afecten la validación del renderizador, consulte [integración con el DOM del renderizador](../advanced/web-projection.md). Este helper realiza una lectura de estilos y puede activar observadores de atributos; no elimina los costos de medición o transporte.

## Requisitos DOM y nativos de la superficie

`projectionSelector` es un requisito y debe asignarse a **un contenedor existente cuando se inicie la proyección**, utilizando un selector CSS válido. Se admiten selectores de ID, clases, atributos y descendientes; cero o múltiples coincidencias dejan el contenedor nativo oculto. El motor no crea el contenedor de respaldo ni selecciona su tamaño, ubicación, capa o índice z. Se mantiene el diseño normal del contenedor y cualquier control interactivo web; un espacio en blanco de tamaño cero no es un contenedor de respaldo útil. Se trata de un ámbito fijo, no de una raíz de búsqueda.

El contenedor no necesita existir en el momento de la registración. Un DOM faltante espera sin mostrar contenido nativo; su reemplazo crea una nueva vinculación y elimina las imágenes antiguas. El motor preserva los hijos del contenedor, los escuchas y los valores. La vista nativa se pasa a través de `view`; un grupo de controles puede utilizar su contenedor nativo común. El motor gestiona el identificador interno, por lo que no se requiere una lista de ID ni un diccionario de vistas. Las superficies independientes utilizan registraciones separadas.

A Web Component host can be the destination, for example `projectionSelector: 'native-ad[placement="home"]'`. Give the host a layout box (`display: block` with the intended dimensions); the engine observes insertion, removal and selector attribute changes. The selector runs in the document and does not search inside shadow roots. The engine suppresses fallback content and pseudo-elements in the light DOM and open shadow roots during projection. Closed shadow content cannot be inspected and must inherit the host's `visibility`; provide a container whose shadow/slot structure can display the inserted image.

Consulte [Soporte para contenedores de proyección](containers.md) para las tablas de elementos HTML y Ionic completas, las condiciones de tamaño y un ejemplo de envoltorio.

### Requisitos de superficie nativos

Cuando un plugin muestra varias vistas nativas que se mueven de forma independiente, por ejemplo:
Varios anuncios en un feed en movimiento—crear un registro separado para
Cada vista y le da a cada una un selector que corresponde a su propio contenedor DOM. Esto permite
Un movimiento, ocultación o reemplazo de una vista sin cambiar la proyección de otra vista.

Si esas registraciones comparten notificaciones de plugins, utilice `receiveListeners.match`.
Para redirigir cada notificación a su registro correspondiente. Los campos de coincidencia son
Elegido por tu plugin, no identificadores de motor reservados. Por ejemplo, incluir
`viewKey` para identificar el elemento mostrado y `instanceId` para distinguir los elementos sucesivos.
Instancias cargadas para ese elemento:

```swift
match: ["viewKey": viewKey, "instanceId": instanceId]
```

```kotlin
match = mapOf("viewKey" to viewKey, "instanceId" to instanceId)
```

Incluya los mismos campos en el payload de la notificación. Deshágase de la registración antigua.
al reemplazar su contenido cargado, incluso si el contenedor nativo se reutiliza, así que
Las notificaciones de la instancia anterior no pueden afectar la sustitución.

Para las vistas del SDK de terceros, mantén el cargamento y el manejo de la interacción en tu plugin.
Utilice `canCapture` para informar si el contenido actual puede ser capturado bajo
Reglas del SDK y condiciones de captura compatibles con tu integración. Por ejemplo, un
El SDK de publicidad puede requerir un manejo diferente para contenido de video y contenido estático.
El Motor no otorga permiso para capturar contenido de SDK o reemplazarlo.
Manejo de clics e impresiones.

Para los consumidores de SDK que no tienen una alternativa web equivalente, establezca `failedFallback: .native`.
En iOS o `failedFallback = NativeUIProjection.FailedFallback.NATIVE` en Android.
El valor por defecto es `.web` / `WEB`, lo que preserva a los consumidores existentes. Si se realiza un movimiento automático…
No se puede utilizar una imagen preparada (no está lista, la captura no es compatible o la transferencia fue rechazada).
`native` conserva la vista nativa en tiempo real y mantiene el DOM de respaldo oculto. El consumidor
Se debe continuar posicionando esa vista; esta opción no crea un desplazamiento nativo.
tracking on Android. Explicit `web`, `none`, and overlay coverage take precedence:
Esta opción nunca eleva una vista nativa por encima de un nivel web intencionalmente oculto.

En Android, los consumidores cuyo método hide asincrónico promete que todos los píxeles han sido eliminados.
“Disappeared” debe llamar a `projection.hide { completed -> ... }` y se resuelve solo cuando
`completed` is true. Native handoff copies disappear immediately; completion waits
Para la retirada sincrónica del proxy web. Un tiempo límite reporta un error, no un éxito.
Llame a `projection.show()` cuando se presente nuevamente, además de los eventos normales del plugin.
Esto también preserva la intención de presentación si la suscripción al evento aún está en curso.

La observación de desplazamiento sigue a los antepasados del árbol compuesto, incluyendo las posiciones asignadas.
Los eventos de desplazamiento no compuestos dentro de un árbol de sombra de Ionic se observan en su fuente;
Las aplicaciones no agregan un escuchador adicional ni despachan eventos de documento sintéticos.
Los oyentes siguen el proceso de reparentación del host y la asignación de slots, y se eliminan al finalizar el proceso.

El desplazamiento es interno: iOS utiliza una asociación de desplazamiento nativo que se ajusta de manera única cuando está disponible; de lo contrario, incluyendo Android, el desplazamiento utiliza temporalmente la imagen preparada y restaura el contenido nativo después de que la acción se estabilice. El manejo automático del desplazamiento nunca sobrepasa los valores explícitos de `web` o `none`. Las capturas o geometrías no compatibles mantienen el fallback normal del DOM; no se espera una nueva captura en el camino de transición. El destino explícito más reciente sobrevive a la recarga de WebView, y las respuestas de documentos antiguos no pueden completar las solicitudes de un nuevo documento.

El canal interno se limita al marco principal. Capacitor los orígenes provienen de la `capacitor.config.json`: `server.url` tiene precedencia sobre el nombre de host/esquema local. Para anularlos, pase exacto `allowedOrigins` (en Android, a `install` antes de la navegación; los registros los heredan). `allowNavigation` ni la corriente WebView URL expande este conjunto. Android requiere WebView's `WEB_MESSAGE_LISTENER` y `DOCUMENT_START_SCRIPT` características; el registro falla explícitamente en no soportado WebView implementaciones. No use orígenes comodín para navegar remotamente WebViews.

Para modos de captura, superficies translúcidas, color de la imagen y almacenamiento privado, vea
[Límites de captura y plataforma](platforms.md). Puente de renderizado personalizado y desplazamiento
Las conexiones están documentadas en [native handoff](../advanced/native-handoff.md).

[Descripción general de la documentación](../README.md)
