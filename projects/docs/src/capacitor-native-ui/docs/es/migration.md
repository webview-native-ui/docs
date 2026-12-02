---
title: "Migración"
sourceRevision: "e159dbe86f3719f26d3cadb9370f80dfd7d6ed76811fe3bffb098f0418102a4a"
---

# Migración

## Pasar al nuevo paquete de npm

Para las aplicaciones de Capacitor 8, continúe utilizando `@rdlabo/capacitor-native-ui@2`.

Actualice la aplicación a Capacitor 9 antes de cambiar los paquetes. Utilice Node.js 24 o posterior, un destino de implementación para iOS de al menos 16, y Android con minSdk 26 y compileSdk 37. Siga la [guía de migración de aplicaciones a Capacitor 9](https://capacitorjs.com/docs/updating/9-0).

Migre después de que el primer lanzamiento de `@webview-native-ui/capacitor-plugin` esté disponible en npm. Si su tema Ionic utiliza el plugin, seleccione un lanzamiento del tema que soporte el nuevo nombre de paquete.

La versión 1.0.11 de la herramienta Engine declara una dependencia de pares para Capacitor 8. Con Capacitor 9, las configuraciones predeterminadas de npm instalan el plugin con una advertencia de tipo “peer”. Si su proyecto utiliza una resolución de pares estricta, agregue esta modificación en el archivo `package.json` raíz de la aplicación antes de instalar el plugin. La aplicación debe declarar `@capacitor/core` como una dependencia directa.

```json
{
  "overrides": {
    "@webview-native-ui/engine": {
      "@capacitor/core": "$@capacitor/core"
    }
  }
}
```

1. Desde la carpeta de la aplicación Capacitor, reemplaza la dependencia. Confía el manifiesto y el archivo de bloqueo resultantes juntos.

   ```sh
   npm uninstall @rdlabo/capacitor-native-ui
   npm install @webview-native-ui/capacitor-plugin@next
   ```

2. Reemplaza el prefijo del paquete en las importaciones de aplicaciones, las importaciones lazy, los mocks de prueba y los alias del bundler. Mantén el subruta existente. Por ejemplo, `@rdlabo/capacitor-native-ui/core` se convierte en `@webview-native-ui/capacitor-plugin/core`. El mismo reemplazo se aplica a la entrada raíz, `/integration` y `/vertical-bars`.

3. En iOS, Capacitor actualiza el producto SwiftPM generado o la entrada de Podfile. Si vinculas el plugin manualmente, reemplaza `RdlaboCapacitorNativeUi` por `WebviewNativeUiCapacitorPlugin` y actualiza cualquier ruta local del plugin a `node_modules/@webview-native-ui/capacitor-plugin`. Las aplicaciones SwiftPM pueden mantener `import NativeUIPlugin`. En las aplicaciones CocoaPods, cambia cualquier `import RdlaboCapacitorNativeUi` explícito a `import WebviewNativeUiCapacitorPlugin`. Las aplicaciones CocoaPods también deben [alinear el pod local Engine con el plugin instalado](configuration.md#native-project-setup) antes de sincronizar.

4. Construye los recursos web de tu aplicación, luego sincroniza y vuelve a construir las aplicaciones nativas que envías.

   ```sh
   npm run build
   npx cap sync
   ```

   Verifique que la salida de sincronización liste `@webview-native-ui/capacitor-plugin` una vez por plataforma. Si también se lista el nombre antiguo, ejecute `npm explain @rdlabo/capacitor-native-ui` para identificar la dependencia que aún lo instala.

## Simplificar una configuración iOS existente

Si copiaste un envoltorio de `mountNativeUI()` de una guía anterior, elimínalo y la configuración de desmontaje correspondiente. Después de que el shell de la aplicación se renderice, llama a:

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

await enableNativeUI();
```

Los controles normales y Vertical Bars están habilitados por defecto. Elimine `controls: 'verticalOnly'` a menos que quiera utilizar únicamente el raíl. Mantenga sus rutas Ionic y utilice `ios27ThemeConfig` para la configuración del tema.

Para el diseño del dispositivo, suscríbete a la función `layoutChange` de Foldable. Luego, aplica el diseño inicial utilizando `resolveVerticalBarsLayout(Foldable)` y `setVerticalBarsLayout`. Esto reemplaza la asignación directa de `getBarPlacement()` e incluye `toolbarTop`. Consulta los [ejemplos de diseño de inicio y dispositivo](device-layout.md).

## Actualización desde 2.1.0

Esta sección abarca la misma actualización tanto en las guías del tema como en Native UI; seguir cualquiera de ellas es suficiente. Se deben mantener las importaciones de temas existentes, las hojas de estilo y la configuración de animaciones. Native UI sigue siendo opcional. Si se habilita, se mantienen el llamado existente de `enableNativeUI()`, la selección de control y el tiempo de ejecución de la aplicación-raíz. La migración anterior de separación de paquetes no necesita ser repetida.

### Actualizar dependencias

En aplicaciones que solo se basan en temas, actualice el tema:

```sh
npm install @rdlabo/ionic-theme-ios27@latest
```

Para aplicaciones que utilizan la geometría de rieles del dispositivo o Native UI, actualice los tres paquetes, incluyendo Foldable. Estos están versiónados de forma independiente; utilice versiones compatibles de acuerdo con las dependencias entre temas.

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

La importación del resolutor a continuación proporciona valores de diseño sin activar la proyección nativa. Las aplicaciones exclusivamente temáticas que no cuentan con un riel de dispositivos pueden omitir el paso de geometría de dispositivos.

### Actualizar la geometría del dispositivo

Si su aplicación asigna `getBarPlacement()` directamente a `setVerticalBarsLayout({ edge, inset })`, utilice el resolver para incluir el origen de la barra de herramientas desde las regiones reservadas:

```diff
- import { Foldable, type BarPlacement } from '@erkamyaman/capacitor-foldable';
+ import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
 import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

- const applyPlacement = ({ verticalBarEdge, inset }: BarPlacement) =>
-   setVerticalBarsLayout({ edge: verticalBarEdge, inset });
- const listener = await Foldable.addListener('barPlacementChange', applyPlacement);
- applyPlacement(await Foldable.getBarPlacement());
+ const updateLayout = async () => {
+   setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
+ };
+ const listener = await Foldable.addListener('layoutChange', () => void updateLayout());
+ await updateLayout();
```

Sustituya el antiguo escuchador de cambios de disposición en lugar de agregar un segundo camino de actualización. Mantenga `await listener.remove()` en el desmontaje de la aplicación existente. Si ya tiene un controlador `layoutChange`, coloque la llamada al resolver allí. Mantenga la conexión existente entre `foldStateChange` y `applyFoldStateClasses` para la postura; el resolver solo proporciona la geometría de los rieles.

Utilice directamente el diseño de vías reportado, sin necesidad de aplicar filtros basados en `isDeviceFoldable()`, nombre del dispositivo o tamaño de la ventana. Elimine las soluciones temporales que se utilizaban para imitar la geometría del dispositivo. La aplicación intencional de override de CSS sigue siendo compatible. Los valores por defecto se mantienen en el `setVerticalBarsLayout` del tema, no en el resolutor. El valor por defecto de display externo del tema es de 174px; la geometría del dispositivo reportada puede proporcionar la posición de origen del display interno, que es de 124px. Consulte [valores de diseño y comportamiento de fallback](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#apply-device-layout-values).

### Correcciones en el modal y apariencia de la opción de envío

Las tarjetas y hojas flotantes ahora utilizan límites medidos para evitar la superposición con la vía Duo. Además, Native UI reconoce correctamente las diálogos flotantes que se superponen a la vía. Esto corrige el diseño de los modales y el manejo de los controles nativos; no se requiere ningún cambio en el código de la aplicación. Si agregó CSS específicamente para solucionar este error, puede eliminar esa solución. Se debe mantener el tamaño explícito a pantalla completa cuando sea un requisito del producto. Con `ios-theme-vertical-bars` o `ios-theme-fold-expanded` en `ion-app`, las tarjetas y hojas flotantes dejan al menos 8px en cada lado. Los viewport con una altura mínima de 600px limitan su ancho a 653px; los viewport más cortos utilizan el ancho disponible menos 16px. El espacio libre superior sigue el área segura, con un mínimo de 8px. Los puntos de ruptura de la hoja aún controlan la altura visible. El ajuste del tamaño de la aplicación a través de `--width`, `--max-width` y `--height` sigue siendo compatible. Los valores predeterminados para teléfonos y tabletas no cambian cuando ninguna clase de diseño está activa.

Los botones de envío de Solid Ionic utilizan automáticamente el vidrio nativo y destacado.

```html
<ion-button type="submit" fill="solid">Save</ion-button>
```

El mismo aspecto se aplica a las acciones `.button-submit` existentes con relleno sólido. Esta clase proporciona el estilo, no la submisión de formularios. Los rellenos claros y sin contorno no obtienen énfasis en la submisión. Las declaraciones explícitas de `data-native-ui="button-submit"` siguen siendo compatibles.

Los controles nativos mantienen la propiedad durante la navegación, las animaciones de modal y el intercambio de imágenes. La imagen que se muestra en WebView sigue siendo la presentación de la proyección nativa, no un retorno al botón web original. Revisar y eliminar soluciones temporales específicas para transiciones que obligan a esos controles a volver al web. Mantener las opciones de exclusión intencionales y el manejo de controles no compatibles o fallos nativos; no se necesitan flags de animación adicionales ni una segunda ejecución.

Verifique ambos bordes de la vía, la desaparición de la vía, la plegación/rotación, la presentación en tarjeta/hoja/ventana completa, y los botones de envío sólidos. También verifique el fallback para el iPhone ordinario y el navegador. Para Cordova, utilice la [integración incluida](https://github.com/webview-native-ui/cordova-plugin); su tema fijado y los cambios nativos llegan a través de una publicación del plugin de Cordova, en lugar de estos comandos de instalación de Capacitor.

## Actualización desde 1.2.1

Esta guía está dirigida a aplicaciones que utilizan `@rdlabo/ionic-theme-ios27` **1.2.1**, incluyendo su vista previa de shell de UI nativo y la área de control vertical independiente.

- **Solo tema:** actualice el paquete del tema. Las importaciones de temas existentes, los caminos de CSS/Sass y las importaciones de animaciones permanecen válidas; no se necesita un inicio nativo.
- **Interfaz nativa o área de control vertical:** instale el paquete nativo directamente, reemplace las importaciones y los ajustes de inicio a continuación, luego sincronice Capacitor y reconstruya la aplicación nativa.

La interfaz de usuario nativa pasa de la versión Preview a la soporte oficial en la versión 2.0.0. Las extensiones experimentales están documentadas en la [guía de extensiones actual](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions); esta guía cubre los controles y la configuración publicados en la versión 1.2.1.

## Separación de paquetes Native UI

Para una nueva integración nativa, siga [Configuración de la interfaz de usuario nativa](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup) o, si ya utiliza el tema para iOS, [Añada la interfaz de usuario nativa a su tema](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/add-native-ui). Los pasos a continuación cubren la migración de nombres de paquetes y proyectos nativos en aplicaciones existentes.

El tema y los controles nativos ahora se encuentran en paquetes separados. Elija las dependencias según el comportamiento que utiliza su aplicación:

| Comportamiento de la aplicación                                           | Paquete a utilizar directamente               |
| ------------------------------------------------------ | ------------------------------------- |
| Estilos de tema, comportamiento web de Ionic y animaciones de tema | `@rdlabo/ionic-theme-ios27`           |
| Native UI o Área de Control Vertical independiente          | `@webview-native-ui/capacitor-plugin` |
| Estilo del tema junto con controles nativos            | Ambos paquetes                         |

El tema determina el aspecto y el comportamiento de los elementos web de Ionic. La interfaz nativa se encarga de proyectar los controles compatibles en las vistas nativas de iOS y de coordinar su ciclo de vida con la navegación web. La interfaz nativa puede utilizarse sin el tema de iOS 27; su instalación no aplica los estilos del tema. Los controles estándar en Android y en los navegadores conservan la presentación web; Android puede renderizar [extensiones Compose locales de la aplicación](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#2b-register-compose-content-on-android).

El tema utiliza la integración de búsqueda/transición compartida del paquete nativo de forma interna. Esta dependencia no habilita automáticamente controles nativos. Las aplicaciones que utilizan controles nativos deben declarar directamente el paquete nativo para que Capacitor pueda descubrir el plugin.

### 1. Actualice las dependencias de la aplicación.

El tema y la interfaz nativa se versionan de forma independiente. Al utilizar ambos, escoja una versión de la interfaz nativa que sea compatible con la dependencia de pares declarada por el tema. Las siguientes instrucciones también instalan [Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable) como una dependencia separada para la generación de informes sobre la posición y el ajuste del dispositivo. Foldable tiene sus propias versiones de lanzamiento.

Para aplicaciones que solo utilizan temas, actualice el paquete del tema. Mantenga las importaciones de temas existentes y los caminos de CSS/Sass; no es necesario configurar el inicio nativo ni utilizar plugins para el uso exclusivo con temas.

```sh
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

Para las aplicaciones que utilizan tanto el tema como los controles nativos, instale ambos como dependencias directas de la aplicación:

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

Para controles nativos con el aspecto web existente, siga [Solo UI nativo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup). Instale el paquete nativo directamente y mantenga los estilos web existentes. El plugin ya no requiere variables de tema para seleccionar controles compatibles; el diseño web sigue siendo responsabilidad de su aplicación o tema. El inicio nativo requiere Capacitor 9. El adaptador Ionic requiere Ionic 8.8.1 o posterior en Ionic 8 o 9; la entrada `/core` no requiere Ionic.

### 2. Sustituir las importaciones nativas

| Importación anterior                           | Sustitución                                         |
| ----------------------------------------- | --------------------------------------------------- |
| `@rdlabo/ionic-theme-ios27/native`        | `@webview-native-ui/capacitor-plugin`               |
| `@rdlabo/ionic-theme-ios27/vertical-bars` | `@webview-native-ui/capacitor-plugin/vertical-bars` |

Actualice las importaciones de valores y tipos, incluyendo las importaciones lazy, los alias de prueba y la configuración del bundler. Las entradas antiguas de los temas `/native` y `/vertical-bars` han sido eliminadas; no existen alias de compatibilidad.

```diff
- import { enableNativeUIShell } from '@rdlabo/ionic-theme-ios27/native';
+ import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
```

Mantenga el marcado de control existente; revise el [Cambios en la opción de inicio.](#startup-options), incluyendo los valores predeterminados parciales de `controls`. La entrada ordinaria `@rdlabo/ionic-theme-ios27`, los caminos de CSS/Sass del tema y las importaciones de animaciones del tema permanecen sin cambios. Para las animaciones de navegación personalizadas, véase el [Instrucciones para el adaptador de transición](#native-ui-transition-adapter) Debajo.

### 3. Sincronizar el proyecto nativo

Después de actualizar las dependencias e importaciones, reconstruye los activos web de tu aplicación con la comandă de compilación habitual, luego ejecuta:

```sh
npx cap sync ios
```

El complemento Capacitor ahora está incluido en el paquete nativo. Elimine las copias del antiguo paquete de tema Swift, de modo que solo el nuevo paquete proporcione el complemento. El paquete/product de Swift y la pod de CocoaPods ahora son `WebviewNativeUiCapacitorPlugin`; el módulo de Swift es `NativeUIPlugin`. El nombre de la puente Capacitor ahora es `NativeUI` en JavaScript, iOS y Android. Ejecute Capacitor sync para cada plataforma nativa que utilice y vuelva a compilar la aplicación nativa. Una actualización OTA/únicamente web no puede migrar un binario instalado que contenga solo el antiguo complemento. Utilice versiones coincidentes de JavaScript y paquetes nativos.

Utilice la integración generada por Capacitor para la dependencia de npm; las aplicaciones no necesitan realizar una verificación de este repositorio ni vincular manualmente un paquete Swift.

### 4. Verifique la migración.

- Verifique que las aplicaciones habilitadas para nativas declaren `@webview-native-ui/capacitor-plugin` directamente, luego construya y confirme que no quedan importaciones de las entradas de temas eliminadas.
- Construye y lanza la aplicación iOS después de sincronizar. Verifica los controles nativos, las gestos de navegación/regreso y los controles web restaurados después de la desinstalación.
- Verifique la presentación web en navegadores y en dispositivos Android, donde sea compatible con su aplicación, y asegúrese de que el tema sigue viéndose correcto.
- Verifique que los tipos de controles que se deshabilitaron previamente permanecen deshabilitados después de expandir la configuración de vista preliminar parcial. Pruebe el agrupamiento de la barra de herramientas, las acciones seleccionadas individualmente y la navegación hacia atrás en tanto que diseños horizontales y verticales.

## Cambios en los nombres de Native UI

El paquete dividido utiliza nombres de tipo Native UI en todo el texto. Estos son cambios radicales de nombre; los nombres antiguos no son alias. Los nombres anteriores mencionados a continuación se refieren a la versión preliminar 1.2.1 publicada.

| Nombre anterior                                                                                                                                      | Nuevo nombre                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `enableNativeUIShell()`                                                                                                                            | `enableNativeUI()`                                                                                                   |
| `NativeUIShellOptions`, `NativeUIShellHandle`, `NativeUIShellStatus`, `NativeUIShellSuspension`, `NativeUIShellControls`, `NativeUIShellComponent` | `NativeUIOptions`, `NativeUIHandle`, `NativeUIStatus`, `NativeUISuspension`, `NativeUIControls`, `NativeUIComponent` |
| `IonicNativeUIShell` (plugin de exportación y registro de puentes)                                                                                       | `NativeUI`                                                                                                           |
| `withNativeUIShellTransition()`                                                                                                                    | `withNativeUITransition()` (todavía exportado por el paquete de temas)                                                     |
| `IonicNativeUIShellPlugin` (módulo Swift/clase nativa)                                                                                             | `NativeUIPlugin`                                                                                                     |
| `RdlaboIonicThemeIos27` (paquete/product de SPM)                                                                                                      | `WebviewNativeUiCapacitorPlugin`                                                                                     |
| `data-shell="disabled"`                                                                                                                            | `data-native-ui="disabled"`                                                                                          |
| `.ios-theme-shell-disabled`                                                                                                                        | `.native-ui-disabled`                                                                                                |

Los atributos/eventos propiedad de Runtime son internos, no de configuración: `data-native-ui-shell` ahora es `data-native-ui-projected`. Otros atributos `data-native-ui-shell-*` utilizan `data-native-ui-*`. Los eventos `nativeUIShell*` utilizan `nativeUI*`. Las clases `.ios-theme-native-ui-shell-*` utilizan `.native-ui-*`. Actualice las pruebas o diagnósticos de la aplicación que las inspeccionan. **Mantenga sin cambios las declaraciones de fuente explícitas, como `data-native-ui="button"`.**; el marcador proyectado es independiente y es gestionado por el tiempo de ejecución.

## Adaptador de transición Native UI

El adaptador de transición de Ionic ahora pertenece a `@rdlabo/ionic-theme-ios27`. Reemplaza la importación de `withNativeUIShellTransition` desde `@rdlabo/ionic-theme-ios27/vertical-bars` a 1.2.1 por `withNativeUITransition` desde la raíz del tema. Las aplicaciones nativas solo pueden utilizar `shell.suspend()` y `resume()` directamente.

Utilice `withNativeUITransition()` para mantener su animación de navegación existente Ionic, mientras se coordinan los controles Native UI.

- Si ya ha importado `iosTransitionAnimation` desde `@rdlabo/ionic-theme-ios27`, mantenga la configuración de animaciones del paquete [aquí](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#use-the-themes-ios-animation). No es necesario realizar ningún cambio en la configuración. Ahora utiliza el adaptador compartido de forma interna; no necesita agregar otro envoltorio.
- Si utiliza la animación predeterminada de Ionic sin la opción `navAnimation`, siga [la animación predeterminada de Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#keep-ionics-default-animation). El ejemplo selecciona el modo de transición estándar de Ionic para iOS o MD.
- Si utiliza una animación de navegación personalizada con Native UI o con el área de control vertical independiente, incluya su constructor existente al configurar Ionic:

```diff
+ import { withNativeUITransition } from '@rdlabo/ionic-theme-ios27';

  const ionicConfig = {
-   navAnimation: existingTransition,
+   navAnimation: withNativeUITransition(existingTransition),
  };
```

Incorpora esta opción en tu configuración existente de Ionic antes de la inicialización. El adaptador preserva los efectos, la duración y el tipo de animación, mientras coordina el proceso de retiro nativo, el progreso del deslizamiento y la cancelación. Mantén las importaciones de la hoja de estilos de tema existentes, así como el inicio de Native UI o del área de control vertical.

Utilice el adaptador únicamente para la navegación; mantenga inalteradas las animaciones de modal y popover. Su constructor debe crear una nueva `Animation` para cada navegación, ya que Ionic la destruye posteriormente. Mantenga los eventos de ciclo de vida para el registro de control y las transiciones sin animación. Si el constructor personalizado anima el botón hacia atrás horizontal por separado, excluya ese efecto mientras `.ios-theme-vertical-bars` esté activo.

Consulte [Conectar su animación de navegación](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#2-connect-your-navigation-animation) para obtener información sobre la configuración y el alcance de compatibilidad.

## Opciones de inicio

En 1.2.1, se permitía el uso de `controls` **solo para los campos configurados como `true`**. En la nueva API, los campos omitidos tienen por defecto la configuración `true`, incluso en objetos parciales. Es necesario expandir la selección antigua al migrar.

| 1.2.1                               | Nueva configuración                                                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No `controls`                       | No `controls`: todos los tipos soportados permanecen seleccionados por defecto.                                                                                            |
| `controls: {}`                      | `controls: false` para desactivar la selección predeterminada, o `ionic: { auto: false }` para desactivar completamente el módulo de descubrimiento de Ionic.                                        |
| `controls.toolbar`                  | Establece `controls.buttonGroup`, `controls.button` y `controls.backButton` en el valor de la barra de herramientas anterior.                                                        |
| `controls.tabs`, `.segment`, `.fab` | Nombres iguales, pero se utiliza explícitamente `false` para los campos que antes se omitiesen.                                                                                     |
| `buttonProjection`                  | `ionic.verticalBars.buttonProjection`                                                                                                                     |
| `buttonDefaultFill: null`           | `ionic.verticalBars.buttonDefaultFill: 'glass'` (también el valor predeterminado)                                                                                        |
| `buttonDefaultFill: 'solid'`        | `ionic.verticalBars.buttonDefaultFill: 'solid'`                                                                                                           |
| `verticalBarsOnly: true`            | `controls: 'verticalOnly'` para la selección predeterminada en la barra. Para una selección parcial, utilice `'verticalOnly'` en cada tipo habilitado y `false` en el resto. |
| `enabled: false`                    | No inicie el tiempo de ejecución, ni llame a la función `destroy()` del handle activo.                                                                                        |

Se eliminan los nombres de las opciones de inicio antiguas, sin alias. La entrada independiente `enableVerticalControlArea()` sigue estando disponible y establece el valor predeterminado de `controls` en `'verticalOnly'`; los ajustes de apariencia también se gestionan a través de `ionic.verticalBars`. Se debe utilizar solo una entrada de inicio por aplicación.

### Preservar una configuración solo con tabulaciones

```diff
- import { enableNativeUIShell } from '@rdlabo/ionic-theme-ios27/native';
+ import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

- const shell = await enableNativeUIShell({
-   controls: { tabs: true },
-   buttonProjection: 'source',
-   buttonDefaultFill: null,
+ const shell = await enableNativeUI({
+   controls: {
+     buttonGroup: false,
+     button: false,
+     backButton: false,
+     tabs: true,
+     segment: false,
+     fab: false,
+   },
+   ionic: {
+     verticalBars: { buttonProjection: 'source', buttonDefaultFill: 'glass' },
+   },
  });
```

### Seleccionar controles por ubicación

All six control fields accept `boolean | 'horizontalOnly' | 'verticalOnly'`. A scalar `controls` value applies to every field. Horizontal and vertical mean ordinary placement and the rail, not device orientation or model.

```ts
const shell = await enableNativeUI({ controls: 'verticalOnly' });
```

Estos son valores por defecto de selección, no un alcance de proyección obligatorio. Las fuentes explícitas de `data-native-ui` y los valores locales `data-horizontal-bars="true"` / `data-vertical-bars="true"` pueden activarse incluso cuando el valor por defecto correspondiente es `false`. Para mantener una declaración explícita de fuente en la web, elimine el marcador explícito o utilice `data-native-ui="disabled"`. `ionic.auto: false` desactiva el descubrimiento automático de Ionic, incluyendo las opciones de diseño local, pero deja activas las declaraciones explícitas de fuentes.

`buttonGroup` solo controla el agrupamiento. No selecciona los elementos subordinados: `buttonGroup: true, button: false` no produce ninguna acción ordinaria sin una selección explícita. `backButton` controla la navegación hacia atrás de forma independiente, incluso dentro de un contenedor `ion-buttons`. Para ver la matriz completa de configuraciones y [grupos de barras de herramientas](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#toolbar-selection-and-grouping), consulte [todas las configuraciones](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration).

## Propiedad del diseño web

Importa `setVerticalBarsLayout` y `applyFoldStateClasses` desde `@rdlabo/ionic-theme-ios27` para el tema CSS. Sustituye `setVerticalControlAreaPlacement({ edge, nativeEdge, inset })` por `setVerticalBarsLayout({ edge, inset })`. Native UI ahora obtiene la información de disponibilidad a partir de sus propias métricas del dispositivo; `nativeEdge` es ignorado por el ayudante de compatibilidad obsoleto. El inicio normal, las funciones de Rails desactivadas y el proceso de desmontaje no eliminan las clases del tema ni alteran el espacio web reservado. Una aplicación que no está disponible mantiene el diseño web de la aplicación; las aplicaciones que desean un diseño horizontal deben seleccionarlo por sí mismas. Las aplicaciones solo en formato nativo pueden seguir utilizando su propio diseño CSS.
