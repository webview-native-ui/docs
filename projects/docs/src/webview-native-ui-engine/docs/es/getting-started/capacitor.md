---
title: "Integración del plugin de Capacitor"
sourceRevision: "22af9a21956bdde1a30e43b3a6a43527972d807ee1dcbd9f23743bb7b2c19fa8"
---

# Integración del plugin de Capacitor

Permite que los componentes nativos de un plugin Capacitor coexistan con diseños web, navegación y sobreimpresiones, sin necesidad de cambiar su función pública `registerPlugin()`. El plugin conserva su renderizador nativo y su API de aplicación; el registro conecta cada vista nativa a su contenedor DOM utilizando el [modelo de presentación compartido](../concepts.md).

Esta guía abarca las dependencias, el registro, las notificaciones y el desmontaje. Comience con
[Inicialización nativa](initialization.md) para la llamada mínima, datos de entrada requeridos
Y la propiedad; los diferencias de los plugins a continuación añaden conexiones de eventos y manejo a lo largo de la vida del producto. Utilice la [referencia de proyección](../reference/projection.md) para conocer los contratos exactos y los límites de la plataforma.

Para un plugin de tabulación de Capacitor, la aplicación debe seguir llamando al mismo
Métodos de mostrar y selección. Añada el registro en el plugin nativo, luego
Reenviar sus actualizaciones exitosas para que un modal web pueda cubrir la barra sin necesidad de
Cada aplicación debe implementar la transferencia de imágenes.

## Requisitos

La dependencia par opcional `@capacitor/core` admite Capacitor 8.x y 9.x. La biblioteca Engine requiere iOS 15 o superior y Android API 23 o superior; la versión de Capacitor o SDK que se utiliza puede requerir un mínimo aún más alto. La captura compuesta en Android requiere API 26 o superior, así como las funciones de WebView descritas en la [referencia de proyección](../reference/projection.md#dom-and-native-surface-requirements).

## Elija la destino web

Se debe proporcionar un contenedor DOM bien organizado para cada registro, en la capa a la que pertenece su proyección web. Puede ser insertado después del registro. El plugin sigue teniendo la capacidad de colocar y ajustar la vista de forma nativa; el Motor no crea ni ajusta ninguna vista por usted.

Elija un [contenedor compatible](../reference/containers.md) antes de configurar su selector. Lea los [requisitos de superficie DOM y nativo](../reference/projection.md#dom-and-native-surface-requirements) antes de integrar elementos personalizados, contenido SDK o múltiples superficies. El seguimiento del desplazamiento y la transferencia de imágenes son funciones internas del proceso de registro. En aplicaciones Ionic, puede habilitar opcionalmente el [soporte de superposición de Ionic](../configuration/ionic-overlays.md) una vez durante el inicio de la aplicación. Otras frameworks emiten las notificaciones de proyección configuradas a través de sus propios ciclos de vida de transición y superposición.

## Instalar dentro de un plugin

Reemplace `<engine-version>` en cada dependencia a continuación con la versión publicada.
Lea la documentación relacionada con esa etiqueta de lanzamiento, para que los ejemplos se ajusten a su formato APIs.

```sh
npm install --save-exact '@webview-native-ui/engine@<engine-version>'
```

El archivo de npm contiene declaraciones de TypeScript, ESM, fuentes de Swift y un podspec. Las dependencias nativas también deben ser declaradas por el plugin que las consume; una dependencia de npm por sí sola no vincula ni la biblioteca de Swift ni el archivo AAR para Android.

La distribución nativa principal es el Swift Package Manager. Dependa de la biblioteca en el root del repositorio de tu plugin:

```swift
.package(url: "https://github.com/webview-native-ui/engine.git", exact: "<engine-version>")
// In the plugin target's dependencies:
.product(name: "WebViewNativeUIEngine", package: "engine")
```

Utilice la misma versión del motor en npm, SwiftPM, Gradle y CocoaPods, y realice actualizaciones de manera deliberada. Las aplicaciones deben conservar sus archivos de bloqueo de dependencias para que las compilaciones sean reproducibles.

SwiftPM resuelve las etiquetas de versión de este repositorio, como `v1.0.0`. Para pruebas de integración no lanzadas, utilice una consulta local o una confirmación explícita de que el commit ha sido probado.

`import WebViewNativeUIEngine` no requiere registro en Capacitor. El complemento de npm proporciona medición del DOM y transferencia de imágenes web; SwiftPM resuelve la dependencia nativa de forma independiente al elevación de npm.

### Android: agregue la dependencia de Maven.

En el archivo `android/build.gradle` del plugin consumidor, agregue la versión de Engine que coincida con su dependencia de npm:

```groovy
dependencies {
    implementation 'io.github.webview-native-ui:engine:<engine-version>'
}
```

Asegúrese de que `google()` y `mavenCentral()` estén presentes en los repositorios de dependencias de la construcción que consume. Para una construcción que utiliza repositorios centralizados, únelos en `android/settings.gradle`:

```groovy
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
```

Si la compilación utiliza repositorios a nivel de proyecto en lugar de los repositorios de la plataforma, agréguelos al bloque `repositories` existente. La instalación del paquete npm no añade esta dependencia de Gradle. Utilice una versión cuya descripción de proyecto (POM) y archivo de aplicación (AAR) estén disponibles en Central; `PUBLISHING` solo confirma la aceptación y aún no garantiza la descarga.

### Compatibilidad con CocoaPods a través de npm

CocoaPods utiliza las fuentes de Swift y el podspec que se envía en npm; no se requiere una publicación en CocoaPods Trunk. El mantenedor del plugin declara la dependencia correspondiente en el podspec del plugin:

```ruby
s.dependency 'WebViewNativeUIEngine', '<engine-version>'
```

El mantenedor también debe documentar esta configuración de aplicación única. Instale la versión del motor correspondiente como una dependencia directa de npm, luego agregue el pod local **dentro del destino de la aplicación, fuera de `def capacitor_pods`**, el cual Capacitor regenera:

```sh
npm install --save-exact '@webview-native-ui/engine@<engine-version>'
```

```ruby
# ios/App/Podfile; adjust the path for a different native project layout.
target 'App' do
  capacitor_pods
  pod 'WebViewNativeUIEngine', :path => '../../node_modules/@webview-native-ui/engine'
end
```

Ejecute `npx cap sync ios` y vuelva a compilar. Mantenga la versión directa del motor alineada con las dependencias del plugin que lo consume al actualizar. Con un diseño de node_modules no estándar, indique `:path` como el directorio del paquete del motor instalado. Una dependencia de npm por sí sola no registra un Pod, y una dependencia de podspec no puede especificar este path local. El motor tiene intencionalmente ningún registro de plugin de Capacitor ni mecanismo de reescritura de Podfile. Los consumidores de SwiftPM no necesitan esta configuración de CocoaPods.

## Regístrese a través del plugin nativo.

Mantenga inalterados el método de exportación `registerPlugin()` y los métodos públicos del plugin. Cree y mantenga un registro después de crear el renderizador nativo. El motor incluye su tiempo de ejecución web con la biblioteca Swift/Android; se inicia en el documento actual y en todos los documentos futuros, se encuentra el DOM de reserva existente y se suscribe a las notificaciones del plugin. Las aplicaciones no llaman a un inicializador JS separado.

El [contrato de notificación](../configuration/events.md) define qué eventos son considerados exitosos.
Cambios a reportar y cómo funciona el enrutamiento de inicio.

La integración tiene tres responsabilidades:

1. El consumidor proporciona un contenedor de respaldo web existente y bien organizado en el nivel adecuado. Se debe pasar este destino de proyección como el `projectionSelector: string` requerido; no existe modo de creación automática de DOM ni valores `null`.
2. El plugin registra sus vistas nativas y los nombres de las notificaciones una vez en cada plataforma.
3. El plugin emite notificaciones después de sus actualizaciones y libera el registro al finalizar el proceso.

### iOS: agregue el registro a su clase `CAPPlugin`.

En `ios/Sources/ExamplePlugin/ExamplePlugin.swift`, mantén la registración como una propiedad e inicialízala en `load()`, **después de que tu renderizador existente cree y asocie su vista**.

En esta diferencia, `nativeView` es el `UIView` que tu plugin ya posee; su código de renderización existente está representado por comentarios.

Utilice el **`jsName`** existente, no `identifier`: Capacitor utiliza `jsName` para las llamadas a plugins en JavaScript y las suscripciones a eventos. No repita el nombre del plugin en la configuración del motor.

```diff
 import Capacitor
 import UIKit
+import WebViewNativeUIEngine

 @objc(ExamplePlugin)
 public class ExamplePlugin: CAPPlugin, CAPBridgedPlugin {
     public let identifier = "ExamplePlugin"
     public let jsName = "Example"
     public let pluginMethods: [CAPPluginMethod] = [
         CAPPluginMethod(name: "setColors", returnType: CAPPluginReturnPromise)
     ]
     private var nativeView: UIView?
+    private var projection: NativeUIProjection?

     public override func load() {
         // Existing code creates and attaches nativeView here.
+        do {
+            projection = try NativeUIProjection(
+                webView: bridge?.webView,
+                plugin: jsName,
+                projectionSelector: "#native-ui-fallback",
+                receiveListeners: .init(
+                    update: ["appearanceChanged"],
+                    projection: .init(
+                        native: ["shown"],
+                        web: ["transitionStarted"],
+                        none: ["hidden"]
+                    )
+                ),
+                view: { [weak self] in
+                    self?.nativeView
+                }
+            )
+        } catch {
+            CAPLog.print("Native UI projection unavailable: \(error)")
+        }
     }

     @objc func setColors(_ call: CAPPluginCall) {
         DispatchQueue.main.async {
             // Existing code applies the requested colors to nativeView.
+            self.notifyListeners("appearanceChanged", data: [:])
             call.resolve()
         }
     }
+
+    public override func notifyListeners(_ eventName: String, data: [String: Any]?, retainUntilConsumed: Bool) {
+        projection?.receive(eventName, data: data)
+        super.notifyListeners(eventName, data: data, retainUntilConsumed: retainUntilConsumed)
+    }
+
+    deinit {
+        projection?.destroy()
+    }
 }
```

Se pasa directamente `bridge?.webView`. Si WebView no está disponible, el Motor lanza un error de inicialización en el mismo `catch`; no es necesario un guardia separado o forzar el desenrollado.

Si la vista se crea más tarde en un método `initialize` / `show` existente, coloque el registro allí después de la creación de la vista, en lugar de en `load()`. Conserva un único registro durante la vida del renderizador; no crees otro en cada actualización. Al reemplazar un renderizador, destruye su registro antiguo antes de registrar el nuevo.

### Android: agregue el registro a su clase `Plugin`.

Realice los cambios correspondientes en `android/src/main/java/<your-package>/ExamplePlugin.kt`. **`pluginHandle.id`** Es el nombre de plugin registrado de Capacitor, derivado de `@CapacitorPlugin`; no se necesita una segunda cadena de nombre.

```diff
 import android.view.View
 import com.getcapacitor.Plugin
 import com.getcapacitor.PluginCall
 import com.getcapacitor.PluginMethod
 import com.getcapacitor.annotation.CapacitorPlugin
+import android.util.Log
+import com.getcapacitor.JSObject
+import io.github.webview_native_ui.engine.NativeUIProjection
+import io.github.webview_native_ui.engine.NativeUIProjection.ReceiveListeners

 @CapacitorPlugin(name = "Example")
 class ExamplePlugin : Plugin() {
     private var nativeView: View? = null
+    private var projection: NativeUIProjection? = null

     override fun load() {
         // Existing code creates and attaches nativeView here.
+        projection = runCatching {
+            NativeUIProjection.install(bridge.webView)
+            NativeUIProjection(
+                window = activity.window,
+                webView = bridge.webView,
+                plugin = pluginHandle.id,
+                projectionSelector = "#native-ui-fallback",
+                receiveListeners = ReceiveListeners(
+                    update = listOf("appearanceChanged"),
+                    projection = ReceiveListeners.Projection(
+                        native = listOf("shown"),
+                        web = listOf("transitionStarted"),
+                        none = listOf("hidden")
+                    )
+                ),
+                view = { nativeView }
+            )
+        }.onFailure {
+            Log.e(javaClass.simpleName, "Native UI projection unavailable", it)
+        }.getOrNull()
     }

     @PluginMethod
     fun setColors(call: PluginCall) {
         activity.runOnUiThread {
             // Existing code applies the requested colors to nativeView.
+            notifyListeners("appearanceChanged", JSObject())
             call.resolve()
         }
     }
+
+    override fun notifyListeners(eventName: String, data: JSObject, retainUntilConsumed: Boolean) {
+        projection?.receive(eventName, data)
+        super.notifyListeners(eventName, data, retainUntilConsumed)
+    }
+
+    override fun handleOnDestroy() {
+        projection?.close()
+        projection = null
+        super.handleOnDestroy()
+    }
 }
```

En Android, llama a `NativeUIProjection.install(bridge.webView)` en el plugin `load()`.
Antes de la primera navegación, incluso cuando las vistas del SDK llegan más tarde. Incluya la instalación.
En el mismo límite de error que el registro; si falla, mantén la web existente.
Se utiliza fallback y no se realiza nueva prueba de instalación después de la navegación. Luego se realizan las registraciones.
Compartir ese canal de origen restringido; no instalan nuevos mensajes.
Escuchadores en un WebView cargado. Instalar el canal antes de navegar evita un cierre inesperado del WebView cuando…
Registrar una vista que carga de forma asincrónica. El constructor de registro puede
Instalar el canal solo en una WebView no navegada; la instalación tardía falla con
Se trata de un error procesable en lugar de una inyección insegura. Todas las registraciones en
El mismo WebView debe utilizar los mismos orígenes permitidos. Cerrar una registración elimina…
Solo su propietario puede acceder al canal, por lo que las otras visualizaciones registradas siguen funcionando. El canal compartido
Se mantiene instalado durante toda la vida útil de WebView; las registraciones deben seguir siendo conservadas.
Y se cierra mediante su complemento de consumo.

Ambos cambios añaden una propiedad privada, un registro nativo, una sobrerregulación de notificaciones, una notificación de actualización y un proceso de desmontaje. No añaden métodos del Engine a `pluginMethods`, no hay un envoltorio JS público, y no hay un inicializador del Engine en el lado de la aplicación.

Mantén la función de exportación `registerPlugin()` que ya tienes en tu plugin. Utiliza los mismos nombres de eventos tanto en el registro como en `notifyListeners`; si el plugin ya emite un evento adecuado (como `tabSelected`), listé ese evento en lugar de emitirlo dos veces.

## Verificar la integración

Mostrar el control, cambiar su apariencia, luego abrir y cerrar una página web de cobertura.
Superposición. Verifique que el aspecto preparado pertenece al control actual y
Esa interacción nativa se devuelve en la posición actual. También consulte la opción de ocultamiento.
Reemplazo del contenedor y desmontaje del plugin: las respuestas tardías no deben revelar información sobre productos retirados.
Ejercite una imagen que falta para verificar el fallo web elegido.

Utilice los controles y fondos reales en los dispositivos compatibles; el éxito por sí solo no es suficiente.
No se puede verificar la continuidad visual. Para un renderizador que ya procesa los controles en lotes por
Página, continúe con la [guía del renderizador](../advanced/renderer.md) en lugar de duplicarla.
Maquinaria de registro para cada transferencia.

## Siguiente: elegir el comportamiento opcional

Utilice la [guía de configuración](../configuration/README.md) para el enrutamiento de notificaciones.
Configuración de reflexión de valores, tiempo de captura y política de fallback. Estas configuraciones compartidas son
No se trata de una configuración adicional de plataforma. Para un renderizador que ya procesa los controles en lotes, véase
[Aplicaciones avanzadas de API](../advanced/README.md).
