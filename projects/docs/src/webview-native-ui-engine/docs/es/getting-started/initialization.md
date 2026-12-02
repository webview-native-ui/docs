---
title: "Inicialización básica"
sourceRevision: "b62111c3b49c28acbd9a19c15cde2762cf785e0f0d7bdbd6d29eb19584b33f44"
---

# Inicializar el registro de una vista nativa.

Comience con `NativeUIProjection` cuando un plugin posee una vista nativa y una correspondiente…
Contenedor web. La registración inicia el tiempo de ejecución, vincula ese contenedor y coordina las operaciones.
Presentación entre la vista nativa y el diseño web. Este es el punto de partida.
Un punto para un componente en un feed en movimiento o debajo de una superposición web. No es necesario
Las API de renderizador para esta ruta. Consulte [el modelo compartido](../concepts.md) para saber cómo
Estas situaciones están relacionadas con los casos en los que aplican los límites de la plataforma.

Utilice la guía [Capacitor](capacitor.md) o [Cordova](cordova.md) para
Instalación de dependencias, ganchos de ciclo de vida de plugins y reenvío de notificaciones.
Los ejemplos a continuación muestran el registro más pequeño dentro de esos hooks, seguido de
Se requieren ciertas entradas. Después de la inicialización, la guía de configuración enumera opcionalidades.
El comportamiento de los APIs avanzados tiene su propio punto de entrada.

Por ejemplo, un plugin ya muestra una barra de tabulación nativa, pero una aplicación abre...
Hoja de configuraciones web arriba. Regístrese la barra y su host de navegación de respaldo para que así
El motor puede colocar la barra capturada debajo de esa hoja y restaurar la entrada nativa.
Cuando se cierra. El plugin mantiene su API de selección de pestañas existente.

## Inicialización mínima

Crea y conserva una registración después de que tu renderizador haya adjuntado su nativo.
Vista. El selector puede coincidir con un contenedor DOM añadido posteriormente, pero la presentación nativa…
Espera hasta que ese contenedor exista. Dale un [recuadro de diseño admitido](../reference/containers.md).

En un plugin de Capacitor Swift, dentro de `load()` o del inicializador del renderizador existente:

```swift
projection = try NativeUIProjection(
    webView: bridge?.webView,
    plugin: jsName,
    projectionSelector: "#native-ui-fallback",
    view: { [weak self] in self?.nativeView }
)
```

En un plugin Capacitor Kotlin, instale el canal compartido en `load()`. **antes de que
Primera navegación en WebView**La registración puede crearse más tarde, cuando su vista esté lista:

```kotlin
NativeUIProjection.install(bridge.webView)
projection = NativeUIProjection(
    window = activity.window,
    webView = bridge.webView,
    plugin = pluginHandle.id,
    projectionSelector = "#native-ui-fallback",
    view = { nativeView }
)
```

Java puede utilizar los mismos valores predeterminados sin necesidad de especificar todos los argumentos opcionales:

```java
NativeUIProjection.install(getBridge().getWebView());
projection = new NativeUIProjection(
    getActivity().getWindow(),
    getBridge().getWebView(),
    getPluginHandle().getId(),
    "#native-ui-fallback",
    () -> nativeView
);
```

Estos fragmentos deben ubicarse dentro del área de errores del guía de integración; manténganlos así.
fallback web existente si la inicialización falla. `projection` y `nativeView` son
Propiedades de tu plugin. Desecha el registro con `destroy()` en iOS o
La función `close()` en Android, cuando ese renderizador se retira. Todas las llamadas del ciclo de vida nativo.
Ejecutarse en el hilo UI.

Cordova utiliza el mismo registro con `runtime: .cordova` / `runtime = Runtime.CORDOVA`.
Y su propia identidad de WebView y plugins. Siga la [guía de Cordova](cordova.md).
Para esos enganches y el gestor de recursos de Android.

## Se requiere los siguientes datos:

| Entrada                | Plataformas     | Lo que identifica y por qué                                                                                                                                                                                                                                         |
| -------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `webView`            | iOS / Android | La WebView de la aplicación, que posee el documento de destino y sirve como puente entre ambos. Swift acepta una referencia opcional, por lo que si falta una WebView, se producirá un error durante la inicialización.                                                                              |
| `plugin`             | iOS / Android | El plugin existente redirige las notificaciones a este plugin, y no a otro consumidor de Engine. Capacitor: `jsName` en iOS, `pluginHandle.id` en Android. Cordova: el nombre de servicio configurado.                                                              |
| `projectionSelector` | iOS / Android | Un selector CSS que coincide exactamente con un contenedor web existente cuando la presentación comienza. Esto permite que la imagen tenga su diseño correcto y capa de superposición; un rectángulo nativo no puede identificar esa capa DOM.                                                                   |
| `view`               | iOS / Android | Un callback que devuelve la vista nativa actual del renderizador, o nil/null si no existe. Devuelve la vista actual durante la vida del renderizador. Al reemplazar el renderizador, deshaz su registro y crea uno nuevo; el plugin es el responsable del diseño y de la visibilidad normal. |
| `window`             | Android       | La ventana que contiene el WebView y la interfaz nativa, necesaria para la captura compuesta y el seguimiento de la interacción.                                                                                                                                                      |

Estos inputs establecen la propiedad. No indican al Motor cuándo el contenido
Cambios o cuando una transición de aplicación deba cambiar la presentación.

## Siguiente: configurar el cambio de UI

La registración mínima establece la propiedad. Continúe con [configuraciones opcionales](../configuration/README.md).
Para la conexión de eventos, la reflexión de valores, la captura y la política de fallo. Cada configuración enumera
Es la configuración predeterminada y se utiliza cuando es necesario. Consulte [APIs avanzadas](../advanced/README.md) solo cuando sea necesario.
Su renderizador ya gestiona lotes, colocación o reconciliación de actualizaciones.

[Descripción general de la documentación](../README.md)
