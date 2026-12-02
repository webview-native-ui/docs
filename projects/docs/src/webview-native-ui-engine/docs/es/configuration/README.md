---
title: "Configuración del registro"
sourceRevision: "12ed6d5fd957aeeb3d02a7d7b7f6b2037abd4b1f0c9e83f781742a8f5c9443d2"
---

# Configurar un registro nativo

Comience con [Inicialización básica](../getting-started/initialization.md). Los ajustes a continuación pertenecen a
A esa misma registración; añada solo aquellos que son requeridos por su componente.

## Comportamiento opcional

Opcional significa que existe un valor predeterminado; no obstante, un cambio en el valor de UI no puede omitir las notificaciones.
Por ejemplo, una selección de pestañas cambia su apariencia, incluso si la barra de pestañas permanece en el mismo lugar.
En la misma posición: incluir la notificación de selección exitosa en `receiveListeners.update`.

| Entrada                   | Cuando se omite                                                                                                                                | Caso y razón para configurarlo                                                                                                                                                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `receiveListeners`      | No se han suscrito eventos de plugins. La intención inicial proviene de la visibilidad en la vista nativa; el manejo del DOM interno y de la desplazamiento sigue en marcha.              | Una selección de tabulaciones cambia el elemento resaltado: conectar `update` para actualizar píxeles y valores vinculados, `projection` para cambios en la presentación, y `match` para el enrutamiento por superficie. Ver [Conexión de eventos](events.md#choose-successful-update-and-presentation-events) Y la redirección de `receive` en la guía de Cordova. |
| `readValues`            | No hay valor nativo para DOM.                                                                                                               | Un cambio de estado nativo ocurre mientras su estado de reserva está oculto: se lee su estado actual para que el estado de reserva no devuelva el valor anterior. Ver [Vinculaciones de valores](values.md).                                                                                                                                           |
| `values`                | Con `readValues`, todos los claves devueltas se convierten en atributos de tipo `data-native-ui-value-*`. Sin `readValues`, no se produce ningún reflejo.                | Un elemento personalizado se renderiza desde `checked` en lugar de a través de atributos: una asociación entre clave y propiedad del host. Esto no sintetiza eventos de la aplicación.                                                                                                                                                              |
| `captureDelayMs`        | Se permite un tiempo de 50 ms para la captura y la resolución.                                                                                                           | Un resaltado con tabulador todavía se anima cuando llega el evento de selección: espere a que los píxeles se asienten. Ver [Tiempo de captura](capture.md); esto no retrasa la apertura de la superposición.                                                                                                                                        |
| `canCapture`            | Devuelve true; las comprobaciones de geometría y plataforma del motor todavía se aplican.                                                                              | Un SDK cambia del contenido estático que puede ser capturado a videos restringidos: evita la captura de contenido que no cumpla con los requisitos. Restablece la elegibilidad para el contenido actual.                                                                                                                                                              |
| `failedFallback`        | Utilice el fallback web ordinario cuando no haya una imagen adecuada disponible.                                                                          | Una vista de SDK no tiene un sustituto web útil: manténgala nativa solo durante movimientos automáticos, siempre y cuando el renderizador mantenga su posición. La cobertura web explícita y `none` siguen teniendo prioridad. Ver [Política de fallo](../reference/projection.md#native-surface-requirements).                                       |
| `allowedOrigins`        | Capacitor: se utiliza `server.url` o el nombre de host/localísta local; se utiliza localhost por defecto cuando no existe configuración de servidor de aplicación. Cordova: localhost por defecto. | Sobre la configuración programática o un origen de confianza más restringido: en Android, establece `install` antes de la navegación; las registraciones heredarán este valor. Ver [Coincidencia de origen](../reference/projection.md).                                                                                                              |
| `runtime`               | Capacitor.                                                                                                                                  | **Requerido para integraciones con Cordova**Seleccione Cordova para que las notificaciones y los recursos URLs utilicen su transporte.                                                                                                                                                                                                 |
| `captureMode` (Android) | `COMPOSITED`, incluyendo el fondo visible.                                                                                             | Una tarjeta opaca pasa rápidamente junto al contenido adyacente: `VIEW` captura la tarjeta sola, en lugar de los píxeles del área circundante. No la utilice para contenido translúcido, video o SurfaceView. Ver [Elegibilidad para la captura](../reference/platforms.md#android-capture-modes).                                                 |

El motor expone [intención de presentación](../reference/state.md) por separado de
Valores de componente. Ninguno requiere un envoltorio de Engine en el lado de la aplicación. Ionic
La detección de superposiciones es un [inicializador compartido](ionic-overlays.md) separado, que se puede activar voluntariamente.
No es un argumento de registro. Para los superposiciones propiedad de la aplicación, los complementos pueden
[Reexportar, pausar/continuar](pause-resume.md) para que las aplicaciones delimiten explícitamente sus
Superposiciones.

[Descripción general de la documentación](../README.md)
