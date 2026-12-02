---
title: "Vertical Bars"
sourceRevision: "9119d5e5ced1f5c373d2c08224444c8e73c3cc25dcd6ae1ca9c94795564b3371"
---

# Vertical Bars

Vertical Bars mueve los controles Ionic que cumplen con los requisitos o los botones HTML marcados explícitamente hacia un riel lateral, manteniendo los elementos originales como fuente de etiquetas, iconos y comportamiento. Funciona con el tema iOS o con un tema Ionic existente, independientemente de la postura de la bisagra y del estado completo del sistema Native UI.

Elija su configuración antes de utilizar esta referencia:

- **Ionic con un tema personalizado o predeterminado:** [Configuración de Ionic en Rails](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#try-it-in-your-existing-ionic-app).
- **Sin Ionic:** [Configuración HTML](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent) y su [configuración en dispositivos móviles](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#device-placement-for-vertical-bars). Utilice `/core` y su propio diseño; la configuración de Ionic no es aplicable.
- **Tema existente de iOS 27 y interfaz nativa:** [Colocación de dispositivos](#use-with-capacitor-foldable) utilizando tu entorno de ejecución existente.

Esta página abarca la integración con dispositivos y complementos, la elegibilidad para el control, el aspecto nativo y las opciones de ejecución. Para información sobre los paneles divididos de Ionic basados en postura, consulte [Diseño de dispositivos y paneles divididos](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout).

El soporte para Vertical Bars y iPhone Duo es estable, a partir de la versión 2.0.0.

Consulte [configuración compartida](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration) para conocer todos los valores por defecto y los métodos `rail.enableVerticalControlArea()` / `rail.disableVerticalControlArea()` en tiempo real. Los controles [en HTML simple](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent) utilizan los mismos renderizadores nativos de rail.

## Habilitar Vertical Bars

Instale Native UI y el complemento de estado del dispositivo Foldable necesario, como dependencias directas de la aplicación:

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

Para Ionic, siga la [configuración estándar](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars): cargue su CSS de raíl, configure la navegación, luego conecte el diseño inicial de Foldable y los eventos `layoutChange` antes de iniciar la ejecución. La [integración a continuación](#use-with-capacitor-foldable) también cubre los tiempos de ejecución existentes y el CSS propio de la aplicación. Construya sus recursos web, ejecute `npx cap sync ios`, y vuelva a compilar la aplicación nativa.

Un solo tiempo de ejecución no reserva el espacio web. La suscripción al dispositivo es necesaria para la configuración estándar; la colocación manual corresponde a la [previsualización opcional en el navegador](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#optional-browser-preview). Si la interfaz nativa ya está activa, reutilícela en lugar de iniciar otro tiempo de ejecución.

El punto de entrada `/vertical-bars` requiere la inclusión de `@capacitor/core`, incluso en construcciones de navegador. Al utilizar únicamente el CSS del riel del tema, no es necesario un entorno de ejecución nativo. Para la configuración nativa y las transiciones de navegación, siga la [guía del tema existente](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars).

En iOS con Capacitor, los controles válidos utilizan la renderización nativa de SwiftUI. Para Web, Android y proyecciones nativas no disponibles, se utilizan clones web. Una vista previa en el navegador permite verificar el diseño y las acciones, pero no se puede comparar con el aspecto del botón nativo.

## Colocación y diseño web

La aplicación o tema posee espaciamiento web, posicionamiento de barra y estilos de respaldo. El plugin lee el diseño y la posición proporcionados por Ionic; no reserva espacio para el contenido web por sí solo. Con el tema iOS27, utilice su ayudante `setVerticalBarsLayout({ edge, inset })`. Las aplicaciones nativas utilizan su propio CSS; no se requiere ningún ayudante del tema. La disponibilidad nativa proviene de las métricas del dispositivo, independientemente del diseño web.

La hoja de estilo de barra independiente del tema [](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout) proporciona un diseño ya preparado. Las clases y las variables CSS de esta hoja de estilo no son un requisito para instalar el paquete del tema: las aplicaciones pueden proporcionar un diseño equivalente por sí mismas. Actualmente, el tiempo de ejecución utiliza la clase `ios-theme-vertical-bars` en `ion-app` para identificar el diseño de barra, independientemente de quién proporcione sus estilos.

## Se utiliza con Capacitor Foldable.

[`@erkamyaman/capacitor-foldable`](https://github.com/erkamyaman/capacitor-foldable) Es necesario instalarlo en la configuración estándar Vertical Bars. Instálelo con Native UI, como se muestra arriba, y conecte su dispositivo a su diseño web. Native UI no se suscribe automáticamente a Foldable.

Los ejemplos de colocación requieren la versión **9.x** del Foldable, que incluye notificaciones `layoutChange` cuando cambian las regiones reservadas, incluso si el borde del riel y el espacio interno permanecen los mismos. Si su aplicación ya utiliza una versión anterior, actualícela con `npm install @erkamyaman/capacitor-foldable@^9`, luego sincronice y reconstruya la aplicación nativa.

| Propietario                | Responsabilidad                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| Foldable             | Informe sobre la geometría inicial del dispositivo y los cambios posteriores en el diseño/postura.                              |
| Aplicación o tema | Aplique los orígenes resueltos de borde, inserción y barra de herramientas al diseño web; mantenga los valores predeterminados en el diseño aplicado. |
| Native UI            | Verifique la disponibilidad nativa de Rail de forma independiente y los controles de fuente del proyecto que son elegibles.                 |

### Con el diseño de barra de Ionic del tema

Después de cargar la [estilos de hoja de estados](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout) y montar `ion-app`, conecte la ubicación del dispositivo y inicie la ejecución una vez:

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const applyLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};
const listener = await Foldable.addListener('layoutChange', () => void applyLayout());
await applyLayout();
const rail = await enableNativeUI();
```

Si una ejecución ya está activa, manténgala y añada solo la suscripción de ubicación. `setVerticalBarsLayout` resuelve los bordes lógicos para RTL; un borde nulo restaura el diseño web normal. Utilice el ancho medido en lugar de un ancho fijo. Mantenga la hoja de estilo de la barra del tema; la `ionic-tabs.css` de Foldable no es necesaria para esta integración.

Cuando el propietario de la aplicación fallece, elimine su suscripción y destruya el entorno de ejecución que posee.

```ts
await listener.remove();
await rail.destroy();
```

### Con CSS propio de la aplicación, o sin Ionic

Utilice la misma conexión `resolveVerticalBarsLayout(Foldable)`/`layoutChange`, pero aplique todos los valores de diseño devueltos (`edge`, `inset` y `toolbarTop`) a través del diseño de su propia aplicación, en lugar de llamar a `setVerticalBarsLayout`. Mantenga esta integración como un servicio o módulo propio de la aplicación, y no en las páginas enrutadas. Un valor nulo significa que su diseño debe restaurar su espaciado normal. Para Ionic, mantenga las clases de diseño de riel descritas anteriormente; para HTML simple, utilice la entrada `/core`. [Configuración de riel de dispositivo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#device-placement-for-vertical-bars)Ni Foldable ni Native UI proporcionan el CSS de la aplicación. Los marcadores HTML de barra permanecen activos independientemente del CSS; para volver a colocar esos marcadores en su posición original en un borde nulo, llame a `disableVerticalControlArea()`, y luego a `enableVerticalControlArea()` cuando un borde de barra vuelva a su posición original. Serialice estos cambios junto con sus actualizaciones de diseño.

Mantenga las actualizaciones de diseño web separadas de la disponibilidad nativa: no pase el borde de Foldable a través de la obsoleta opción `nativeEdge`. Native UI lee esa capacidad en sí. Sólo una vista previa opcional del diseño del navegador sustituye la colocación simulada para esta suscripción.

Para el diseño de contenido basado en bisagras, lea `getFoldState()` y suscríbase a `foldStateChange` por separado. La postura de Hinge no selecciona controles ni habilita los rieles; consulte el [ejemplo de suscripción a la postura y panel dividido](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#read-the-device-layout).

## Renderización nativa

En las versiones iOS soportadas, añadir `.ios-theme-vertical-bars` sólo cambia los controles que el sistema se reubica en el carril lateral físico. Native UI presenta pestañas elegibles, navegación trasera, botones de menú y acciones de barra de herramientas a través de un SwiftUI `TabView` y barra de herramientas una vez que se aplica la clase. Cuando el OS informa de un borde de carril — en iPhone Duo vinculado contra iOS 27.1 o posterior — debe estar de acuerdo con la colocación aplicada; un informe en desacuerdo mantiene el carril en la Web. Sin un borde reportado por el dispositivo, la proyección conserva su retroceso en la Web. Una preferencia de colocación no puede permitir que un carril nativo no soportado. SwiftUI posee su colocación adaptativa y apariencia Liquid Glass; Ionic sigue siendo la fuente de etiquetas, iconos, estado seleccionado/desactivado, enrutamiento, envío de formularios y manejadores de clics.

Los insignias de pestañas provienen de un elemento visible en el `ion-badge`, dentro del `ion-tab-button` original. Actualizar su texto actualiza la insignia nativa; ocultarla o eliminarla desactiva la insignia. La barra nativa utiliza el aspecto de la insignia del sistema del SwiftUI. La versión web mantiene la pestaña y la insignia originales del Ionic, incluyendo sus colores del CSS. Por defecto, el Ionic oculta las insignias vacías; por lo tanto, una insignia vacía debe ser visible en el CSS para solicitar un punto de notificación.

```html
<ion-tab-button tab="inbox">
  <ion-icon name="mail-outline"></ion-icon>
  <ion-label>Inbox</ion-label>
  <ion-badge color="danger">3</ion-badge>
</ion-tab-button>
```

La superficie SwiftUI está ajustada y probada contra el marco del sistema. El contenido web sigue siendo visible e interactivo fuera de esa región física. El tiempo de ejecución actualiza optimistamente la selección de pestañas antes de enviar la acción al `ion-tab-button` original, utilizando el mismo mecanismo de protección contra revisiones obsoletas que para los otros controles nativos. El diseño de superposición sigue la [estructura del marco del tema](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#reserve-the-vertical-rail) cuando se utiliza esa hoja de estilos; los diseños personalizados siguen siendo responsabilidad de la aplicación.

### Popovers nativos (Solo Vertical Bars)

La presentación nativa de popovers está limitada a popovers anclados en los controles nativos Vertical Bars `ion-button`. Está disponible con la ejecución independiente Vertical Bars; no se requiere el uso completo de Native UI. Haga que esta función esté activa de forma explícita al iniciar la ejecución (los valores por defecto para `popover` son `false`).

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const rail = await enableNativeUI({
  ionic: { verticalBars: { popover: true } },
});
```

Utilice un `ion-popover` cuyo `trigger` identifique el botón proyectado, o pasar el evento de clic de ese botón a `PopoverController.create({ event, ... })`. Los popovers ordinarios en la barra de herramientas y en el cuerpo permanecen en la Web. Si un popover anclado a una barra regresa a la representación en la Web, la barra también regresa a la proyección en la Web hasta que se cierre. Consulte [comportamiento y limitaciones del popover nativo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#popovers-anchored-to-vertical-bars).

## Acciones de la barra de herramientas

Un `ion-back-button` estándar puede proyectarse desde el exterior de una barra de herramientas fija, incluyendo contenido enrutado o un shell de aplicación persistente. `ion-menu-button` y otras acciones de la barra de herramientas requieren una barra de herramientas fija.

Por defecto, un `ion-button` se mueve hacia el marco cuando contiene un `ion-icon` o SVG con `slot="icon-only"`. El botón debe encontrarse dentro de un `ion-toolbar` fijo, directamente dentro de `ion-header` o `ion-footer`, y fuera del área de `ion-content` durante el desplazamiento.

| Marcado de icono                              | Colocación                   |
| ---------------------------------------- | --------------------------- |
| `slot="icon-only"`                       | Riel vertical               |
| `slot="start"`, `slot="end"`, o sin slot | Barra de herramientas horizontal original |
| Sin icono                                  | Barra de herramientas horizontal original |

```html
<ion-header>
  <ion-toolbar>
    <ion-buttons slot="end">
      <ion-button aria-label="Done">
        <ion-icon name="checkmark-outline" slot="icon-only"></ion-icon>
      </ion-button>
    </ion-buttons>
  </ion-toolbar>
</ion-header>
```

Todas las opciones de relleno (`default`, `clear`, `solid` y `outline`) y los colores de Ionic siguen esta regla de posicionamiento. Se mantienen los nombres accesibles y los controladores originales de clic o envío de formularios en los botones de origen. Los atributos `type="submit"` y `.button-submit` no seleccionan un posicionamiento diferente. Combinados con `fill="solid"`, utilizan un tono vidriado prominente del fondo del botón, que coincide con el énfasis en el envío del tema.

La regla aplica a los botones individuales y a los botones dentro de `ion-buttons`, en las páginas normales y en el modal de ancho completo más superior. Los modales, menús y popovers centrados mantienen su propio diseño de barra de herramientas. Agregue `.ios-theme-horizontal-only` a un grupo o a un botón individual para que este se mantenga horizontal. La ubicación del botón se decide cuando una página entra en el modo de ruta; cambiar el contenido o la icono de un botón existente no lo mueve entre la barra de herramientas y el riel hasta que la página sale y vuelve a entrar.

Una barra de herramientas cuyo contenido se ha movido todo al marco se despliega cuando la proyección está activa. Las barras de herramientas que contienen un título, texto directo, otro contenido o un control horizontal solo permanecen visibles. La eliminación de la proyección restaura la barra de herramientas original.

### Seleccionar acciones y agrupar de forma independiente.

Utilice `controls` para configurar la selección y agrupación de la barra de herramientas. Cada campo acepta los valores `true`, `false`, `'horizontalOnly'` o `'verticalOnly'`, y los campos omitidos se establecen por defecto en `true`. Utilice `controls: 'verticalOnly'` para la selección predeterminada en la barra de herramientas. Los atributos locales pueden anular la selección; las fuentes y extensiones explícitas permanecen independientes. Consulte [todos los valores predeterminados de selección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#selection-defaults).

| Opción        | Responsabilidad                                                                                                     | Lo que no hace                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `button`      | Selecciona automáticamente las acciones `ion-button` y `ion-menu-button` que son válidas, ya sea dentro o fuera de `ion-buttons`. | No selecciona los botones atrás.                        |
| `buttonGroup` | Permite que las acciones seleccionadas en `ion-buttons` se presenten como un grupo cuando las reglas de agrupación existentes lo permiten.           | No selecciona, habilita ni deshabilita ninguna acción secundaria. |
| `backButton`  | Selecciona automáticamente los elementos `ion-back-button` que cumplen con los requisitos, independientemente del grupo al que pertenezcan.                     | No agrupa los botones atrás con otras acciones.      |

Para botones comunes que solo tienen iconos y que forman parte de un grupo, sin atributos locales:

| `buttonGroup` | `button` | Resultado:                                                       |
| ------------- | -------- | ------------------------------------------------------------ |
| `true`        | `true`   | Los botones válidos se combinan cuando el grupo cumple con los requisitos.  |
| `false`       | `true`   | Los botones válidos se pueden configurar de forma individual.                       |
| `true`        | `false`  | No se trata de un proyecto de botones comunes; el hecho de agruparlos no selecciona nada. |
| `false`       | `false`  | No es un proyecto de botones comunes.                                 |

Estos resultados se refieren únicamente a acciones ordinarias. Navegación hacia atrás, pestañas y funcionalidades nativas.
Las búsquedas son independientes. Por ejemplo, para seleccionar solo la navegación hacia atrás en la barra de herramientas.
acciones:

```ts
const rail = await enableNativeUI({
  controls: { buttonGroup: false, button: false, backButton: 'verticalOnly', tabs: 'verticalOnly', segment: false, fab: false },
});
```

Esto no desactiva la proyección de tabuladores ni el CSS de la barra de tabuladores.

### Selección explícita de acciones y agrupación local

Utilizar `data-vertical-bars="true|false"` on the element whose behavior you want to
Atributo **no heredado**.

| Elemento                          | `data-vertical-bars="true"`                                                    | `data-vertical-bars="false"`                                    | Valor predeterminado cuando está ausente o inválido                     |
| -------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------- | -------------------------------------------------- |
| `ion-button` / `ion-menu-button` | Seleccionar la acción, incluyendo las acciones de texto compatibles que no tienen una posición exclusiva para iconos. | Excluir la acción del rail.                               | `controls.button` y reglas de forma automáticas.       |
| `ion-buttons`                    | Permite agrupar las acciones ya seleccionadas.                                    | Las acciones seleccionadas en el proyecto se realizan de forma individual.                          | `controls.buttonGroup` y la agrupación de elegibilidad.   |
| `ion-back-button`                | Seleccionar la navegación hacia atrás de forma independiente de su grupo.                             | Excluya este botón “Atrás” del raíl.                         | Elegibilidad de `controls.backButton` y botón atrás. |
| `ion-tab-bar`                    | Seleccionar las pestañas de trenes válidas y su presentación de búsqueda nativa.                | Desactivar la selección de pestañas nativas de Rail; el diseño web existente se mantiene. | `controls.tabs` y elegibilidad de la barra de pestañas.           |

El atributo del grupo nunca selecciona ni excluye a sus hijos. Todas las opciones de selección siguen estar sujetas a exclusiones estructurales y a la disponibilidad de vías.

Se ignoran los valores de atributos vacíos o desconocidos. Para desactivar la acción automática…
Seleccionar y seleccionar explícitamente un botón de texto:

```ts
const rail = await enableNativeUI({
  controls: { buttonGroup: 'verticalOnly', button: false, backButton: false, tabs: 'verticalOnly', segment: false, fab: false },
});
```

```html
<ion-buttons>
  <ion-button data-vertical-bars="true">Save</ion-button>
  <ion-button>Cancel</ion-button>
</ion-buttons>
```

Solo las opciones “Guardar” se eliminan; “Cancelar” permanece en la barra de herramientas horizontal. Agregar
La opción `data-vertical-bars="true"` para el grupo no seleccionará la opción “Cancelar”.

Para agrupar dos acciones seleccionadas explícitamente, incluso cuando `buttonGroup: false`:

```html
<ion-buttons data-vertical-bars="true">
  <ion-button data-vertical-bars="true">Save</ion-button>
  <ion-button data-vertical-bars="true">Done</ion-button>
</ion-buttons>
```

Establece el atributo del grupo en `false` para proyectar las mismas acciones de forma individual.
El agrupamiento mantiene las reglas de elegibilidad existentes: todo el grupo debe cumplir con los requisitos.
Y un único botón ordinario se proyecta por sí solo. Un grupo con horizontal
Los proyectos seleccionan sus acciones de forma individual. El grupo de fuente y sus
Los hijos no seleccionados permanecen en su barra de herramientas original.

La selección explícita de acciones todavía requiere una barra de herramientas de cabecera/pie de página fija.
Las exclusiones de shell, las clases horizontales y las restricciones de superposición aún están en vigor.
Se registran los cambios de atributos relacionados con la colocación y el agrupamiento de las páginas en la visita a la página de enrutamiento.
Tiene efecto después de salir y volver a entrar en la página. Reinicia la ejecución para cambiarlo.
Opciones de inicio.

### Botones atrás dentro de grupos

Un `ion-back-button` sigue siendo una acción de navegación, incluso dentro de `ion-buttons`.
Ignora `buttonGroup`, `button` y el atributo `data-vertical-bars` del grupo.
Su propio atributo sobrepasa `backButton`. Utiliza la posición de retroceso dedicada.
Nunca es un grupo de acción ordinario, y no se duplica como una acción de barra de herramientas.

```html
<ion-buttons data-vertical-bars="false">
  <!-- Still projects when backButton is true. -->
  <ion-back-button></ion-back-button>
</ion-buttons>
```

El contenedor DOM de Ionic no redefina el rol de navegación. La temática lo reenvía.
La acción de retroceso proyectada para Ionic; no reemplaza el enrutamiento de Ionic con algo diferente.
Pila de navegación nativa. El diseño nativo sigue siendo gestionado por el sistema.

La elegibilidad basada en el botón “Atrás” sigue aplicándose, incluyendo el valor predeterminado admitido.
Reglas de icono/color y posición de página. Anciano `data-native-ui="disabled"`
`.ios-theme-horizontal-only` en `ion-buttons`, y otras exclusiones estructurales
Se mantienen las opciones de exclusión; estas son distintas de la configuración de agrupación.

### Colocación versus apariencia

| Configuración                    | Valores                                               | Responsabilidad                                              | Aplicable a                                                                                                                                                                      |
| -------------------------- | ---------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-native-ui`           | `button`, `back-button`, `button-submit`, `disabled` | Declarar una fuente explícita o excluir un subárbol.            | [Elementos de fuente explícitos](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#2-mark-source-controls)El atributo `disabled` también se aplica a los antepasados. |
| `data-native-ui-placement` | `element`, `rail`                                    | Elija la posición del elemento original o solicite el riel.   | Fuentes explícitas; `element` también mantiene los controles Ionic automáticos en su posición original.                                                                                     |
| `data-vertical-bars`       | `true`, `false`                                      | Sobreescribir los valores predeterminados de selección o agrupación de raíles.               | Acciones e grupos Ionic listados anteriormente.                                                                                                                                          |
| `data-horizontal-bars`     | `true`, `false`                                      | Sobreescriba los valores predeterminados de selección o agrupación de colocación ordinaria. | [Los controladores ordinarios Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#toolbar-selection-and-grouping).                                            |
| `data-projection`          | `system`, `source`                                   | Elija apariencia nativa sin seleccionar ninguna acción.       | Botones verticales nativos `ion-button` y `ion-menu-button`; heredados del `ion-buttons` más cercano.                                                                                   |

Los atributos de selección no se heredan. El aspecto sigue la prioridad “botón-entonces-grupo” descrita a continuación. Un atributo nunca hace disponible marcado no compatible o un rail nativo que falte.

El raíl comparte un aspecto claro/oscuro en todos los controles proyectados. Consulte [Aspecto de las barras verticales compartidas](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance#shared-vertical-bars-appearance) al configurar su tema web.

### Seleccionar apariencia del botón

Utilice `ionic.verticalBars.buttonProjection` para elegir el aspecto de botón nativo.

Para acciones nativas verticales de `ion-button` y `ion-menu-button`, elija quién controla el aspecto:

| `buttonProjection`   | Apariencia                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `'system'` (predeterminado) | SwiftUI proporciona el fondo de vidrio. Una `color` explícita de Ionic tiñe la acción. Otras acciones utilizan el tono del sistema. |
| `'source'`           | Proyecta los colores de relleno y computados de Ionic que se describen en [Reglas de relleno de fuente](#source-fill-rules).           |

```ts
const rail = await enableNativeUI({ ionic: { verticalBars: { buttonProjection: 'source' } } });
```

`enableNativeUI()` y el método independiente `enableVerticalControlArea()` aceptan estas configuraciones dentro de `ionic.verticalBars`. Se utiliza una sola ejecución, y se debe destruir antes de reiniciarla con opciones diferentes. Cualquiera de los modos preserva las acciones, el estado desactivado y el agrupamiento de elementos. Las iconas desactivadas utilizan el aspecto nativo de desactivación. Estos ajustes de apariencia no afectan los controles horizontales, los elementos de origen o los clones de respaldo web, por lo que se debe comparar el aspecto nativo en iOS compatibles.

### Sobreescribir botones individuales o grupos

Utilice `data-projection` para excepciones locales. Las clases existentes siguen siendo compatibles:

| Atributo                  | Clase equivalente              |
| -------------------------- | ----------------------------- |
| `data-projection="source"` | `ios-theme-projection-source` |
| `data-projection="system"` | `ios-theme-projection-system` |

```html
<ion-buttons data-projection="source">
  <ion-button fill="solid" aria-label="Add">
    <ion-icon name="add-outline" slot="icon-only"></ion-icon>
  </ion-button>
  <ion-button data-projection="system" aria-label="Search">
    <ion-icon name="search-outline" slot="icon-only"></ion-icon>
  </ion-button>
</ion-buttons>
```

La primera configuración que coincida gana.

1. La configuración local del botón.
2. Su configuración local más cercana a `ion-buttons`.
3. La opción de inicio de sesión `buttonProjection`, o `system` si se omite.

En el mismo elemento, un valor válido de `data-projection` tiene prioridad sobre las clases. Los valores vacíos o desconocidos son ignorados. Si no existe un atributo válido, `system` prevalece si ambas clases están presentes. La eliminación de un atributo se realiza a través de las clases del elemento, y luego al nivel superior. Los cambios en atributos y clases se aplican sin necesidad de reiniciar el tiempo de ejecución; el agrupamiento y la ubicación del elemento permanecen inalterados.

Solo las acciones verticales nativas `ion-button` y `ion-menu-button` interpretan estos ajustes. Otros elementos, como botones hacia atrás, pestañas y FABs, no lo hacen. Estos elementos no cambian el estilo de la página web. Para mantener un control o subárbol en la página web, utilice [`data-native-ui="disabled"`](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#supported-markup).

### Reglas de relleno de fuente

Para un `ion-button` resuelto como `source`, el relleno se elige por separado del modo de proyección:

| Botón                                                 | Relleno efectivo      |
| ------------------------------------------------------ | ------------------- |
| `fill="clear"`, `"solid"` o `"outline"` explícitos.      | El valor explícito  |
| Omitted fill or `fill="default"` inside `ion-buttons`  | `clear`             |
| Omitted fill or `fill="default"` outside `ion-buttons` | `buttonDefaultFill` |

`verticalBars.buttonDefaultFill` acepta `'solid'` o `'glass'`; la omisión es equivalente a `'glass'`. Utilice `'solid'` para el diseño de botón predeterminado de Ionic, o `'glass'` para un diseño de vidrio. Se aplica a todos los botones resueltos como `source`, incluyendo una excepción local bajo la configuración global `system`.

```ts
// Keep system styling globally; local source buttons use Ionic's default fill.
const rail = await enableNativeUI({ ionic: { verticalBars: { buttonDefaultFill: 'solid' } } });
```

```html
<!-- In a fixed toolbar, outside ion-buttons: omitted fill resolves to solid. -->
<ion-button data-projection="source" aria-label="Add">
  <ion-icon name="add-outline" slot="icon-only"></ion-icon>
</ion-button>
```

| Relleno efectivo | Apariencia nativa en modo `source`                                  |
| -------------- | ------------------------------------------------------------------- |
| `clear`        | Color del ícono, sin fondo de vidrio; los fondos CSS se ignoran. |
| `solid`        | El color de fondo calculado tiñe un botón de vidrio destacado.            |
| `outline`      | Se calculó el color y el ancho del borde, con un acabado de vidrio nativo.                  |
| `null`         | Vidrio nativo con colores de iconos de fuente                                |

Dentro de `ion-buttons`, establece explícitamente `fill="solid"` para proyectar un fondo; `buttonDefaultFill: 'solid'` no sobrepasa el valor predeterminado del grupo. El tono nativo de Liquid Glass puede diferir del color especificado en CSS, especialmente para fondos translúcidos. Con el tema iOS, los `ion-buttons` normales conservan la proyección del grupo; `ion-buttons.ios-theme-disabled` proyecta los botones elegibles de forma individual. Los ajustes de proyección locales no cambian esa regla de agrupamiento.

## Movimiento en modal

Los controles del riel modal mantienen el control nativo durante la presentación, el arrastre, la colocación y el cierre. En estado de reposo, utilizan controles nativos activos. Los movimientos por debajo del límite de la barra de herramientas reservada utilizan imágenes provistas por el diálogo modal; los movimientos por encima o dentro del límite mantienen los controles nativos activos. Las presentaciones y los cierres utilizan imágenes preparadas para sus transiciones. Estas reglas se aplican tanto a los botones agrupados como a los que se proyectan individualmente. Para más información sobre las reglas de presentación y el alcance del recorte, consulte [Movimiento del riel modal y recorte de bordes de vidrio](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance#modal-rail-movement).

## Barra de tabulaciones

Cuando la aplicación contiene `ion-tabs`, su barra de pestañas se mueve a la región reservada y utiliza el espaciado nativo de Duo; el valor de `slot` de Ionic no selecciona una posición diferente. Sin la proyección nativa, la barra de pestañas web es solo de iconos, coincidiendo con la presentación nativa. Mientras el usuario presiona y arrastra por esa barra, cada pestaña con icono y etiqueta revela su etiqueta, de modo que el destino pendiente siga siendo identificable. La barra de pestañas web recibe entradas de puntero en la región simulada del sistema. Las pestañas nativas y la barra de pestañas web restaurada aparecen con una duración de 180 ms; su desaparición es inmediata. La reducción del movimiento desactiva este efecto de transición. Utilice `ion-menu` cuando la navegación deba convertirse en una barra lateral; este modo no convierte las pestañas en un menú. Los clones web también funcionan cuando no existe `ion-tabs`. Desactivar el modo o abandonar la página elimina la propiedad nativa o los clones web y restaura sus fuentes. Sobreescriba `--ios-theme-vertical-bars-toolbar-top` cuando el sistema simulado utiliza un diseño vertical diferente.

## API de Área de Control Vertical

La documentación de desarrollo generada a continuación describe el método `enableVerticalControlArea()` que devuelve.

<docgen-index>

- [`setPlacement(...)`](#setplacement)
- [`enableVerticalControlArea()`](#enableverticalcontrolarea)
- [`disableVerticalControlArea()`](#disableverticalcontrolarea)
- [Interfazes](#interfaces)
- [Tipo de Aliases](#type-aliases)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### setPlacement(...)

```typescript
setPlacement(placement: VerticalBarEdge | VerticalBarPlacement, rtl?: boolean | undefined) => void
```

Adaptador CSS de Web heredado. Utilice en su lugar la ayuda *theme setVerticalBarsLayout*.

| Parámetros           | Escribir                                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **`placement`** | <code><a href="#verticalbaredge">VerticalBarEdge</a> \| <a href="#verticalbarplacement">VerticalBarPlacement</a></code> |
| **`rtl`**       | <code>boolean</code>                                                                                                    |

---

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

### Interfazes

#### VerticalBarPlacement

| Propiedad             | Escribir                                                        | Descripción:                                                                         |
| ---------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **`edge`**       | <code><a href="#verticalbaredge">VerticalBarEdge</a></code> |                                                                                     |
| **`inset`**      | <code>number</code>                                         | Ancho explícito del raíl en píxeles CSS; se omite para utilizar las reglas de área segura de la hoja de estilos. |
| **`nativeEdge`** | <code><a href="#verticalbaredge">VerticalBarEdge</a></code> | Ignorado. La disponibilidad nativa se lee de las métricas del propio dispositivo del plugin.          |

### Escriba Aliases

#### VerticalBarEdge

Borde lógico en la dirección de lectura, que coincide con UIVerticalBarEdge y capacitor-foldable.

<code>'leading' | 'trailing' | null</code>

</docgen-api>
