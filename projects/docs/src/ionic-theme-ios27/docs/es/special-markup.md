---
title: "Marcado y clases especiales"
sourceRevision: "a7c2b48ce7774407912f29f9a71a3ad092c5a26e0fb54dd907b62411b7f06cbd"
---

# Marcado y clases especiales

La mayoría de los marcadores de Ionic funcionan sin cambios. Las combinaciones que se detallan a continuación son opciones explícitas proporcionadas por el tema.

<a id="primary-submit-buttons"></a>

## Botones de envío

Los botones de envío sólidos utilizan el valor de contraste del color de Ionic para su primer plano. El tratamiento de los bordes direccionales sigue el aspecto de los botones prominentes de iOS 27 y no requiere un color de brillo adicional.

```html preview
<ion-button type="submit" color="primary">Submit</ion-button>
<ion-button class="button-submit" fill="solid" color="primary">Continue</ion-button>
```

Use `.button-submit` cuando el botón necesita el mismo tratamiento, pero no se puede usar `type="submit"`.

## Iconos de botones en la barra de herramientas

Coloque `ion-badge` directamente dentro de un `ion-button` en un `ion-toolbar`. Ambos.
Los botones independientes y los botones dentro de `ion-buttons` soportan este formato de marcado.
Una insignia vacía muestra un indicador de que la notificación está sin leer; texto como `3` o `99+` indica un número.
Para un indicador, mantenga el contenido completamente vacío (`<ion-badge></ion-badge>`).
Sin espacios ni saltos de línea entre las etiquetas.

Botón de barra de herramientas independiente:

```html preview
<ion-toolbar>
  <ion-button slot="end" aria-label="Notifications">
    <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
    <ion-badge>3</ion-badge>
  </ion-button>
</ion-toolbar>
```

Botones de barra de herramientas agrupados, con insignias vacías, numéricas y anchas:

```html preview
<ion-toolbar>
  <ion-buttons slot="end">
    <ion-button aria-label="Unread notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge></ion-badge>
    </ion-button>
    <ion-button aria-label="3 notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge>3</ion-badge>
    </ion-button>
    <ion-button aria-label="99 or more notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge>99+</ion-badge>
    </ion-button>
  </ion-buttons>
</ion-toolbar>
```

Utilice la propiedad `color` del badge para elegir un color de Ionic. Establecer `hidden` o
`display: none`, o eliminando el badge, lo oculta sin cambiar la acción de la acción.
Layout. Incluya el estado de la notificación en la etiqueta accesible de la acción.

El tratamiento se limita a las insignias directas para niños en los botones de la barra de herramientas. Las insignias en
Los paneles, fuera de las barras de herramientas o anidados en otro hijo, conservan su estilo existente.
Las opciones de desactivación del tema en la barra de herramientas, grupos, botones o etiquetas siguen estar disponibles.

## Acciones de superposición preferidas

Para alertas y hojas de acción en iOS, configure `role: 'preferred'` en un botón para que tenga un fondo `--ion-color-primary` y texto e iconos `--ion-color-primary-contrast`. Cuando el botón está presionado, el fondo utiliza `--ion-color-primary-shade`. Esta es una convención de tema que utiliza las roles de botón personalizadas de Ionic; no selecciona ni invoca automáticamente la acción. La desactivación reporta el rol como `preferred`.

```ts
buttons: [
  { text: 'Cancel', role: 'cancel' },
  { text: 'Continue', role: 'preferred' },
];
```

Elija el rol según la semántica de la acción:

| Rol del desarrollador                 | Apariencia y comportamiento                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `preferred`          | Se ha completado la acción principal; se generan informes `preferred`. No se selecciona ni invoca automáticamente esta acción. |
| Sin rol o `default` | Color de texto normal.                                                                                |
| `cancel`             | Se mantiene el comportamiento de cancelación de Ionic.                                                            |
| `selected`           | Conserva el estado de selección.                                                                          |
| `destructive`        | Se utiliza `--ios-theme-destructive-color`.                                                             |
| `confirm`            | No se trata como algo preferido. Utilice `preferred` para una acción recomendada, no simplemente para una confirmación.  |

## Hojas flotantes para iPad

Elija el comportamiento de desplazamiento de la hoja con `expandToScroll`:

| Configuración          | Apariencia del iPad                               | Desplazamiento y ajuste de tamaño                                                                                                                                     |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `false`          | Cantos inferiores flotantes y un espacio inferior de 20px. | El contenido se desplaza dentro del punto de interrupción actual; al arrastrar el control, se ajusta el tamaño de la hoja. Ionic ajusta el tamaño de la página visible en cada punto de interrupción, de modo que el CSS pueda estilizarla. |
| `true` (predeterminado) | Diseño de Ionics con el elemento inferior adjunto.               | Comportamiento de expansión por desplazamiento.                                                                                                                                 |

## Posición de la barra de tabuladores

Elija una clase en un `ion-tab-bar` de iOS para posicionar toda la barra dentro de su área segura:

| Clase                     | Colocación                       |
| ------------------------- | ------------------------------- |
| `tab-bar-position-start`  | Inicio de la dirección de lectura. |
| `tab-bar-position-center` | Centro.                         |
| `tab-bar-position-end`    | Fin de la dirección de lectura.   |
| Ninguno                      | La ubicación existente se mantiene sin cambios.   |

Las tres clases soportan `slot="top"` y `slot="bottom"`, preservan la anchura y la animación al presionar, y resuelven el inicio/final en el modo RTL.

```html
<ion-tab-bar slot="bottom" class="tab-bar-position-center">
  <ion-tab-button tab="home">Home</ion-tab-button>
  <ion-tab-button tab="settings">Settings</ion-tab-button>
</ion-tab-bar>
```

Estas clases no reubican por separado el `ion-fab`; deje espacio para él al elegir la posición de la barra.

## Soporte para iPhone Duo

El soporte para iPhone Duo, incluyendo Vertical Bars independiente, es estable a partir de la versión 2.0.0.

El soporte para iPhone Duo —el sistema de barras verticales, la postura de las bisagras y el diseño de paneles divididos basado en la postura— es independiente del tema de iOS 27 y de la interfaz nativa completa. Para obtener información completa sobre la configuración, consulte [Diseño del dispositivo y paneles divididos](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/vertical-bars-layout), que incluye información sobre la supervisión del diseño del dispositivo sin necesidad de ejecutar el programa en tiempo real.

Consulte [Vertical Bars](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/vertical-bars) para conocer las clases de diseño de rieles, controlar la elegibilidad y la apariencia de los botones nativos.

Para una configuración independiente manteniendo tu tema existente, consulta [iPhone Duo con tu tema existente](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/ionic-vertical-bars).

## Elementos de lista de dos líneas

Coloque un `ion-label` sin separador inmediatamente junto a un `ion-note` sin separador para renderizar un elemento de dos líneas. Al utilizar el fondo de la lista de estilo iOS, envolver los elementos en `ion-item-group`; mantenga `ion-list-header` fuera del grupo.

```html preview
<ion-list inset="true">
  <ion-list-header>
    <ion-label>Connections</ion-label>
  </ion-list-header>
  <ion-item-group>
    <ion-item>
      <ion-label>Network &amp; internet</ion-label>
      <ion-note>Mobile, Wi-Fi, hotspot</ion-note>
    </ion-item>
  </ion-item-group>
</ion-list>
```

Use `slot="end"` en `ion-note` cuando desee el diseño estándar de notas al final.

## Encabezados de secciones de lista inscrita

Añada `.item-group-header` a un `ion-item-group` para crear la icono, el título y la descripción centrados, que se utilizan en la parte superior de las páginas de demostración del componente.

Esta es una sección introductoria. Coloque los elementos de lista habituales en un `ion-item-group` separado que le siga.

```html preview
<ion-list inset="true">
  <ion-item-group class="item-group-header">
    <ion-item>
      <ion-label>
        <ion-icon name="list" style="background: var(--ion-color-primary)"></ion-icon>
        <h2>Lists</h2>
        <ion-text>Inset-list examples</ion-text>
      </ion-label>
    </ion-item>
  </ion-item-group>
  <ion-item-group>
    <ion-item><ion-label>First item</ion-label></ion-item>
  </ion-item-group>
</ion-list>
```

## Segmentos de ancho completo

Añada `.segment-style-glass` para que un segmento tenga la misma superficie de vidrio y el mismo tratamiento de indicador que la barra de fichas. Esta clase conserva las dimensiones y colores de texto existentes del segmento, admite segmentos con desplazamiento y respeta la propiedad pública `--background` de Ionic.

```html
<ion-segment class="segment-style-glass" value="available">
  <ion-segment-button value="available">Available</ion-segment-button>
  <ion-segment-button value="away">Away</ion-segment-button>
</ion-segment>
```

Para los segmentos de color, utilice la propiedad `color` de Ionic (por ejemplo, `color="primary"` o `color="secondary"`). Ionic utiliza el color base de la paleta para el segmento con tono suave, manteniendo las superficies y etiquetas seleccionadas en un color neutro. Una barra de herramientas de color alrededor del segmento solo proporciona colores cuando el segmento no tiene su propio color. El opcional “vidrio en movimiento” hereda el color de la superficie seleccionada, y las paletas personalizadas de Ionic funcionan sin necesidad de registro adicional.

Añada `.segment-expand` cuando los botones de segmentación deben dividir la anchura disponible de manera uniforme. La clase también cambia el tamaño del efecto Liquid Glass cuando se utiliza `registerSegmentEffect`.

### Tamaño del segmento y comportamiento de la presión

| Colocación                                 | Altura mínima | Comportamiento del contenedor                                               |
| ----------------------------------------- | -------------- | ---------------------------------------------------------------- |
| En el contenido                                | 32px           | Fondo compacto y plano, con indicador; los límites exteriores permanecen fijos. |
| Dentro de `ion-toolbar`                      | 48px           | Contenedor de vidrio; el contenedor exterior se escala al presionarlo.           |
| `.segment-expand`, incluido en una barra de herramientas | 32px           | Fondo compacto y plano, con indicador; los límites exteriores permanecen fijos. |

La lente de vidrio móvil opcional es independiente del fondo del contenedor.

```html preview
<ion-segment class="segment-expand" value="new">
  <ion-segment-button value="new"><ion-label>New</ion-label></ion-segment-button>
  <ion-segment-button value="replied"><ion-label>Replied</ion-label></ion-segment-button>
</ion-segment>
```

## Barra de búsqueda clásica en un encabezado condensado

El tema le da a las barras de búsqueda de iOS el aspecto de iOS 27 por defecto. Añada `.searchbar-classic` al campo de búsqueda que se muestra debajo de un título grande en un `ion-header` con `collapse="condense"`. Utiliza el aspecto lleno convencional de iOS y se contrae junto con el título grande, en lugar de permanecer en el encabezado fijo.

Colóquelo en una barra de herramientas con un color, como `color="light"`; el fondo clásico se deriva del valor de contraste de ese color.

El ejemplo utiliza la estructura plegable de título grande estándar de Ionic. Despliegue el contenido para plegar el título grande y revelar el encabezado fijo.

```html preview
<div class="ion-page">
  <ion-header translucent="true">
    <ion-toolbar color="light">
      <ion-title>Search</ion-title>
    </ion-toolbar>
  </ion-header>
  <ion-content color="light" fullscreen="true">
    <ion-header collapse="condense">
      <ion-toolbar color="light">
        <ion-title size="large">Search</ion-title>
      </ion-toolbar>
      <ion-toolbar color="light">
        <ion-searchbar class="searchbar-classic" placeholder="Filter results"></ion-searchbar>
      </ion-toolbar>
    </ion-header>
    <ion-list inset="true">
      <ion-item-group>
        <ion-item><ion-label>Recent item 1</ion-label></ion-item>
        <ion-item><ion-label>Recent item 2</ion-label></ion-item>
        <ion-item><ion-label>Recent item 3</ion-label></ion-item>
        <ion-item><ion-label>Recent item 4</ion-label></ion-item>
        <ion-item><ion-label>Recent item 5</ion-label></ion-item>
        <ion-item><ion-label>Recent item 6</ion-label></ion-item>
        <ion-item><ion-label>Recent item 7</ion-label></ion-item>
        <ion-item><ion-label>Recent item 8</ion-label></ion-item>
        <ion-item><ion-label>Recent item 9</ion-label></ion-item>
        <ion-item><ion-label>Recent item 10</ion-label></ion-item>
      </ion-item-group>
    </ion-list>
  </ion-content>
</div>
```

El envoltorio `.ion-page` hace que esta vista previa incrustada se comporte como una página completa con ruteo. Una aplicación que utiliza `ion-router-outlet` recibe normalmente ese contenedor de página de forma automática. La lista inserida y sus elementos solo proporcionan suficiente contenido para demostrar el desplazamiento; no son requeridos por `.searchbar-classic`.

<a id="opting-out"></a>

## Desactivar el tema de un componente

Añada `.ios-theme-disabled` a una componente individual de Ionic cuando es necesario mantener el estilo iOS estándar de Ionic.

`.ios26-disabled` está obsoleto, pero sigue siendo soportado como un alias con el mismo comportamiento. Utilice `.ios-theme-disabled` en el nuevo código.

```html preview
<ion-button>iOS 27 theme</ion-button> <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

Para más información sobre el modelo de fondo detrás de las listas de inserciones, consulte [Uso de `ion-item-group`](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/using-ion-item-group).
