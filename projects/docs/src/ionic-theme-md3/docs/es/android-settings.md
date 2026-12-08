---
title: "Apariencia de los ajustes de Android"
sourceRevision: "a6ffa76a4e83d4e598ea96271a14decde8585cbf0c6166a6f157d119136c70e5"
---

# Apariencia de los ajustes de Android

El tema utiliza las Configuraciones de Android como referencia visual, manteniendo al mismo tiempo el diseño de Ionic.
APIs de componentes, colores nombrados y estilos definidos por la aplicación. No reemplaza
Componentes Ionic con widgets de Android. La referencia medida son los Ajustes de Pixel.
En Android 17; otros fabricantes de Android pueden utilizar diseños diferentes.

## Temas por defecto y sobreescrituras de aplicaciones

| Características                             | Tema por defecto                                                            | Personalización de la aplicación                                                       |
| ----------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Barra de herramientas, listas agrupadas y controles | Dimensiones alineadas con Android                                               | Variables CSS de Ionic y CSS de la aplicación                                         |
| Activar/desactivar la vista de dedo.                        | Sin icono de estado                                                            | Ionic `enableOnOffLabels`, o el ayudante para el icono de estado a continuación                       |
| Fuente                                | Google Sans Flex local al dispositivo, luego Roboto / Helvetica Neue / sans-serif | Ionic `--ion-font-family`                                                       |
| Flecha hacia atrás                          | Icono configurado de Ionic                                                  | Configuración de la icono propia de Ionic; no se incluye ninguna icono de tema                        |
| Paleta                             | Intención de color existente en Ionic                                              | Los colores del dispositivo son algo separado. [Android Dynamic Color](dynamic-colors.md) característica |

## Fuente predeterminada, solo CSS

Importar el tema principal **después de los estilos del núcleo de Ionic**, como se describe en el
[README](../README.md#installation)Su tipografía MD se incluye automáticamente;
No se necesita ninguna hoja de estilo adicional, inicialización de JavaScript, clases ni procedimientos de limpieza.

El tema establece `--ion-default-font` en `html.md`. La opción `--ion-font-family` de Ionic
Se sigue resolviendo ese valor predeterminado, a menos que la aplicación proporcione su propio valor:

```css
:root {
  --ion-font-family: 'My App Font', sans-serif;
}
```

El tema no sobrescribe `--ion-font-family`. Para una fuente específica de una componente,
Utiliza su estilo de `font-family` normal; una propiedad personalizada local solamente afecta
Componentes que lo consumen. El fuente raíz predeterminado de iOS se mantiene sin cambios. Uno por uno
La componente `md3-disabled` hereda el tipo de letra de la aplicación, al igual que otras componentes de Ionic.
Componentes; la clase no restablece la tipografía a nivel de toda la aplicación.

El alias de fuente local resuelve `GoogleSansFlex-Regular` solo cuando el dispositivo/navegador
Hace que esté disponible. No se incluye ningún archivo de fuente de tipoface, ni se descarga ninguno. De lo contrario, el navegador
Utiliza Roboto, Helvetica Neue o su fuente sans-serif genérica. Scriptes no cubiertos
Utilizar el fallo normal del navegador/plataforma: no se fuerza ningún tipo de fuente en japonés. El mismo CSS
Funciona en WebViews nativos y en la demostración del navegador.

El tema no monitorea DPR, redimensiona el texto a píxeles físicos, sobrescribe el tipo de letra.
Metrices, o fuerza a los ejes de la variable de fuente. El diseño del texto, por lo tanto, sigue el eje seleccionado.
Fuente, navegador y configuraciones del usuario. El texto nativo de Android TextView y WebView puede
Diferenciar; coincidir con los límites del glifo de un Pixel específico no garantiza la portabilidad.

## Los botones “Atrás” siguen siendo componentes Ionic.

El tema no incluye ni reemplaza la icono de flecha atrás. Ionic posee su propio diseño predeterminado.
Icono, configuración de `backButtonIcon`, propiedad `icon` por botón, navegación y
Accesibilidad. Las aplicaciones pueden utilizar directamente esos Ionic APIs existentes.

El tema estiliza el espaciado del botón, el target de 56px al tocar y el ancho circular de 40px.
Área. El círculo es transparente, a menos que se proporcione su rol de color opcional; véase
[ sistema de colores ](color-system.md). Los ajustes nativos y los glifos de Ionic pueden diferir;
Que coincida con la flecha nativa no es un requisito del tema.

## Apariencia del enfoque de la alerta

El tema MD suprime el contorno del navegador alrededor de la superficie del diálogo en sí.
Ionic sigue enfocándose en la presentación de alertas y gestiona la navegación por pestañas.
Contención y eliminación de la atención. Los botones de acción conservan su atención en el teclado.
Indicadores. `md3-disabled` y las alertas en modo iOS mantienen el aspecto predeterminado de Ionic.

## Alternar etiquetas e iconos de estado opcionales

La pista predeterminada es de 52×28px, con un botón de tamaño 20px y sin iconos de cruz/check. Para Ionic…
Usar las etiquetas de encendido/apagado propias, utilizar su propiedad pública:

```html
<ion-toggle enable-on-off-labels="true">Notifications</ion-toggle>
```

Las vinculaciones con el framework utilizan la propiedad `enableOnOffLabels` correspondiente. Aplicación
Las sobreescrituras de tamaño todavía utilizan las variables CSS de Ionic:

```css
ion-toggle.app-toggle {
  --handle-width: 18px;
  --handle-height: 18px;
}
```

Las iconas de cruz/check son una variante separada para aplicaciones que la necesitan explícitamente:

```ts
import { applyToggleStateIcons } from '@rdlabo/ionic-theme-md3/toggle-state-icons';

const toggle = document.querySelector<HTMLElement>('ion-toggle')!;
const removeIcons = await applyToggleStateIcons(toggle);
// During teardown:
removeIcons();
```

Llamar después de crear/conectar el toggle. El ayudante espera a que se genere el elemento personalizado.
Registro y `componentOnReady()` cuando estén disponibles. Para compilaciones sin eso.
Método, espere a que se complete el renderizado del Shadow DOM. Si la vista se destruye mientras…
Esperando la configuración, llame inmediatamente a la limpieza devuelta.

El helper añade un elemento de estilo al Shadow DOM de la handle pública Part. Lo hace
No intercambia propiedades de componentes ni observa el documento. Las etiquetas propias de Ionic.
Se gana cuando `enableOnOffLabels` está activado, incluyendo los cambios posteriores en la propiedad.
`md3-disabled` y el modo iOS suprimen esta mejora de icono. La demostración no lo hace.
Ataque este helper de forma automática.

## Dimensiones de Tablet Alert

Las alertas de la tableta ancha siguen las proporciones establecidas en las Configuraciones de Android 17: el 85% se encuentra en
Retrato y el 65% en paisaje. La escritura en la tableta Android mantiene esa anchura cuando…
IME ajusta el tamaño de la ventana de visualización. Las ventanas de tamaño telefónico conservan el diseño de contenido de Ionic.

Utilice las propiedades de tamaño públicas para personalizar un diálogo. Para un controlador creado…
Alerta, establece `cssClass: 'app-alert'` y coloca una regla con calificación de componente en el
Estilo de hoja de estilo global de la aplicación, después del tema:

```css
ion-alert.app-alert {
  --width: 400px;
  --max-width: min(400px, calc(100vw - 32px));
}
```

Las vinculaciones de estilo en línea también funcionan bien. Las restricciones mínimas/máximas CSS ordinarias
Se sigue aplicando, y `md3-disabled` restaura los valores predeterminados de tamaño de Ionic.

## Actualización y verificación

Revisar la documentación del desarrollador. [Notas de migración](migration.md#migrating-to-920-android-settings-alignment)
Para cambios de dimensión y [markup de lista agrupada](using-ion-item-group.md) para
Dimensionamiento. Ionic y `color` explícitos, estado deshabilitado, interacción y sobreescrituras locales.
Mantener su significado. El [Informe de medición](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.1/docs/validation/android17-pixel-pass1-2026-11-09.md)
Separa la evidencia de dispositivos físicos de las comprobaciones de regresión en el navegador; no lo hace.
Reclama la igualdad completa entre los rásteres o la aceptación nativa de las tabletas.
