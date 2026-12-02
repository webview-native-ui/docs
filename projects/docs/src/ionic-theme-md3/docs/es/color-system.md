---
title: "Sistema de colores"
sourceRevision: "ec66c1ae2be4c001b4ea3fd74f64025bf08e35ecd03c04f1497e9e8f46e9cd90"
---

# Sistema de colores

El tema funciona con la paleta estándar de Ionic, sin JavaScript, plugins de Capacitor ni un esquema completo de Material. Los roles de color de Material son opcionales y permiten afinar el aspecto de los componentes.

## Valores por defecto solo para Ionic.

Importa los estilos habituales de Ionic y este tema. Define los colores con nombre de Ionic, incluidos sus colores de contraste, así como los de fondo y texto. Las paletas clara y oscura siguen las mismas reglas. El tema no impone una paleta MD3 independiente.

Los componentes conservan los colores definidos en Ionic. El contenido y el menú usan `--ion-background-color`. La barra de herramientas, las tarjetas, los elementos de lista y la barra de pestañas mantienen sus variables de fondo y texto de Ionic y sus cadenas de valores de respaldo. El tema no genera un tinte neutro para las superficies de las tarjetas, páginas, listas o capas superpuestas habituales. Puedes establecer el atributo `color` o personalizar `--background` y `--color` por componente. Los roles opcionales de Material ajustan la paleta de Ionic. La aplicación conserva el control final mediante `--background` y `--color`.

Un rol de Material solo afecta a los componentes que lo utilizan. Si se omite un rol, el componente usa sus colores de Ionic. Especificar un único rol no genera toda una paleta neutra. El mecanismo es el mismo en modo claro y oscuro.

Las variantes explícitas (`.md3-tonal`, `.md3-elevated`, `.md3-filled`, `.md3-outlined` y `.md3-selected`) solicitan tratamientos de color adicionales. Si faltan sus colores de contenedor o de contorno, el tema puede obtenerlos de la paleta de Ionic mediante mezclas de colores en CSS. Este cálculo solo afecta a las variantes solicitadas. Si faltan los pares opcionales de acento y contenedor de Material, los controles de acento conservan el color primario de Ionic y su color de contraste.

## Roles opcionales

Personaliza solo los roles que necesites, en el elemento raíz o en un contenedor local:

```css
.my-section {
  --md-sys-color-secondary-container: #d8e2ff;
  --md-sys-color-on-secondary-container: #001a41;
}

.ion-palette-dark .my-section {
  --md-sys-color-secondary-container: #243e68;
  --md-sys-color-on-secondary-container: #d8e2ff;
}
```

Si cambias un par de roles de primer plano y fondo, define ambos valores. Los roles omitidos siguen usando los colores de Ionic. No necesitas registrar los roles por separado ni proporcionar un esquema completo.

Material You puede proporcionar estos valores. Consulta [Android Dynamic Color](dynamic-colors.md) para obtener la paleta del dispositivo y controlar el modo de apariencia. Los componentes MD3 conservan los roles `on*` de Material. Los colores con nombre de Ionic usan `onPrimary`, `onSecondary`, `onTertiary` y `onError` como valores de contraste cuando están disponibles. Para cada rol omitido se aplica el cálculo de contraste de Ionic. Ionic sigue calculando los valores shade y tint. La API nativa también ofrece roles fijos e inversos para componentes personalizados.

Para tus componentes Sass, importa `utils/colors` desde la ruta `src/styles` que exporta el paquete y llama a `color(secondary-container)` en el espacio de nombres de ese módulo. La función genera una referencia al rol opcional con el mismo valor de respaldo de Ionic. Admite los roles definidos en `utils/_colors.scss`. Un rol desconocido provoca un error de compilación de Sass. Los valores de respaldo de contenedor que genera se destinan a variantes solicitadas explícitamente. Los componentes ordinarios conservan sus propias cadenas de valores de respaldo de Ionic. Para componentes personalizados en CSS, utiliza el mismo patrón `var(--md-sys-color-..., ...)` con un valor de respaldo de Ionic.

## Asignaciones de componentes

En la tabla, **Base** corresponde a `surface-container-lowest` en modo claro y a `surface-container-low` en modo oscuro. **Panel** corresponde a `surface-container-lowest` en modo claro y a `surface-container-high` en modo oscuro. Al omitir un rol, se conserva el fondo de Ionic del componente, de modo que las superficies claras predeterminadas siguen siendo blancas. El atributo `color="light"` selecciona una paleta independiente (`surface-container-low` en modo claro y `surface-container-highest` en modo oscuro).

La tabla indica qué roles opcionales de Material usa cada componente. Los roles omitidos conservan el valor de respaldo de Ionic.

| Componente o variante | Fondo | Primer plano y detalles |
| --- | --- | --- |
| Botón relleno | primary | on-primary |
| Botón tonal (`md3-tonal`, relleno sólido) | secondary-container | on-secondary-container |
| Botón elevado (`md3-elevated`, relleno sólido) | surface-container-low | primary |
| Botón de contorno o de texto | Transparente | primary; borde outline para el botón de contorno |
| Tarjeta elevada (predeterminada) | Panel | on-surface; subtítulo on-surface-variant |
| Tarjeta rellena (`md3-filled`) | surface-container-highest | on-surface |
| Tarjeta de contorno (`md3-outlined`) | surface | on-surface; borde outline-variant |
| FAB | primary-container | on-primary-container |
| Chip / chip seleccionado (`md3-selected`) | surface-container-low / secondary-container | on-surface-variant / on-secondary-container |
| Contenido / menú | Base | on-surface |
| Barra de herramientas | Panel | on-surface |
| Lista / elemento de lista ordinario | Panel | on-surface |
| Elemento de lista con margen interior | Panel; si falta el rol de Panel, se usa surface antes del valor de Ionic | on-surface; separación transparente de 2px |
| Barra de navegación | Panel | on-surface-variant; indicador seleccionado secondary-container, icono seleccionado on-secondary-container |
| Segmento | Superficie heredada | primary para el segmento seleccionado; on-surface-variant para los demás |
| Campo de búsqueda | surface-container-high; surface-container-highest en una barra o elemento oscuro sin color explícito | on-surface; icono on-surface-variant; texto indicativo según Ionic |
| Interruptor, casilla, botón de opción, progreso y deslizador | Superficie neutra o secondary-container en estado apagado o inactivo; primary cuando se selecciona | on-primary, outline u on-surface-variant según el estado |
| Campo de texto | Fondo del estado de relleno de Ionic | on-surface; primary con foco; error en estado no válido |
| Modal / popover | Base | Texto de Ionic; los componentes anidados resuelven sus propios roles; las opciones de un select en un popover comparten su fondo |
| Hoja de acciones | Base | Acciones on-surface; acción preferida primary; acción destructiva error; título on-surface-variant |
| Alerta | Base | on-surface; acción preferida primary/on-primary; acción destructiva error/on-error; botón de cancelación de contorno |
| Indicador de carga / fecha y hora / selector | surface-container-high | on-surface; acciones e indicador giratorio primary |
| Snackbar / toast | inverse-surface | inverse-on-surface; acciones inverse-primary |

El atributo `color="..."` de Ionic sigue seleccionando una paleta explícitamente y tiene prioridad sobre estos valores predeterminados de MD3. Para excluir un componente de los estilos MD3, usa `md3-disabled`. Las variables CSS del componente pueden reemplazar el rol mediante la cascada habitual. Las clases de variante solo cambian la apariencia. La clase `md3-selected` no implementa la lógica de selección ni el estado de accesibilidad.

```html
<ion-button class="md3-tonal" fill="solid">Tonal action</ion-button>
<ion-card class="md3-filled">Filled card</ion-card>
<ion-button color="danger">Explicit Ionic danger palette</ion-button>
```

La página Color palette de la demo compara el resultado con la paleta de Ionic y el que se obtiene al definir roles adicionales en un contenedor local. Las pruebas de navegador cubren ambos modos de apariencia, los cambios locales de Ionic, la eliminación de roles opcionales, los colores explícitos, los componentes excluidos y un documento con el JavaScript de la aplicación desactivado.

La referencia visual es la aplicación Ajustes de Android 17, con las directrices de Material como complemento. Los roles Base y Panel permiten ajustar las superficies conservando la configuración de color de Ionic. Si se omiten, se mantienen los fondos de Ionic. Los grupos conservan las esquinas exteriores de 20px y la separación de 2px. La tabla indica qué roles se pueden proporcionar. El tema no genera colores de superficie para los roles omitidos.

Los botones de retroceso de la barra de herramientas que solo muestran un icono tienen un área táctil de 56px y espacio para un círculo de 40px. El círculo es transparente por defecto. Al definir `--md-sys-color-surface-container-highest`, se pinta su fondo. En una barra con un color explícito, el botón conserva un fondo transparente y el color de contraste de Ionic. Define `--md3-back-background` en el botón para cambiar su fondo.

En los interruptores sin iconos, la pista mide 52×28px y el control deslizante mide 20px. Estas medidas proceden del panel Internet de un Pixel con Android 17. La instalación solo con CSS conserva el control deslizante de Ionic y su API `enableOnOffLabels`. El interruptor estándar y la demo usan un control deslizante sin iconos. Se sigue admitiendo `md3-disabled` por componente y la selección explícita de colores de Ionic.

Consulta [Apariencia de Ajustes de Android](android-settings.md) para la tipografía, el comportamiento del botón de retroceso de Ionic y los iconos de estado del interruptor. Estas opciones no modifican la paleta ni requieren los colores del dispositivo.

El color y la geometría del tema funcionan sin los helpers opcionales de JavaScript ni un plugin de Capacitor. Si usas un control de rango sobre una superficie HTML personalizada, asigna el color de esa superficie a `--md3-range-gap-color`. Los contenedores estándar de Ionic proporcionan su fondo automáticamente.

Para el dimensionamiento del diálogo de la tableta medida, los rincones, el comportamiento del teclado y la historia
Consulte la [revisión del tableta Android 17](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android17-tablet-2026-11-07.md) para obtener información sobre la captura de referencias nativas.
Para la corrección de color de Ionic-default y su verificación en el navegador, vea
[Revisión de la herencia de colores en Ionic](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/ionic-color-inheritance-2026-11-07.md).

<a id="tablet-alert-sizing"></a>

Para las dimensiones del diálogo, consulte [Dimensiones de Tablet Alert](android-settings.md#tablet-alert-sizing).
