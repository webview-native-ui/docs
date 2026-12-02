---
title: "Marcado especial"
sourceRevision: "f1b82fd450564bbd66dda7b769a435dd9277fada395ee64951366b826b34a162"
---

# Marcado especial

La mayoría de los marcadores de Ionic funcionan sin cambios. Los marcadores compartidos tienen el mismo significado en
`@rdlabo/ionic-theme-ios27` y esta temática; su apariencia sigue la plataforma activa.
Las Configuraciones de Android es la referencia visual MD3. El marcado compartido no solicita una versión para iOS.
Apariencia del vidrio en Android.

## Botones de envío

Utilice `type="submit"` para una presentación de formulario real. Si la presentación se realiza a través de un formulario no…
Posiblemente, `type="button" class="button-submit"` identifica la acción equivalente;
La clase solo describe la apariencia y no envía, valida ni instala un controlador.
Para una acción primaria llenada, utilice el `fill="solid"` público de Ionic. MD3 ya se encarga de renderizar.
Botones sólidos utilizando el par de base/contraste de la paleta, por lo que estas dos formas comparten
Apariencia similar a la de Android, sin ningún efecto adicional ni herramientas de JavaScript.

```html preview
<ion-button type="submit" fill="solid" color="primary">Submit</ion-button>
<ion-button type="button" class="button-submit" fill="solid" color="primary">Continue</ion-button>
```

Los colores explícitos de Ionic, el estado deshabilitado y `fill="clear"`/`fill="outline"` conservan sus valores.
Significado normal. La clase no impone un relleno diferente.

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

Para alertas y hojas de acción, utilice `role: 'preferred'` para la acción recomendada.
Se ajusta a las convenciones del tema de iOS 27. El aspecto del producto sigue el propósito de la sobrepuja:
Un Alert utiliza una acción principal/sobre principal, mientras que una Hoja de Acciones mantiene la
Tiene la misma geometría de fila de ancho completo que sus otras opciones y enfatiza su texto/icono.
Con color primario y peso medio. El grupo Cancel de la Hoja de Acción está separado.
A partir de las opciones mediante espaciamiento y un divisor. Los colores se derivan de la paleta de Ionic.
A menos que se proporcionen roles opcionales para el Material. Las acciones ordinarias/por defecto permanecen en texto.
Las acciones; `confirm` por sí solo no solicita énfasis. Cancelación, selección, y
Los roles destructivos permanecen separados de las recomendaciones.

```ts
buttons: [
  { text: 'Cancel', role: 'cancel' },
  { text: 'Continue', role: 'preferred' },
];
```

Esta función personalizada de Ionic no selecciona ni invoca una acción automáticamente.
El controlador del botón funciona normalmente y la cancelación reporta `preferred`; ese manejo.
Se debe indicar explícitamente el rol si la aplicación inspecciona los resultados de la despido. `cancel` conserva
Comportamiento de cancelación de Ionic. No reemplacen `cancel`, `selected` o `destructive`.
Con `preferred` simplemente se puede cambiar su color.

## Elementos de lista de dos líneas

Coloca un `ion-label` sin slot junto a un `ion-note` sin slot para renderizar un elemento de dos líneas. Envolve los elementos inscritos en un `ion-item-group` y mantén el `ion-list-header` fuera del grupo. Utiliza `slot="end"` en el `ion-note` cuando quieras el diseño estándar de nota al final.

```html preview
<ion-list inset="true">
  <ion-item-group>
    <ion-item>
      <ion-label>Network &amp; internet</ion-label>
      <ion-note>Mobile, Wi-Fi, hotspot</ion-note>
    </ion-item>
  </ion-item-group>
</ion-list>
```

## Botones cuadrados

Añada `.button-square` cuando un botón deba utilizar más esquinas cuadradas. Funciona tanto con botones de texto como con botones únicamente de icono.

```html preview
<ion-button class="button-square" fill="solid">Continue</ion-button>
<ion-button class="button-square" fill="solid">
  <ion-icon name="add" slot="icon-only"></ion-icon>
</ion-button>
```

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

## Controles de Configuraciones de Android

La opción estándar no cuenta con icono. La función `enableOnOffLabels` de Ionic sigue estando disponible.
Cuando la aplicación solicita explícitamente etiquetas:

```html preview
<ion-list inset="true">
  <ion-item-group>
    <ion-item><ion-toggle justify="space-between">Notifications</ion-toggle></ion-item>
    <ion-item>
      <ion-toggle justify="space-between" enable-on-off-labels="true">Notifications with on/off labels</ion-toggle>
    </ion-item>
  </ion-item-group>
</ion-list>
```

El tema utiliza una medida de 52×28px para la pista y 20px para el pulgar. Las filas agrupadas tienen una medida mínima de 56px.
Altura, o 72px para filas de radio; el contenido largo puede crecer. Utilice el CSS público de Ionic.
Se deben mantener las variables relacionadas con el tamaño de la aplicación, y se debe seguir la [estructura de lista compartida](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/using-ion-item-group).

El tema principal proporciona un tipo de letra MD solo CSS, utilizando el Google Sans Flex local.
cuando estén disponibles y se utilicen los mecanismos de respaldo estándar, de lo contrario. Una aplicación
`--ion-font-family` tiene prioridad. Las iconas de retorno son gestionadas por Ionic; el tema no se ocupa de esto.
No se trata de un reemplazo. Consulte [Android Settings appearance](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/android-settings).
Para los valores por defecto de fuentes, los alternativos y las sobrerutas de aplicación.
Revisa la [guía de migración](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/migration).
Al actualizar aplicaciones con dimensiones personalizadas. Estas opciones preservan las características de Ionic.
Intención de paleta y propiedades explícitas de componentes.

## Extensiónes específicas de la plataforma

La estructura compartida anterior funciona sin necesidad de plantillas específicas para cada plataforma. Solo para iOS.
`segment-style-glass`, `searchbar-classic`, hojas flotantes para iPad, y barra de tabulación de iOS
El posicionamiento no es un requisito de apariencia en Android. MD3 conserva la segmentación de Ionic.
Comportamiento de la barra de búsqueda, el modal y la barra de tabuladores. `.button-square` es una forma MD3 opcional.
Extensión, no es una convención de marcado compartido obligatoria.

<a id="opting-out"></a>

## Desactivar el tema de un componente

Añada `.md3-disabled` a una componente individual de Ionic cuando sea necesario mantener el estilo de diseño estándar de Material de Ionic.

```html preview
<ion-button fill="solid">MD3 theme</ion-button> <ion-button class="md3-disabled" fill="solid">Standard Ionic</ion-button>
```
