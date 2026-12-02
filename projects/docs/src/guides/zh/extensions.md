---
title: '构建自定义原生界面'
sourceRevision: '9bb37a3180512fa416304108f172d36acc48acdc8ef025e58795ce0a59938a0b'
---

# 构建自定义原生界面

应用完成初始配置后，内置控件就已启用。这个可选的实验示例展示如何在 iOS 上用 SwiftUI、在 Android 上用 Compose 显示自定义计数器。计数值和递增操作仍由 Web 应用管理。

这些差异是从[已完成的应用设置](/standard-setup)开始的，其中的临时验证钩子已经移除。

对于[使用现有主题的原生界面](/projects/capacitor-native-ui/docs/ionic-vertical-bars)、[不使用Ionic的HTML版本](/projects/capacitor-native-ui/docs/framework-independent)，或[Cordova](/projects/cordova-native-ui/docs/readme)，请使用这些集成方案。在更改应用程序之前，请[选择其他设置方案](/#choose-setup)。

## 1. 首先让网页计数器正常工作。

从已完成的设置开始，有一个已经拥有路由的页面。示例中调用了那个现有的页面“Counter”；它不是通过设置创建的。只需将你的框架的差异应用到现有的页面上，保持其实际的文件名、组件名称和路由不变。不需要创建新的页面、路由或渲染回调。现有的标题和内容保持不变。“Count”属于框架状态，通过现有的按钮绑定来更新“Count”标签和data-count属性。在浏览器中打开相同的路由，并点击两次“Increment”按钮。当标签和data-count都显示2时，这一步骤就完成了。第二步使这个相同的源元素可用于原生展示。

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

## 2. 定义共享DOM读取器

Web计数器功能正常。请创建这个新的读取文件；所有行都是新增内容。其app.counter名称必须与原生注册名称匹配。最后，可以读取prop和现有的Web按钮，但还没有注册任何原生实现。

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

## 3a. 在 iOS 上注册 SwiftUI

仅针对 iOS 分支进行选择。从应用程序目录中运行 npx cap sync ios，然后将新的 CounterView.swift 文件添加到 Xcode 26+ 版本的 app 目标中，适用于 iOS 26+ 版本。在 JavaScript 启动之前，在其现有的 launch 方法中应用 AppDelegate 的更改；保留现有的返回语句和 Capacitor 设置。原生实现在启动时已注册，但 JavaScript 仍需执行步骤 4。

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

## 3b. 在 Android 上注册 Compose

仅适用于 Android API 26+ 版本。在应用目录中运行 npx cap sync android 后，将构建文件的差异应用到现有的 Gradle 文件中。如果已经注册了 Application 类，则将该类应用默认的 App.kt 编辑内容，并保留其 onCreate 代码。如果不存在这样的类，则使用新的 Application 替代方案及其清单文件差异；不要同时应用两种替代方案。将 com.example.app 替换为现有的包名。最后，配置好了 Compose 和注册功能，但 JavaScript 仍需进行第 4 步的操作。

在同步了 Android 后，将 Compose 编译器添加到根构建文件中。Capacitor 9 使用 AGP 9.4.1 以及内置的 Kotlin 2.2.10。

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

## 4. 将定义添加到现有的启动项中

选定的原生实现已注册。仅对现有启动项应用此本地差异：添加计数器导入，在原生主机上启用相同的运行时环境，并传递扩展信息。不要替换模块。保持所有外观状态、颜色提供程序和偏好设置获取/设置不变，因此可以在外观任务之前或之后应用此操作。现有的iOS布局订阅保持不变。计数器现在已连接到源代码中；仍需要重新构建原生代码。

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

## 5. 重建并验证状态和备用方案

在应用目录中构建 Web 资源并同步，然后用 Xcode 或 Android Studio 重新构建选定的原生项目。修改 Swift 或 Kotlin 后，需要重新构建原生项目才能生效。点按 Increment 两次，确认原生标签和 Web 元素的 data-count 属性均为 2。禁用 DOM 中的按钮后，确认原生按钮也无法触发。在浏览器中，Web 计数器应仍可使用。所选平台和 Web 的行为一致时，即可完成验证。无需添加其他指南中的诊断代码。

```sh
npm run build
npx cap sync
```

同步后，在 Xcode 或 Android Studio 中重新构建选定的原生目标并重启应用。计数器属于页面状态，重新启动后从 0 开始。打开同一个 Counter 页面，点按 Increment 两次。原生标签和 Web 元素的 data-count 属性都应为 2。

保持页面打开，在 WebView 检查器的控制台中运行以下代码。原生按钮 Increment 应变为不可用，计数应保持为 2。

```js
document.querySelector('[data-counter] button').disabled = true;
```

在同一个控制台中重新启用 DOM 中的按钮，确认可以再次点按。验证结束后让按钮保持启用；这些命令仅用于本次测试。

```js
document.querySelector('[data-counter] button').disabled = false;
```

其他 props、放置选项和原生滚动跟踪的用法见[扩展参考](/projects/capacitor-native-ui/docs/native-ui-extensions)。
