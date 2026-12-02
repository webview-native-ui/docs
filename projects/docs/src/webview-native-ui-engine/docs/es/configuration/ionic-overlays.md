---
title: "Superposiciones de Ionic"
sourceRevision: "41d31027302afd3d1102af693adae6b78d3f7c94305b4881ef48262167959213"
---

# Cubra la superficie nativa de UI con superposiciones de Ionic.

Utilice este adaptador cuando se debe mostrar un modal de Ionic u otra superposición web que lo cubra.
Contenido nativo gestionado por el motor. El registro nativo se encarga de la captura y…
Se trata de una restauración, pero no se puede inferir el ciclo de vida de presentación de Ionic a partir de un sistema nativo.
Vista. Este monitor compartido proporciona esa decisión de cobertura para todas las registraciones.

Las aplicaciones utilizan este adaptador con un plugin habilitado para Engine. Los autores del plugin primero
Integra a través de [Capacitor](../getting-started/capacitor.md) o
Guía de [Cordova](../getting-started/cordova.md). Las aplicaciones que no usan Ionic utilizan sus propias
Notificaciones de ciclo de vida y no instale este adaptador.

El punto de entrada `/ionic` proporciona la integración de un framework compartido. Observa Ionic.
Se superponen y determinan qué superficies registradas cubren. La cláusula explícita de un plugin
Los controles de presentación siguen formando parte de la API de ese plugin, conectados a través de
[Notificaciones de proyección](events.md) o las existentes
[API de renderizador](../advanced/renderer.md).

Por ejemplo, abrir un modal de configuraciones de Ionic debería cubrir el background nativo.
Barra de tabulación mientras se mantiene el botón de cierre nativo del modal. Ocultar todo de una vez.
La notificación no puede expresar esa relación. El monitor compartido evalúa cada uno de ellos.
Host contra la pila de superposición, por lo que los plugins independientes utilizan la misma regla de cobertura.

## Habilitar una vez

En una aplicación Ionic, llamar a esta función una vez durante el inicio de la aplicación. Cuando se la llama directamente desde la aplicación, instale `@webview-native-ui/engine` como una dependencia directa de la aplicación.

```ts
import { enableSupportIonicOverlays } from '@webview-native-ui/engine/ionic';

enableSupportIonicOverlays();
```

Los mantenedores del plugin pueden incluir este fragmento en las instrucciones de configuración de su aplicación, o llamarlo dentro de un inicializador existente de JS. `@webview-native-ui/capacitor-plugin` ya utiliza el mismo inicializador internamente; sus usuarios no necesitan realizar llamadas adicionales. Las aplicaciones que no son Ionic omiten este paso. La registración nativa por sí sola no instala los escuchadores de eventos Ionic.

## Cobertura y vida útil

Un monitor se compartirá por documento, incluyendo entre el módulo npm y el tiempo de ejecución inyectado por Swift/Android. La inicialización repetida no añade escuchas ni borra la configuración explícita. La destrucción de una proyección elimina solo su suscripción; no detiene el monitor utilizado por otros plugins. El monitor permanece con el documento.

La cobertura predeterminada cubre los eventos de ciclo de vida de Modal, Popover, Alert, Action Sheet, Loading, Picker, Toast y Menú. Se compara el DOM de cada proyección con la pila de superposiciones activa: el contenido dentro del modal frontal se mantiene nativo, mientras que el contenido cubierto utiliza temporalmente su imagen preparada. Los tostos y los fondos de las hojas inactivas no cubren una superficie. Las superposiciones anidadas mantienen la cobertura hasta que la pila restante permita la restauración. Las imágenes faltantes conservan el fallback web normal. Esta cobertura temporal nunca sobrescribe el destino explícito `web` o `none` de un plugin. Las proyecciones registradas más tarde leen el estado actual.

Aquí, “Alert” se refiere a `ion-alert` de Ionic. Este adaptador no intercepta.
`window.alert()`, detecta automáticamente los elementos HTML `<dialog>`, o se pueden observar los diálogos nativos.
Los sobreimpresiones web personalizadas pueden proporcionar eventos de ciclo de vida a través de `additional`, a continuación.

Un popover que se muestra en una ventana nativa es diferente de un popover que se renderiza en
WebView: su marcador de posición DOM no debe ser tratado como una sobrecarga web.
El complemento `@webview-native-ui/capacitor-plugin` informa sobre la propiedad de esta presentación nativa.
Al monitor. Si la presentación nativa falla, entonces cede esa propiedad.
El monitor vuelve a tener la cobertura habitual en la web. Esta excepción depende de…
Integración explícita; no se infiere únicamente a partir del DOM del popover.

## Personalizar diseños inusuales

Los ajustes opcionales son de alcance completo para el documento. Se recomienda mantener los valores predeterminados para las superposiciones Ionic comunes.
`IonicOverlayOptions`, exportada desde el mismo punto de entrada `/ionic`, es el TypeScript
Se utiliza para establecer estos ajustes; no es otra función de inicialización.
Utilice `exclude` para una superposición de aplicación que no deba cubrir el contenido nativo, y
`additional` cuando la misma aplicación también utiliza un diálogo personalizado con su propio ciclo de vida.
Eventos. Utilice `covers` solo cuando la contención DOM y el estado del fondo no describen.
Qué alojamiento cubre ese diseño personalizado:

```ts
enableSupportIonicOverlays({
  exclude: '[data-nonblocking-overlay]',
  additional: [
    {
      selector: 'app-dialog',
      events: {
        willPresent: 'appDialogWillPresent',
        didDismiss: 'appDialogDidDismiss',
      },
    },
  ],
});
```

Use `covers(overlay, target)` solo cuando una proyección DOM registrada necesita una regla de cobertura personalizada; devuelva `undefined` para el caso predeterminado, o un valor booleano para sobrescribirla. Las exclusiones y la propiedad explícita de propiedad nativa de la ventana tienen prioridad. La relación estándar utiliza el orden de superposición, la contención DOM y el estado de fondo, en lugar de intentar interpretar contextos de apilamiento CSS arbitrarios. Configura los diseños inusuales de forma explícita.

## Cuando un plugin necesita saber qué modal se encuentra detrás de otro

Para la configuración de una aplicación ordinaria, utilice `enableSupportIonicOverlays()`, como se muestra arriba.
El Motor luego maneja la cobertura de la superposición de Ionic sin necesidad de realizar llamadas adicionales.

Un plugin que coloca controles nativos dentro de modales de Ionic también podría necesitar saber
El modal que se está abriendo está detrás del otro modal. Dos ayudantes del mismo `/ionic`.
El punto de entrada permite que el plugin lea el pedido modal que ya está registrado por el Engine.

Por ejemplo, abra el modal A, luego el modal B encima de él.

- `ionicModalStack(document)` devuelve `[A, B]`, de atrás hacia adelante.
- `coveredIonicSurface(B)` devuelve A, que es el modal que se encuentra debajo de B.
- Si se abre un popover encima de B, `coveredIonicSurface(popover)` devuelve B.
- `coveredIonicSurface(A)` devuelve `undefined`: la página detrás de A no es una modal.

A y B son los elementos DOM reales de `ion-modal`. Estos ayudantes solo leen
Pedido modal rastreado; no abren ni cierran superposiciones, no cambian la proyección, ni…
Comienza a monitorear. Llámalos después de que `enableSupportIonicOverlays()` haya activado las superposiciones de Ionic.
El monitor y la superposición relevante han entrado en su ciclo de vida de presentación.
