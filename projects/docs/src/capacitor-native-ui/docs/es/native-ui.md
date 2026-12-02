---
title: "Native UI"
sourceRevision: "b93a2deb3618af9d095a953ff9af36abc099f5732e1e8501e1c0b833c390149e"
---

# Native UI

Los proyectos de UI nativos permiten que los controles web se presenten de forma nativa. Las [extensiones](native-ui-extensions.md) locales en la aplicación siguen siendo experimentales.

Native UI da un Ionic la navegación nativa de la aplicación y la acción controla alrededor de su contenido Web. Capacitor iOS Renders de complementos soportados fijos Ionic controles con UIKit o SwiftUI y del sistema Liquid Glass material. El contenido de la página, el desplazamiento, el estado de la aplicación y el enrutamiento permanecen en Ionic's WebView.

Lea [Cómo funciona la proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works) para obtener información sobre el modelo de presentación compartido y el modelo de presentación nativo. Utilice esta página como referencia para controles y API compatibles. Para la instalación inicial y un ejemplo funcional, comience con [Configuración Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup) o [Configuración HTML](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent).

## Habilitar Native UI

¿Ya está utilizando el tema para iOS? Siga [Agregar UI nativo a su tema](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/add-native-ui). Para otras apariciones en Web, utilice [Configuración de UI nativo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup).

Instale el paquete nativo como una dependencia de aplicación directa, de modo que Capacitor pueda detectarlo:

```bash
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
npx cap sync ios
```

Utilice primero la [configuración estándar](setup.md). Su preconfiguración de temas, servicio de dispositivos y llamada de inicio única incluyen las barras verticales por defecto. Lo siguiente es la referencia de la API de ejecución, no otra llamada de inicio.

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const shell = await enableNativeUI();
```

La función `enableNativeUI()` también lee el radio efectivo del rincón superior izquierdo de WebView y lo aplica a las transiciones de página. Para configurar únicamente la transición sin habilitar los controles nativos, llame a:

```ts
import { configureNativeTransition } from '@webview-native-ui/capacitor-plugin';

await configureNativeTransition();
```

### Momento de desplazamiento en iOS

Las acciones de control nativas detienen por defecto el desplazamiento continuo de WebView, incluyendo el desplazamiento dentro de `ion-content`. Para preservar el desplazamiento continuo cuando se activa un control nativo:

```ts
await enableNativeUI({ stopScrollOnActivate: false });
```

Esto cancela únicamente el intento actual; no bloquea el desplazamiento ni programa un resumen. La próxima acción del usuario iniciará un nuevo desplazamiento en el lugar donde el contenido sea interactivo. Las superposiciones mantienen sus propias reglas de interacción, y cerrar una no reproduce el intento cancelado. El comportamiento de fallback para Android y Web permanece sin cambios. Al igual que otras configuraciones de inicio, cambiar esta opción requiere destruir el handle en ejecución y iniciar uno nuevo.

La preparación de snapshots utiliza la misma configuración que en Engine 1.0.7. Con el valor predeterminado `true`, las snapshots en estado inactivo esperan a que se estabilice el desplazamiento; el contacto con la vista nativa detiene el movimiento antes de la medición de la geometría y la adquisición de píxeles. Al configurar `false`, se deshabilitan tanto la detención antes de la captura como la detención durante la activación. Las capturas fallidas o obsoletas conservan el fallback web normal.

### Navegación y compilaciones nativas

| Configuración                               | Acción                                                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| La propiedad `iosTransitionAnimation` del tema.    | Manténgalo; las transiciones nativas ya están coordinadas.                                                                                        |
| Animación predeterminada o personalizada de Ionic   | Configurar el [Adaptador de transición](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#native-ui-transition-adapter). |
| El plugin se ha instalado o actualizado.         | Ejecute `npx cap sync ios`, luego vuelva a compilar la aplicación nativa.                                                                                        |
| SPM o CocoaPods                    | Mantenga el gestor de dependencias existente; ambos son compatibles.                                                                                   |
| Migración opcional a CocoaPods-to-SPM | Ejecute `npx cap spm-migration-assistant`, luego vincule el paquete generado `CapApp-SPM` con el destino de la aplicación en Xcode.                             |
| Vidrio nativo ordinario               | Requiere Xcode 26 o superior, Capacitor 9 y iOS 26 o superior.                                                                                                |
| Web, Android, SSR o iOS anteriores      | Se mantiene la implementación web.                                                                                                              |

No se requiere registro por página, lista de componentes, llamadas de callback nativas ni controladores de vista en Swift.

Esta es una función de opción. El punto de entrada de tema normal `@rdlabo/ionic-theme-ios27` no importa Capacitor. Los puntos de entrada de tiempo de ejecución nativos requieren `@capacitor/core`, incluso en construcciones de navegador. Las fuentes nativas todavía son detectadas y construidas por Capacitor's sync cuando `@webview-native-ui/capacitor-plugin` es una dependencia directa de un proyecto Capacitor, incluso si la aplicación no llama `enableNativeUI()`.

El aspecto natural de luz/oscuridad se resuelve a partir del estilo calculado de cada elemento fuente. Para más información sobre la herencia de temas, prioridades, actualizaciones en tiempo real y el comportamiento de las barras verticales compartidas, consulte [Aspecto de luz y oscuridad](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance).

## Recuperación de la conexión

Los binarios que soportan iOS comparten una misma verificación de conexión entre los controles ordinarios, los Vertical Bars, las extensiones y los popovers nativos. Mientras el documento está visible, se ejecuta una vez por segundo, sin medir el diseño del mismo. Se verifica la sesión nativa, la revisión aceptada, las superficies adjuntas y las suscripciones a eventos, incluso mientras una superposición mantiene las actualizaciones de la página.

Las suscripciones perdidas se reemplazan sin llamadas de retorno duplicadas. El estado nativo perdido se reconstruye a partir del estado web actual; los clics, los envíos y las acciones de la extensión nunca se reproducen. Las comprobaciones de conexión se ejecutan en serie con un tiempo de espera de cinco segundos; si se excede este tiempo, la solicitud subyacente no se cancela. Tres comprobaciones fallidas consecutivas detienen la proyección nativa y restaura el renderizado web, incluso cuando la sincronización de actualizaciones ya esté esperando una conexión nueva. Una comprobación exitosa restablece este presupuesto de fallo. Después de fallos repetidos en la actualización, una comprobación de conexión exitosa permite otra sincronización de estado; un error persistente en la actualización mantiene el fallo existente en lugar de intentar actualizar indefinidamente. Las versiones anteriores de los binarios mantienen su comportamiento de eventos y intentos de actualización.

## Selección y agrupación de barra de herramientas

Utilice `controls` para elegir la selección y el agrupamiento según la ubicación:

```ts
const shell = await enableNativeUI({
  controls: {
    buttonGroup: 'verticalOnly',
    button: true,
    backButton: true,
  },
});
```

Aquí, las acciones de la barra de herramientas ordinaria se presentan de forma individual, y las acciones de los rieles válidas pueden agruparse. Los seis campos de control aceptan `true`, `false`, `'horizontalOnly'` o `'verticalOnly'`; los campos omitidos tienen valor `true`. Para todos los controles automáticos, utilice `controls: 'verticalOnly'`. Consulte [defectos de selección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#selection-defaults) para ver la tabla completa.

`button` selecciona acciones ordinarias dentro o fuera de un grupo, incluyendo botones de menú. `buttonGroup` solo agrupa acciones ya seleccionadas. Con `buttonGroup: true, button: false`, no se proyectan acciones ordinarias sin selección explícita. `backButton` selecciona de forma independiente la navegación hacia atrás, incluyendo botones de retroceso dentro de `ion-buttons`; los botones de retroceso nunca se unen a grupos ordinarios.

`ionic.auto` habilita o deshabilita el descubrimiento automático de Ionic. Las fuentes y extensiones explícitas de `data-native-ui` permanecen independientes tanto de `controls` como de `ionic.auto`.

Reinicie el entorno de ejecución para cambiar estas opciones de inicio.

| Atributo              | Se aplica en              | `true`                                                 | `false`                                                   |
| ---------------------- | ----------------------- | ------------------------------------------------------ | --------------------------------------------------------- |
| `data-horizontal-bars` | Colocación ordinaria      | Seleccione la acción, o permita el agrupamiento en `ion-buttons`. | Excluir la acción, o desactivar el agrupamiento en `ion-buttons`. |
| `data-vertical-bars`   | Colocación de la viga vertical | Seleccione la acción, o permita el agrupamiento en `ion-buttons`. | Excluir la acción, o desactivar el agrupamiento en `ion-buttons`. |

En un botón/botón lateral, estos atributos controlan la selección; en `ion-buttons`, solo controlan el agrupamiento. Ninguno de ellos es heredado. Valores faltantes, inválidos o vacíos utilizan el valor predeterminado de `controls`. Las opciones de acción vertical y sus reglas de elegibilidad se detallan en [Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#explicit-action-selection-and-local-grouping).

```html
<ion-buttons data-horizontal-bars="false" data-vertical-bars="true">
  <ion-button fill="clear">First</ion-button>
  <ion-button fill="clear">Second</ion-button>
</ion-buttons>
```

Las acciones horizontales mencionadas anteriormente se aplican de forma individual al proyecto, siempre que sea posible.
El atributo vertical permite el agrupamiento, pero no selecciona los elementos que son solo texto;
Añada `data-vertical-bars="true"` a cada botón para seleccionarlos de forma explícita.

Estas configuraciones no eliminan CSS ni cambian el diseño de la fuente. Si la aplicación elimina
El estilo de vidrio del grupo de fuente, `controls: { buttonGroup: 'verticalOnly' }`, también evita que...
Superficie de grupo nativa compartida. Componente existente, barra de herramientas fija.
Se aplican todavía los requisitos de opt-out para fill/color y shell. Un botón claro horizontal
Dentro de `ion-buttons`, los proyectos pueden proyectarse individualmente cuando el agrupamiento está desactivado o cuando
El grupo entero no califica. Los botones “Atrás” nunca se convierten en miembros ordinarios del grupo.
Las sobreescrituras locales horizontales se evalúan nuevamente en tiempo real; la colocación vertical se mantiene.
per-page-visit rules. `data-projection="source|system"` remains a separate native
Configuración de apariencia vertical.

La función independiente `enableVerticalControlArea()` establece por defecto los `controls` en `'verticalOnly'`. Las fuentes y extensiones explícitas permanecen independientes. Se debe utilizar una entrada de inicio por aplicación.

## Marcas de formato compatibles

La tabla a continuación describe la interfaz de usuario nativa convencional. Vertical Bars utiliza las propias [reglas de acción de la barra de herramientas](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#toolbar-actions).

| Componente Ionic                               | Aspecto y colocación compatibles                                                                        | Renderización nativa                                                      |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `ion-button`                                  | Barra de herramientas fija: por defecto, limpia en `ion-buttons` no agrupados, o sólida: `type="submit"` o `.button-submit`.   | Glass `UIButton`, conocido por sus botones de envío sólidos.                  |
| `ion-buttons`                                 | Se ha arreglado la barra de herramientas, cuando dos o más elementos directos como `ion-button` / `ion-menu-button` comparten el mismo tema de vidrio. | Una superficie `UIGlassEffect` con botones nativos independientes.           |
| `ion-back-button`                             | Icono y color estándar en una barra de herramientas de cabecera/pie de página fija                                                  | `UIButton` de Glass, utilizando el etiquetado/icono de Ionic resuelto                 |
| `ion-menu-button`                             | Se ha arreglado la barra de herramientas, dentro del elemento `ion-buttons` del tema.                                                       | Glass `UIButton`; opción de menú original de Ionic                          |
| `ion-tab-bar`                                 | Se han corregido las pestañas, los elementos solo con icono o solo con etiqueta, una icono por elemento, los insignias de punto/texto, la selección y el estado deshabilitado.  | `UITabBar` y `UITabBarItem`                                         |
| `ion-segment`                                 | Se ha arreglado la barra de herramientas, ya que no es desplazable. El texto también ha sido ajustado. **o** Un icono por elemento.                                              | `UISegmentedControl`                                                  |
| `ion-fab` / `ion-fab-button` / `ion-fab-list` | Glass FAB se encuentra en una posición fija dentro de `ion-content`; incluye un botón principal y listas direccionales opcionales.                  | Botones de `UIButton` persistentes por botón; un grupo de sincronización de FAB. |

Los botones de envío sólidos (`fill="solid"` con `type="submit"` o `.button-submit`) también soportan Ionic `color`, como `color="primary"`. Su prominente tinte de vidrio proviene del color de fondo Web resuelto. En un contenedor mixto `ion-buttons`, se proyectan individualmente en lugar de unirse a una superficie de vidrio compartida. La restricción de color existente para otras acciones horizontales `ion-button` proyectadas individualmente permanece sin cambios.

Para el Native UI ordinario, solo los componentes de modo iOS son compatibles. No se requieren variables de tema; llamar a `enableNativeUI()` permite la proyección nativa. El modo Vertical Bars está activado de forma explícita e es independiente del modo, como se describe a continuación. El `ios-theme-disabled` y el `ios26-disabled` tradicionales en un elemento o ancestro siempre lo excluyen. Un tema deshabilitado en un elemento o segmento mantiene todo su grupo en la web.

### Optar por no utilizar proyección nativa

Utilice `data-native-ui="disabled"` (o la clase equivalente `native-ui-disabled`) para desactivar únicamente los elementos iOS y Native UI, manteniendo así el tema web. Esto excluye dicho elemento y todos sus descendientes. La adición o eliminación del atributo o clase en tiempo de ejecución restaura automáticamente la renderización web o reevaluará la capacidad nativa del elemento.

Solo el valor exacto `disabled` se opta por no activar; un valor vacío o desconocido no provoca esta opción. Elimine este atributo para restaurar la proyección automática de Ionic. Para los controles HTML declarados explícitamente, restaure el valor original `data-native-ui="button"` o `data-native-ui="back-button"`. Alternativamente, establezca `data-native-ui="disabled"` en un padre para desactivar una subestructura mientras se preservan las declaraciones de sus hijos. Si la clase `native-ui-disabled` también está presente, elimínela también. Esto no desactiva los clics ni cambia el tema web. El marcador `data-native-ui-projected`, propio del tiempo de ejecución, es independiente; las aplicaciones no deben establecerlo. Para el atributo de desactivación anterior, vea… [Migración](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#native-ui-naming-changes).

```html
<ion-toolbar data-native-ui="disabled">
  <ion-button>Web glass button</ion-button>
</ion-toolbar>
```

En una colocación normal, la opción explícita `data-native-ui="disabled"` o `.native-ui-disabled` dentro de una superficie compartida mantiene esa superficie y sus subelementos en la web, incluyendo grupos de botones, barras de pestañas, segmentos y listas FAB. Esto es diferente de desactivar el agrupamiento con `buttonGroup`. Desactivar la FAB de búsqueda o cualquier parte del pie de página de búsqueda desactiva la integración de búsqueda nativa; la barra de pestañas aún puede renderizarse de forma nativa si sigue siendo válida.

### Requisitos de ubicación

El aspecto del vidrio por sí solo no es suficiente. La proyección ordinaria requiere controles fijos:

| Control o ubicación                                                                                    | Elegibilidad                                                                                                                         |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Botones, botones de retroceso, grupos de botones de menú y segmentos                                                 | Barra de herramientas directamente dentro de `ion-header` o `ion-footer`, sin que haya ningún elemento `ion-content` que rodee el control.                            |
| Botones directamente dentro de un encabezado/pie de página, barras de herramientas independientes, o barras de herramientas/encabezados en contenido de desplazamiento. | Manténgase en la web.                                                                                                                    |
| FAB                                                                                                    | Se debe utilizar la ranura fija `ion-content`.                                                                                              |
| Botón “Atrás” con `.ios-theme-vertical-bars` activado                                                    | Puede proyectar fuera de una barra de herramientas fija, incluyendo contenido enrutado o un shell de aplicación persistente. Vertical Bars no requiere el modo `ios`. |
| Condense los encabezados, los controles de los que se optó por no participar y las páginas que se abandonaron.                                                | Excluido.                                                                                                                           |
| Modal de ancho completo en primer plano                                                                            | Puede participar en Vertical Bars; otras superficies de superposición mantienen su propio diseño.                                                     |

La ubicación de los controles sigue el rol estructural de los mismos, y no la presencia de un atributo `collapse`. Los encabezados y pies de página fijos siguen siendo válidos con `collapse="fade"`: su desvanecimiento en el fondo no hace que sus controles se desplivan. Los encabezados y pies de página dentro de `ion-content`, así como los encabezados condensados (el duplicado de desplazamiento en el diseño de Ionic con títulos grandes), no proporcionan controles de barra de herramientas fijos. Cuando encabezados y pies de página fijos y condensados coexisten, solo se selecciona el botón “Atrás” del encabezado fijo. Vertical Bars aún puede seleccionar un botón “Atrás” independiente en el contenido ruteado o en una shell persistente; esto no hace que los controles de encabezado/pie de página desplazables sean válidos.

Mover un control proyectado a una ubicación excluida restaura su renderizado en la web; moverlo de nuevo evalúa nuevamente su idoneidad. La aplicación elige dónde habilitar Vertical Bars y qué modo de componente Ionic utilizar.

### Diseño de tabulación

| Diseño de la fuente                                                        | Resultado:                                                          |
| -------------------------------------------------------------------- | --------------------------------------------------------------- |
| Elementos de igual ancho con el `layout="icon-top"` por defecto               | Diseño nativo de iconos/etiquetas apiladas, incluyendo el iPad y el modo horizontal. |
| `icon-start`, `icon-end`, `icon-bottom`, `icon-hide` o `label-hide` | La barra de pestañas completa se mantiene en la web.                                |
| Anchuras de elementos desiguales                                                  | La barra de pestañas completa se mantiene en la web.                                |
| Colocación inicial, central o final                                       | Se sigue la barra de fuente, incluyendo el modo RTL.                          |
| Ilustraciones de `ion-icon` direccionales                                       | Conserva el cambio de dirección RTL que se muestra.                                |

La barra nativa utiliza clases de tamaño horizontal compacta local y vertical regular, sin cambiar el tamaño de la aplicación. El tamaño y el grosor de la etiqueta siguen el estándar de la Web Snapshot.

### Agrupación de botones ordinarios

Estas reglas se aplican fuera de Vertical Bars:

| Fuente o configuración                                            | Resultado:                                                                                                            |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Botón “Limpiar” dentro de `ion-buttons`                            | Se puede gestionar el proyecto de forma individual.                                                                                         |
| Botón claro, sólido o de contorno independiente                    | Se mantiene en la web.                                                                                                 |
| El grupo está habilitado con dos o más botones de limpie.     | Una superficie nativa con acciones separadas. Los botones del menú pueden unirse.                                                  |
| Botón de menú único                                           | Utiliza el grupo padre como superficie.                                                                             |
| Grouping desactivado, rellenos mixtos o hijos de grupo no compatibles. | Las acciones válidas aún pueden proyectarse de forma individual. Las opciones de exclusión explícita del subárbol siguen las reglas de shared-surface mencionadas anteriormente. |
| Botón “Atrás”                                                  | Nunca se una a un grupo de acción ordinario.                                                                             |

### Contenido no compatible

Lo siguiente permanece en la web; el plugin no traduce el CSS de aplicaciones arbitrarias a estilos de UIKit:

| Área       | Configuración no compatible                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Botones    | Colores personalizados para los botones o íconos/colores personalizados para la parte trasera.                                                                                     |
| Contenedores | Colapsar los encabezados, las barras de herramientas dentro del contenido en movimiento, y el contenido modal normal. Consulte la política separada sobre el modal Vertical Bars a continuación. |
| Segmentos   | Segmentos desplazables/expandibles e integración con la vista de segmentos.                                                                            |
| Contenido    | Slots complejos y funciones SVG no compatibles.                                                                                           |

### Traslado de fondos y manejo de casos de fallo

Las muestras de vidrio nativas prueban el contenido web que se dibuja realmente detrás de ellas. Los fondos de las barras de herramientas existentes y el desenfoque del encabezado aún afectan ese contenido. Para que el contenido se desplace debajo del encabezado, utilice el diseño normal de Ionic para el encabezado translúcido y el contenido en pantalla completa; el plugin no mueve el contenido de la página ni anula el fondo opaco de la barra de herramientas propio de la aplicación.

Aunque una entrada web posee el teclado de software, los controles normales vuelven a la renderización web y se reevaluan cuando se cierra. Esto también se aplica a los diseños de iPad, donde el teclado no mueve la ventana visual. Un campo de búsqueda nativo mantiene su propio teclado y superficie de búsqueda nativa.

Cuando un control existente pierde soporte, su fuente web se marca antes de que se elimine su funda nativa. Esto evita un paso a cero, pero las actualizaciones de Web/UIKit no son atomicas y pueden superponerse brevemente. Este comportamiento de línea diferencia de la navegación normal de páginas, donde las pestañas nativas compartidas que no cambian se conservan.

## Estado y eventos

### Acciones del menú

Los botones del menú utilizan el icono predeterminado/configurado de Ionic o un icono/lable compatible. La activación nativa hace clic en el elemento `ion-menu-button`, manteniendo la orientación `menu`. Los tipos de botones de menú no predeterminados (`submit` / `reset`) permanecen en la web. La opción `disabled`, `autoHide`, la disponibilidad del menú y la visibilidad del panel dividido se basan en el DOM real. Al abrir un menú, los controles web se restablecen y sus cubiertas nativas desaparecen; al cerrarlo, los controles válidos se reproyectan.

### Geometría de tabulación y actualizaciones de estado

El DOM posee etiquetas, contenido SVG, posicionamiento, valores seleccionados y comportamiento de la aplicación. `ion-tab-bar` es la referencia para el posicionamiento; UIKit se encarga de los márgenes internos y del tamaño de los paneles. Después de la proyección, el tiempo de ejecución aplica la anchura nativa medida a la barra web y la mantiene durante el fallo web. Las solicitudes de diseño aún utilizan la anchura CSS original, evitando que la barra se reduzca repetidamente debido a la proyección. Los cambios en el viewport, posicionamiento y fuente invalidan la medición; la destrucción del tiempo de ejecución restaura la anchura CSS original. Los binarios nativos más antiguos que no reportan anchuras conservan el tamaño establecido por el tema.

| Fuente o ventana de visualización                                                          | Comportamiento nativo                                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Rectángulo de barra de desarrollador                                                        | Propuesta de tamaño y anclaje del posicionamiento, teniendo en cuenta el marco exterior más grande de UIKit. |
| `tab-bar-position-start`, `tab-bar-position-center`, `tab-bar-position-end` | Anclaje horizontal, incluyendo RTL; los cambios de clase se reconcilian automáticamente.         |
| `slot="bottom"` / `slot="top"`                                              | Se conserva el borde inferior/ superior correspondiente.                                       |
| Se admite el diseño apilado y la tipografía de las etiquetas.                               | Siga la instantánea web. UIKit puede limitar la anchura del contenido, incluso con el posicionamiento de relleno. |
| Actualizaciones de la etiqueta o título                                                      | Mantener las identidades de los elementos nativos y volver a medir en el mismo punto de anclaje.                  |
| Ancho o altura nativo diferente                                            | No rechaza la proyección; las iconas no se estiran para forzar las anchuras de los elementos CSS.    |
| Diseño nativo no reconocido                                                  | Restaura la renderización web.                                                          |

Los destinos de apariencia estándar del tema Web son:

| Medición                              | Documentación del desarrollador                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 2 / 3 pestañas                               | Ancho mínimo de los platos cercano a 188 / 274 puntos; se expande para etiquetas largas dentro del ancho disponible de la ventana de visualización. |
| El visor debe tener al menos 768 px de ancho, 4/5 pestañas. | Las anchuras de los platinos son de aproximadamente 336 / 414 puntos. Los visores más pequeños conservan las dimensiones del teléfono.                    |
| Altura de la barra                               | 62pt                                                                                                    |
| Altura de selección / inserción                 | 54 puntos / 4 puntos                                                                                              |
| Botones adyacentes                         | Se superponen como los controles de UIKit.                                                                            |

Estos objetivos no garantizan fuentes, iconos o etiquetas personalizados idénticos; UIKit determina la anchura intrínseca. El alineamiento de iconos y etiquetas se verifica con capturas de pantalla del simulador. El plugin mide la subestructura de pestañas nativas sin nombres de clases privadas ni correcciones fijas de inserción.

El tiempo de ejecución vuelve a verificar:

- Cambios estructurales, raíces sombra afectadas y tamaños.
- Eventos y superposiciones en el ciclo de vida de la página.
- Ancestor: `display: none`, `hidden`, clases del tema, eliminación de componentes y cambios en estado deshabilitado.

Los eventos táctiles nativos se verifican con el DOM actual y la revisión antes de hacer clic en el elemento Ionic original.

### Formularios y valores de segmento

For forms, retain `ion-button type="submit"` and the form's existing submit handler. An external form is still passed as `[form]="formRef"`. The plugin does not call `form.submit()`, add a second submit path or change Angular form ownership. Segment values retain their original type because the original `ion-segment-button` is clicked; programmatic value changes do not emit a synthetic `ionChange`.

### Texto y ilustraciones

Las etiquetas utilizan texto nativo. Los SVGs estáticos locales y los SVGs de `ion-icon` resueltos (incluyendo `name` y los cambios en `name`) se rasterizan a la escala de visualización y se almacenan en caché. La proyección de la fuente conserva sus colores; la proyección del sistema de los botones verticales de la barra de herramientas utiliza iconos de plantilla tintados por SwiftUI. Los SVGs de pestañas que siguen el color del texto utilizan la renderización de plantilla nativa, por lo que los iconos y las etiquetas cambian el color de la selección al mismo tiempo, sin esperar a otra imagen de puente. El material de pestaña multicolor conserva sus colores originales. Las referencias externas, `<use>`, animaciones, HTML/images incrustados, texto SVG y hojas de estilos están excluidas. Las fuentes web y los diseños de slots arbitrarios no se reproducen exactamente.

### Toque, insignias y accesibilidad

El host nativo acepta entradas únicamente a través de los controles nativos. La interacción con Tab y la accesibilidad son proporcionadas por el estándar. [UITabBar](https://developer.apple.com/documentation/uikit/uitabbar) control. Las áreas vacías pasan los toques a la WebView. Ionic iOS oculta las insignias vacías por defecto. `ion-badge` se convierte en un punto de notificación nativo; una insignia no vacía muestra su texto. DOM estilos, incluidos Ionic `color` paletas. Las insignias ocultas o eliminadas eliminan la insignia nativa. UIKitControl de pestañas estándar para selección, comportamiento táctil, insignias y accesibilidad, manteniendo la identidad del elemento en las actualizaciones de selección. UIKit posee el diseño del elemento dentro de la barra medida, tan arbitrario CSS los controles nativos exponen nombres, características desactivadas/seleccionadas e insignias a la accesibilidad; la fuente está oculta de la accesibilidad Web mientras se proyecta. Esto no es una garantía de idéntico VoiceOver traversal entre Web y UIKit.

## Pestañas de búsqueda

Los registros existentes de `attachTabBarSearchable(tabBar, fabButton, footer)` utilizan automáticamente la búsqueda nativa cuando su barra de pestañas inferior y los controles de búsqueda en vidrio son compatibles. No se requiere ninguna nueva opción de componente, ruta, configuración nativa ni escucha de página. Las barras de pestañas ordinarias continúan utilizando `UITabBar`; los grupos de búsqueda horizontal utilizan un `UITabBarController`, `UITab` / `UISearchTab` y `UISearchController`. El Capacitor WebView original continúa renderizando los resultados y gestionando la navegación.

Con barras verticales, la interfaz nativa mantiene todas las pestañas y su selección. Los métodos `searchable` y `searchToolbarBehavior(.minimize)` de SwiftUI proporcionan el botón de búsqueda del sistema, el campo de búsqueda, el control de cierre y las transiciones dentro de la misma superficie de navegación nativa. Apple determina su posición según la disposición del dispositivo actual y enfoca el campo nativo cuando se abre la búsqueda del sistema. Los eventos de entrada, enfoque, borrado y envío utilizan el mismo mecanismo que la búsqueda horizontal. Tan pronto como se habilitan las barras verticales, la proyección web coloca el botón de búsqueda registrado encima de las pestañas verticales visibles, o en la parte inferior de la barra cuando las pestañas están ocultas, y transfiere la activación al FAB original. La búsqueda nativa reemplaza esa proyección web cuando está disponible. La presentación de la búsqueda web también conserva las pestañas verticales.

Search registration does not bypass placement restrictions. Its searchbar and close button must be in fixed footer toolbars. Its trigger must belong to an `ion-fab[slot="fixed"]` directly inside `ion-content`, or directly on the existing non-scrolling `.ion-page` layout. A wrapper inside scrolling content is not a fixed slot.

Para las pestañas horizontales, una vez que se mide un diseño de búsqueda compatible, Native UI mantiene el controlador de búsqueda mientras el registro está activo, incluso cuando la página está en transición o temporalmente no disponible (`available: false`). Un primer registro en una página oculta mantiene las pestañas normales hasta que los controles de búsqueda puedan ser medidos. El mismo controlador gestiona las pestañas en reposo y la búsqueda activa. Cuando están en reposo, su vista se ajusta al `ion-tab-bar` original para preservar la anchura del panel de pestañas. UIKit puede limitar la anchura del panel para grupos de pestañas pequeños. UIKit controla la ubicación del botón de búsqueda junto a las pestañas. Si UIKit no puede ajustar un grupo de búsqueda horizontal al diseño original, la búsqueda se realiza en la web. Las pestañas elegibles permanecen en su formato original, a menos que oculte el botón de búsqueda en la web; las pestañas superpuestas también permanecen en la web. Regístrese antes de que la página de destino termine de cargar (por ejemplo, en `ionViewWillEnter`); la proyección comienza una vez que los controles de búsqueda pueden ser medidos.

Abrir la búsqueda preserva el seleccionado Ionic y no muestra automáticamente el teclado (`automaticallyActivatesSearch` no se queda). Toque el campo o llame `ion-searchbar.setFocus()` para el teclado. Mientras la búsqueda está activa, Native UI congela proyección de diseño web y mantiene Capacitor Redimensionar el teclado en `none`; UIKit Posee pestaña / búsqueda cromo sin ajuste de marco durante la sesión. Cerrar la búsqueda restaura las pestañas ordinarias a su ubicación de origen. `selected` los acontecimientos de entrada y aplicación `value` las actualizaciones continúan a través del puente hasta que la búsqueda se cierra. SVG, la etiqueta de accesibilidad y el icono de búsqueda se proyectan desde Ionic, incluido `ion-icon name`.

Las ediciones nativas pasan por los controladores de entrada de Ionic, conservando el debounce de `ionInput`, `ionChange`, `ionFocus`, `ionBlur` y `ionClear`. Los cambios de `value` programáticos no emiten `ionInput`; se distingue entre las correcciones sincrónicas de la aplicación y las entradas nativas obsoletas. La edición nativa posee el texto marcado y el cursor. El retorno a través de la acción de cierre del pie de página conserva el valor y no emite `ionCancel` ni `ionClear`.

### Configuración de búsqueda soportada

| Área                       | Soporte nativo                                                      | Se mantiene en la web.                                                                                         |
| -------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Grupo de búsqueda               | Pestañas registradas y buscables con una barra de búsqueda de vidrio en modo iOS.        | Barras de búsqueda independientes y barras de búsqueda clásicas.                                                      |
| Configuraciones de teclado y texto | Teclado estándar de búsqueda y corrección automática/estaçionamiento por defecto. | Modos de entrada personalizados, sugerencias de teclas de retorno, longitud mínima/máxima, autocompletar, configuraciones de corrección ortográfica o revisión ortográfica. |
| Controles de borrado/cancelación      | Control de borrado por defecto, sin botón de cancelación interno.                   | Iconos de borrado personalizados o un botón de cancelación interno.                                                           |
| Estado y enfoque            | Sincroniza `disabled`, `placeholder`, `value` y `setFocus()`.   | Las configuraciones de grupo no compatibles utilizan renderizado web.                                                        |

### Duración de la búsqueda y recuperación

La retirada de la página, las superposiciones, la exclusión del tema y la pérdida de la propiedad nativa cierran la presentación nativa y preservan el valor sincronizado/aplicación más reciente. Una búsqueda posterior se inicia desde ese estado cerrado. El registro sobrevive a las transiciones de página almacenadas en caché; no es necesario volver a conectarse en cada salida. Las esperas del puente son finitas. Cuando una solicitud de apertura pierde el puente, su entrada pendiente puede completarse a través de la animación web existente. Un puente desconectado no puede recuperar caracteres nativos que nunca se entregaron al JavaScript.

Al reemplazar el `ion-searchbar` registrado o su campo de entrada, se cancela la sesión de edición anterior. El reemplazo conserva su propio valor de la aplicación y se inicia una nueva sesión nativa al volver a abrirlo.

Mientras está activado, Native UI suprime el efecto de borde de desplazamiento superior del WebView porque Ionic ya pinta el borde de la cabecera. Esto evita un segundo gradiente oscuro cuando los temas OS y Web difieren. La configuración original se restaura al destruir.

El controlador de búsqueda nativo sigue siendo visible a través de su propia tecla de teclado. Los demás controles proyectados se ocultan mientras que una entrada web abre la tecla de teclado. La accesibilidad propia de UIKit y el comportamiento Reduce Motion se aplican a los controles estándar; la capacidad de navegación completa con VoiceOver no es una garantía de paridad verificada.

Las pestañas nativas, incluidas las pestañas de búsqueda y Vertical Bars, utilizan el color de primer plano calculado del botón Ionic seleccionado como tinte de selección nativo. Esto sigue `--color-selected`, sobresueldos por tabulación y cambios en el tema de luz/oscuro sin requerir un token de paleta RGB separado. Sin una pestaña seleccionada o un color RGB calculado soportado, utilizan el tinte del sistema. Las barras de pestañas con una paleta Ionic `color` también mantienen el tinte del sistema: su color de contraste web asume un fondo de color que el vidrio nativo no se reproduce. Los colores normales y desactivados, las etiquetas y los fondos de cristal siguen el diseño nativo; los fondos web de color no se reproducen.

## Comportamiento de FAB

Los FABs conservan los gestores de acción de Ionic, como `activated`, `show` por niño, `close()` y los gestores de acción originales del clic. Las listas múltiples, la expansión inicial, los botones pequeños y `edge` utilizan el diseño medido de cada botón. La versión nativa refleja la visibilidad escalonada de Ionic, sin necesidad de agregar otro temporizador o controlador de apertura/cierre. El icono del botón principal cambia mediante crossfade, utilizando el `closeIcon` resuelto; Reduce Motion desactiva este crossfade. Las instancias de botones FAB nativos persisten a través de las actualizaciones de apertura/cierre. El FAB de origen se mantiene proyectado durante todo el proceso de apertura y cierre.

### Elegibilidad para FAB

Un hijo no compatible mantiene todo el FAB en la Web, incluso cuando su lista está cerrada.

| Área       | Soportado                                                         | Se mantiene en la web.                                              |
| ---------- | ----------------------------------------------------------------- | --------------------------------------------------------------- |
| Apariencia | Vidrio circular estándar.                                          | Botones sólidos de color o fondos/formas/movimientos personalizados para el host. |
| Contenido    | Texto y estáticos resueltos de SVG/`ion-icon`, incluyendo el reflejo de RTL. | Ilustraciones no compatibles.                                            |
| Acciones    | Manipuladores de clics originales.                                          | Presentar/resetar o `href` FABs.                                    |
| Colocación  | `slot="fixed"` en un hijo directo de `ion-content`.                | Colocación no fija o `slot="fixed"` en un hermano de página.        |

Por ejemplo, la página `floating-action-button-fixed` con fondo rojo de la demostración conserva su aspecto web.

Las animaciones o transiciones personalizadas en los elementos FAB, listas o botones mantienen el grupo en la página web hasta que se elimina. Los botones soportan la escala estándar “identity” y la escala “hidden-child(0)”, pero no la escala personalizada. Para los elementos dentro de una lista `display:none`, los navegadores pueden reportar una transformación calculada por `none`, incluso cuando se declare una transformación personalizada. Dichas transformaciones se verifican cuando el diseño se vuelve disponible; luego, el conjunto completo FAB vuelve a la página web si es necesario. El plugin no analiza las hojas de estilo de la aplicación ni abre temporalmente listas para predecir el diseño oculto.

## Transiciones y recuperación

El componente integrado `iosTransitionAnimation` prepara los controles nativos antes de iniciar la animación web. Los controles de la barra de herramientas que son compatibles se mantienen en su estado nativo; los controles que se mueven en la página regresan a la presentación web. El progreso interactivo, así como la finalización o cancelación de una acción, se manejan en una secuencia mientras se lleva a cabo la preparación. Las pestañas compartidas que permanecen inmóviles se conservan. La primera renderización y las transiciones sin un constructor de animaciones están cubiertas por el tiempo de ejecución inicial y los eventos del ciclo de vida de Ionic. Los constructores de navegación predeterminados de Ionic y personalizados pueden utilizar la misma integración a través de `withNativeUITransition()`, exportado por `@rdlabo/ionic-theme-ios27`. Consulte [Cómo conectar su animación de navegación](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#2-connect-your-navigation-animation) para obtener más información sobre la configuración.

Los cambios de visualización entre el modo nativo y el modo web comparten una transición de opacidad de 180 ms, incluyendo el caso de Vertical Bars en ambas direcciones. Las visualizaciones que se envían no pueden recibir entrada ni atención del usuario. Las presentaciones modales utilizan cambios de visualización inmediatos; los controladores de búsqueda mantienen la transición gestionada por UIKit.

Los cambios de pestaña omiten el proceso de transición entre la interfaz web y la interfaz nativa, de modo que una pestaña que se va eliminando no deje rastro en la siguiente pestaña. La detección se realiza utilizando la URL del router, en lugar de la pestaña aún seleccionada en `ionViewWillLeave` (y los eventos DOM `ionTabsWillChange`/`ionTabsDidChange`). Con el adaptador de navegación, las barras verticales utilizan animaciones nativas de barra de herramientas; durante un deslizamiento interactivo, la barra de herramientas original se mantiene hasta que el gesto se complete. La navegación en la barra horizontal conserva las superficies nativas correspondientes, prepara los nuevos destinos de forma nativa y desvanece las superficies que se eliminan en el lugar, junto con el progreso de la página. La cancelación invierte este proceso de desvanecimiento. La salida se realiza utilizando la opacidad; no se reproduce el efecto de desenfoque de la barra de navegación del sistema. Para conocer las reglas de identificación y el comportamiento del binario nativo anterior, consulte [correspondencia de botones de barra de herramientas](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#toolbar-button-correspondence).

Las superposiciones estándar Ionic suspenden la proyección nativa normal hasta que se realice el despido. Las Vertical Bars utilizan una política separada:

| Superficie o condición                                                                                      | Comportamiento de Vertical Bars                                                                                |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Sobre de tostada web, popover ordinario o seleccionador heredado                                                      | Mantenga visible, actualizado e interactivo el diseño nativo de Rail.                                                |
| El popover se abre a través de un botón Vertical Bars, y se muestra en la web.                                               | Devuelva la vía a la proyección web hasta el final, incluyendo rechazo nativo o fallo en la preparación. |
| Alerta, hoja de acción o cargando                                                                            | Restaure la renderización web para que la superposición y el fondo oscurecido cubran los controles correctamente.           |
| Menú                                                                                                      | Mantenga el comportamiento nativo de Rail existente.                                                               |
| Modal de ancho completo en primer plano                                                                               | Proyecte los controles del modal en lugar de los controles de la página cubierta.                                  |
| Modal que no puede utilizar Vertical Bars                                                                       | Restaurar la renderización web.                                                                                |
| Suspensión explícita, diseño nativo no disponible, documento oculto o geometría de teclado/vista no compatible | Se debe mantener el comportamiento de fallback existente.                                                              |

La proyección nativa se reanuda sólo después de que cada superposición que requiere renderizado Web se cierra. El popover nativo Vertical Bars de opt-in descrito a continuación mantiene su propia presentación SwiftUI y manejo de entrada. Las configuraciones de tabulación no soportables utilizan la animación Web existente y comparten esta propiedad con gestos de vidrio Web. CSS movimiento de superficies de contenido soportado también causa renderizado Web temporal.

Durante el proceso de retiro, la fuente se restaura y se le permite pintar antes de que se le quite su cubierta nativa. Durante el proceso de adquisición, la fuente se oculta solo después de una respuesta nativa exitosa. Las respuestas retrasadas se vuelven a validar por control: los controles existentes y elegibles conservan su cubierta nativa, mientras que las actualizaciones de contenido se completan. Solo las fuentes eliminadas o no elegibles vuelven a la Web; las fuentes recién adquiridas requieren un reconocimiento exacto. Las mutaciones ordinarias de página nunca llaman a la operación global de limpieza. Las instancias y elementos de la pestaña UIKit se conservan, y los marcos/selecciones iguales no se aplican nuevamente. Las activaciones duplicadas o obsoletas se descartan. WebKit y UIKit se renderizan aún por separado: la implementación evita un marco en blanco intencional, pero no proporciona una garantía de composición atómica a nivel de OS. Valide las transiciones y superposiciones personalizadas en los simuladores compatibles con la aplicación antes del lanzamiento; los sistemas de superposición desconocidos están fuera del contrato de integración automática.

Después de una falla en la actualización de un puente, el tiempo de ejecución mantiene el estado de conexión y reintenta la sincronización utilizando el DOM más reciente. No se reproducen los clics ni las acciones de la aplicación. Las actualizaciones exitosas mantienen la deduplicación de snapshots. El reintento puede retrasar el recurso a un fallo adicional; cada actualización de puente tiene un tiempo de espera de cinco segundos, mientras que un flusso de navegación contiguo mantiene su plazo de cinco segundos existente. En binarios que soportan la recuperación de conexión compartida, un reintento fallido o una discrepancia de revisión espera a que se produzca un handshake exitoso antes de intentar una sincronización más; tres handshake fallidos consecutivos o otra sincronización fallida restaurará la renderización web. Los binarios más antiguos restaurarán la renderización web inmediatamente después de un reintento fallido o una discrepancia de revisión. Un plazo de navegación vencido también detiene la proyección nativa. Una vez detenido, no se reconecta automáticamente. `getStatus().reason` informa sobre la falla; mientras que el recurso web permanece activo, el manejo público informa `state: 'web'`, no `stopped`. Para intentar el reintento deliberadamente, llame a `destroy()` en ese manejo y luego a `enableNativeUI()` nuevamente.

Los fallos o tiempos de espera en las llamadas necesarias del puente de inicio devuelven un manejo alternativo web. Las métricas opcionales de WebView pueden fallar sin desactivar los controles nativos. La función `destroy()` espera a que se complete el desmontaje; las llamadas repetidas comparten este proceso. Una nueva activación solicitada mientras se está ejecutando el desmontaje espera a que se complete, incluso cuando la aplicación llama a `destroy()` sin esperar a que se complete. Espere estas promesas cuando la próxima operación de la aplicación dependa de la limpieza, y maneje cualquier rechazo.

Para diagnósticos o desmontaje de la aplicación:

```ts
const shell = await enableNativeUI(); // repeated calls share the runtime
console.log(shell.getStatus()); // state, projected control count, update count, failure reason
await shell.destroy(); // restore DOM, remove native controls and release listeners/cache
```

La proyección se activa al llamar a la API de inicio. Los ajustes parciales anulan los valores predeterminados.

```ts
const shell = await enableNativeUI({ controls: { tabs: false } }); // automatic Ionic projection except tabs
await shell.disableVerticalControlArea(); // retain ordinary native controls
await shell.enableVerticalControlArea();
await shell.destroy(); // stop all projection
```

Consulte [todas las opciones de configuración](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration) para conocer los valores por defecto, el uso únicamente en Rails y los métodos de ciclo de vida. Para configuraciones de fuentes HTML explícitas sin Ionic, consulte [configuración independiente del framework](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent).

### Popovers anclados a Vertical Bars

**La presentación popover nativa es solo para Vertical Bars.** Se requiere un anclaje nativo de Vertical Bars `ion-button` aceptado; habilitar `ionic.verticalBars.popover` no hace que las barras de herramientas o los popovers corporales sean nativos. Esta función también funciona con la ejecución independiente de Vertical Bars, sin necesidad de habilitar la versión completa de Native UI.

Habilite `ionic.verticalBars.popover` para presentar popovers a partir de los controles nativos de Vertical Bars `ion-button` aceptados. La proyección automática de botones Ionic está habilitada por defecto; cuando `ionic.auto` es `false`, marque los anclajes individuales con `data-native-ui="button"`.

```ts
await enableNativeUI({
  ionic: { verticalBars: { popover: true } },
});
```

La misma opción está disponible a través de `enableVerticalControlArea()`. Utilice un `ion-popover` cuyo `trigger` identifique el botón proyectado, o pasar el evento de clic de ese botón a `PopoverController.create({ event, ... })`. El botón debe ser aceptado por el Vertical Bars nativo; los botones de la barra de herramientas, los controles del cuerpo y los anclajes faltantes o rechazados conservan la presentación web de Ionic.

Cuando Vertical Bars vuelve a la renderización web, el tiempo de ejecución mide el botón back nativo, las acciones de la barra de herramientas y las superficies de pestañas antes de eliminarlos. El fallback web utiliza esos rectángulos para pintar antes de la eliminación del elemento nativo. Las mediciones están vinculadas a los elementos de origen y a la ventana de visualización; las mediciones no disponibles utilizan el diseño CSS. Esto ajusta la ubicación y el tamaño, pero la renderización del vidrio web y de los iconos puede seguir diferir de los materiales del sistema.

Los controles nativos de la página se mantienen activos durante todo el proceso de preparación, presentación y cierre. Si el mismo enlace nativo acepta un toque mientras Ionic está en proceso de cierre, se conserva una activación y se valida nuevamente después de la limpieza; los toques repetidos se combinan. El relay prepara su WebView subordinado mientras Ionic inicializa el contenido, completa la animación de entrada a la web sin movimiento detrás del host fuente oculto, y presenta el contenido a través del popover estándar de SwiftUI. No se ajusta ni reencadena el WebView fuente. Ionic conserva su controlador, ciclo de vida, gestores de aplicación en tiempo real y datos de cierre; el contenido en tiempo real se mueve temporalmente al documento subordinado y se restaura durante la limpieza.

Los popovers nativos participan en la recuperación de la conexión compartida descrita anteriormente. Una cancelación nativa fallida se reconcilia con Ionic. Si la presentación se pierde mientras Ionic todavía lo requiere (incluyendo `backdropDismiss: false`), el adaptador reconecta el mismo contenido en vivo sin reproducir la acción de apertura. Un anclaje no disponible restaura el contenido web y libera los controles retenidos.

Solo se transmite un popover a la vez. Un popover o modal anidado creado en el documento hijo se mueve como un elemento en vivo de vuelta al documento fuente antes de que el documento hijo se cierre, incluyendo los sobreimpresos que se agregan fuera del contenido transmitido. Continúa como una sobreimpresión web con sus controladores y datos de desactivación; su evento de presentación no se reproduce. Abrir otra sobreimpresión o menú, salir de la página, suspender el shell o perder el diseño nativo restaura la renderización web. Los modales, hojas y alertas no están incluidos en esta función.

La presentación nativa posee las flechas, los ángulos y la animación; las animaciones personalizadas de entrada/salida en Web no las reemplazan. El constructor de animaciones de entrada se ejecuta una vez, sin duración ni retraso (incluyendo las animaciones secundarias), utilizando el rectángulo de anclaje nativo para el diseño predeterminado `reference="trigger"` y el estado visible para el fallback en Web. El `reference="event"` explícito mantiene la semántica de coordenadas de evento de Ionic. Se respetará una `enterAnimation` explícita; de lo contrario, se utilizará el constructor de popover de iOS de este paquete. Establezca `enterAnimation` en la superposición para utilizar un constructor personalizado en lugar de depender de la configuración global `popoverEnter`. Los popover de Material Design (`md`) mantienen la presentación web de Ionic. Las dimensiones iniciales del contenido provienen de Ionic.

#### Condiciones de reemplazo para Popover

El relay copia los estilos de documento y de ventanas emergentes, y preserva el espaciado del borde del contenido. Antes de la presentación, se comparan las propiedades de diseño y apariencia calculadas en las dimensiones originales.

| Condiciones                                                 | Resultado:                         |
| --------------------------------------------------------- | ------------------------------ |
| Se han detectado diferencias en el estilo y el diseño.                         | Restaura el popover web en vivo. |
| Efectos visuales de ancestros no compatibles o contenedores de tamaño no compatibles    | Restaura el popover web en vivo. |
| El contenido supera los 1,000 elementos.                            | Restaura el popover web en vivo. |
| Los atributos de ancestro reflejados o los estilos de cabecera de la fuente cambian. | Restaura la renderización web.        |
| La preparación falla o el anclaje nativo no está disponible.     | Restaura el popover de la web.      |

Un popover de un botón de riel que cae de nuevo a la Web también devuelve el riel a la proyección en la Web hasta que se cierre. Este control de compatibilidad no garantiza CSS arbitrarios (incluidos los pseudo-elementos y los cambios dinámicos en CSSOM), ni las consultas vinculadas al documento, ni la paridad completa con VoiceOver y teclado hardware.

### Suspensión de superposición personalizada

Para un modal o overlay personalizado que Native UI no pueda detectar, obtenga una suspensión antes de presentarlo. La suspensión resuelta significa que los controles proyectados han vuelto a la renderización web. Siempre libere esa suspensión después de que se haya eliminado.

```ts
const suspension = await shell.suspend();

try {
  await modal.present();
  await modal.onDidDismiss();
} finally {
  await suspension.resume();
}
```

Para un fondo no interactivo cubierto por una superposición personalizada, utilice `shell.suspend({ covered: true })` para reutilizar imágenes nativas preparadas. Esto funciona con fuentes HTML sin Ionic o tema CSS. Las imágenes conservan las dimensiones de la captura nativa y su desplazamiento desde la fuente DOM; no cambian el tamaño de los controles de la aplicación. El navegador aplica la traducción y escalado posterior junto con la fuente. Se puede reanudar después de que la superposición se cierre para restaurar la Native UI en vivo. No se capturan imágenes en la ruta de presentación; las imágenes faltantes o los binarios nativos no compatibles conservan el fallo web existente. Las extensiones de Compose locales de la aplicación Android utilizan el mismo manejo en API 26+; incluyen contenido translúcido capturado con su fondo. Utilice `suspend()` cuando los controles web deben permanecer interactivos, incluida la navegación. Una suspensión simple tiene prioridad sobre una suspensión anidada cubierta.

Las suspensiones son anidables y `resume()` es idempotente. La proyección nativa se reanuda solo después de que todas las suspensiones activas hayan sido liberadas, utilizando el DOM actual en lugar de una instantánea obsoleta.

El material nativo y el control del aspecto del dispositivo siguen las especificaciones de la versión iOS actual; un dispositivo con iOS 26 no adquiere el aspecto de iOS 27 simplemente instalando este tema.

## Soporte para iPhone Duo

El soporte para iPhone Duo, incluyendo Vertical Bars independiente, es estable a partir de la versión 2.0.0.

El punto de entrada independiente de la Área de Control Vertical (`@webview-native-ui/capacitor-plugin/vertical-bars`) funciona con el diseño web proporcionado por la aplicación. El paquete de temas ofrece una [estilos de diseño independiente para las barras verticales](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout), `@rdlabo/ionic-theme-ios27/dist/css/vertical-bars.css`, que se puede utilizar sin cargar todo el aspecto del iOS 27. Para este caso, llama a `enableNativeUI({ controls: 'verticalOnly' })`; su selección predeterminada se dirige a los controles ubicados en la zona vertical. Las aplicaciones que ya llaman a `enableNativeUI()` deben mantener ese único punto de ejecución en lugar de iniciar ambos. Consulte [Diseño de dispositivos y paneles divididos](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout) para la configuración completa, incluyendo la postura de las bisagras y el diseño de paneles divididos para aplicaciones que no utilizan esta shell en absoluto.

Vertical Bars utiliza un `TabView` de SwiftUI y una barra de herramientas en el riel del sistema. Ionic sigue siendo la fuente de etiquetas, iconos, estado de selección/deshabilitación y acciones. Consulte [Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars) para obtener información sobre el diseño del riel, el fallback nativo y los sobreimpresiones compatibles.

En Vertical Bars, la selección automática de las acciones `ion-button` del barra de herramientas requiere que exista un `ion-icon` o un SVG con `slot="icon-only"`; `data-vertical-bars="true"` puede seleccionar explícitamente otros botones compatibles. Todos los colores de Ionic son válidos para los rellenos; los botones de envío siguen las mismas reglas de colocación. Añada `.ios-theme-horizontal-only` a un botón o a su grupo `ion-buttons` para que se mantenga horizontal. Consulte [Acciones de la barra de herramientas](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#toolbar-actions) para conocer las reglas de colocación y exclusión.

**Apariencia nativa del botón:** Native vertical buttons default to `buttonProjection: 'system'`. Use `source` to project Ionic fill and colors, with `data-projection="source|system"` or the equivalent `ios-theme-projection-source` / `ios-theme-projection-system` classes for local exceptions. These settings affect native vertical `ion-button` y `ion-menu-button` actions only. Horizontal controls and Web clones keep their existing behavior. See [Seleccionar apariencia del botón](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#choose-button-appearance) Para reglas de prioridad y relleno.

Para una configuración independiente manteniendo tu tema existente, consulta [iPhone Duo con tu tema existente](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars).

## Native UI API

La documentación de desarrollador generada a continuación describe el manejo devuelto por `enableNativeUI()`. El puente Capacitor subyacente y su protocolo de snapshot de control son detalles de implementación.

<docgen-index>

- [`enableVerticalControlArea()`](#enableverticalcontrolarea)
- [`disableVerticalControlArea()`](#disableverticalcontrolarea)
- [`markForCheck()`](#markforcheck)
- [`getStatus()`](#getstatus)
- [`suspend(...)`](#suspend)
- [`destroy()`](#destroy)
- [Interfazes](#interfaces)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

Un shell en ejecución. Los cambios en la ubicación conservan todas las demás configuraciones de inicio.

### enableVerticalControlArea()

```typescript
enableVerticalControlArea() => Promise<void>
```

Habilitar proyección de rieles cuando esté disponible, manteniendo otros ajustes. Rechazar después de destruir.

---

### disableVerticalControlArea()

```typescript
disableVerticalControlArea() => Promise<void>
```

Restaurar las fuentes de la vía en la Web sin detener los controles nativos comunes. Rechaza después de destruir.

---

### markForCheck()

```typescript
markForCheck() => void
```

Programe una revisión de la fuente. Las llamadas coalescen; las instantáneas sin cambios no se envían. No hay acción después de la destrucción o sin un tiempo de ejecución.

---

### getStatus()

```typescript
getStatus() => NativeUIStatus
```

Devuelve el estado actual de la proyección web/nativa.

**Devuelve:** <code><a href="#nativeuistatus">NativeUIStatus</a></code>

---

### suspend(...)

```typescript
suspend(options?: { covered?: boolean | undefined; } | undefined) => Promise<NativeUISuspension>
```

Restaura los controles web hasta que se reanude la operación. Se debe utilizar solo cuando el contexto no sea interactivo; las imágenes nativas preparadas preservan su apariencia.

| Parámetros         | Escribir                                |
| ------------- | ----------------------------------- |
| **`options`** | <code>{ covered?: boolean; }</code> |

**Devuelve:** <code>Promise&lt;<a href="#nativeuisuspension">NativeUISuspension</a>&gt;</code>

---

### destroy()

```typescript
destroy() => Promise<void>
```

Detiene la sincronización, restaura los controles web y libera las recursos nativas.

---

### Interfazes

#### NativeUIStatus

| Propiedad            | Escribir                                        |
| --------------- | ------------------------------------------- |
| **`state`**     | <code>'native' \| 'stopped' \| 'web'</code> |
| **`projected`** | <code>number</code>                         |
| **`updates`**   | <code>number</code>                         |
| **`reason`**    | <code>string</code>                         |

#### NativeUISuspension

| Método     | Firma                    | Descripción:                                                                                    |
| ---------- | ---------------------------- | ---------------------------------------------------------------------------------------------- |
| **continuar** | () =&gt; Promesa&lt;void&gt; | Se produce una suspensión temporal. La proyección nativa se reanuda una vez que se eliminan todas las suspensiones activas. |

</docgen-api>
