---
iosOnlyHeadings:
  [
    'Botones de envío',
    'Segmentos de ancho completo',
    'Posición de la barra de tabuladores',
    'Barra de búsqueda clásica en un encabezado colapsable',
  ]
ios26OnlyHeadings: ['Barras de herramientas de barra de búsqueda']
md3OnlyHeadings:
  ['Grupos de botones conectados', 'Botones cuadrados', 'Controles de Configuraciones de Android']
title: 'Marcado y clases especiales'
sourceRevision: 'a671ddff331fc28d509a79797073474f1e2cd7e8918d953f16ee2953959cc3f6'
---

# Marcado y clases especiales

Previsualiza el marcado de Ionic con los temas de iOS 26, iOS 27 y Material Design 3. Cambia de tema encima de cada ejemplo para comparar cómo se muestra el mismo HTML.

## Desactivar el tema de un componente

Para utilizar el aspecto estándar de Ionic en una componente, agregue `ios-theme-disabled` para iOS 26 y 27, o `md3-disabled` para MD3.

```html
<ion-button>Themed</ion-button>
<ion-button class="ios-theme-disabled md3-disabled">Standard Ionic</ion-button>
```

## Botones de envío

Use `type="submit"` para enviar un formulario o `button-submit` para que otra acción tenga el mismo aspecto. En iOS 26, establece el resaltado de texto y el borde para cada color de botón. Por ejemplo, `color="danger"` utiliza `--ion-color-danger-brightness`.

```html
<style>
  :root {
    --ion-color-primary-brightness: #96feff;
    --ion-color-danger-brightness: #ffe3e5;
  }
</style>

<ion-button type="submit" fill="solid" color="primary">Submit</ion-button>
<ion-button class="button-submit" fill="solid" color="danger">Delete</ion-button>
```

## Acciones de superposición preferidas

Establece la función de un botón en el array `buttons` de la superposición. Utiliza `preferred` para la acción recomendada, `destructive` para una acción destructiva y `cancel` para cancelar. Un botón sin función utiliza el estilo predeterminado. El tema resalta `preferred` sin activarlo automáticamente. Al elegir “Guardar” en este ejemplo, se descarta la superposición con la función `preferred`.

En iOS, el botón “Preferido” tiene un fondo relleno en ambas pantallas. MD3 rellena el botón de alerta “Preferido” y enfatiza la fila de la hoja de acción con su color de texto y grosor.

<!-- prettier-ignore -->
```html
<ion-button id="open-alert">Alert</ion-button>
<ion-alert trigger="open-alert" header="Save changes?"></ion-alert>

<ion-button id="open-sheet">Action sheet</ion-button>
<ion-action-sheet trigger="open-sheet" header="Changes"></ion-action-sheet>

<script type="module">
  const buttons = [
    { text: 'Save', role: 'preferred' },
    { text: 'Discard', role: 'destructive' },
    { text: 'Cancel', role: 'cancel' },
  ];
  document.querySelector('ion-alert').buttons = buttons;
  document.querySelector('ion-action-sheet').buttons = buttons;
</script>
```

## Insignias de la barra de herramientas

Coloque una insignia dentro del botón de su barra de herramientas. Una insignia vacía marca la actividad no leída.

<!-- prettier-ignore -->
```html
<ion-toolbar>
  <ion-buttons slot="end">
    <ion-button title="Unread mail">
      <ion-icon slot="icon-only" name="mail-outline"></ion-icon>
      <ion-badge></ion-badge>
    </ion-button>
    <ion-button title="Messages">
      <ion-icon slot="icon-only" name="chatbubbles-outline"></ion-icon>
      <ion-badge>3</ion-badge>
    </ion-button>
  </ion-buttons>
</ion-toolbar>
```

## Elementos de lista de dos líneas

Coloque la nota inmediatamente después de la etiqueta para mostrar una segunda línea dentro de un grupo de inserciones.

```html
<ion-content color="light">
  <ion-list inset="true">
    <ion-item-group>
      <ion-item>
        <ion-label>Network</ion-label>
        <ion-note>Wi-Fi and mobile data</ion-note>
      </ion-item>
    </ion-item-group>
  </ion-list>
</ion-content>
```

## Segmentos de ancho completo

Seleccione un segmento. La clase segment-style-glass aplica el estilo glass en iOS 26 y 27.

Utilice `segment-expand` para asegurar que los botones tengan anchuras iguales. En iOS 27, esto también mantiene el segmento compacto dentro de una barra de herramientas.

```html
<ion-segment class="segment-style-glass segment-expand" value="photos">
  <ion-segment-button value="photos">Photos</ion-segment-button>
  <ion-segment-button value="albums">Albums</ion-segment-button>
</ion-segment>
```

## Grupos de botones conectados

Añade `segment-group` a un `ion-segment` para mostrar botones conectados de Material 3. En la barra de herramientas, el grupo cabe entre las acciones. En el contenido de la página, queda centrado y se ajusta a las etiquetas. Para usar botones más altos, añade `segment-group-large`. Consulta [los tamaños y las opciones de ancho de MD3](/projects/ionic-theme-md3/docs/special-markup#connected-button-groups).

<!-- prettier-ignore -->
```html
<ion-toolbar>
  <ion-segment class="segment-group" value="week" aria-label="Calendar view">
    <ion-segment-button value="day"><ion-label>Day</ion-label></ion-segment-button>
    <ion-segment-button value="week"><ion-label>Week</ion-label></ion-segment-button>
  </ion-segment>
</ion-toolbar>
```

## Botones cuadrados

La clase button-square cambia la forma de los bordes en MD3. Compare este diseño con el diseño de botón predeterminado.

```html
<ion-button>Default</ion-button> <ion-button class="button-square">Square</ion-button>
```

## Posición de la barra de tabuladores

Establece `tab-bar-position-start`, `tab-bar-position-center` o `tab-bar-position-end` en la barra. Los puntos de inicio y final siguen la dirección de lectura. Las clases funcionan tanto en la parte superior como en la inferior de la barra.

<!-- prettier-ignore -->
```html
<ion-tab-bar slot="bottom" class="tab-bar-position-start">
  <ion-tab-button tab="home">Home</ion-tab-button>
  <ion-tab-button tab="library">Library</ion-tab-button>
</ion-tab-bar>
```

## Encabezados de secciones de lista inscrita

Coloque un grupo `item-group-header` antes del grupo de elementos de la lista para introducir una sección con una icono, título y descripción.

<!-- prettier-ignore -->
```html
<ion-content color="light">
  <ion-list inset="true">
    <ion-item-group class="item-group-header">
      <ion-item>
        <ion-label>
          <ion-icon name="mail-outline"></ion-icon>
          <h2>Mail</h2>
          <ion-text>Manage your accounts.</ion-text>
        </ion-label>
      </ion-item>
    </ion-item-group>
  </ion-list>
</ion-content>
```

## Barra de búsqueda clásica en un encabezado colapsable

Coloque `searchbar-classic` dentro del encabezado colapsable. Dale a la barra de herramientas su color correspondiente al fondo del campo. Despliegue el ejemplo para colapsar el título grande y el campo de búsqueda juntos.

<!-- prettier-ignore -->
```html
<div class="ion-page">
  <ion-header translucent="true">
    <ion-toolbar color="light"><ion-title>Library</ion-title></ion-toolbar>
  </ion-header>
  <ion-content fullscreen="true" color="light">
    <ion-header collapse="condense">
      <ion-toolbar color="light"><ion-title size="large">Library</ion-title></ion-toolbar>
      <ion-toolbar color="light"><ion-searchbar class="searchbar-classic"></ion-searchbar></ion-toolbar>
    </ion-header>
    <div style="min-height: 100vh">Albums</div>
  </ion-content>
</div>
```

## Barras de herramientas de barra de búsqueda

En iOS 26, `toolbar-searchbar` alinea el campo de búsqueda con los botones en la posición inicial o final.

<!-- prettier-ignore -->
```html
<ion-toolbar class="toolbar-searchbar">
  <ion-buttons slot="start"><ion-button>Cancel</ion-button></ion-buttons>
  <ion-searchbar></ion-searchbar>
</ion-toolbar>
```

## Controles de Configuraciones de Android

Por defecto, los botones MD3 no tienen símbolos de encendido/apagado. Habilita estos botones utilizando la propiedad `enableOnOffLabels` de Ionic.

<!-- prettier-ignore -->
```html
<ion-toggle enable-on-off-labels="true">Notifications</ion-toggle>
```

## Diseños específicos para dispositivos

En el iPad con el tema iOS 27, al configurar `expandToScroll` en `false` en un modal de hoja, su contenido se desplaza hasta el punto de interrupción actual y queda un espacio debajo de la hoja. Arrastre el control para ajustar su tamaño.

Para información sobre la bisagra y la barra vertical del iPhone Duo, consulte [Diseño del dispositivo y paneles divididos](/projects/ionic-theme-ios27/docs/vertical-bars-layout).

Aplique los temas a su aplicación con la [guía de configuración de Ionic](/standard-setup).
