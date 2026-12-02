---
title: "Colores dinámicos en Android"
sourceRevision: "673b964a9b140c6feb69bcddda8f9cbb4174ec888563fb91ebd93ba735383345"
---

# Android Dynamic Color

<a id="android-dynamic-colors"></a>

Android y Dynamic Color son opcionales. Android 12+ proporciona colores de material, tanto claros como oscuros.
Esquemas; este paquete convierte sus roles utilizando el generador de colores de los documentos de Ionic Docs.
Algoritmos. Las versiones antiguas de Android, iOS y Web utilizan los colores predeterminados de la paleta y componentes de Ionic.
Consulte [el sistema de colores](color-system.md): las paletas de Ionic por sí solas son suficientes; nativas
Los roles de material solo refinan los tokens CSS opcionales.

Importa `getDynamicColorScheme` y `addDynamicColorListener`.
APIs provenientes del punto de entrada raíz `@webview-native-ui/capacitor-plugin`. No se activa el modo nativo.
Se necesita la proyección UI. La herramienta de conversión de temas sigue estando disponible.
`@rdlabo/ionic-theme-md3/dynamic-colors`.

## Ejemplo de color del dispositivo

Pixel 8a con Android 17, con colores Material You opcionales activados. El valor predeterminado
El tema funciona con la paleta propia de Ionic; estas capturas de pantalla muestran los elementos nativos adicionales.
Integración del color en las apariencias claras y oscuras.

<img src="../screenshots/android17-light.png" alt="Optional Material You colors in light appearance" width="270"> <img src="../screenshots/android17-dark.png" alt="Optional Material You colors in dark appearance" width="270">

## Configuración

Instale el tema y el proveedor nativo en su aplicación Capacitor:

```sh
npm install @rdlabo/ionic-theme-md3 @webview-native-ui/capacitor-plugin@next
npx cap sync android
npx cap run android
```

Las exportaciones raíz del plugin y los obtenedores nativos están incluidos en 2.1.3; es una versión anterior del nativo.
El binario (por ejemplo, 2.1.1) debe ser reconstruido, y no simplemente proporcionado con nuevo JavaScript.
Utilice el tema 9.2.0 o posterior para la asignación descrita a continuación.
La [guía del plugin](/capacitor-native-ui/docs/dynamic-colors)
Disponibilidad de documentos, tipos de roles y notificaciones nativas.

Siga la [instalación del tema](../README.md) para el orden de la hoja de estilos de tema en Ionic.
Incluya la paleta oscura basada en clases en su hoja de estilo global:

```scss
@import '@ionic/core/css/palettes/dark.class.css';
```

Para Ionic Angular, `@ionic/angular/css/palettes/dark.class.css` es el equivalente.
Inicializar una vez al inicio de la aplicación en el navegador, una vez que el DOM ya existe.
Este helper escribe en un documento y no debe ejecutarse durante la renderización del servidor.

```ts
import { getDynamicColorScheme, addDynamicColorListener } from '@webview-native-ui/capacitor-plugin';
import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';

const theme = await enableDynamicColors({
  getScheme: getDynamicColorScheme,
  listen: addDynamicColorListener,
  mode: 'system',
  onError: console.error,
});

// These switches use the cached palettes without a native call.
theme.setMode('dark');
theme.setMode('light');
theme.setMode('system');

await theme.refresh(); // Optional explicit wallpaper/palette refresh.

// During application teardown, not immediately after initialization:
await theme.destroy(); // Unsubscribe and restore original root properties/class.
```

## Apariencia y ciclo de vida

No importe también `dark.system.css` o
`dark.always.css`: este controlador posee la clase `ion-palette-dark`.
`document.documentElement` y la propiedad raíz `color-scheme`. Mantener global.
Sobreposiciones de paleta en esa raíz; variables en el cuerpo o en componentes individuales.
Puede sombraar los valores raíz heredados.

- `system` (por defecto): sigue el aspecto del dispositivo.
- `light`: Se mantiene en modo ligero incluso cuando el dispositivo cambia a modo oscuro.
- `dark`: se mantiene en color oscuro, incluso cuando el dispositivo cambia a modo claro.

Eventos nativos de currículum/configuración, documentación del currículum/visibilidad y navegador
Los cambios en la apariencia activan la actualización. Las solicitudes concurrentes comparten una lectura compartida.
Ambos esquemas se obtienen juntos; las paletas sin cambios se omiten en la conversión.
Propiedades sin cambiar se omiten en los escritos CSS. Los errores de actualización conservan el último estado funcional.
Paleta. Los fallos en la actualización automática se manejan a través de `onError`; se debe manejar por el llamador si se rechaza explícitamente una llamada a `theme.refresh()`.
Errores de inicialización: rechazo y limpieza.
Puede haber un controlador por documento. Llama a `destroy()` en el proceso de desmontaje de la aplicación.

| Método de controlador | Comportamiento                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `setMode(mode)`   | Selecciona `system`, `light` o `dark` de forma sincrónica utilizando esquemas en caché; no existe una lectura nativa.           |
| `refresh()`       | Lee nuevamente y aplica el aspecto seleccionado; rechaza en caso de fallo.                              |
| `destroy()`       | Se eliminan los escuchadores y se restaura el estado original de las propiedades en línea y la clase oscura; es seguro volver a llamar a la función. |

Cuando `available` es falso, el controlador conserva/restaura la aplicación de
Paleta mientras se sigue gestionando el aspecto seleccionado. Fallo de inicialización.
Rechaza la promesa de `enableDynamicColors()` y limpia los escuchadores; `onError`
Se encarga de los errores de actualización automática, pero no de las inicializaciones ni de las llamadas explícitas a `refresh()`.
No se debe permitir que un segundo controlador de apariencia escriba la misma clase/propiedades raíz.
La opción opcional `document` se refiere a un documento específico de un navegador.

## Mapeo

| Rol del material                                                                     | Token Ionic               |
| --------------------------------------------------------------------------------- | ------------------------- |
| primario / secundario / terciario                                                    | color nombrado correspondiente |
| error                                                                             | peligro                    |
| surfaceContainerLowest en color claro / surfaceContainerLow en color oscuro (fallback para superficies)  | color de fondo          |
| surfaceContainerLow en luz / surfaceContainerHighest en oscuridad (fallback para superficies) | light                     |
| resumen (fallback en caso de fallo en el punto medio de surface/onSurface)                                     | medium                    |
| onSurface                                                                         | oscuro                      |
| onSurface                                                                         | Color del texto                |

La puente nativa proporciona los roles de color del material compatible para ambos modos;
Los seis campos originales siguen siendo los campos de compatibilidad, y las funciones adicionales son…
Opcional en el contrato de TypeScript. Los colores nombrados generan base, RGB, contraste.
Contraste RGB, sombra y tono. Primario, secundario, terciario y peligroso utilizan
Se han proporcionado las funciones `onPrimary`, `onSecondary`, `onTertiary` y `onError` para darle contraste.
Y en comparación con el RGB. Los roles que faltan se asignan individualmente a los colores negro/blanco de Ionic.
Comparación de razón de contraste. Generación de tonos de sombra y paletas de luz/media/oscuro.
Se mantiene el cálculo de Ionic. Los componentes MD3 también utilizan la función `on*` cuando están presentes. El fondo y el texto generan tokens separados, desde el paso 50 hasta el paso 950.
También se proporcionan los alias legacy `--ion-color-step-*` . El éxito y la advertencia conservan sus valores de Ionic existentes. Los colores claro, medio y oscuro siguen la paleta neutra del dispositivo; sus valores de RGB, contraste, sombra y tono se generan juntos. La base clara utiliza surfaceContainerLowest (blanco), mientras que la base oscura utiliza surfaceContainerLow. Los esquemas antiguos de seis roles se reemplazan por surface para el fondo/claro y un punto medio de surface/onSurface para el medio.

Las superficies ligeras por defecto permanecen en blanco: Contenido, Menú, Barra de herramientas, TabBar, Tarjeta, listas/elementos y Modal/Popover/Alerta/ActionSheet. En el modo oscuro, las páginas y los contenedores superpuestos utilizan surfaceContainerLow, mientras que la Barra de herramientas, TabBar, Tarjeta y listas/elementos utilizan surfaceContainerHigh. La paleta de colores claros utiliza surfaceContainerHighest en el modo oscuro, manteniendo el orden de las páginas, paneles y superficies de color claro, en lugar de aplanarlas todas a negro. Estas funciones se resuelven en cada componente, de modo que las modificaciones locales sigan funcionando. Sin funciones opcionales, las variables de fondo de Ionic existentes siguen siendo el fallback.

Las variantes de material explícitas (cartas rellenas/rotuladas y botones tonales/elevados), los campos de búsqueda, los indicadores de carga y las superficies inversas de Toast mantienen sus roles específicos. Los atributos de color explícitos y los componentes md3 deshabilitados continúan teniendo prioridad sobre el color predeterminado del componente.

Las roles nativas proporcionadas también se convierten en tokens opcionales `--md-sys-color-*` utilizados por
Componentes MD3. Si faltan roles opcionales, se devuelven a los ajustes locales/usuarios o a los
fallback CSS derivado de Ionic, incluso al cambiar modos o al actualizar la página.
Un `color="light"` explícito, por ejemplo, mantiene el rol de “light” de Ionic mientras sigue su paleta generada y neutral para dispositivos.

Para la conversión sin cambios en el DOM, utilice `materialToIonicColors(scheme)` para
Variables Ionic y `materialToMd3Colors(partialRoles)` para tokens MD3 opcionales.
Ambas funciones de conversión devuelven `Record<string, string>`, que son mapas de variables CSS.
`materialToIonicColors` necesita los seis roles obligatorios de `MaterialColorScheme`;
`materialToMd3Colors` acepta cualquier subconjunto de nombres de `MaterialColorRole` y emite
Solo las roles proporcionadas. Los inputs son cadenas opacas en formato `#RRGGBB`; las entradas proporcionadas son inválidas.
Los colores emiten `TypeError`. Ninguna función escribe en el DOM ni llama al puente.
No se utiliza ninguna dependencia de biblioteca de colores en tiempo de ejecución.
La atribución del algoritmo y la licencia de origen se encuentran en `THIRD_PARTY_NOTICES.md`.

## Solución de problemas y verificación

- **No se permiten colores dinámicos:** Se requiere Android 12 o superior. En otras plataformas, se utiliza Ionic.
  La paleta permanece activa; este es el comportamiento de respaldo esperado.
- ** getter nativo no implementado: actualice el plugin, sincronice, reconstruya y**
  Reinstale la aplicación nativa. Actualizar los recursos web por sí solo no es suficiente.
- **Conflictos con el modo oscuro:** utilice únicamente la paleta de colores oscuros basada en clases y deje que…
  El controlador posee la clase raíz. Verifica si existen sobreescrituras de cuerpo/componentes que sombrean.
  Variables raíz.
- **Fallo de actualización:** los fallos automáticos llegan a `onError` y conservan el último estado.
  Paleta de trabajo. Detectar fallos explícitos en la llamada a `refresh()`.
- **Un componente ignora una función:** verifique su `color` explícita, `md3-disabled`.
  Componente: variables CSS y la [tabla de consumo](color-system.md#component-assignments).

La demostración incluye controles de Sistema / Light / Dark. Su adaptador de puente de tipo tecleado también
Soporta compilaciones solo para navegador; Android todavía requiere un plugin nativo que contenga
`getDynamicColorScheme`. El adaptador es una infraestructura de demostración, no una importación pública.
Patrón para aplicaciones.

Ejecute `npm run test:dynamic-colors` después de instalar las dependencias de root y demo.
Los pruebas de imágenes en el navegador utilizan colores grabados en Android, por lo que no requieren ningún acceso adicional.
Las actualizaciones de la línea de base de la pantalla pasan a través del `/update-screenshots` CI del PR.

La [modificación del par en primer plano](https://github.com/webview-native-ui/ionic-theme-md3/pull/67)
Fue comprobado en un Pixel 8a con Android 17: cuatro botones Ionic con colores explícitos.
Se armonizaron los valores de fondo/forense nativos en ambos modos. Finalmente, para Ionic 8 y 9.
CI pasó 34 pruebas unitarias y 265 pruebas E2E sin resultados erráticos. Esto es una pareja de colores.
verificación, no la aceptación de un dispositivo completo UI o cambio de papel pintado.

## Notas de validación

Medición de integración histórica (no aceptación completa del tema; véase [evidencia de revisión de Android 16](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android16-2026-11-07.md)). Verificado en un emulador de Android 15 (API 35): ambos esquemas nativos coinciden con los aplicados.
Tokenes Ionic; el aspecto del sistema sigue las especificaciones de Android; los modos claro/oscuro permanecen.
Se arregló en todas las cambios realizados en OS. El escaneo E2E del navegador cubre la misma política de apariencia. Pruebas unitarias.
Cambio de paletas de cobertura, notificaciones de resumen/configuración, invalidación en vuelo.
Supresión de cambios no solicitados, errores y finalización del proceso.

En esa medición de integración histórica, se verificó la API expandida de 46 roles.
En el emulador de Android: cada rol nativo coincidía con su valor `--md-sys-color-*` . Las pruebas en el navegador de Ionic 8 y 9 cubren solo Ionic.
fallback, override opcionales, paletas de colores explícitas y opciones de exclusión por componente;
Un test separado desactiva el JavaScript de la aplicación.
[Actualización de captura de pantalla del 2026-11-07 en el CI](https://github.com/webview-native-ui/ionic-theme-md3/actions/runs/42332891975)
Se han verificado 141 pruebas en cada una de las versiones de Ionic 8 y 9, incluyendo 84 capturas de pantalla en modo claro/oscuro.
Véase [Revisión de la herencia de colores en Ionic](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/ionic-color-inheritance-2026-11-07.md)
Para esa corrección histórica de la política de colores y su alcance de verificación únicamente en el navegador.

Una medición local de WebView de la API expandida (30 lecturas nativas secuenciales,
1,000 iteraciones de conversión calentadas) dieron aproximadamente 9 ms de mediana / 21 ms de p90
Para la adquisición y aproximadamente 0.6 ms para convertir ambos esquemas a Ionic.
Variables MD3. Estas son observaciones del emulador de depuración, no rendimiento a nivel de dispositivo.
Garantías; la conversión excluye el proceso de renderización CSS. El tema estándar para Ionic solo utiliza
Se realiza directamente en CSS, sin ejecutar la conversión ni llamar al puente.

El reemplazo de la pantalla de dispositivo físico sigue sin verificarse. Es un ajuste predeterminado controlado por shell.
El cambio en este emulador reinició WebView sin cambiar los colores nativos.
Valores, por lo que no pudo establecer un comportamiento de cambio de fondo de pantalla de forma end-to-end. Prueba
Se eliminaron los ajustes y se confirmó que la paleta original se había restaurado.
