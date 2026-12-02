---
title: "Sistema de colores"
sourceRevision: "ec66c1ae2be4c001b4ea3fd74f64025bf08e35ecd03c04f1497e9e8f46e9cd90"
---

# Sistema de colores

El tema funciona con la paleta de colores estándar de Ionic. No requiere ningún otro ajuste adicional.
JavaScript, un plugin de Capacitor, o un esquema de Material completo. Material adicional.
Los roles de color son refinamientos opcionales del mismo diseño de componente.

## Valores por defecto solo para Ionic.

Importa los estilos habituales de Ionic y este tema. Defina el estándar de Ionic llamado
Colores (incluyendo el contraste), fondo y colores de texto, como de costumbre. Tanto los claros como los oscuros…
Los paletos oscuros siguen las mismas reglas; no existe una paleta MD3 separada y codificada de forma rígida.

Los componentes ordinarios conservan la intención de color existente de Ionic. El contenido y el menú utilizan
`--ion-background-color`; La barra de herramientas, la tarjeta, el elemento y la barra de pestañas conservan sus colores dedicados.
Variables de fondo/texto de Ionic y sus cadenas de fallo normales. No hay neutral.
El tono de superficie se genera para tarjetas, páginas, listas o superposiciones comunes.
Atributos explícitos de `color` y sobreescrituras de componentes `--background` / `--color`
Se mantienen disponibles. Las funciones de material opcionales refinan explícitamente la paleta de Ionic subyacente.
Los parámetros `--background` y `--color` siguen siendo de control final en la aplicación.

Proporcionar una función opcional de Material solo mejora a sus consumidores. Funciones no especificadas
Volver a los colores de Ionic del componente; proporcionar una función no activa la
Paleta neutral completamente generada. Los modos claro y oscuro utilizan el mismo mecanismo.

Variantes explícitas (`.md3-tonal`, `.md3-elevated`, `.md3-filled`)
`.md3-outlined`, `.md3-selected`) solicitan intencionalmente adicionales tratamientos de color.
Los colores faltantes del contenedor/esquema pueden derivarse de la paleta de Ionic utilizando
Mezcla de colores en CSS. Esta derivación pertenece a aquellas variantes solicitadas, en lugar de…
Cambiando cada componente sin color. Los controles de acento conservan el contraste principal de Ionic.
Cuando los pares de acentos/contenedores de Material opcional están ausentes.

## Roles opcionales

Solo sobreescribe las roles que necesitas, en la raíz o en un contenedor local:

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

Proporcione pares de roles de primer plano/tronco al cambiar un par. Omitido.
Los roles siguen el esquema de Ionic. No es necesario un registro separado ni un esquema completo.

Material You es un proveedor opcional de estos valores. Ver
[Android Dynamic Color](dynamic-colors.md) para la adquisición dinámica y el control del aspecto del dispositivo.
El proveedor conserva las roles `on*` de Material para los componentes MD3; Ionic se llama
Los colores utilizan los valores `onPrimary`, `onSecondary`, `onTertiary` y `onError` proporcionados para ellos.
Valores de contraste, con el cálculo de contraste de Ionic como alternativa por rol.
Shade y tint conservan los cálculos de Ionic. El nativo
La API también proporciona roles fijos/inversos opcionales para diseños de componentes personalizados.

Para tus propias componentes Sass, import `utils/colors` del paquete exportado.
Ruta `src/styles` y utilice `color(secondary-container)` dentro de ese módulo.
La función emite una función opcional de rol, junto con el mismo fallback de Ionic.
Soporta los roles definidos en `utils/_colors.scss` y falla en la construcción Sass.
En roles desconocidas. Los fallbacks de contenedores generados están destinados a ser utilizados de forma explícita.
Variantes solicitadas; los componentes ordinarios conservan sus propias cadenas de respaldo Ionic. Para componentes personalizados en CSS simple, utilice el mismo `var(--md-sys-color-..., ...)`.
Patrón con un fallback de Ionic.

## Asignaciones de componentes

Para superficies ordinarias, **base** significa `surface-container-lowest` en modo ligero, y
`surface-container-low` en modo oscuro. **Panel** significa `surface-container-lowest`.
En modo luz y `surface-container-high` en modo oscuro. Las funciones faltantes se mantienen.
fallback de la pantalla de fondo de Ionic del componente. Esto mantiene que las superficies ligeras por defecto sean blancas;
`color="light"` es una selección de paleta separada (`surface-container-low` en light).
`surface-container-highest` en color oscuro), no es un alias para cada fondo predeterminado.

La tabla enumera los consumidores de roles de Material opcionales. Si un rol está ausente,
El componente conserva el fallback de Ionic descrito anteriormente.

| Componente / Variante                          | Fondo                                                                              | Foco/Detalle                                                                                        |
| -------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| botón lleno                                | primario                                                                                 | on-primary                                                                                                 |
| Botón tonal (`md3-tonal`, relleno sólido)       | Contenedor secundario                                                                     | en-contenedor-segundo                                                                                     |
| Botón elevado (`md3-elevated`, relleno sólido) | contenido-superficie-bajo                                                                   | primario                                                                                                    |
| Botón de texto/esquema                       | transparente                                                                             | primario; borde de contorno para lo que está resaltado                                                                       |
| tarjeta (por defecto elevada)                      | Panel                                                                                   | en la superficie; en la variante de la superficie subtítulo                                                                    |
| Tarjeta llena (`md3-filled`)                   | contenido-en-superficie-más-altura                                                               | en la superficie                                                                                                 |
| Tarjeta esbozada (`md3-outlined`)               | superficie                                                                                 | en la superficie; variante de contorno                                                                         |
| FAB                                          | Contenedor principal                                                                       | on-primary-container                                                                                       |
| chip / chip seleccionado (`md3-selected`)        | surface-container-low / contenedor secundario                                             | on-surface-variant / on-secondary-container                                                                |
| **Contenido / Menú**                               | Base                                                                                    | en la superficie                                                                                                 |
| Barra de herramientas                                      | Panel                                                                                   | en la superficie                                                                                                 |
| lista / elemento de lista ordinario                    | Panel                                                                                   | en la superficie                                                                                                 |
| Elemento de lista inscrito                              | Panel; superficie antes de la falla de Ionic cuando la función del panel no está disponible                          | En la superficie; espacio transparente de 2 px                                                                            |
| Barra de navegación                               | Panel                                                                                   | Indicador de selección en superficie; icono de selección en contenedor secundario          |
| segmento                                      | Superficie heredada                                                                       | Seleccionado como principal; Variante en superficie no seleccionada                                                            |
| Campo de búsqueda                                 | container-surface-high; container-surface-highest dentro de una barra de herramientas o elemento oscuro sin color. | En la superficie; icono de on-surface-variant; comportamiento de los marcadores de texto de Ionic                                            |
| Switch, casilla de selección, radio, progreso, deslizador    | Superficie neutral o contenedor secundario cuando está desactivado/inactivo; principal cuando está seleccionado.         | Coincidencia en primary, contorno, o en variante de superficie.                                                        |
| Entrada de texto                                   | Fondo del estado de llenado de Ionic                                                             | En la superficie; enfoque principal; estado de error inválido                                                             |
| Modal / Popover                              | Base                                                                                    | Texto de Ionic; los componentes anidados resuelven sus propios roles; las opciones del popover comparten el fondo de la superposición. |
| Ficha de acción                                 | Base                                                                                    | Acciones en la superficie; acción preferida primaria; acción destructiva en caso de error; título de la variante en la superficie.           |
| alertas                                        | Base                                                                                    | En la superficie; preferido primario/on-primario; error destructivo/on-error; cancelación esbozada                      |
| cargando / fecha / selector                  | contenido-en-superficie-alto                                                                  | en la superficie; acciones principales/spinner                                                                        |
| snackbar/toast                               | surface inversa                                                                         | acciones inverse-on-surface; acciones inverse-primary                                                                |

La opción existente en Ionic `color="..."` sigue siendo una selección explícita de paleta de colores. Estos
Los valores predeterminados de MD3 no los reemplazan. `md3-disabled` permite excluir un componente individual.
De estilo MD3. Las variables CSS existentes por componente aún pueden sobrescribir el
Se selecciona el rol a través de la cascada normal. Las clases de variantes afectan únicamente el aspecto;
`md3-selected` no implementa comportamiento de selección ni estado de accesibilidad.

```html
<ion-button class="md3-tonal" fill="solid">Tonal action</ion-button>
<ion-card class="md3-filled">Filled card</ion-card>
<ion-button color="danger">Explicit Ionic danger palette</ion-button>
```

La página de la paleta de colores de la demostración compara el resultado solo con Ionic con el resultado local.
Se proporcionaron roles adicionales. Las pruebas en el navegador verifican tanto el aspecto visual como las funcionalidades locales de Ionic.
Cambios, eliminación del rol opcional, colores explícitos, opt-out, y un documento con
La aplicación tiene JavaScript deshabilitado.

Android 17 Settings es la referencia visual; las directrices de Material proporcionan soporte.
Información. Las funciones base/panel mencionadas anteriormente refinan las superficies ordinarias sin
Sustituyendo su intención de color de Ionic. Sin esas funciones, los fondos de Ionic permanecen sin cambios.
Sin cambios. Los grupos conservan los ángulos exteriores de 20px y los espacios de 2px. Las asignaciones anteriores
nombre opcional roles; no implican la generación de colores de superficie para roles omitidos.

Los botones de retroceso en la barra de herramientas, que solo tienen iconos, conservan un área de contacto de 56px y una geometría para un círculo de 40px.
Ese círculo es transparente por defecto; se puede utilizar el parámetro `--md-sys-color-surface-container-highest` para cambiarlo.
Pinta el área de trabajo. Una barra de herramientas con colores explícitos conserva un fondo transparente para el botón de retroceso.
Y el contraste de primer plano de Ionic. Establece `--md3-back-background` en el botón de atrás para
Personalizar su pintura.
Los interruptores sin icono utilizan una ruta de 52×28px y un dedo de 20px, medidos desde el pixel.
Panel de Internet de Android 17. La instalación únicamente en CSS conserva las características normales de Ionic.
El pulgar y su API `enableOnOffLabels`. El uso estándar y el de demostración utilizan un pulgar sin icono.
El componente `md3-disabled` y los colores explícitos de Ionic siguen estando disponibles.

La tipografía, las responsabilidades de los botones hacia atrás de Ionic y las iconos de estado de los interruptores están documentados.
En [Configuraciones de Android, apariencia](android-settings.md). Estas no cambian
Paleta o requiere colores del dispositivo.

Los colores y la geometría de la temática funcionan sin la necesidad de utilizar ayudas JavaScript opcionales ni un plugin de Capacitor.
Para un rango en una superficie HTML arbitraria, establece `--md3-range-gap-color` en esa superficie.
Los contenedores estándar de Ionic proporcionan su fondo de forma automática.

Para el dimensionamiento del diálogo de la tableta medida, los rincones, el comportamiento del teclado y la historia
Consulte la [revisión del tableta Android 17](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android17-tablet-2026-11-07.md) para obtener información sobre la captura de referencias nativas.
Para la corrección de color de Ionic-default y su verificación en el navegador, vea
[Revisión de la herencia de colores en Ionic](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/ionic-color-inheritance-2026-11-07.md).

<a id="tablet-alert-sizing"></a>

Para las dimensiones del diálogo, consulte [Dimensiones de Tablet Alert](android-settings.md#tablet-alert-sizing).
