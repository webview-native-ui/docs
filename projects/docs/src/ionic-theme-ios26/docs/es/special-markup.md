---
title: "Marcado y clases especiales"
sourceRevision: "842ff9b07b2980b149982ca6724258ba54d371e6dab02f35c22a20b68ff4c1f1"
---

# Marcado y clases especiales

La mayoría de los marcadores de Ionic funcionan sin cambios. Las combinaciones que se detallan a continuación son opciones explícitas proporcionadas por el tema.

<a id="primary-submit-buttons"></a>

## Botones de envío

Establece la variable de brillo para el color utilizado por un botón de envío sólido en Ionic. Por ejemplo, un botón de color peligroso se representa como `--ion-color-danger-brightness` para su fondo y bordes.

```css
:root {
  --ion-color-danger-brightness: #fff;
}
```

```html preview
<ion-button type="submit" color="danger">Submit</ion-button>
<ion-button class="button-submit" fill="solid" color="danger">Continue</ion-button>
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
const buttons = [
  { text: 'Cancel', role: 'cancel' },
  { text: 'Continue', role: 'preferred' },
];
```

Los botones que no tienen rol o que tienen `default` conservan el color de texto normal. El botón `cancel` mantiene el comportamiento de cancelación de Ionic; el botón `selected` permanece en estado de selección, y el botón `destructive` utiliza `--ios-theme-destructive-color`. Un rol existente como `confirm` no se considera preferido. Utilice `preferred` para la acción recomendada, no simplemente cualquier acción que confirme una elección.

El tema sigue la presentación centrada y sin anclaje del `UIAlertController`, adaptada a iOS 26.1/26.5. Utilice `ion-popover` para un menú anclado. Las opciones `ios-theme-disabled` o `ios26-disabled` conservan la presentación original de Ionic. El contenido largo sigue siendo desplazable. Los constructores de animaciones experimentales se describen en [Experimental animation](./experimental-animation.md); el CSS por sí solo no reemplaza las animaciones de entrada/salida de Ionic.

## Posición de la barra de tabuladores

Añada uno de los tipos `tab-bar-position-start`, `tab-bar-position-center` o `tab-bar-position-end` a un iOS o `ion-tab-bar` para posicionar toda la barra dentro de su área segura. Estas clases funcionan tanto con `slot="top"` como con `slot="bottom"` y preservan la anchura de la barra y la animación al presionar. El inicio y el final de la barra siguen la dirección del texto (invertida en RTL). Sin una clase específica, el tema utiliza su posición predeterminada.

```html
<ion-tab-bar slot="bottom" class="tab-bar-position-center">
  <ion-tab-button tab="home">Home</ion-tab-button>
  <ion-tab-button tab="settings">Settings</ion-tab-button>
</ion-tab-bar>
```

Estas clases no reubican por separado el `ion-fab`; deje espacio para él al elegir la posición de la barra.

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

Añada `.segment-expand` cuando los botones de segmentación deben dividir la anchura disponible de manera uniforme. La clase también cambia el tamaño del efecto Liquid Glass cuando se utiliza `registerSegmentEffect`.

```html preview
<ion-segment class="segment-expand" value="new">
  <ion-segment-button value="new"><ion-label>New</ion-label></ion-segment-button>
  <ion-segment-button value="replied"><ion-label>Replied</ion-label></ion-segment-button>
</ion-segment>
```

## Barra de búsqueda clásica en un encabezado condensado

El tema le da a las barras de búsqueda de iOS el aspecto de iOS 26 por defecto. Añada `.searchbar-classic` al campo de búsqueda que se muestra debajo de un título grande en un `ion-header` con `collapse="condense"`. Utiliza el aspecto lleno convencional de iOS y se contrae junto con el título grande, en lugar de permanecer en el encabezado fijo.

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

## Barras de herramientas de barra de búsqueda

Añada `.toolbar-searchbar` cuando una `ion-toolbar` combine una barra de búsqueda con botones de inicio o finalización. La clase centra los controles insertados y ajusta el espacio alrededor del campo de búsqueda.

```html preview
<ion-toolbar class="toolbar-searchbar">
  <ion-buttons slot="start">
    <ion-button>Cancel</ion-button>
  </ion-buttons>
  <ion-searchbar></ion-searchbar>
</ion-toolbar>
```

<a id="opting-out"></a>

## Desactivar el tema de un componente

Añada `.ios-theme-disabled` a una componente individual de Ionic cuando es necesario mantener el estilo iOS estándar de Ionic.

```html preview
<ion-button>iOS 26 theme</ion-button> <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

Para más información sobre el modelo de fondo detrás de las listas de inserciones, consulte [Uso de `ion-item-group`](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/using-ion-item-group).

`ios26-disabled` sigue siendo compatible como un alias obsoleto de `ios-theme-disabled`.
