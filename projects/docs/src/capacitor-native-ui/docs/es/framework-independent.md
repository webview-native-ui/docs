---
title: "Native UI sin Ionic"
sourceRevision: "3a1679e92af07ed14c86fa0f81437b411a992a45813a46c59c6543f142de928a"
---

# Native UI sin Ionic

Añadir botones nativos a una aplicación web existente sin Ionic ni CSS de tema. Mantener las etiquetas, el estado y los gestores de clics en elementos HTML normales. Los botones estándar no requieren ningún registro personalizado en Swift.

Utilice la aplicación Capacitor 9 en un proyecto iOS, con Xcode 26 o superior, y en un dispositivo o simulador iOS 26 o superior. Los navegadores y Android conservan los controles web. Para contenido nativo personalizado en Android, utilice [extensiones Kotlin/Compose](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#2b-register-compose-content-on-android).

Comencemos con [cómo funciona la proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works): el elemento HTML sigue siendo la fuente, mientras que los controles nativos o los proxies web proporcionan su presentación.

**Vertical Bars forma parte de la configuración estándar.** Siga las [instrucciones de colocación en el dispositivo](#device-placement-for-vertical-bars), junto con los pasos 1–4 a continuación. Reutilice el tiempo de ejecución del paso 3 sin una preferencia fija de colocación. Elimine los marcadores explícitos de los botones que desee mantener en la web. No necesita Ionic, `@rdlabo/ionic-theme-ios27`, ni `vertical-bars.css`.

Para los barras verticales en una aplicación que utiliza `ion-tabs`, `ion-toolbar` u otras componentes de Ionic con un tema personalizado, utilice la [configuración de Barras Verticales de Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#try-it-in-your-existing-ionic-app). El framework (Angular, React o Vue) por sí solo no determina qué adaptador utilizar.

## 1. Instale el plugin

[Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable) es nuestra integración estándar para el estado del dispositivo. Las API de ubicación y configuración le permiten a su aplicación controlar cómo se adapta el diseño; después de instalarlo, es necesario conectar sus valores iniciales y los eventos de cambio.

Mantenga su instalación existente de Capacitor y agregue Native UI y Foldable juntos:

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

La entrada `/core` requiere `@capacitor/core`, pero no dependencias de Ionic. Si actualmente se trata de una aplicación solo para navegador, configure su proyecto Capacitor 9 para iOS antes de ejecutar controles nativos.

## 2. Marcar los controles de fuentes

```html
<main id="app">
  <button type="button" data-native-ui="button" data-native-ui-placement="element">Add</button>
  <button type="button" data-native-ui="back-button" data-native-ui-placement="rail">Back</button>
</main>
<aside id="rail" aria-label="Navigation"></aside>
```

| Atributo                  | Valor               | Efecto                                                                                                             |
| -------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `data-native-ui`           | `button`            | Proyectar un botón de acción estándar.                                                                                  |
| `data-native-ui`           | `back-button`       | Proyectar un botón de retroceso estándar. El controlador de clics de la fuente es quien gestiona la navegación; el plugin nunca llama a `history.back()`. |
| `data-native-ui`           | `button-submit`     | Proyectar un botón con el prominente énfasis de vidrio; el tono deriva del color de primer plano resuelto.           |
| `data-native-ui`           | `disabled`          | Excluir el elemento y su subárbol de la proyección.                                                               |
| `data-native-ui-placement` | `element` (por defecto) | Utilice el rectángulo del elemento fuente.                                                                                |
| `data-native-ui-placement` | `rail`              | Solicite Vertical Bars; utilice el host Web opcional cuando la presentación nativa no esté disponible.                |

Aplique `button` y `back-button` a `<button>`, marcados explícitamente como `ion-button`, o a elementos que expongan `role="button"` y tengan comportamiento de clic. No se infiere que un elemento HTML sin marcar sea un control. `data-native-ui-placement` determina la posición de un elemento declarado; no opta a un elemento HTML sin marcar para su proyección.

Mantenga los datos y el comportamiento del control en su fuente:

| Propiedad de origen      | Comportamiento de proyección                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------ |
| Nombre accesible      | Se resuelve a partir de `aria-labelledby`, luego `aria-label`, y finalmente el texto.                             |
| Ilustraciones              | Utiliza SVG estático compatible.                                                                 |
| Estado deshabilitado       | Se respeta el atributo nativo `disabled`, un conjunto de campos deshabilitados, y el atributo `aria-disabled="true"`.               |
| Visibilidad y alcance | Las fuentes ocultas, eliminadas, excluidas o fuera del alcance son retiradas; las acciones obsoletas son rechazadas. |
| Manipuladores de aplicaciones | Se mantiene en el elemento original.                                                            |

Las acciones nativas y de proxy web hacen clic en el elemento original. Por lo tanto, un `<button type="submit">` ordinario mantiene su comportamiento y forma original. Utilice `type="button"` para las acciones que no deben enviarse al servidor. El bridge nativo no preserva los privilegios de activación del usuario en el navegador para APIs, como la apertura de ventanas emergentes.

## 3. Comience después de montar los controles.

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin/core';

const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#app')!,
});
```

Llame una vez después de que exista la raíz de la fuente. El plugin no añade relleno de página ni reglas de área segura; mantén el CSS de tu aplicación. Para Angular, React o Vue, utiliza la [inicio de la aplicación y diseño del dispositivo](device-layout.md) con la importación de `/core` y tu propia función de callback de diseño. Para una navegación animada, utiliza [suspensión a través de completación y cancelación](native-ui.md#custom-overlay-suspension).

### Colocación del dispositivo para Vertical Bars

Foldable ya está incluido en la instalación estándar en el primer paso. Conéctelo a la disposición de tu aplicación de la siguiente manera.

Reutilice el tiempo de ejecución del paso 3 **sin `verticalBars.placement`**. La interfaz de usuario nativa luego sigue la línea de borde reportada por el dispositivo; un `edge: 'trailing'` fijo lo restringiría y podría rechazar la barra de borde del dispositivo.

Siga [la integración con Foldable](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#with-application-owned-css-or-without-ionic):

1. Utilice Foldable 9.x. Al inicio de la aplicación, suscríbase a `layoutChange` **antes** de la lectura inicial, y resuelva cada informe con `resolveVerticalBarsLayout(Foldable)` desde `@webview-native-ui/capacitor-plugin/integration`.
2. Aplique los valores `edge` y `inset` del resolutor. **y `toolbarTop`** A través del estado de diseño existente de tu aplicación y del CSS. Reserva el espacio interno en el lado lógico reportado y posiciona la barra de herramientas en el origen reportado. Conserva tus propios valores predeterminados para los campos no definidos; no inventes dimensiones de dispositivo. Un cambio en la visualización puede modificar `toolbarTop` sin cambiar el borde o el espacio interno, por eso el conector estándar utiliza `layoutChange`.
3. En una esquina nula o no disponible, restablece el espaciado normal y llama a `shell.disableVerticalControlArea()`; cuando una esquina se vuelve disponible, llama a `shell.enableVerticalControlArea()`. Serializa estos cambios con las actualizaciones de diseño de tu aplicación.

El resolutor solo proporciona valores: no realiza suscripciones, no escribe CSS ni inicia Native UI. Su aplicación es la responsable del diseño web; Native UI es la responsable de la proyección del control. No se requiere ningún ayudante de tema ni hoja de estilos de tema, y ninguna política de dispositivo debe incluirse en los controladores de contenido de página individuales.

Mantenga los marcadores de fuente explícitos del paso 2; estos declaran los controles y su ubicación requerida. Para el proyecto, solo necesita quitar `data-native-ui="button"` de la opción “Add”. `controls` no desactiva las declaraciones explícitas. Sin un host de riel web, los controles nativos no disponibles permanecen en sus posiciones web originales. El paquete de tema no es necesario.

## 4. Construir y ejecutar en iOS

En proyectos CocoaPods, primero complete la [configuración del proyecto nativo](configuration.md#native-project-setup). SwiftPM resuelve el Engine de forma automática.

Construye tu aplicación web, ejecuta `npx cap sync ios` y lanza el proyecto iOS desde Xcode. Con la configuración del paso 3, se añaden renderizaciones en su posición original y se invoca su controlador de clic original. Las solicitudes de respuesta del dispositivo se realizan cuando están disponibles; la conexión del dispositivo del paso 3 mantiene sincronizado el espaciado web. En un navegador, el mismo botón sigue siendo un botón web normal. El HTML sin marcar permanece sin cambios.

Si un botón sigue visible en la web en iOS compatibles, verifique que esté visible dentro de la raíz configurada, que tenga un nombre accesible, y que la dependencia directa del plugin haya sido sincronizada y que la aplicación iOS haya sido reconstruida.

En una aplicación que también utiliza Ionic, establece `ionic: { auto: false }` para que el proyecto solo incluya fuentes explícitas y extensiones registradas. Consulte [proyección selectiva de Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#select-controls-explicitly-in-a-customized-ionic-app).

### Superposiciones personalizadas

Antes de presentar un modal personalizado que haga que el fondo sea no interactivo, llama a `await shell.suspend({ covered: true })` y reanuda el proceso de arrendamiento después de la cancelación. Las imágenes nativas preparadas conservan el aspecto del fondo sin imponer dimensiones nativas en tu HTML. Las imágenes Rail están ancladas en sus proxies dentro de tu `webHost`, por lo que el desplazamiento del contenido original no las mueve. La anchura y altura de sus imágenes provienen de Native, incluso cuando los botones de la fuente y del proxy tienen tamaños CSS diferentes. Llama a `shell.suspend()` sin opciones cuando los controles deben permanecer interactivos en la Web. Consulta [suspensión de superposición personalizada](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#custom-overlay-suspension) para obtener información sobre el ciclo de vida y el comportamiento de fallback.

### Coincide con el tema HTML

Para un tema HTML personalizado, declare `color-scheme: light` o `color-scheme: dark` en el mismo CSS que selecciona tu paleta de colores web. Los colores de fondo por sí solos no determinan el aspecto nativo. Consulta [Aspecto claro y oscuro](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance) para ver un ejemplo de configuración manual, la prioridad de las variables de tema de Ionic, y el comportamiento del riel compartido.

### Aplicaciones que reemplazan la raíz de origen

Solo si su aplicación desmonta o reemplaza esta raíz, conserve el manejo del escuchador Foldable y elimínelo antes de llamar a `await shell.destroy()`. Consulte [configuración de tiempo de ejecución](configuration.md#common-configurations) cuando se reemplaza un tiempo de ejecución.

## Vista previa opcional del raíl del navegador

Para una vista previa de diseño solo para navegador, utilice temporalmente este raíl web fijo en lugar de la llamada de inicio en el paso 3 y la suscripción del dispositivo. No copie la ubicación fija en la configuración estándar del dispositivo. Llame una vez después de que la raíz de origen y el host estén montados, y llame a `await shell.destroy()` cuando su propietario se dispare.

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin/core';

const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#app')!,
  verticalBars: {
    placement: {
      edge: 'trailing',
      webHost: document.querySelector<HTMLElement>('#rail')!,
    },
  },
});
```

El plugin utiliza la disponibilidad de las vías reportadas por el dispositivo y resuelve las posiciones de las vías de acuerdo con la dirección del documento. Una preferencia de colocación nunca fuerza una vía de sistema no compatible. La rechazo nativo restaura la presentación web. Con `webHost`, los controles HTML marcados con vías tienen proxies web cuando la proyección nativa no está disponible. Sin él, los originales permanecen visibles. La aplicación estiliza y posiciona el host, reservando cualquier espacio de contenido. El host debe estar fuera de la raíz de la fuente.

El marcado explícito selecciona la ubicación: “Back” se va al riel de previsualización y “Add” se mantiene en su posición original. Desactivar la proyección del riel restaura los controles originales del riel y elimina los proxies web sin destruir la proyección nativa habitual. Antes de construir para un dispositivo, restaure el tiempo de ejecución del paso 3 y la suscripción Foldable mencionada anteriormente.

Actualmente, el adaptador HTML soporta botones y botones de retroceso. Las etiquetas HTML arbitrarias, segmentos, barras de búsqueda y estructuras FAB no son traducidas. Los adaptadores Ionic continúan soportando sus controles existentes. Las extensiones de elementos personalizados funcionan con la misma raíz de ámbito; la ubicación de la extensión `tab-accessory` sigue requiriendo un propietario de barra de etiquetas Ionic.

## Ejemplo:

El [ejemplo en HTML simple](https://github.com/webview-native-ui/capacitor-plugin/tree/v9.0.0-0/examples/native-ui-html) demuestra cómo se realizan las navegaciones Home/Details/Back sin un router, la proyección opcional del Web rail y la limpieza del código. En este ejemplo no se utilizan Ionic ni estilos CSS.
