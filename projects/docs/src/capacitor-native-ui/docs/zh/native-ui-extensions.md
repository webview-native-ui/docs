---
title: "应用内 Native UI 扩展（实验性）"
sourceRevision: "246af58998f592bee0272edf1947c99830c6318773a8a7b55f2897914351adf3"
headingAliases:
  "2b.-%E5%9C%A8-android-%E4%B8%8A%E6%B3%A8%E5%86%8C%E5%90%88%E6%88%90%E5%86%85%E5%AE%B9": "2b.-%E5%9C%A8-android-%E4%B8%8A%E6%B3%A8%E5%86%8C-compose-%E5%86%85%E5%AE%B9"
---

> **实验性版本：** 扩展API、原生注册接口以及行为可能在未来的版本中发生变化。这适用于SwiftUI和Kotlin/Compose扩展，包括`element`和`tab-accessory`的布局方式。

扩展可将现有 Web 界面投影为 iOS 上的 SwiftUI 视图或 Android 上的 Jetpack Compose 内容。两端的定义都放在应用中，无需额外的 npm 包、独立库或 Capacitor 插件。Web 元素仍是状态来源，并在原生视图不可用时提供界面。

扩展模块使用与内置控件相同的[投影模型](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works)。定义要暴露的DOM数据和操作，然后提供它们的原生呈现方式。

## 开始之前

从现有的 Capacitor 9 应用程序开始，如果您还没有安装该插件，请先安装它。

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

选择您想要支持的原生平台：

- **Android:** 请使用您的Capacitor Android项目，并选择支持API 26或更高版本的设备或模拟器。按照步骤1，然后执行[Kotlin/Compose注册](#2b-register-compose-content-on-android)，以及步骤3至4。无需使用iOS项目、Xcode、Ionic或主题包。
- **iOS:** 请使用您的 Capacitor iOS 项目、Xcode 26 及以上版本，以及 iOS 26 及以上版本的设备或模拟器。按照步骤 1 [SwiftUI 注册](#2a-register-a-swiftui-view-on-ios)，以及步骤 3–4 进行操作。若需使用标准控件，请参考 [Ionic 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup) 或 [HTML 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)。
- **两者：** 共享第一步中的DOM读取器，并在每个平台上注册相同名称的本地内容。

下面的 TypeScript 示例使用 Ionic 入口。未使用 Ionic 时，请从 `@webview-native-ui/capacitor-plugin/core` 导入 `defineNativeUI` 和 `enableNativeUI`。

## 1. 定义DOM读取器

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

例如，可以使用这个网页来源。其预留的空间还可以容纳原生内容以及操作错误信息。

```html
<div data-counter data-count="0" style="width: 280px; min-height: 128px">
  <p data-count-label>Count: 0</p>
  <button type="button">Increment</button>
</div>
```

请保持你的框架的点击事件处理器能够更新计数和`data-count`。在纯HTML中，这样做就足够了：

```ts
const source = document.querySelector<HTMLElement>('[data-counter]')!;
source.querySelector('button')!.addEventListener('click', () => {
  const count = Number(source.dataset.count ?? 0) + 1;
  source.dataset.count = String(count);
  source.querySelector('[data-count-label]')!.textContent = `Count: ${count}`;
});
```

shell会观察DOM的变化，并将新的属性值发送给原生内容。被渲染到DOM属性或文本中的状态会自动被识别。对于那些不会改变DOM的只读属性或外部状态，在修改后调用`shell.markForCheck()`。

## 2a. 在 iOS 上注册 SwiftUI 视图

对于 CocoaPods 项目，请先完成 [Engine Podfile 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup#4-build-sync-and-run)。SwiftPM 会自动解析 Engine。

运行 `npx cap sync ios` after installing the plugin, then add a Swift file to the application's Xcode target. Import `NativeUIPlugin`, the module supplied by `@webview-native-ui/capacitor-plugin`. Keep your existing SPM or CocoaPods integration.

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

调调 `registerAppNativeUI()` 一次从 `application(_:didFinishLaunchingWithOptions:)`, before JavaScript enables the shell. Handle a registration error there; duplicate or empty names are rejected. Swift source is compiled into the app, so adding or changing a View requires an iOS rebuild. Registration is synchronous setup, not a native bridge command.

## 2b. 在 Android 上注册 Compose 内容

Android仅支持**元素扩展**。标准的Ionic和HTML控件仍保留在Web端，包括明确标记的按钮。Native Vertical Bars和`tab-accessory`是iOS的功能；Android可以将Web侧栏与元素扩展相结合使用。相同的DOM读取器、属性、动作目标以及`markForCheck()`在两种平台上都能正常工作。

运行 `npx cap sync android`，然后将 Compose 编译器添加到根构建文件中。Capacitor 9 使用 AGP 9.4.1 和内置的 Kotlin 2.2.10。

```groovy
classpath "org.jetbrains.kotlin:compose-compiler-gradle-plugin:2.2.10"
```

在 `app/build.gradle` 中，应用 `org.jetbrains.kotlin.plugin.compose` 并启用 `android { buildFeatures { compose = true } }`。Native UI 会暴露 Compose UI 和 Foundation。如果您的扩展使用了 Material，请添加它。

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

shell的尺寸和位置决定了Compose宿主在源DOM矩形中的位置。`context.sourceFrame`包含CSS像素；`sourceFrameInDp`包含Compose的dp值，其中`dpPerCSSPixel`是转换因子。`sourceID`和`viewportWidth`描述了当前的源和视口。`rtl`也是通过`LocalLayoutDirection`来控制的；使用`dark`可以选择应用程序的Compose主题。在内容内部不要再使用`x`和`y`来定位源元素。

`decode` 回调在接收投影数据之前运行。如果它抛出异常，那么该数据将保留在 Web 上。空或重复的注册名称将被拒绝。Compose 内容自行定义样式和无障碍行为。在修改 Kotlin 代码后，需要重新构建 Android 应用。

## 3. 使用本地定义进行启用

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
import { counter } from './native-ui/counter';

const shell = await enableNativeUI({ ionic: { auto: false }, extensions: [counter] });
```

此示例启用您的扩展，但不会自动投射 Ionic 控件。显式的 `data-native-ui` 来源仍被选中。若要在支持的 iOS 上投射标准 Ionic 控件，可省略 `ionic: { auto: false }`。无论如何，Android 标准控件仍会以 Web 渲染方式呈现。

请将现有的启动调用替换为上述示例中的调用；不要启动第二个shell。使用[app-root生命周期示例](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup#place-startup-in-your-frameworks-app-root)将其连接到您的框架中，在共享的启动调用中设置这些选项。

在多次启用调用中保持扩展对象的稳定性。在运行过程中更改扩展时，需要先调用 `await shell.destroy()`。在一个激活期间，扩展名称必须是唯一的。不要为相同的来源注册重叠的选择器。一个扩展拥有其自身的源子树，因此其中的内置控件不会单独绘制。

## 4. 构建并测试扩展功能

构建您的Web资源，然后同步并重新构建您已配置的平台：

- **Android:** 运行 `npx cap sync android`，然后从Android Studio构建并启动应用程序。计数器应能够使用Compose界面显示。
- **iOS:** 运行 `npx cap sync ios`，然后从Xcode中构建并启动应用程序。在iOS 26及以上版本上，计数器应该能够使用SwiftUI呈现。

点击增量：原始的Web处理程序应更新`data-count`字段，并且原生计数也应随之更新。在浏览器中，原始的Web计数器仍然可以正常工作。

出于源特定回退原因，请暂时启用[`debug: true`](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#understand-why-a-source-stays-on-the-web)。如果源仍留在网页上，请确认注册在JavaScript启用外壳之前进行，并且双方的名称和属性一致。在Android上，请检查`Application`子类是否在清单文件中声明；在iOS上，请检查Swift文件是否属于应用目标。

## 扩展参考

- <a id="reader-contract"></a>[阅读器协议](/capacitor-native-ui/docs/native-ui-extension-reference#reader-contract)
- <a id="native-scroll-tracking-on-ios-(experimental)"></a><a id="native-scroll-tracking-on-ios-experimental"></a>[iOS上的原生滚动跟踪（实验性）](/capacitor-native-ui/docs/native-ui-extension-reference#native-scroll-tracking-on-ios-experimental)
- <a id="content-and-placement-are-independent"></a>[内容和位置是独立的。](/capacitor-native-ui/docs/native-ui-extension-reference#content-and-placement-are-independent)
- <a id="tab-accessory-requirements"></a>[标签：配件要求](/capacitor-native-ui/docs/native-ui-extension-reference#tab-accessory-requirements)
- <a id="read-source-geometry-and-presentation-state"></a>[读取源代码几何和展示状态](/capacitor-native-ui/docs/native-ui-extension-reference#read-source-geometry-and-presentation-state)
- <a id="use-the-shared-projection-capabilities"></a>[使用共享投影功能](/capacitor-native-ui/docs/native-ui-extension-reference#use-the-shared-projection-capabilities)
- <a id="schedule-a-source-check"></a>[安排源代码检查](/capacitor-native-ui/docs/native-ui-extension-reference#schedule-a-source-check)
- <a id="reuse-native-artwork-and-color-conversion"></a>[复用原生插画和颜色转换](/capacitor-native-ui/docs/native-ui-extension-reference#reuse-native-artwork-and-color-conversion)
- <a id="lifecycle-and-action-completion"></a>[生命周期与操作完成](/capacitor-native-ui/docs/native-ui-extension-reference#lifecycle-and-action-completion)
- <a id="action-completion"></a>[操作完成](/capacitor-native-ui/docs/native-ui-extension-reference#action-completion)
- <a id="example%3A-mini-player"></a><a id="example-mini-player"></a>[示例：mini-player](/capacitor-native-ui/docs/native-ui-extension-reference#example-mini-player)
