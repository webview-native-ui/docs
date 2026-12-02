---
title: "Referencia de extensiones de Native UI"
sourceRevision: "6efdee7ba4ee270fa37f45cd27aac4bb4bb23441a30bf7a694e8b5e0cbbf54c7"
---

# Referencia de extensión Native UI local en la aplicación (experimental)

Para tener un contador funcional en iOS o Android, siga la [guía de configuración de la extensión](native-ui-extensions.md).

## Contrato con el lector

| Parte           | Requisitos                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| Ejecución      | Sincrónico y de solo lectura.                                                                                     |
| fallback web   | Devuelve `null` cuando la fuente debe permanecer en la web.                                                          |
| `props`        | Objeto JSON que contiene números finitos, cadenas de texto, valores booleanos, null, arrays y objetos; limitado a 64.000 caracteres. |
| Destinos de la acción | La fuente en sí o sus descendientes. Los objetivos que están ausentes, ocultos o desactivados no pueden ser activados.                |
| Cantidad de acciones   | Hasta 30 por fuente.                                                                                           |

## Seguimiento nativo del desplazamiento en iOS (experimental)

Para un elemento dentro de un único scroller de desplazamiento, se debe proporcionar `scrollElement`. La parte web gestiona el diseño; iOS observa el `UIScrollView` correspondiente y solo actualiza la posición nativa y los recortes durante el desplazamiento. Las fuentes dentro del mismo contenedor comparten un mismo observador. La asociación calibra las coordenadas DOM/nativas cuando el scroller está en reposo, y luego mantiene esa asignación incluso durante las actualizaciones del contenido. Los controles parcialmente visibles permanecen nativos, y los controles completamente recortados no pueden recibir entradas.

```ts
const scrollElement = await ionContent.getScrollElement();
const counter = defineNativeUI({
  name: 'app.counter',
  selector: '[data-counter]',
  scrollElement: () => scrollElement,
  read(element) {
    return {
      props: { count: Number(element.getAttribute('data-count') ?? 0) },
      actions: { increment: element.querySelector<HTMLButtonElement>('button') },
    };
  },
});
```

Con HTML simple, devuelve el elemento con `overflow: auto` o `scroll`. Devuelve `null` hasta que esté listo, luego llama a `shell.markForCheck()` si la disposición no cambió en el DOM. Mantén las dimensiones de la fuente y los cambios en el diseño del contenido observables; utiliza `markForCheck()` para los cambios que el shell no puede observar.

Esto utiliza la jerarquía de visualización de desbordamiento interna de WebKit, sin nombres de clases privadas. Una asociación debe coincidir exactamente con un desplazador nativo; las coincidencias inexistentes o ambiguas mantienen la fuente web interactiva. El desplazamiento anidado, el recorte redondeado o de forma definida, las transformaciones/caídas CSS, los descendientes fijos/pegajosos, el desplazamiento del documento, los binarios nativos antiguos y Android no son compatibles con esta opción activable. Omita `scrollElement` para mantener el camino de colocación basado en JS existente. Otras fuentes de proyección no asociadas dentro del mismo desplazador todavía requieren una sincronización de diseño normal. Cada `scrollend` realiza una reconciliación a través del camino normal de actualización/reconocimiento, incluyendo intentos después de una negativa temporal de asociación.

`NativeUIContext.sourceFrame` es el último ejemplo de diseño, no una notificación por desplazamiento. El seguimiento nativo no reconstruye el contenido de SwiftUI para los desplazamientos. Los accesorios de pestañas no utilizan esta asociación. Las transformaciones del modal web permanecen en su ruta de transferencia existente; el contenido no interactivo puede utilizar imágenes preparadas, mientras que el contenido interactivo permanece nativo.

## El contenido y su ubicación son independientes.

| `placement`            | Comportamiento                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Omitido o `'element'` | Hosta el contenido nativo en el marco web del elemento fuente en iOS 26+ o Android API 26+. |
| `'tab-accessory'`      | Se adjunta el accesorio de SwiftUI para la vista en la barra de pestañas proyectada en iOS 26.1+. |

Las extensiones son independientes de `controls` y `ionic.auto`, incluso con `enableVerticalControlArea()`. La aplicación controla su presentación: devuelve `null` al lector cuando una fuente debe permanecer en la web, y luego llama a `markForCheck()` cuando esa condición cambia. Los accesorios todavía requieren su host de pestañas nativo soportado.

### Requisitos de accesorios para el desarrollador

| Requisitos         | Configuraciones compatibles                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| Lugar de origen     | Dentro de sus `ion-tabs`, el shell resuelve el elemento `ion-tab-bar`.                    |
| Host nativo         | Vertical Bars, SwiftUI: Host en iOS, versión 26.1 o superior.                                                      |
| Cantidad de accesorios     | Un único accesorio para el host.                                                                  |
| Diseño de fallo web | Mantenga un diseño web equivalente, como un pie de página fijo; la fuente se conserva con su espacio, aunque esté oculta. |

Barras de ficha de UIKit ordinarias, falta de barras de ficha nativas, iOS 26.0 o accesorios competidores mantienen la fuente en la web. Las aplicaciones no pasan referencias de controlador nativas, y el shell no aproxima un accesorio del sistema con una superposición flotante.

## Lea la geometría del código fuente y el estado de la presentación.

El shell mide automáticamente el elemento DOM fuente. Con la colocación predeterminada de `element`, posiciona y dimensiona el host de SwiftUI para que coincida con ese rectángulo. No es necesario enviar coordenadas en `props` ni posicionar la vista nativa usted mismo.

Utilice la clausura de registro de tres argumentos para recibir esa información:

```swift
try NativeUI.register("app.counter") {
    (props: CounterProps, actions: NativeUIActions, context: NativeUIContext) in
    CounterView(props: props, actions: actions)
        .padding(.horizontal, context.sourceFrame.width < 240 ? 4 : 12)
}
```

El cierre `(props, actions)` existente sigue siendo compatible. Ambas formas utilizan los mismos nombres de registro y comproban la duplicación de nombres.

| Propiedad de contexto       | Significado                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `sourceID`             | Identidad de fuente opaca durante su vida útil actual; no es el `id` HTML.                                                  |
| `sourceFrame`          | La función `getBoundingClientRect()` del DOM, en píxeles CSS, relativa a la ventana de visualización del sitio web, incluyendo `x`, `y`, `width` y `height`. |
| `sourceFrameInWebView` | El rectángulo de origen se convierte a puntos de UIKit en el sistema de coordenadas local del WebView; no en coordenadas de pantalla.     |
| `viewportWidth`        | Ancho de la ventana de visualización CSS utilizado para la conversión de coordenadas de esa captura de pantalla.                                                   |
| `pointsPerCSSPixel`    | Puntos UIKit por pixel CSS; no por densidad de píxel del dispositivo.                                                                |
| `placement`            | `.element` o `.tabAccessory`.                                                                                       |
| `colorScheme`          | `.light` o `.dark`, también aplicables al entorno SwiftUI.                                                        |
| `layoutDirection`      | `.leftToRight` o `.rightToLeft`, también aplicables al entorno SwiftUI.                                           |

La clausura recibe un nuevo contexto cuando la shell aplica una snapshot actualizada, incluyendo movimientos de fuente, cambios de tamaño y cambios en el aspecto. Se utiliza el contexto actual en lugar de almacenar la geometría en `@State`. Las actualizaciones se realizan a través de la conexión entre Web y nativo; no se trata de una medición sincrónica del DOM desde Swift.

Para `tabAccessory`, `sourceFrame` sigue describiendo el elemento DOM original. El sistema asigna la ubicación y el tamaño real del accesorio. Utilice `GeometryReader` de SwiftUI dentro de su View para determinar el espacio local real en cualquier posición.

```swift
GeometryReader { geometry in
    CounterView(props: props, actions: actions)
        .frame(width: geometry.size.width, height: geometry.size.height)
}
```

No utilice `sourceFrame.x` ni `y` como otro desplazamiento de SwiftUI: el shell ya posiciona al host para `element`. Su View dispone su contenido dentro de ese host.

## Uso de las capacidades de proyección compartidas

| Capacidad                          | Cómo una extensión lo utiliza                                                                                                                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Posición y tamaño                   | Colocación automática de hostes además de `NativeUIContext`; límites locales actuales a través de `GeometryReader`.                                                            |
| Modo oscuro y RTL                   | El `context` o en SwiftUI, se puede utilizar con `@Environment(\.colorScheme)` y `@Environment(\.layoutDirection)`.                                                                 |
| Reducir el movimiento y la accesibilidad     | Valores de entorno de SwiftUI, como `@Environment(\.accessibilityReduceMotion)`, y modificadores de accesibilidad nativos. Asigna nombres accesibles a los controles personalizados. |
| Estado de la aplicación basado en el DOM        | Devuelve JSON `props` desde `read(element)`; los cambios en el DOM provocan la sincronización. Para cambios que no implican una mutación en el DOM, llame a `shell.markForCheck()`.           |
| Destinos de acción habilitados/visibles      | `actions.availableNames` o `actions.isAvailable("increment")`; los destinos DOM no disponibles se omiten.                                                      |
| Invocar la acción web original.      | `try await actions.activate("increment")`; La finalización y el fallo se ajustan a lo siguiente.                                                              |
| fallback web temporal y desmontaje | Se gestiona automáticamente el contenido no compatible, los sobreimpresiones, la suspensión de la navegación y la eliminación de la fuente.                                                       |
| Suspensión controlada por la aplicación   | Utilice `suspend()` del manejo del shell, `resume()` del token devuelto, y `destroy()` de JavaScript.                                                     |

Por ejemplo, deshabilitar un botón nativo cuando su acción original no está disponible:

```swift
Button("Increment") {
    Task { @MainActor in
        do { try await actions.activate("increment") }
        catch { /* Present an application-appropriate error. */ }
    }
}
.disabled(!actions.isAvailable("increment"))
```

La disponibilidad es un estado temporal, no una reserva definitiva: un objetivo puede desaparecer antes de su activación, por lo que también es necesario manejar errores. El texto personalizado, el estado seleccionado, los fuentes, los colores y los distintivos pertenecen a la vista `props` y SwiftUI de tu extensión; el shell no infiere la estructura visual de un componente personalizado a partir de CSS. Lee los estilos y atributos calculados del elemento deseado en tu lector. Utiliza la imagen compartida y la función de conversión de colores indicada en APIs, en lugar de tener que implementar esas transformaciones manualmente.

## Programar una verificación de fuentes

Los atributos del DOM, el texto, los hijos, las dimensiones de los elementos observados, el desplazamiento y los eventos de ciclo de vida compatibles activan comprobaciones automáticas. La shell no realiza búsquedas en las variables de JavaScript ni en las propiedades del DOM arbitrarias. Después de cambiar el estado que tu lector utiliza sin una mutación en el DOM, solicita una comprobación:

```ts
source.playbackPosition = newPosition; // An application-defined property read by your extension.
shell.markForCheck();
```

`markForCheck(): void` programa una nueva lectura y medición de la geometría; no actualiza el DOM de la aplicación ni fuerza un redraw nativo. Las llamadas repetidas se agrupan, y las instantáneas sin cambios no se envían. Una llamada durante una actualización de puente programa otra verificación posteriormente. La proyección suspendida se mantiene suspendida hasta que se reanuda. Las llamadas posteriores a `destroy()` o en un entorno sin ejecución de proyección no hacen nada.

Llamar después de que tu framework haya realizado cualquier cambio relevante en el DOM. Esta API no activa la detección de cambios en Angular, la renderización en React ni en Vue, y no es una promesa que espera a que se complete el proceso nativo. También funciona para controles estándar cuando sus propiedades cambian sin una mutación observable.

## Reutilizar ilustraciones nativas y conversiones de colores

El segundo argumento del lector revela el patrón estándar de captura y rasterización SVG. Acepta un `svg` local o un `ion-icon` resuelto perteneciente a la fuente de datos y devuelve una **referencia de imagen opaca**, o `null` para obras de arte no compatibles. Devuelve la referencia en `props`; no intente leer los bytes de la imagen de forma sincrónica.

```ts
const badge = defineNativeUI({
  name: 'app.badge',
  selector: '[data-badge]',
  read(element, context) {
    return {
      props: {
        icon: context.image(element.querySelector<HTMLElement>('ion-icon')),
        color: getComputedStyle(element).color,
      },
    };
  },
});
```

Antes de enviar la instantánea, el shell resuelve las referencias en `{ data, width, height, template }`: base64 PNG datos, CSS las dimensiones, y el modo de renderizado. Las referencias y copias anidadas son compatibles; `$nativeUIImage` se reserva para las referencias devueltas por el contexto de lectura actual. Usar `{ template: true }` como segundo argumento a `image()` cuando SwiftUI debe teñir el icono; el valor predeterminado preserva los colores de origen. SVG restricciones, RTL se aplican la captura, la ransterización a escala de pantalla y la caché de imagen utilizada por los controles estándar. SVG devolución de contenido `null`; no resuelto `ion-icon` El contenido debe retener su reserva Web hasta que se cargue. Fallo de rasterización o accesorios que superen el límite de tamaño mantiene esa extensión en la Web.

En iOS, decodifica el valor resultante con `NativeUIImage` y utiliza los convertidores compartidos.

```swift
struct BadgeProps: Decodable {
    let icon: NativeUIImage?
    let color: String
}

struct BadgeView: View {
    let props: BadgeProps
    var body: some View {
        if let icon = props.icon, let image = NativeUIRendering.image(icon) {
            Image(uiImage: image)
                .foregroundStyle(Color(uiColor: NativeUIRendering.color(props.color)))
        }
    }
}
```

`NativeUIRendering.image` devuelve `nil` en caso de datos de imagen inválidos. `NativeUIRendering.color` acepta valores calculados mediante `rgb()`/`rgba()`; los formatos no compatibles utilizan `.label`, o el color `fallback:` que se pasa. Ambos se comparten con los renderizadores nativos estándar. No evalúan selectores CSS, variables, colores nombrados ni hojas de estilo arbitrarias.

## Ciclo de vida y finalización de la acción

El shell es el responsable de la detección, la geometría, la sincronización de estados, la contención del controlador nativo, la retirada de superposiciones, la suspensión y la desmontaje. Las extensiones no implementan los mecanismos de fijación/desfijación. Las fuentes web se ocultan solo después de que el controlador nativo acepte la proyección. Un renderizador no registrado, un decodificador de props que falla, una colocación no compatible o un lector que falla dejan esa instancia en la web. Se aplica la política de superposición existente del shell; las extensiones regresan a la web mientras que las superposiciones web cubren la página.

La colocación de elementos requiere que la fuente quede completamente dentro del área visible del dispositivo y los límites de recorte de los antepasados de esa fuente, incluyendo los contenedores de desplazamiento de sombra de Ionic. Las fuentes parcialmente recortadas permanecen en la web y vuelven a ser elegibles cuando se despliegan completamente. Los accesorios de tabulación utilizan la colocación del host del sistema en su lugar.

### Completación de acciones

| Evento                                                              | Resultado de `try await actions.activate(name)` |
| ------------------------------------------------------------------ | -------------------------------------------- |
| El elemento web original recibe el clic.                            | Completado.                                   |
| El controlador inicia una solicitud de red, una presentación de navegación o una presentación modal. | No espera a que esa aplicación funcione.     |
| La acción está desactivada, eliminada o está obsoleta.                               | Rechazos.                                     |
| Desmontaje, cancelación de tareas nativas o tiempo de espera del puente               | Resuelve las llamadas pendientes.                       |

El reconocimiento de la puente es un método de Capacitor Promise.

La [versión de demostración del lector](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/src/native-ui/counter.ts) y la [versión de demostración de SwiftUI View](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/ios/App/App/NativeUICounter.swift) muestran ambas posibles disposiciones utilizando archivos locales en la aplicación. Abra la página de demostración de Native UI para comparar la proyección nativa con su alternativa web.

## Ejemplo: mini-jugador

El mini-reproductor de demostración muestra el mismo patrón con metadatos de pista y acciones de reproducción: un [lector DOM y fallback web](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/src/native-ui/mini-player.ts) emparejado con una [vista SwiftUI local en la app](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/ios/App/App/NativeMiniPlayer.swift). La app web posee el estado de reproducción y la presentación modal; las acciones nativas `open` y `toggle` activan sus botones originales. Este es un ejemplo de interfaz de usuario, no un motor de audio. Adapte los archivos después de completar la [configuración de la extensión](native-ui-extensions.md).
