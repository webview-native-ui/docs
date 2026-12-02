---
title: "Integración del plugin de Cordova"
sourceRevision: "563b7b0ef1837a9870341245f95ac84419d806460e2f3dbc3c038987a241a363"
---

# Integración del plugin de Cordova

Permita que los componentes nativos de un plugin Cordova coexistan con diseños web, navegación y superposiciones, utilizando el [mismo modelo de presentación](../concepts.md) que Capacitor.

El mismo paquete de npm, biblioteca en Swift y soporte AAR para Android para Capacitor y Cordova. El motor es una biblioteca utilizada por los mantenedores de plugins, no es un plugin de Cordova registrado por separado. Una aplicación Cordova no necesita `@capacitor/core` ni el SDK nativo de Capacitor.

El plugin consumidor todavía posee su vista nativa y el DOM correspondiente, incluyendo la ubicación, el tamaño y el orden de apilamiento. Se proporciona un selector existente, como `native-ad` o `#player`. El DOM puede agregarse después de la inicialización. La preparación de imágenes, el manejo del desplazamiento, las superposiciones y la restauración utilizan la implementación común del Engine.

Consulte [inicialización nativa](initialization.md) para conocer los datos de entrada y la responsabilidad correspondientes. Los ejemplos de plataforma a continuación incluyen información específica de Cordova.
Inicio, reenvío de notificaciones y desmontaje. Establece `runtime` como Cordova, incluso.
Aunque es opcional en el constructor.

Para un plugin Cordova que muestra una publicidad nativa en un feed, la aplicación
Ya posee una ranura DOM y el plugin tiene interacción con el SDK. Este camino conecta…
Ese slot a la proyección sin agregar una dependencia de Capacitor o reemplazar el
Manejo de clics en las SDK; la captura debe seguir estando permitida para el contenido cargado.

## Requisitos

La integración se ha verificado con cordova-ios 8.1.1 y cordova-android 15.1.0, utilizando sus WebViews estándar. El propio Engine requiere iOS 15 o superior y Android API 23 o superior; el host de Cordova o el SDK pueden requerir un mínimo aún más alto. La captura compuesta en Android requiere API 26 o superior.

## Elija la destino web

Proporcione un contenedor estructurado como `native-ad` o `#player` en el layer donde
La apariencia proyectada debe ser real. Puede insertarse después de la registración, pero
Debe existir cuando comience la proyección. El rectángulo de la vista nativa no puede identificarse.
Su ubicación prevista en el árbol de apilamiento del DOM. Consulte
Consulte la [tabla de soporte de contenedores](../reference/containers.md) antes de elegir el selector.
En aplicaciones Ionic, agregue [soporte para superposiciones](../configuration/ionic-overlays.md) una vez; otros
Los frameworks informan sobre su propio ciclo de vida de transición a través de notificaciones.

## Dependencias

Reemplace `<engine-version>` en cada dependencia a continuación con la versión publicada.
Lea la documentación relacionada con esa etiqueta de lanzamiento, para que los ejemplos se ajusten a su formato APIs.

Utilice la misma versión del motor para el paquete web y las bibliotecas nativas. Fije las versiones correspondientes y mantenga los archivos de bloqueo de dependencias para construcciones reproducibles.

```sh
npm install --save-exact '@webview-native-ui/engine@<engine-version>'
```

Declarar también las dependencias nativas en el plugin que consume. La instalación con npm por sí sola no vincula ni siquiera las bibliotecas nativas.

Para Swift Package Manager:

```swift
.package(url: "https://github.com/webview-native-ui/engine.git", exact: "<engine-version>")
// In the plugin target's dependencies:
.product(name: "WebViewNativeUIEngine", package: "engine")
```

Para la configuración de Gradle de Android del plugin:

```groovy
dependencies {
    implementation 'io.github.webview-native-ui:engine:<engine-version>'
}
```

Mantenga `google()` y `mavenCentral()` en los repositorios de dependencias de la construcción que consume.

## iOS

En un plugin Cordova SwiftPM, declare tanto Cordova como Engine como dependencias del objetivo del plugin; ninguno de los dos frameworks se convierte en una dependencia del objetivo Engine. Mantén las declaraciones de producto y archivos fuente de SwiftPM existentes en el plugin.

En la sección de la plataforma iOS de `plugin.xml`, registre el plugin para el inicio, si su renderizador debe aparecer antes de la primera llamada a la aplicación:

```xml
<platform name="ios" package="swift">
    <config-file target="config.xml" parent="/*">
        <feature name="ExamplePlugin">
            <param name="ios-package" value="ExamplePlugin" />
            <param name="onload" value="true" />
        </feature>
    </config-file>
    <!-- Keep the plugin's existing source-file declarations. -->
</platform>
```

Combine estas entradas en las secciones existentes de la plataforma, en lugar de agregar secciones duplicadas. El [fixture de integración](https://github.com/webview-native-ui/engine/tree/v1.0.11/tests/cordova/plugin) incluye el archivo plugin.xml completo, la configuración de SwiftPM y Gradle.

Los ejemplos extienden un renderizador existente: `nativeView` es su vista adjunta y posicionada, no una vista creada por el Engine.

```swift
import Cordova
import WebKit
import WebViewNativeUIEngine

@objc(ExamplePlugin)
class ExamplePlugin: CDVPlugin {
    private var projection: NativeUIProjection?
    private var nativeView: UIView?

    override func pluginInitialize() {
        // Existing renderer creates, attaches and positions nativeView here.
        do {
            projection = try NativeUIProjection(
                webView: webView as? WKWebView,
                plugin: "ExamplePlugin",
                projectionSelector: "#player",
                receiveListeners: .init(
                    update: ["contentChanged"],
                    projection: .init(native: ["shown"], web: ["covered"], none: ["hidden"])
                ),
                runtime: .cordova,
                view: { [weak self] in self?.nativeView }
            )
        } catch {
            // Keep the existing Web fallback when registration is unavailable.
            NSLog("Native UI projection unavailable: %@", String(describing: error))
        }
    }

    override func dispose() {
        projection?.destroy()
        projection = nil
        super.dispose()
    }
}
```

Si el renderizador para iOS se carga más tarde, crea el registro después de que su vista se adjunte, y destruye el registro antiguo antes de reemplazar el renderizador.

Reenvíe las notificaciones de presentación/contenido existentes del plugin con `projection?.receive("shown")`, `receive("hidden")` o `receive("contentChanged")`. Coloque esto junto a los llamados de callback/eventos existentes, o en el método de notificación compartido del plugin. `receive` actualiza solo la sesión del Engine; no envía un segundo llamado de callback de la aplicación. Los destinos correspondientes emitidos antes del inicio de JS se conservan para la conexión inicial.

El `WkWebView.convertFilePath` integrado de Cordova iOS sirve al PNGs preparado. El motor resuelve esto internamente. No se requiere un complemento de archivo, permiso adicional o convertidor URL proporcionado por el autor. Los orígenes permitidos por defecto incluyen `app://localhost`; pase el origen real de confianza si la aplicación cambia su esquema o nombre de host.

## Android

Declara la dependencia de Maven en la configuración de Gradle del plugin Cordova existente. También declare `implementation 'androidx.webkit:webkit:1.14.0'` cuando se utilice la firma `CordovaPluginPathHandler`; la dependencia interna de WebKit de Cordova no está expuesta en el clase de compilación del plugin. En la sección de plataforma Android del `plugin.xml` del plugin, fusiona este registro para que la inicialización se ejecute antes de la primera navegación en WebView.

```xml
<platform name="android">
    <config-file target="res/xml/config.xml" parent="/*">
        <feature name="ExamplePlugin">
            <param name="android-package" value="com.example.ExamplePlugin" />
            <param name="onload" value="true" />
        </feature>
    </config-file>
    <!-- Keep existing source-file and Gradle framework declarations. -->
</platform>
```

```kotlin
import android.view.View
import android.webkit.WebView
import io.github.webview_native_ui.engine.NativeUIProjection
import org.apache.cordova.CordovaPlugin
import org.apache.cordova.CordovaPluginPathHandler

class ExamplePlugin : CordovaPlugin() {
    private var projection: NativeUIProjection? = null
    private var nativeView: View? = null

    override fun pluginInitialize() {
        val web = webView.view as WebView
        projection = runCatching {
            // One origin-restricted channel per WebView, shared with later registrations.
            NativeUIProjection.install(web)
            // Existing renderer creates, attaches and positions nativeView here.
            NativeUIProjection(
                window = cordova.activity.window,
                webView = web,
                plugin = serviceName,
                projectionSelector = "#player",
                receiveListeners = NativeUIProjection.ReceiveListeners(
                    update = listOf("contentChanged"),
                    projection = NativeUIProjection.ReceiveListeners.Projection(
                        native = listOf("shown"), web = listOf("covered"), none = listOf("hidden")
                    )
                ),
                runtime = NativeUIProjection.Runtime.CORDOVA,
                view = { nativeView }
            )
        }.onFailure {
            android.util.Log.e(javaClass.simpleName, "Native UI projection unavailable", it)
        }.getOrNull()
    }

    override fun getPathHandler() = CordovaPluginPathHandler { path ->
        projection?.handleResource(path)
    }

    override fun onDestroy() {
        projection?.close()
        projection = null
        super.onDestroy()
    }
}
```

Utilice `projection?.receive(eventName, data)` en el punto de notificación existente, al igual que en iOS. Consulte el [contrato de notificación](../configuration/events.md) compartido para obtener información sobre las semánticas de actualización y destino. La creación y colocación de la vista nativa se realiza en el hilo de la IU. Si el renderizador se carga de forma asíncrona, mantenga `install(web)` en `pluginInitialize()` y cree el registro después de que la vista esté lista. Cierre el registro antiguo antes de reemplazar ese renderizador.

El `PathHandler` delega las solicitudes de imágenes de origen mismo al Engine. Sirve únicamente los archivos PNG de la registración en la memoria caché privada de la aplicación; los caminos no relacionados devuelven `null`. Si el plugin ya tiene un manejoador, combina este con `projection?.handleResource(path) ?: existingHandler.handle(path)`. Para múltiples registraciones, se delega al propietario correspondiente. Mantén el manejoador instalado durante toda la vida del WebView. No se necesita reemplazo de WebViewClient ni permisos de almacenamiento.

Los valores por defecto soportan los orígenes `https://localhost` y `http://localhost` de Cordova. Si cambia el nombre de host, es necesario pasar el mismo conjunto de orígenes explícitos a `install` y a cada registro. Los orígenes con wildcard y los orígenes de tipo `file://` no son compatibles con esta integración.

## Duración y verificación

Mantener el registro para el WebView lifetime. El motor se reconecta después de una recarga de documentos y borra el estado de imagen del documento antiguo. UI en `onReset`, actualice su proveedor de vistas y emita el destino apropiado; no deje un registro apuntando a una vista destruida. Deseche los registros cuando el plugin/WebView está destruido.

La integración con Cordova requiere el manejo de recursos WebView estándar de Cordova. La ejecución de un plugin Cordova dentro de una aplicación Capacitor no está cubierta por esta integración; el host debe utilizar la integración Capacitor en su lugar. Consulte los [requisitos de DOM y superficies nativas](../reference/projection.md#dom-and-native-surface-requirements) para conocer las reglas de selección, disposición y captura. El [soporte para superposiciones Ionic](../configuration/ionic-overlays.md) sigue siendo opcional; las aplicaciones Cordova tradicionales no necesitan activarlo.

El fixture de integración utiliza Cordova CLI 13, cordova-ios 8.1.1 y cordova-android 15.1.0, junto con sus WebViews estándar. Verifica el intercambio de archivos PNG, la restauración nativa y la retención de datos en estado oculto durante la recarga del documento, y no solo los mocks de la conexión JS. Las versiones anteriores de Cordova y los motores WebView personalizados requieren verificaciones separadas.

Ejecute las comprobaciones reales para el consumidor con un simulador/emulador ya iniciado:

```sh
npm run test:cordova -- ios SIMULATOR_UDID
npm run test:cordova -- android emulator-5554
```

La script crea una aplicación desechable, utiliza artefactos locales de SwiftPM/Maven Engine y registra el resultado de la aplicación en la carpeta temporal impresa. Nunca se publica en npm o Maven. Para Android, se requiere JDK 21 o superior, SDK 36 y `ANDROID_HOME`; para iOS, se requiere Xcode.

## Siguiente: elegir el comportamiento opcional

Utilice la [guía de configuración](../configuration/README.md) para el enrutamiento de notificaciones.
Configuración de reflexión de valores, tiempo de captura y política de fallback. Estas configuraciones compartidas son
No se trata de una configuración adicional de plataforma. Para un renderizador que ya procesa los controles en lotes, véase
[Aplicaciones avanzadas de API](../advanced/README.md).
