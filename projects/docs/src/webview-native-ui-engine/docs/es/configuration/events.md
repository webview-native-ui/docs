---
title: "Notificaciones"
sourceRevision: "96734d252ef2d23df15b3d25f52bda7afdd9e042842e0b4c4cafc017c530adf0"
---

# Notificaciones del plugin de conexión

Use `receiveListeners` cuando el contenido o la presentación nativa cambia después de la inicialización.
Estas son notificaciones de cambio exitoso, no interceptación de métodos.
[Capacitor](../getting-started/capacitor.md) y [Cordova](../getting-started/cordova.md) Las guías muestran dónde
Para enviarlos; esta página define el contrato de evento compartido.

Por ejemplo, al seleccionar otra pestaña nativa, se cambia el elemento resaltado, pero no
La posición de la barra. Sin una notificación de actualización, abrir una hoja web puede reutilizarse.
una imagen de la antigua selección. Emite el evento de selección exitosa del plugin y
Incluya esto en `update`. Una operación de ocultamiento es diferente: dirija su evento a `none`.
Por lo tanto, una actualización posterior para el aspecto no puede hacer que la barra oculta vuelva a aparecer.

## Inicio y enrutamiento

El envío de notificaciones desde el plugin permite que el Engine conserve la última ubicación de destino coincidente antes de que la ejecución web se suscriba. No es necesario utilizar ninguna variable de estado separada ni callback de estado inicial. Se mantiene la entrega de eventos de la aplicación del plugin sin necesidad de reproducir notificaciones, actualizaciones o acciones del usuario. Sin una notificación de destino, el Engine infiere la ubicación inicial a partir de la visibilidad de la vista nativa. La registración debe existir antes de que se envíen las notificaciones que debería observar.

Si tu plugin posee múltiples registros, envía la notificación a cada registro; `receiveListeners.match` selecciona la superficie que lo posee. Las actualizaciones de apariencia no cambian el destino. El renderizador sigue teniendo la posición y visibilidad nativas antes de la conexión.

Con el fallo web por defecto, el desplazamiento sin una imagen preparada o sin un enlace de desplazamiento nativo mantiene el fallo web visible hasta que el renderizador confirma la ubicación nativa actual con su notificación de destino nativo. Una actualización de apariencia por sí sola no constituye esa confirmación. Los consumidores que eligen la recuperación de fallos nativos deben mantener su propia geometría nativa actual.

## Elija eventos de actualización y presentación exitosos.

Todas las declaraciones de eventos recibidos pertenecen a `receiveListeners`. Su lista `update` actualiza la imagen y cualquier asociación de valores configurada; su lista `projection` selecciona el destino; y su opcional `match` filtra las notificaciones para la superficie que los genera.

| Notificación                            | ¿Dónde emitirlo en el plugin existente?                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------- |
| `appearanceChanged` (un evento de `update`) | Después de una actualización exitosa de apariencia nativa, como `setColors`                      |
| `transitionStarted` (`web`)             | Antes de que el DOM de respaldo comience a moverse o que una capa web cubra la vista nativa.           |
| `shown` (`native`)                      | Después de la operación de mostrar existente del plugin, o cuando se regresa de la proyección web |
| `hidden` (`none`)                       | Después de la operación de ocultamiento existente del plugin                                            |

Los nombres en los ejemplos son convenciones que usted elige, no métodos reservados del motor. Un evento `update` actualiza la imagen preparada y los valores configurados, sin cambiar el destino solicitado. No se llama a `setColors` nuevamente.

Emite `transitionStarted` antes de que DOM comience a moverse, `shown` cuando se solicite nuevamente la proyección nativa, y `hidden` después de la operación de ocultamiento propia del plugin. La captura nativa, la conversión URL, la preparación de imágenes, el reconocimiento de dibujos, la retirada de imágenes y la limpieza de los receptores se realizan dentro del motor. El motor nunca invoca los métodos `show`, `hide`, de selección o carga de anuncios del plugin. Finaliza el registro con `projection.destroy()` en iOS o `projection.close()` en Android cuando el renderizador se destruye. Se mantiene el registro durante toda la vida del plugin y se llama al método nativo APIs en el hilo UI.
