---
title: "Conceptos y límites"
sourceRevision: "d9212c9dd7d554bf845bbec3b2217bd32eb6850359e071c8051d35f39f3ef594"
---

# Native UI en pantallas guiadas por web

El objetivo es combinar la flexibilidad de los diseños web y la navegación con las características nativas.
Controles y capacidades en una sola pantalla. Las aplicaciones conservan su interfaz Web-driven UI.
Los plugins proporcionan componentes nativos. El Motor coordina la presentación entre
De esa manera, cada componente puede coexistir con la pantalla circundante en todo el diseño.
Cambios, interacción y navegación.

## ¿Por qué una llamada de puente no es suficiente?

Crear una vista nativa no le otorga un lugar en el DOM. Una vista por encima de…
WebView no sigue automáticamente un contenedor en movimiento ni participa en él.
Orden de recorte y apilamiento. Un `z-index` web más alto no puede cubrirlo. Simplemente
Ocultarla y mostrarla puede revelar un aspecto diferente o restaurarla a su estado original.
Posición obsoleta.

El modelo de integración compartido es una vista nativa emparejada con un contenedor DOM.
El contenedor identifica dónde pertenece el componente en la pantalla web. El plugin
Proporciona contenido nativo e informa sobre los cambios; el Motor coordina la medición.
Apariencia preparada y la transferencia entre las capas de presentación.

## Cómo se ve la coexistencia

Estas situaciones comparten el mismo modelo de presentación. Cada integración conecta las notificaciones de ciclo de vida y valor que necesita:

| Situación                                                | Experiencia deseada                                                                 | Cómo ayuda el modelo compartido                                                                                           |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Un anuncio nativo válido se encuentra en un feed web.      | Se mantiene alineado con el contenido a medida que el lector despliega la página.                           | El contenedor DOM proporciona la geometría; el seguimiento nativo o la proyección web temporal se ajustan a los movimientos.     |
| Se abre una alerta web sobre los controles de navegación nativos.        | La alerta cubre su apariencia, y luego la interacción nativa vuelve a funcionar cuando se cierra. | Notificaciones de ciclo de vida o cobertura de solicitudes del adaptador Ionic; el Engine coordina la transferencia y restauración de imágenes. |
| Una página o modal cambia de diseño.                           | Sus controles nativos devuelven los datos en la ubicación actual, en lugar de un rectángulo antiguo.   | La geometría y la restauración se coordinan con la vida útil del contenedor que lo posee.                                       |
| Un cambio de estado nativo ocurre cuando su alternativa web está oculta. | Volver al HTML no revela el valor antiguo.                                   | Las asociaciones de valores opcionales reflejan los datos del componente de forma independiente de la presentación.                                        |

El desplazamiento no siempre significa mover una vista nativa en tiempo real. Soporte para desplazamiento en iOS.
Los diseños pueden utilizar conexiones nativas de desplazamiento; Android utiliza una presentación de imágenes temporales.
Y los diseños no compatibles siguen la política de fallback configurada. Las imágenes no
Proporcionar interacción en vivo con el SDK. Consulte [límites de la plataforma](reference/platforms.md) y
[Restricciones de vinculación de desplazamiento](advanced/native-handoff.md#native-scroll-tracking).

El Motor prepara imágenes mientras el contenido nativo está disponible y las conserva.
Hasta que se reconozca la restauración nativa. La preparación se realiza…
Separe esta documentación del desarrollador de la presentación, de modo que al abrir una superposición no se espere la captura.
Las decisiones de ciclo de vida específicas de la aplicación todavía requieren notificaciones; se trata de registrar una
La vista no detecta automáticamente las sobreposiciones de cada framework.

## Tres presentaciones, con diferentes propósitos.

| Presentación     | Lo que ve el usuario                                    | ¿Por qué se utiliza?                                                                |
| ---------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| Vista nativa en vivo | El control interactivo real o la vista del SDK elegible   | Interacción y renderización nativas normales.                                      |
| Proyección web   | Imagen preparada, no interactiva, dentro de un contenedor DOM.   | La apariencia nativa puede moverse con el contenido web o estar debajo de una superposición web. |
| fallback web     | El HTML propio de la aplicación, o su estado vacío elegido | La integración sigue siendo útil cuando no se puede preparar una imagen adecuada.      |

Una proyección no es un segundo control en vivo. No reenvía los clics, no anima nada.
Se puede cambiar el video, o reordenar la vista nativa que se muestra debajo de los elementos DOM individuales.
Los destinos configurados `native`, `web` y `none` indican dónde debe ir el contenido.
pertenecer; el Motor elige el mecanismo de transferencia. Ver el
[Contrato de proyección](reference/projection.md#projection-contract) para determinar la precedencia exacta.
Reglas de restauración.

## ¿Por qué la integración proporciona un contenedor DOM?

El contenedor le da al image su lugar en el diseño de la aplicación y en el nivel de la misma.
Estructura. Un rectángulo nativo por sí solo no puede indicarle al Motor qué modal, qué clipping...
El ancestro o la región de desplazamiento debe contener la imagen. El contenedor ya puede
Mantener un fallback web; su contenido y los escuchadores sobreviven a la proyección.

Para un anuncio, podría tratarse de un elemento `native-ad` en un feed en movimiento. Para una barra de pestañas,
Puede ser un contenedor de navegación alternativo debajo de la capa de superposición de la página.
Elija un [contenedor compatible](reference/containers.md) con el diseño deseado.
El motor no crea el diseño de la aplicación ni proporciona anuncios o pestañas.
Implementación de barra.

## Elija la integración más pequeña que se adapte.

| Lo que estás construyendo                                                                           | Comience aquí.                                             | ¿Por qué esta ruta?                                                                                                     |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Un complemento de Capacitor que exibe una vista nativa, como una barra de pestañas o una vista de publicidad interactiva. | [Guía de configuración del plugin Capacitor](getting-started/capacitor.md) | El registro nativo se encarga de la inicialización en tiempo de ejecución, las mediciones y las confirmaciones de transferencia; se mantiene la API de plugins existente. |
| Un plugin de Cordova con las mismas necesidades                                                             | [Guía de plugins Cordova](getting-started/cordova.md)     | El mismo ciclo de vida utiliza los ganchos nativos de Cordova y el gestor de recursos.                                               |
| Un renderizador que ya está procesando varios controles en varias páginas y modales.                               | [Guía de renderizador](advanced/renderer.md)                 | Grupie los controles según su ciclo de vida, manteniendo al mismo tiempo la ubicación existente del renderizador y su protocolo de actualización.                 |
| Una aplicación Ionic que utiliza un plugin habilitado para Engine.                                             | [Guía de superposición de Ionic](configuration/ionic-overlays.md) | Un monitor compartido conecta el ciclo de vida de la superposición de Ionic a la cobertura de proyección.                                        |

Consulte [inicialización nativa](getting-started/initialization.md) para obtener información sobre la registración mínima.
Y una guía sobre los ajustes opcionales en comparación con los ajustes avanzados de APIs.

Un modal en la web por sí solo no requiere el renderizador APIs. Comience con el rendimiento nativo.
Registro de `NativeUIProjection` a menos que ya posea múltiples controles.
Reconciliación. Las aplicaciones normalmente obtienen soporte del Motor a través de una integración.
Se puede utilizar plugins en lugar de crear registros por sí mismos. Otros marcos web también pueden hacerlo.
Utilizar sus propias notificaciones de transición; Ionic es opcional.

## Donde las responsabilidades se encuentran

| Motor                                                              | Consumo de plugins                                                     |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Medición del DOM, geometría de la imagen y conexiones nativas de desplazamiento soportadas | Creación, asociación, posicionamiento y dimensionamiento de vistas nativas             |
| Inicio de sesión, suscripciones a eventos y reconocimientos de dibujo nativos       | Proporcionando el DOM de respaldo en el nivel correcto                      |
| Caché de imagen preparado, decodificación, visualización y retiro              | Informar sobre cambios en el aspecto y el destino previsto de la proyección. |
| Captura nativa e imágenes de retorno temporal                          | Proporcionar vistas nativas y elegibilidad para la captura con el SDK                   |
| Anulación de imágenes, limpieza de tokens y desmontaje de observadores             | Acciones de negocio propias y el fallback web interactivo             |

Un contenedor DOM no necesariamente contiene una alternativa web interactiva: un plugin de botones puede proporcionar un botón HTML como su alternativa, mientras que un plugin de publicidad puede dejar el contenedor vacío cuando el contenido nativo no está disponible. El paso de imágenes es explícito y no interactivo. El motor nunca reenvía los clics a través de una imagen ni reemplaza el manejo de clics e impresiones del SDK.

Las registraciones nativas también pueden [reflejar los valores actuales de los componentes](configuration/values.md).
A su host de respaldo. Esto es independiente de la [intención de presentación](reference/state.md):
La pestaña seleccionada corresponde a los datos de la componente, mientras que `native`, `web` y `none` describen el lugar en el que se encuentra.
Pertenece a ellos. Los eventos de la aplicación y la integración con el framework siguen siendo de su responsabilidad.
Adaptador de componente.

## Decida si los límites se ajustan a su UI.

Las imágenes congelan tanto el control como cualquier fondo capturado. El contenido que debe permanecer…
La presentación en vivo o interactiva, cuando está cubierta por las necesidades del proyecto, requiere una política de presentación diferente. SDK
Las restricciones de captura todavía se aplican, y algunos efectos de compositor de plataforma, incluyendo
Los Liquid Glass pueden diferir en su apariencia real. El Motor
No se promete una captura pixel-identicamente idéntica de cada vista nativa.

Validea tus fondos reales, transiciones de superposición y restauración en los dispositivos compatibles.
Dispositivos. Si la captura no está disponible, decida qué debería ver el usuario en la web.
Antes de integrar, utilice el fallback. Lea la [referencia de captura y plataformas](reference/platforms.md).
y el [contrato de proyección](reference/projection.md) para las políticas de elegibilidad y fallo.

[Descripción general de la documentación](README.md)
