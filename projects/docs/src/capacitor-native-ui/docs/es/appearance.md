---
title: "Apariencia clara y oscura"
sourceRevision: "f690f6d9b3a88896d6dd4dd1b409e277ee719d64099c6704b6742ffa0f47f598"
---

# Apariencia clara y oscura

Native UI lee el estilo calculado de cada elemento de fuente proyectado y envía su apariencia de luz/oscuridad al renderizador nativo. Configura la apariencia en tu CSS web; no existe una opción de inicio separada para el modo oscuro nativo.

## Cómo se resuelve el aspecto visual

La primera fila aplicable gana:

| Prioridad | Estilo de fuente calculado                                    | Resultado:                                                                                                                        |
| -------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1        | El parámetro `--ios27-color-scheme` proporcionado por el tema no está vacío.       | `dark` selecciona el estilo oscuro; otros valores seleccionan el estilo claro. El tema de iOS 27 proporciona este marcador a través de sus hojas de estilo claro y oscuro. |
| 2        | `--ion-background-color-rgb` proporciona tres canales RGB. | Infiere si es oscuro o claro en función de la luminosidad del fondo.                                                                          |
| 3        | En CSS, `color-scheme` solo contiene `dark` o solo `light`.  | Se utiliza ese esquema. `light dark` no selecciona un único aspecto del diseño.                                                           |
| 4        | Ninguno de los anteriores.                                        | Utiliza la configuración `prefers-color-scheme: dark` del sistema.                                                                       |

Los marcadores temáticos y los valores de fondo Ionic tienen precedencia sobre `color-scheme`. Cambiar sólo un fondo arbitrario CSS o color de texto no selecciona la apariencia nativa de luz/oscuridad.

## Ajusta tu tema web a tus necesidades.

| Configuración web                          | ¿Qué configurar?                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tema de iOS 27                       | Seleccionar el que corresponda [Estilo de hoja de estilo de sistema, clase o siempre](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/configuration#dark-mode). El tema proporciona el marcador de apariencia. |
| Ionic con un tema existente       | Mantén `--ion-background-color-rgb` consistente con la paleta activa; el aspecto nativo lo utiliza cuando no hay un marcador de tema presente.                                                           |
| HTML sin esas variables de tema | Establece `color-scheme: light` o `color-scheme: dark` para que coincida con el tema web activo.                                                                                                           |
| Apariencia HTML gestionada por el sistema     | Utilice CSS que sea sensible al sistema; cuando no se seleccione ningún esquema, el aspecto nativo vuelve al ajuste del sistema.                                                                          |

Por ejemplo, una app HTML simple con una clase de modo oscuro manual puede declarar:

```css
:root {
  color-scheme: light;
}

:root.app-dark {
  color-scheme: dark;
}
```

Utilice la misma clase para la paleta de colores oscuros de su aplicación. Este ejemplo asume que ninguna de las variables de tema de mayor prioridad se proporciona. Las mutaciones de clase/estilo y los cambios en el aspecto del sistema provocan una reevaluación mientras el tiempo de ejecución está activo. Para cambios de estilo sin una mutación en el DOM observada, llame a `shell.markForCheck()` después de aplicarlos.

## Apariencia compartida de Vertical Bars

Los controles ordinarios determinan el aspecto visual a partir de sus propios estilos de origen. Vertical Bars comparte un único aspecto de barra nativo: **si algún control proyectado es oscuro, toda la barra utiliza un aspecto oscuro**. No se renderizan regiones separadas para la luz y la oscuridad de la barra. Mantén los estilos de origen proyectados en la misma barra, de manera consistente en la paleta web.

El aspecto nativo de luz/oscuro selecciona el material del sistema y controla el aspecto; no reproduce aplicaciones CSS arbitrarias. El relleno y el tono del botón vertical siguen estando regulados por las [configuraciones de aspecto del botón](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#choose-button-appearance).

## Imágenes temporales debajo de las superposiciones web

Cuando una superposición web que bloquea requiere que los controles nativos salgan del primer plano, el tiempo de ejecución puede mostrar una imagen preparada en cada componente web original o en su clon Vertical Bars. Se trata de una transferencia visual, no de otro control interactivo. Ionic mantiene la propiedad del ciclo de vida de la superposición, el fondo, el enfoque y la eliminación.

La propiedad de la fuente y la presentación de los píxeles tienen diferentes ciclos de vida. La propiedad nativa comienza con una proyección aceptada y persiste durante solicitudes temporales de imágenes, preparación, movimiento, redimensionamiento y restauración. La propiedad de la imagen solo determina qué píxeles reemplazan actualmente los controles nativos en tiempo real. Una lectura aplazada o omitida no significa que la fuente vuelva a Web. Una modalidad que ya no utiliza el rail también termina su selección nativa.

El traspaso sigue estas reglas:

1. Prepara las imágenes después de una actualización nativa aceptada y fusiona los cambios visuales posteriores. No realiza capturas durante el toque. Conserva la última imagen completada mientras se prepara un reemplazo. Los clones web reciben el estado preparado antes de la inserción o disposición, y permanecen ocultos como un único capa compuesta hasta el momento del paso de control, de modo que su apariencia no se mezcle con la de la pantalla nativa en vivo.
2. En la presentación, reutilice la imagen preparada sin esperar a que se capture, se encode, se decode o se produzca una respuesta de puente. Nunca retrase el clic de la aplicación ni la repita para completar la transferencia.
3. Coloque la imagen en la superficie de origen, debajo del fondo web. Cuando una superposición animea su `presentingElement`, adjunte la capa de solo imagen preparada dentro de ese elemento, de modo que las imágenes hereden la misma transformación, filtro y recorte que su fondo. No mueva los controles de Ionic reales. Convierta los límites nativos aceptados en el destino de imagen existente del renderizador; deje que ese destino realice el movimiento sin necesidad de recuperar o reconstruir los controles en cada fotograma. Una barra nativa compartida requiere imágenes para todos sus controles que se retiran.
4. Cuando los controles no pueden ser interactuados durante una transición, se deben solicitar imágenes para que la animación se realice de manera suave. La presentación modal y su cierre siguen esta regla. La presentación de imágenes no transfiere la propiedad de la fuente nativa. Las imágenes preparadas que faltan conservan la propiedad de la fuente nativa; la superposición puede suprimir los controles en vivo sin exponer una copia interactiva en la web. Consulte [Desplazamiento del riel modal](#modal-rail-movement) para información sobre arrastre, encaje y recorte.
5. Al retornar, recree los controles nativos en la posición actual y elimine la imagen después de que se acepte la actualización nativa correspondiente. Solo se solicita una actualización iniciada después de la restauración, y aceptar cada control capturado puede reconocer el retorno. Instale la propiedad nativa antes de eliminar las imágenes, sin un degradado web-a-nativo. Una respuesta más antigua o parcial no debe retirar un transferencia más nueva. Retire solo la copia temporal de retorno; mantenga una imagen preparada válida disponible para una reapertura inmediata hasta que su reemplazo esté listo. Mover una superficie transitoria entera preserva su imagen cuando las dimensiones de la fuente y las posiciones relativas a esa superficie no cambian; la transferencia utiliza las coordenadas actuales de destino. Los cambios dentro de la superficie o en su apariencia invalidan el caché. Una imagen modal solo puede regresar al modal que la proporcionó.
6. Descartar imágenes después de cambios incompatibles en la vista, el diseño o el aspecto de sus fuentes originales. Los cambios en otra superficie no invalidan una imagen ya completada. El lanzamiento o la falta de preparación de una imagen no significa que su fuente se vuelva accesible en la Web. La propiedad nativa de la fuente termina solo en el caso de un traspaso explícito a la Web, cuando la fuente ya no es compatible/seleccionada, se produce una rechazo en tiempo de ejecución o se dispone de la fuente/contexto. Si no hay ninguna imagen disponible, una superposición puede suprimir temporalmente los controles nativos en vivo; eso no hace que la copia en la Web sea interactiva.

Una suspensión con alcance sin navegación nativa, o `runtime.suspend()` sin `covered: true`, es una solicitud explícita de presentación web. Una suspensión de navegación nativa mantiene el alquiler de la fuente elegida, incluso si una superposición interrumpe la reproducción. La selección de página puede detenerse en `ionViewWillLeave`; la propiedad de la fuente termina después de que el contexto se aleje o cuando se reconoce la confirmación de la navegación nativa. El contexto de un modal termina en `ionModalDidDismiss`, no cuando comienza su animación de dismiss.

Los controles de fondo y los controles en un Modal en movimiento utilizan el mismo ciclo de vida de la imagen. Mantienen la propiedad de la imagen separada porque pueden ser visibles simultáneamente en diferentes superficies de coordenadas. El Modal suministra sus coordenadas de retorno movidas; los adaptadores de componentes suministran límites nativos y el objetivo de renderización web. Native UI suministra límites nativos elegibles, decide qué contenedores compartidos completos pueden estar ocultos, y aplica el diseño nativo normal y actualiza los reconocimientos. Los adaptadores de componentes no definen políticas de captura, entrega o fallo por separado. JavaScript actualiza los atributos de propiedad; tiempo de ejecución permanente CSS los controles de ocultamiento y la visibilidad de la imagen. Los estilos per-imagen contienen sólo geometría e imagen URLs, así que la liberación de una imagen nunca libera la propiedad nativa de un clon web.

| Situación                                                                            | Ruta                                                          |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Popover nativo que conserva sus controles de origen nativos                                  | Mantenga los controles nativos; no los congelen.                  |
| Bloqueo modal web (incluyendo tarjeta), ventana emergente, alerta, hoja de acciones, cargando o selector | Utilice imágenes de fondo preparadas cuando estén disponibles.                 |
| Hoja que deja el fondo interactivo, o una superposición sin un trasfondo.           | Mantenga la presentación en vivo existente.                           |
| Menú para transformar contenido                                                            | Mantenga la ruta existente; no aplique imágenes de fondo fijas. |
| Toast                                                                                | Mantenga la ruta en vivo existente.                                  |

La disponibilidad de la imagen no implica permiso para cambiar el estado deshabilitado del control, enviar una acción, evitar el bloqueo de enfoque o prolongar la superposición. Las extensiones locales de la aplicación utilizan la misma regla de imagen previa a la superposición; su imagen congela el último contenido preparado, mientras que la superposición impide la interacción. La fidelidad de la captura debe comprobarse en comparación con el material nativo mostrado, incluyendo el desenfoque, antes de que un componente se active para el traspaso de la imagen.

## Movimiento del riel modal

Los controles del riel modal utilizan el límite de la barra de herramientas reservada proporcionado por el diseño del tema. El tiempo de ejecución aplica estas reglas automáticamente; las aplicaciones no necesitan listeners de arrastre ni actualizaciones de posición por fotograma.

| Estado modal                                                              | Presentación                                         |
| ------------------------------------------------------------------------ | ---------------------------------------------------- |
| Presentar o descartar                                                 | Utilice una imagen preparada para la transición.             |
| En reposo                                                                  | Utilice controles nativos en tiempo real.                            |
| Arrastre o ajuste, con la barra de herramientas en el límite reservado o por encima de él | Mantener controles nativos en la frontera.           |
| Arrastrar o ajustar, con la barra de herramientas debajo del límite reservado       | Utilice imágenes preparadas que se muevan con el diálogo Modal. |

La presentación y el despido tienen prioridad sobre las reglas de movimiento. Una animación rápida sigue siendo parte del movimiento hasta que se estabilice. Cuando un diseño personalizado no proporciona una posición de línea fija confiable, el tiempo de ejecución mantiene el camino existente de seguimiento de la imagen sin asumir una línea fija.

Los objetos de imagen se encuentran dentro del diálogo Modal, por lo que su propia transformación los transporta. La propiedad de origen nativo se mantiene con los controles aceptados durante la presentación, el movimiento, el ajuste de tamaño y la restauración de la imagen; esto termina cuando se cierra el contexto Modal o se aplica otra condición de liberación explícita. Los Modales estándar, de tarjeta y de hoja utilizan la misma regla cuando se superponen con la barra de contenido. `ionViewWillLeave` de Ionic detiene la selección de nuevas páginas, pero no elimina los controles ya aceptados, ya que la política actual del Modal requiere una presentación de imágenes no interactiva, incluso cuando la imagen preparada no esté disponible. La selección explícita en la Web, la eliminación de la fuente, los cambios en la vinculación y la retirada del contexto aún liberan esos controles. El renderizador nativo permanece montado mientras sus píxeles están ocultos. La entrada y salida utilizan el mismo proceso de transferencia de la imagen preparada que otras superficies. Las copias temporales nativas conectan el reconocimiento y el dibujo en la Web; las imágenes en movimiento permanecen dentro del diálogo Modal. Cuando los límites nativos están disponibles, la actualización aplica la guía de la barra de herramientas antes de reconocer su diseño; de lo contrario, el alineamiento espera a un paso de diseño posterior. El proceso de transferencia común elimina las imágenes en la actualización aceptada, sin cambiar la propiedad de origen. La barra de contenido compartida permanece oculta en su totalidad mientras cualquiera de sus controles tenga píxeles propiedad de una imagen.

Debajo del límite, la primera acción de la barra de herramientas se alinea con el centro del título de la barra de herramientas web. Los límites nativos de la barra determinan el alineamiento, con el extremo superior de la barra reservado para el dispositivo como su límite inferior. Cuando esos límites están disponibles, Native aplica el alineamiento antes de reconocer la actualización, de modo que la revelación de los controles no expondrá un marco no ajustado. Los objetivos de imagen utilizan el mismo anclaje de la barra de herramientas; las acciones posteriores conservan el espaciado nativo, y el diseño inferior del Modal se mantiene en su lugar.

### Apariencia de la imagen del riel modal

Los cambios de vista en el riel modal capturan las vistas del renderizador nativo sin el fondo de la ventana circundante. Los píxeles transparentes fuera de los botones se mezclan con la superficie modal actual, por lo que estas imágenes no necesitan un clip de forma DOM. Esto aplica tanto a un grupo completo de `ion-buttons` como a controles `ion-button` proyectados individualmente. Los controles modal ordinarios mantienen su ruta existente.

El interior de vidrio puede aún contener el fondo capturado; las reflexiones, la refracción, las sombras y los destellos en los bordes pueden diferir de la renderización nativa en vivo. Este no es un material de vidrio sin fondo. Las barandillas de la página y otras superficies conservan la captura de la ventana compuesta, incluyendo las sombras que las rodean. Este cambio requiere que el JavaScript del motor y las implementaciones nativas coincidan; actualizar solo el paquete web no actualiza el protocolo de transferencia nativo.
