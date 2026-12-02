---
title: "Posicionamiento diferido en Android"
sourceRevision: "635ca25b59dc6382eaa179e35382f93855d7d3a8f41f46d2f41d7a0a4223f343"
---

# Colocación diferida en Android

Utilice esto solo cuando un renderizador existente retrasa la colocación nativa mientras es opaco.
La imagen posee la presentación. Las registraciones básicas no requieren estos llamados a backticks.

Por ejemplo, un anuncio nativo opaco se desplaza a través de un feed en movimiento.
Una vez que su imagen sigue el DOM, se repite el proceso de presentación de la vista nativa oculta, lo que añade…
Trabajar sin cambiar los píxeles visibles. Definir ese posicionamiento y aplicar la versión más reciente.
Posicionar antes de revelar el contenido nativo, para que no vuelva al antiguo estado.
Ubicación. Mantenga el seguimiento de la ubicación ordinaria si la vista no puede utilizar una imagen opaca.

Los consumidores Android VIEW pueden leer los datos `isProjecting` en el hilo UI después de que se produzca un éxito.
Definir cover para redefinir el trabajo de colocación del mismo tamaño que el nativo. Solo se mantendrá la colocación más reciente aceptada;
Se continúa validando la secuencia/generación, y se procesan inmediatamente operaciones como ocultar, ajustar el tamaño y finalizar el proceso.
Se debe proporcionar `beforeNativeReveal` para aplicar ese posicionamiento pendiente de forma sincronizada antes del normal.
La restauración, la recuperación de fallos o la liberación de la imagen activa revelan los píxeles nativos. El motor
Se limpia `isProjecting` antes de invocar la callback, por lo que la aplicación de la colocación no debe retrasarse.
De nuevo. La llamada de retorno puede ejecutarse sin que haya trabajo pendiente y debe ser idempotente. Eliminar el consumidor.
Trabajando en la función de ocultar/destruir y validar la identidad de la vista cargada antes de aplicarla.
La llamada de retorno no sustituye las invalidaciones de contenido/tamaño ni el seguimiento de la geometría en JavaScript.

### Colocación final al regresar de una imagen opaca (Android)

Un plugin que normalmente mide y publica la ubicación nativa en cada desplazamiento puede optar por…
A la transferencia final de la ubicación. Pasar `updatePlacement: (JSONObject) -> Unit` a ella.
Registro de `NativeUIProjection` en Android y vinculación de su host web.
`bindProjectionPlacement(element, measure, invalidate)`.

- `binding.projected` becomes true only after native confirms the image handoff.
  Aunque es cierto, el plugin puede reutilizar la última ubicación del host en toda su extensión.
  Se realizan lotes y se omite la medición. Otros hosts continúan con sus actualizaciones habituales.
- La función `measure()` devuelve un objeto JSON de forma sincrónica. El motor lo incluye en el
  Solicitud de restauración existente (o solicitud de recuperación de imagen activa). Valida de forma nativa.
  El token de imagen activo y la identidad de View, llaman a `updatePlacement`, luego revelan
  Nativo y reconoce su ventaja. No se introduce un viaje adicional en puente.
- El plugin debe validar su propia identidad, generación y secuencia por host.
  `updatePlacement`. Se utiliza para rechazar una ubicación obsoleta o inválida. Una actualización final.
  Por un lado, no se debe permitir que las actualizaciones para un host afecten a otro host.
- La función `invalidate()` se llama después de una solicitud de transferencia fallida. Borra la información optimista.
  Cachés de colocación/deducción y programación de la reconciliación de colocación ordinaria.
- Deshaz la unión cuando se desconecta un host. La propiedad de la sesión evita que un host antiguo continúe activo.
  Reconocimiento retrasado de la registración, debido a la cancelación de una nueva registración.
  Estado de proyección. La pausa, la visibilidad del autor y los cambios en el diseño deben seguir utilizándose.
  Los caminos normales de visibilidad/invocación del plugin.

Esta opción de registro no cambia los registros sin utilizar `updatePlacement`. Android rechaza esta opción.
`updatePlacement` a menos que `captureMode = CaptureMode.VIEW`; video en vivo y otras capturas no aptas
Se continúa con el seguimiento del posicionamiento nativo bajo `failedFallback = NATIVE`.
