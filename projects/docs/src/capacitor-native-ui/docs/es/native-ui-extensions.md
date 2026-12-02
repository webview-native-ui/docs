---
title: "Extensiones de Native UI locales a la aplicación (experimental)"
sourceRevision: "246af58998f592bee0272edf1947c99830c6318773a8a7b55f2897914351adf3"
headingAliases:
  "2b.-registro-de-contenido-compuesto-en-android": "2b.-registrar-contenido-de-compose-en-android"
---

> **Experimental:** La API de la extensión, las interfaces de registro nativas y el comportamiento pueden cambiar en futuras versiones. Esto aplica tanto a las extensiones SwiftUI como a las de Kotlin/Compose, incluyendo la ubicación de `element` y `tab-accessory`.

Una extensión proyecta la interfaz web existente en una vista de SwiftUI en iOS o en contenido de Jetpack Compose en Android. Las definiciones se mantienen en la aplicación, sin necesidad de añadir un paquete npm, una biblioteca independiente ni un plugin de Capacitor. El elemento web sigue siendo la fuente de verdad y la interfaz de respaldo.

Las extensiones utilizan el mismo [modelo de proyección](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works) que los controles integrados. Defina los datos y las acciones del DOM que se expondrán, y luego proporcione su presentación nativa.

## Antes de comenzar

Comience con una aplicación Capacitor 9 existente e instale el complemento si aún no lo ha hecho:

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

Elija la plataforma nativa que desea soportar:

- **Android:** Utilice su proyecto Capacitor Android y un dispositivo o emulador con API 26 o superior. Siga el paso 1, luego el [registro con Kotlin/Compose](#2b-register-compose-content-on-android), y los pasos 3–4. No se requiere ningún proyecto iOS, Xcode, Ionic ni paquete de temas.
- **iOS:** Utilice su proyecto de Capacitor para iOS, Xcode 26 o superior, y un dispositivo o simulador con iOS 26 o superior. Siga los pasos 1, la [registro de SwiftUI](#2a-register-a-swiftui-view-on-ios), y los pasos 3–4. Para utilizar controles estándar en el proyecto, siga la [configuración de Ionic](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup) o la [configuración HTML](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent).
- **Ambos:** comparten el lector de DOM del paso 1 y registran el contenido nativo con el mismo nombre en cada plataforma.

Los ejemplos de TypeScript a continuación utilizan la entrada de Ionic. Sin Ionic, debe importar tanto `defineNativeUI` como `enableNativeUI` desde `@webview-native-ui/capacitor-plugin/core`.

## 1. Definir un lector de DOM

```ts
// src/native-ui/counter.ts
import { defineNativeUI } from '@webview-native-ui/capacitor-plugin';

export const counter = defineNativeUI({
  name: 'app.counter',
  selector: '[data-counter]',
  read(element) {
    return {
      props: { count: Number(element.getAttribute('data-count') ?? 0) },
      actions: { increment: element.querySelector<HTMLButtonElement>('button') },
    };
  },
});
```

Por ejemplo, se puede utilizar esta fuente web. El espacio reservado en ella también permite alojar contenido nativo y una información sobre errores de acción:

```html
<div data-counter data-count="0" style="width: 280px; min-height: 128px">
  <p data-count-label>Count: 0</p>
  <button type="button">Increment</button>
</div>
```

Mantén el manejar clics de tu framework actualizando el conteo y el `data-count`. En HTML simple, esto es suficiente:

```ts
const source = document.querySelector<HTMLElement>('[data-counter]')!;
source.querySelector('button')!.addEventListener('click', () => {
  const count = Number(source.dataset.count ?? 0) + 1;
  source.dataset.count = String(count);
  source.querySelector('[data-count-label]')!.textContent = `Count: ${count}`;
});
```

El shell observa los cambios en el DOM y envía los nuevos atributos al contenido nativo. El estado renderizado en atributos DOM o en texto se observa automáticamente. Para las propiedades o estados externos que el lector lee y que no mutan el DOM, llame a `shell.markForCheck()` después de cambiarlas.

## 2a. Registrar una vista SwiftUI en iOS

En proyectos CocoaPods, primero complete la configuración de [Engine Podfile](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup#4-build-sync-and-run). SwiftPM resuelve Engine automáticamente.

Ejecute `npx cap sync ios` después de instalar el plugin, luego agregue un archivo Swift al destino de la aplicación en Xcode. Importe `NativeUIPlugin`, el módulo proporcionado por `@webview-native-ui/capacitor-plugin`. Mantenga su integración existente con SPM o CocoaPods.

```swift
import SwiftUI
import NativeUIPlugin

struct CounterProps: Decodable {
    let count: Int
}

struct CounterView: View {
    let props: CounterProps
    let actions: NativeUIActions
    @State private var error: String?

    var body: some View {
        HStack {
            Text("Count: \(props.count)")
            Button("Increment") {
                Task { @MainActor in
                    do {
                        try await actions.activate("increment")
                        error = nil
                    } catch {
                        self.error = "Action unavailable"
                    }
                }
            }
            .disabled(!actions.isAvailable("increment"))
            if let error { Text(error) }
        }
    }
}

@MainActor func registerAppNativeUI() throws {
    try NativeUI.register("app.counter") {
        (props: CounterProps, actions: NativeUIActions) in
        CounterView(props: props, actions: actions)
    }
}
```

Llame a `registerAppNativeUI()` una vez desde `application(_:didFinishLaunchingWithOptions:)`, antes de que JavaScript active el shell. Gestione un error de registro allí; los nombres duplicados o vacíos serán rechazados. La fuente de Swift se compila en la aplicación, por lo que agregar o cambiar una vista requiere una reinstalación de iOS. El registro es una configuración sincrónica, no una comandación de bridge nativo.

## 2b. Registrar contenido de Compose en Android

Android solo admite **extensión de elementos**. Los controles estándar de Ionic y HTML permanecen en la web, incluyendo los botones marcados de forma explícita. Las barras nativas de Vertical Bars y el `tab-accessory` son características de iOS; Android puede combinar un marco web con extensión de elementos. El mismo lector de DOM, propiedades, objetivos de acción y `markForCheck()` funcionan en ambas plataformas.

Ejecute `npx cap sync android`, luego agregue el compilador Compose al archivo de compilación raíz. Capacitor 9 utiliza AGP 9.4.1 con Kotlin 2.2.10 integrado.

```groovy
classpath "org.jetbrains.kotlin:compose-compiler-gradle-plugin:2.2.10"
```

En `app/build.gradle`, aplicar `org.jetbrains.kotlin.plugin.compose` y activar `android { buildFeatures { compose = true } }`. Native UI expone Compose UI y Foundation. Agregar Material si su extensión lo utiliza.

```kotlin
import android.app.Application
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp
import dev.rdlabo.capacitor.nativeui.NativeUI
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch

class App : Application() {
    override fun onCreate() {
        super.onCreate()
        NativeUI.register(
            name = "app.counter",
            decode = { json -> json.getInt("count") },
        ) { count, actions, context ->
            val scope = rememberCoroutineScope()
            var error by remember { mutableStateOf<String?>(null) }
            val enabled = actions.isAvailable("increment")
            val foreground = if (context.dark) Color.White else Color.Black
            val background = if (context.dark) Color(0xFF202020) else Color.White
            val textStyle = TextStyle(color = foreground)
            Column(Modifier.fillMaxSize().background(background).padding(8.dp)) {
                BasicText("Count: $count", style = textStyle)
                Box(
                    Modifier.fillMaxWidth().heightIn(min = 48.dp)
                        .alpha(if (enabled) 1f else 0.5f)
                        .clickable(enabled = enabled, role = Role.Button, onClickLabel = "Increment count") {
                            scope.launch {
                                try {
                                    actions.activate("increment")
                                    error = null
                                } catch (cancelled: CancellationException) {
                                    throw cancelled
                                } catch (unavailable: IllegalStateException) {
                                    error = "Action unavailable. Try again."
                                }
                            }
                        },
                    contentAlignment = Alignment.Center,
                ) { BasicText("Increment", style = textStyle) }
                BasicText(
                    error ?: "",
                    modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    style = textStyle,
                )
            }
        }
    }
}
```

El tamaño y la posición del host Compose se determinan a partir del rectángulo del DOM de origen. `context.sourceFrame` contiene píxeles CSS; `sourceFrameInDp` contiene el valor en dp de Compose, con `dpPerCSSPixel` como factor de conversión. `sourceID` y `viewportWidth` describen la fuente y la ventana de visualización actuales. `rtl` también se aplica a través de `LocalLayoutDirection`; utilice `dark` para seleccionar el tema de Compose de su aplicación. No aplique nuevamente los valores `x` y `y` de la fuente dentro de su contenido.

La función `decode` se ejecuta antes de aceptar la proyección. Si esta función genera un error, esa fuente permanece en la web. Los nombres de registro vacíos o duplicados son rechazados. El contenido de Compose define su propio estilo y su accesibilidad. Reconstruye la aplicación Android después de cambiar el código Kotlin.

## 3. Habilitar con definiciones locales

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
import { counter } from './native-ui/counter';

const shell = await enableNativeUI({ ionic: { auto: false }, extensions: [counter] });
```

Este ejemplo habilita sus extensiones sin proyectar automáticamente los controles de Ionic. Las fuentes explícitas de `data-native-ui` permanecen activadas. Para proyectar también controles estándar de Ionic en iOS, omita `ionic: { auto: false }`. Los controles estándar de Android permanecen renderizados en web, sin importar la opción.

Sustituye tu llamada de inicio existente por la anterior; no inicies un segundo shell. Conéctala a tu framework utilizando [ejemplos de ciclo de vida de la raíz de la aplicación](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup#place-startup-in-your-frameworks-app-root), incluyendo estas opciones en la llamada de inicio compartida.

Mantenga los objetos de extensión estables en las llamadas de activación repetidas. Al cambiar las extensiones mientras se ejecuta, es necesario utilizar `await shell.destroy()` primero. Los nombres de las extensiones deben ser únicos dentro de una activación. No registre selectores que ocurran en la misma fuente. Una extensión posee su propio subárbol de fuentes, por lo que los controles integrados dentro de ella no se proyectan por separado.

## 4. Construir y probar la extensión

Construye tus activos web, luego sincroniza y reconstruye la plataforma que configuraste:

- **Android:** ejecute `npx cap sync android`, luego compile y lance la aplicación desde Android Studio. El contador debería mostrarse con Compose.
- **iOS:** ejecute `npx cap sync ios`, luego compile y lance la aplicación desde Xcode. En iOS 26 y posteriores, el contador debería mostrarse con SwiftUI.

Toca Incremento: el controlador web original debería actualizar `data-count`, y el conteo nativo debería seguir el mismo orden. En un navegador, el contador web original aún debería funcionar.

Por razones de fallback específicas para la fuente, active temporalmente [`debug: true`](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#understand-why-a-source-stays-on-the-web). Si la fuente sigue en la Web, asegúrese de que el registro se ejecuta antes de que JavaScript active el shell y de que los nombres y propiedades coincidan en ambos lados. En Android, verifique que su subclase `Application` esté declarada en el manifiesto; en iOS, verifique que el archivo Swift pertenezca al destino de la aplicación.

## Referencia de la extensión

- <a id="reader-contract"></a>[Contrato con el lector](/capacitor-native-ui/docs/native-ui-extension-reference#reader-contract)
- <a id="native-scroll-tracking-on-ios-(experimental)"></a><a id="native-scroll-tracking-on-ios-experimental"></a>[Seguimiento nativo del desplazamiento en iOS (experimental)](/capacitor-native-ui/docs/native-ui-extension-reference#native-scroll-tracking-on-ios-experimental)
- <a id="content-and-placement-are-independent"></a>[El contenido y su ubicación son independientes.](/capacitor-native-ui/docs/native-ui-extension-reference#content-and-placement-are-independent)
- <a id="tab-accessory-requirements"></a>[Pestaña: Requisitos de accesorios](/capacitor-native-ui/docs/native-ui-extension-reference#tab-accessory-requirements)
- <a id="read-source-geometry-and-presentation-state"></a>[Lea la geometría del código fuente y el estado de la presentación.](/capacitor-native-ui/docs/native-ui-extension-reference#read-source-geometry-and-presentation-state)
- <a id="use-the-shared-projection-capabilities"></a>[Uso de las capacidades de proyección compartidas](/capacitor-native-ui/docs/native-ui-extension-reference#use-the-shared-projection-capabilities)
- <a id="schedule-a-source-check"></a>[Programar una verificación de fuentes](/capacitor-native-ui/docs/native-ui-extension-reference#schedule-a-source-check)
- <a id="reuse-native-artwork-and-color-conversion"></a>[Reutilizar ilustraciones nativas y conversiones de colores](/capacitor-native-ui/docs/native-ui-extension-reference#reuse-native-artwork-and-color-conversion)
- <a id="lifecycle-and-action-completion"></a>[Ciclo de vida y finalización de la acción](/capacitor-native-ui/docs/native-ui-extension-reference#lifecycle-and-action-completion)
- <a id="action-completion"></a>[Finalización de acciones](/capacitor-native-ui/docs/native-ui-extension-reference#action-completion)
- <a id="example%3A-mini-player"></a><a id="example-mini-player"></a>[Ejemplo: mini-player](/capacitor-native-ui/docs/native-ui-extension-reference#example-mini-player)
