---
title: "Vista general de la documentación"
sourceRevision: "7ebbbea5c8145b6a73f8cdfac9b5d8cadb68978b49eed9a627ab79c91761a373"
---

# Documentación

Comience con [registro básico](getting-started/initialization.md) para conectar una vista nativa con su contenedor DOM. Luego, siga la guía del host para [Capacitor](getting-started/capacitor.md) o [Cordova](getting-started/cordova.md). El [modelo compartido](concepts.md) explica cómo funcionan el desplazamiento, las superposiciones y la interacción entre los dos niveles.

## Elija el problema que necesita resolver.

| Caso                                                                                     | Comience aquí.                                                                                            | ¿Por qué?                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Una vista SDK nativa válida pertenece a un feed web en movimiento.                              | [Registro básico](getting-started/initialization.md) y [Límites de la plataforma](reference/platforms.md) | Se le une al contenedor DOM correspondiente; el seguimiento nativo o la presentación temporal de la imagen depende de la plataforma y el diseño.   |
| Un modal web debe cubrir la barra de pestañas nativa de un plugin.                                         | [Registro básico](getting-started/initialization.md), entonces el guía de integración con el framework         | Registre la vista y su host DOM, luego conecte el ciclo de vida de la superposición; el Motor coordina la transferencia y la restauración. |
| Un fallback oculto se devuelve con la antigua selección de alternancia.                                  | [Enlaces de valores](configuration/values.md)                                                             | Refleja los datos nativos actuales en el host de respaldo, independientemente de dónde se muestren.                           |
| Los botones de la barra de herramientas de fondo y los botones modales en primer plano necesitan diferentes períodos de transición. | [Superficies de renderizador](advanced/renderer.md)                                                             | Separe los propietarios de modo que el cierre de una superficie no pueda restaurar los controles de otra.                                           |
| Un renderizador existente se sobrepasa con las actualizaciones o pierde el reconocimiento nativo.                  | [Cola de actualización](advanced/update-queue.md)                                                              | Serializar los pasos de estado fresco y reconciliar la conexión sin tener que reproducir las acciones del usuario.                           |

El orden de lectura completo se detalla a continuación. Pasa de las secciones avanzadas de APIs, a menos que tu renderizador cuente con los recursos necesarios para manejarlas.
El trabajo se describe en sus casos.

## 1. Comprenda el enfoque

[Conceptos y limitaciones](concepts.md) explica qué posibilidades ofrece la proyección, cómo
Diferencia del UI nativo en vivo y del fallback web; las responsabilidades permanecen con…
El plugin.

## 2. Inicializar e integrar

Lea [Inicialización básica](getting-started/initialization.md) para conocer los requisitos mínimos.
Y se requieren ciertas entradas. Luego, elija uno de los guías de plataforma-y-marcador:

- [Plugin de condensadores](getting-started/capacitor.md): dependencias, conexiones nativas del plugin, reenvío de eventos y desinstalación.
- [Plugin de Cordova](getting-started/cordova.md): el mismo proceso de registro, inicio y manejo de recursos con Cordova.

Ninguna de las rutas requiere un segundo envoltorio de Engine en el lado del desarrollador ni funciones avanzadas.
APIs del renderer.

## 3. Añadir comportamiento opcional

[Configuración de registro](configuration/README.md) enumera los valores por defecto y las situaciones en las que se aplican.
Eso requiere cada opción por separado. Lea solo los detalles relevantes:

- [Notificaciones](configuration/events.md): informa al Motor cuando cambian aspecto o presentación.
- [Bondades de valores](configuration/values.md): mantener los datos de la componente del host de respaldo alineados con el estado nativo.
- [Tiempo de captura](configuration/capture.md): prepara los píxeles después de que la apariencia nativa se haya estabilizado.
- [Overlays de Ionic](configuration/ionic-overlays.md): conecta la cobertura de Ionic con un único inicializador de aplicaciones compartido.
- [Overlays web personalizados](configuration/pause-resume.md): permite reexportar funciones de pausa/continuación desde un plugin, de modo que las aplicaciones puedan personalizar sus propios overlays.

## 4. Utilice APIs avanzado cuando cuente con un renderizador.

[Elige una API avanzada](advanced/README.md) Antes de agregar uno. Estas guías abordan
Diferentes necesidades de los renderizadores existentes; no son una secuencia de pasos de configuración obligatorios.

- [Superficies de página y modal](advanced/renderer.md)
- [Proyección web a nivel básico y procesamiento por lotes](advanced/web-projection.md)
- [Conexiones nativas para transferencia de datos y desplazamiento](advanced/native-handoff.md)
- [Colocación de Android aplazada](advanced/android-placement.md)
- [Actualizar serialización y recuperación](advanced/update-queue.md)

## Referencia

Utilícenlos para verificar los contratos y el comportamiento admitido al implementar cualquiera de las rutas:

- [Contrato de proyección y vida útil](reference/projection.md)
- [Soporte para contenedores HTML e Ionic](reference/containers.md)
- [Intención de presentación observable](reference/state.md)
- [Límites de captura y plataforma](reference/platforms.md)

## Colaborar

[Desarrollo y lanzamientos](maintenance.md) cubre la estructura del repositorio, local
Verificación, CI y publicación. No es necesario para el uso del Motor.

Para la adquisición de contactos nativos, la integración con Windows y los eventos de tiempo, consulte [pre-interacción de captura](advanced/preinteraction-capture.md).

Para la solución de uso de la API privada activada por defecto para la captura de Liquid Glass en iOS y cómo desactivarla, consulte [captura de Glass experimental](experimental/glass-capture.md). No se trata de una API de Apple compatible.
