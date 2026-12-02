---
title: "Animación"
sourceRevision: "165b184fd4cd2f23315982e52bcd68ea1061be29e4fbe39be0f4029a50c2715d"
---

# Animación

Estos ayudantes de gestos y animaciones están listos para uso en producción y son opcionales. El tema funciona sin ellos.

## Lámina de vidrio con `ion-tab-button` / `ion-segment-button`

Regístrese un elemento `ion-tab-bar` o `ion-segment` para agregar un efecto de selección en movimiento a sus botones.

`registerTabBarEffect` respeta las especificaciones de `prefers-reduced-motion`, incluso en el caso de cambios que se realizan mientras la página está abierta. La opción “Reducción de movimiento” elimina el movimiento del lente y la escala de las pestañas, manteniendo al mismo tiempo la selección estándar de Ionic. Al desactivarla, se restaura el efecto opcional hasta que el registro se destruya.

La función `registerSegmentEffect` añade únicamente un efecto visual; Ionic sigue teniendo el control de la selección, la arrastre, el manejo del teclado y los eventos. Un segmento no seleccionado inicia su movimiento al soltarlo, mientras que un segmento seleccionado se expande en su lugar, incluso con toques breves. El movimiento sigue las medidas de la capa de presentación de iOS 27. El efecto opcional se omite si el movimiento es reducido; la refracción del vidrio nativo se aproxima mediante CSS.

[![Animación de lámina de vidrio en botón de pestaña y botón de segmento](https://i.gyazo.com/fafd726b520827f042c76b6c73abd81c.gif)](https://gyazo.com/fafd726b520827f042c76b6c73abd81c)

```ts
import { registerTabBarEffect, registerSegmentEffect } from '@rdlabo/ionic-theme-ios27';

/**
 * Register initialized Ionic DOM elements.
 */
const tabBar = document.querySelector<HTMLElement>('ion-tab-bar');
const segment = document.querySelector<HTMLElement>('ion-segment');
const registeredTabBarEffect = tabBar ? registerTabBarEffect(tabBar) : undefined;
const registeredSegmentEffect = segment ? registerSegmentEffect(segment) : undefined;

const destroy = () => {
  /**
   * If the registered DOM element is removed (e.g., due to page navigation),
   * make sure to destroy the gesture and animation. This will also remove the event listeners.
   * You can re-register them if needed.
   */
  registeredTabBarEffect?.destroy();
  registeredSegmentEffect?.destroy();
};
```

## Icono de cancelación de la barra de búsqueda

Ionic 8 y 9 renderizan `cancelButtonIcon` únicamente en el modo Material Design. Regístrese una barra de búsqueda para utilizar esa misma propiedad en el modo iOS. Sin este ayudante opcional, el tema mantiene el botón de texto de cancelación de Ionic.

Esta es una herramienta de renderización temporal, cuya eliminación está programada una vez que las versiones compatibles de Ionic renderizan `cancelButtonIcon` en el DOM de iOS. Salta a la inserción cuando el icono ya está presente. No cambia el manejo del teclado, el enfoque, los atributos de accesibilidad del botón, ni el comportamiento de cancelación/borrado; estos aspectos permanecen bajo la responsabilidad de Ionic. El diseño CSS y las animaciones son independientes de esta herramienta y también se aplican al icono renderizado por Ionic.

```ts
import { supportSeachbarCancelButtonIcon } from '@rdlabo/ionic-theme-ios27';
import { closeOutline } from 'ionicons/icons';

const searchbar = document.querySelector<HTMLIonSearchbarElement>('ion-searchbar')!;
searchbar.animated = true;
searchbar.showCancelButton = 'focus'; // 'always' and 'never' also work
searchbar.cancelButtonIcon = closeOutline;
searchbar.clearIcon = closeOutline;
searchbar.cancelButtonText = 'Close search'; // accessible name of the icon button
const effect = supportSeachbarCancelButtonIcon(searchbar);

// After changing cancelButtonIcon as a JavaScript property, call effect.refresh().
// When the component/page is destroyed:
// effect.destroy();
```

### Registro y exclusiones

Regístrese después de que el elemento Ionic se haya inicializado (por ejemplo, `ngAfterViewInit` de Angular).

| Condiciones                                                              | Comportamiento                                                                                        |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Barra de búsqueda en modo iOS soportada                                           | Se conservan los botones y los controladores de eventos de Ionic; la función `destroy()` restaura el contenido de texto.                 |
| Modo MD, `searchbar-classic`, `ios-theme-disabled` o `ios26-disabled` | El ayudante no se aplica.                                                                          |
| `animated` / `prefers-reduced-motion`                                  | Respetado por los animadores CSS.                                                                 |
| Personalización de CSS                                                      | Las opciones `--background`, `--box-shadow`, `--border-radius` y `--cancel-button-color` siguen estando disponibles. |

### Botones de borrar y cancelar

| Botón | Configuraciones de apariencia de Ionic                              | Acción                              |
| ------ | ------------------------------------------------------ | ----------------------------------- |
| Borrar  | `clearIcon`, `showClearButton`, `--clear-button-color` | Borra mientras conserva el enfoque de entrada. |
| Cancelar | `cancelButtonIcon`, `--cancel-button-color`            | Finaliza la búsqueda.                    |

Ambos pueden aparecer juntos al lado de la entrada. Establece `clearIcon` y `cancelButtonIcon` en la misma iconografía para una apariencia uniforme.

Ambos botones de vidrio externos utilizan un tamaño de 44px al estar inactivos y se expanden al ser presionados. La reducción del movimiento desactiva la escalabilidad. El botón de borrado aparece fuera del campo de texto; Ionic proporciona las iconografías.

Mientras está en uso, el fondo de vidrio se vuelve opaco y la opacidad de la icono es de 0.55, manteniendo su color configurado. Utilice `--background-activated` para personalizar el fondo cuando está presionado, de forma independiente de `--background`.

## TabBarSearchable: Es posible realizar búsquedas utilizando `ion-tab-bar` y `ion-fab-button`.

Utilice la siguiente estructura dentro de `ion-tabs` para animar un botón de búsqueda a una barra de herramientas de búsqueda.

[![Animación de TabBarSearchable: expansión de la búsqueda desde el botón de ion-fab hacia la barra de pestañas](https://i.gyazo.com/06bc63f4a474f9f19f5b1d865f5c2a85.gif)](https://gyazo.com/06bc63f4a474f9f19f5b1d865f5c2a85)

```html
<ion-content>...</ion-content>
<ion-fab vertical="bottom" horizontal="end" slot="fixed">
  <ion-fab-button aria-label="Search" (click)="present($event)">
    <ion-icon name="search"></ion-icon>
  </ion-fab-button>
</ion-fab>
<ion-footer [translucent]="true">
  <ion-toolbar>
    <ion-buttons slot="start">
      <!-- ion-icon name is set dynamically by the animation -->
      <ion-button fill="default"><ion-icon slot="icon-only"></ion-icon> </ion-button>
    </ion-buttons>
    <!-- User set `ionChange` or other events. -->
    <ion-searchbar aria-label="Search" (ionChange)="example($event)"></ion-searchbar>
  </ion-toolbar>
</ion-footer>
```

```ts
import { attachTabBarSearchable, TabBarSearchableType } from '@rdlabo/ionic-theme-ios27';
import type { TabBarSearchableFunction } from '@rdlabo/ionic-theme-ios27';

let searchableFun: TabBarSearchableFunction | undefined;
const initialize = () => {
  // attachTabBarSearchable has state. You should initialize per page.
  const tabBar = document.querySelector<HTMLElement>('ion-tab-bar');
  const fabButton = document.querySelector<HTMLElement>('ion-fab-button');
  const footer = document.querySelector<HTMLElement>('ion-footer');
  if (!tabBar || !fabButton || !footer) {
    return;
  }
  searchableFun = attachTabBarSearchable(tabBar, fabButton, footer);
};

const present = (event: Event) => {
  searchableFun!(event, TabBarSearchableType.Enter);
};

const dismiss = (event: Event) => {
  searchableFun!(event, TabBarSearchableType.Leave);
};
```
