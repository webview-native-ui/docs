---
title: 'Crear tu propia interfaz nativa'
sourceRevision: '9bb37a3180512fa416304108f172d36acc48acdc8ef025e58795ce0a59938a0b'
---

# Crear tu propia interfaz nativa

La configuración inicial ya activa los controles integrados. En este ejemplo experimental y opcional crearás un contador con SwiftUI en iOS o Compose en Android. El valor y la acción de incrementarlo siguen en la aplicación web.

Estos cambios parten de la configuración de la aplicación [completa](/standard-setup), ya que el gancho de verificación temporal ya ha sido eliminado.

Para [Interfaz de usuario nativo con un tema existente](/projects/capacitor-native-ui/docs/ionic-vertical-bars), [HTML sin Ionic](/projects/capacitor-native-ui/docs/framework-independent), o [Cordova](/projects/cordova-native-ui/docs/readme), utilice esa integración en lugar de esta. [Elija otro ajuste](/#choose-setup) antes de cambiar la aplicación.

## 1. Primero, asegúrese de que el contador web funcione correctamente.

Comienza desde la configuración completada y una página que ya tiene una ruta definida. El ejemplo llama a esa página existente, Counter; no fue creada durante la configuración. Aplica solo las diferencias de tu framework a la página existente, manteniendo su nombre de archivo real, nombre de componente y ruta. No se necesita una nueva página, ruta ni función de callback de render. El encabezado y el contenido existentes permanecen intactos. Count pertenece al estado del framework, lo que actualiza tanto el etiquetado como el atributo data-count a través de la asociación con el botón existente. Abre esa misma ruta en el navegador y presiona Increment dos veces. Este paso está completo cuando tanto el etiquetado como data-count muestran 2. El paso 2 hace que este mismo elemento de origen esté disponible para una presentación nativa.

### Angular / Ionic 9

<!-- prettier-ignore -->
```diff:src/app/counter.page.ts
@@
- import { Component } from '@angular/core';
+ import { Component, signal } from '@angular/core';
 import { IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/angular';

 @Component({
@@
   imports: [IonHeader, IonToolbar, IonTitle, IonContent],
   template: `
     <ion-header><ion-toolbar><ion-title>Counter</ion-title></ion-toolbar></ion-header>
-     <ion-content><p>Counter details</p></ion-content>
+     <ion-content>
+       <p>Counter details</p>
+       <div data-counter [attr.data-count]="count()" style="width: 280px; min-height: 128px">
+         <p data-count-label>Count: {{ count() }}</p>
+         <button type="button" (click)="increment()">Increment</button>
+       </div>
+     </ion-content>
   `,
 })
- export class CounterPage {}
+ export class CounterPage {
+   readonly count = signal(0);
+   increment(): void {
+     this.count.update((value) => value + 1);
+   }
+ }
```

### React

<!-- prettier-ignore -->
```diff:src/Counter.tsx
@@
+ import { useState } from 'react';
 import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/react';

 export default function Counter() {
+   const [count, setCount] = useState(0);
+   function increment(): void {
+     setCount((value) => value + 1);
+   }
+ 
   return (
     <IonPage>
       <IonHeader><IonToolbar><IonTitle>Counter</IonTitle></IonToolbar></IonHeader>
-       <IonContent><p>Counter details</p></IonContent>
+       <IonContent>
+         <p>Counter details</p>
+         <div data-counter data-count={count} style={{ width: 280, minHeight: 128 }}>
+           <p data-count-label>Count: {count}</p>
+           <button type="button" onClick={increment}>Increment</button>
+         </div>
+       </IonContent>
     </IonPage>
   );
 }
```

### Vue

<!-- prettier-ignore -->
```diff:src/Counter.vue
@@
 <script setup lang="ts">
+ import { ref } from 'vue';
 import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/vue';
+ 
+ const count = ref(0);
+ function increment(): void {
+   count.value++;
+ }
 </script>

 <template>
   <ion-page>
     <ion-header><ion-toolbar><ion-title>Counter</ion-title></ion-toolbar></ion-header>
-     <ion-content><p>Counter details</p></ion-content>
+     <ion-content>
+       <p>Counter details</p>
+       <div data-counter :data-count="count" style="width: 280px; min-height: 128px">
+         <p data-count-label>Count: {{ count }}</p>
+         <button type="button" @click="increment">Increment</button>
+       </div>
+     </ion-content>
   </ion-page>
 </template>
```

## 2. Definir el lector de DOM compartido

El contador web funciona. Crea este nuevo archivo de lector; todas las líneas son adiciones. El nombre de su archivo app.counter debe coincidir con el registro nativo. Al final, se pueden leer los props y el botón web existente, pero aún no se ha registrado ninguna implementación nativa.

<!-- prettier-ignore -->
```diff:src/native-ui/counter.ts
+ import { defineNativeUI } from '@webview-native-ui/capacitor-plugin';
+ 
+ export const counter = defineNativeUI({
+   name: 'app.counter',
+   selector: '[data-counter]',
+   read(element) {
+     return {
+       props: { count: Number(element.getAttribute('data-count') ?? 0) },
+       actions: { increment: element.querySelector<HTMLButtonElement>('button') },
+     };
+   },
+ });
```

## 3a. Registrar SwiftUI en iOS

Elija esta rama solo para iOS. Desde la carpeta de la aplicación, ejecute npx cap sync ios, luego agregue el nuevo archivo CounterView.swift al destino de la aplicación en Xcode 26+ para iOS 26+. Aplique la diferencia de AppDelegate dentro de su método de inicio existente antes de que comience JavaScript; mantenga el método de retorno existente y la configuración de Capacitor. La implementación nativa está registrada en el momento del inicio, pero JavaScript todavía necesita el paso 4.

<!-- prettier-ignore -->
```diff:ios/App/App/CounterView.swift
+ import SwiftUI
+ import NativeUIPlugin
+ 
+ struct CounterProps: Decodable {
+     let count: Int
+ }
+ 
+ struct CounterView: View {
+     let props: CounterProps
+     let actions: NativeUIActions
+     @State private var error: String?
+ 
+     var body: some View {
+         HStack {
+             Text("Count: \(props.count)")
+             Button("Increment") {
+                 Task { @MainActor in
+                     do {
+                         try await actions.activate("increment")
+                         error = nil
+                     } catch {
+                         self.error = "Action unavailable"
+                     }
+                 }
+             }
+             .disabled(!actions.isAvailable("increment"))
+             if let error { Text(error) }
+         }
+     }
+ }
+ 
+ @MainActor func registerAppNativeUI() throws {
+     try NativeUI.register("app.counter") {
+         (props: CounterProps, actions: NativeUIActions) in
+         CounterView(props: props, actions: actions)
+     }
+ }
```

<!-- prettier-ignore -->
```diff:ios/App/App/AppDelegate.swift
@@
 class AppDelegate: UIResponder, UIApplicationDelegate {
     var window: UIWindow?
     func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
+         do {
+             try registerAppNativeUI()
+         } catch {
+             print("Native UI registration failed: \(error)")
+         }
         return true
     }
 }
```

## 3b. Registrar Compose en Android

Elija esta rama solo para Android API 26 o superior. Después de ejecutar npx cap sync android en el directorio de la aplicación, aplique las diferencias de archivos de compilación a los archivos Gradle existentes. Si una clase Application ya está registrada, aplique la edición predeterminada de App.kt a esa clase y mantenga su código onCreate. Solo si no existe tal clase, utilice la nueva alternativa Application y su diferencia de manifiesto; no aplique ambas alternativas. Reemplace com.example.app con el paquete existente. Al final, Compose y el registro están configurados, pero el JavaScript todavía necesita el paso 4.

Después de sincronizar Android, agregue el compilador Compose al archivo de compilación raíz. Capacitor 9 utiliza AGP 9.4.1 con Kotlin 2.2.10 integrado.

<!-- prettier-ignore -->
```diff:android/build.gradle
@@
   dependencies {
     classpath 'com.android.tools.build:gradle:9.4.1'
+     classpath 'org.jetbrains.kotlin:compose-compiler-gradle-plugin:2.2.10'
   }
 }
```

<!-- prettier-ignore -->
```diff:android/app/build.gradle
@@
 apply plugin: 'com.android.application'
+ apply plugin: 'org.jetbrains.kotlin.plugin.compose'

 android {
     namespace 'com.example.app'
+     buildFeatures {
+         compose = true
+     }
     defaultConfig { applicationId 'com.example.app' }
 }
```

<!-- prettier-ignore -->
```diff:android/app/src/main/java/com/example/app/App.kt
@@
 package com.example.app

 import android.app.Application
+ import androidx.compose.foundation.background
+ import androidx.compose.foundation.clickable
+ import androidx.compose.foundation.layout.*
+ import androidx.compose.foundation.text.BasicText
+ import androidx.compose.runtime.*
+ import androidx.compose.ui.Alignment
+ import androidx.compose.ui.Modifier
+ import androidx.compose.ui.draw.alpha
+ import androidx.compose.ui.graphics.Color
+ import androidx.compose.ui.semantics.*
+ import androidx.compose.ui.text.TextStyle
+ import androidx.compose.ui.unit.dp
+ import dev.rdlabo.capacitor.nativeui.NativeUI
+ import kotlinx.coroutines.CancellationException
+ import kotlinx.coroutines.launch

 class App : Application() {
     override fun onCreate() {
         super.onCreate()
+         NativeUI.register(
+             name = "app.counter",
+             decode = { json -> json.getInt("count") },
+         ) { count, actions, context ->
+             val scope = rememberCoroutineScope()
+             var error by remember { mutableStateOf<String?>(null) }
+             val enabled = actions.isAvailable("increment")
+             val foreground = if (context.dark) Color.White else Color.Black
+             val background = if (context.dark) Color(0xFF202020) else Color.White
+             val textStyle = TextStyle(color = foreground)
+             Column(Modifier.fillMaxSize().background(background).padding(8.dp)) {
+                 BasicText("Count: $count", style = textStyle)
+                 Box(
+                     Modifier.fillMaxWidth().heightIn(min = 48.dp)
+                         .alpha(if (enabled) 1f else 0.5f)
+                         .clickable(enabled = enabled, role = Role.Button, onClickLabel = "Increment count") {
+                             scope.launch {
+                                 try {
+                                     actions.activate("increment")
+                                     error = null
+                                 } catch (cancelled: CancellationException) {
+                                     throw cancelled
+                                 } catch (unavailable: IllegalStateException) {
+                                     error = "Action unavailable. Try again."
+                                 }
+                             }
+                         },
+                     contentAlignment = Alignment.Center,
+                 ) { BasicText("Increment", style = textStyle) }
+                 BasicText(
+                     error ?: "",
+                     modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
+                     style = textStyle,
+                 )
+             }
+         }
     }
 }
```

<!-- prettier-ignore -->
```diff:android/app/src/main/java/com/example/app/App.kt (new Application)
+ package com.example.app
+ 
+ import android.app.Application
+ import androidx.compose.foundation.background
+ import androidx.compose.foundation.clickable
+ import androidx.compose.foundation.layout.*
+ import androidx.compose.foundation.text.BasicText
+ import androidx.compose.runtime.*
+ import androidx.compose.ui.Alignment
+ import androidx.compose.ui.Modifier
+ import androidx.compose.ui.draw.alpha
+ import androidx.compose.ui.graphics.Color
+ import androidx.compose.ui.semantics.*
+ import androidx.compose.ui.text.TextStyle
+ import androidx.compose.ui.unit.dp
+ import dev.rdlabo.capacitor.nativeui.NativeUI
+ import kotlinx.coroutines.CancellationException
+ import kotlinx.coroutines.launch
+ 
+ class App : Application() {
+     override fun onCreate() {
+         super.onCreate()
+         NativeUI.register(
+             name = "app.counter",
+             decode = { json -> json.getInt("count") },
+         ) { count, actions, context ->
+             val scope = rememberCoroutineScope()
+             var error by remember { mutableStateOf<String?>(null) }
+             val enabled = actions.isAvailable("increment")
+             val foreground = if (context.dark) Color.White else Color.Black
+             val background = if (context.dark) Color(0xFF202020) else Color.White
+             val textStyle = TextStyle(color = foreground)
+             Column(Modifier.fillMaxSize().background(background).padding(8.dp)) {
+                 BasicText("Count: $count", style = textStyle)
+                 Box(
+                     Modifier.fillMaxWidth().heightIn(min = 48.dp)
+                         .alpha(if (enabled) 1f else 0.5f)
+                         .clickable(enabled = enabled, role = Role.Button, onClickLabel = "Increment count") {
+                             scope.launch {
+                                 try {
+                                     actions.activate("increment")
+                                     error = null
+                                 } catch (cancelled: CancellationException) {
+                                     throw cancelled
+                                 } catch (unavailable: IllegalStateException) {
+                                     error = "Action unavailable. Try again."
+                                 }
+                             }
+                         },
+                     contentAlignment = Alignment.Center,
+                 ) { BasicText("Increment", style = textStyle) }
+                 BasicText(
+                     error ?: "",
+                     modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
+                     style = textStyle,
+                 )
+             }
+         }
+     }
+ }
```

<!-- prettier-ignore -->
```diff:android/app/src/main/AndroidManifest.xml (new Application)
@@
 <manifest xmlns:android="http://schemas.android.com/apk/res/android">
-     <application android:label="My app">
+     <application android:label="My app" android:name=".App">
         <activity android:name=".MainActivity" />
     </application>
 </manifest>
```

## 4. Agregue la definición al comando de inicio existente.

La implementación nativa seleccionada está registrada. Aplique únicamente esta diferencia local al programa existente: agregue la importación del contador, habilite el mismo entorno de ejecución en los hosts nativos y apruebe la extensión. No reemplace el módulo. Deje todo el estado de apariencia, el proveedor de color y los obtenedores/establecedores de preferencias sin cambiar, para que esto pueda aplicarse antes o después de la tarea de apariencia. La suscripción de diseño iOS existente se mantiene. El contador ahora está conectado en la fuente; todavía necesita la reconstrucción nativa.

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
 import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';
+ import { counter } from './native-ui/counter';
@@
     listen: addDynamicColorListener,
   });

+   if (Capacitor.getPlatform() !== 'web') {
+     await enableNativeUI({ extensions: [counter] });
+   }
+ 
   if (Capacitor.getPlatform() === 'ios') {
@@
-     await enableNativeUI();
```

## 5. Reconstruir y verificar el estado y el recurso alternativo

Desde el directorio de la aplicación, construya los activos web, sincronice y luego reconstruya el proyecto nativo seleccionado en Xcode o Android Studio. Una recarga web por sí sola no puede instalar los cambios en Swift o Kotlin. Presione “Incremental” dos veces: el texto nativo y los datos web deben alcanzar 2. Desactive el botón de fuente y verifique que la activación nativa no esté disponible. El navegador debe mantener su contador web. Esta tarea está completada cuando el host seleccionado y el comportamiento web coinciden; no se requiere ningún código de diagnóstico de otra tarea.

```sh
npm run build
npx cap sync
```

Después de sincronizar, reconstruye el destino nativo seleccionado en Xcode o Android Studio y reinicia la aplicación. El contador se basa en el estado de la página, por lo que una aplicación nueva comienza con 0. Abre la misma ruta Counter y presiona “Increment” dos veces: tanto la etiqueta nativa como los datos de “data-count” del elemento Web deben ser 2.

Cuando esa página esté visible, ejecute esto en la consola del inspector WebView. La acción nativa “Incrementar” debe dejar de estar disponible y el número debe permanecer en 2.

```js
document.querySelector('[data-counter] button').disabled = true;
```

Luego, restaure el botón “Fuente” en la misma consola. Debe volver a ser utilizable. Deje la función con el botón “Fuente” activado; estas operaciones en la consola no añaden código permanente a la aplicación.

```js
document.querySelector('[data-counter] button').disabled = false;
```

Para otros propósitos, ubicaciones y seguimiento nativo del desplazamiento, utilice la [referencia de extensiones](/projects/capacitor-native-ui/docs/native-ui-extensions).
