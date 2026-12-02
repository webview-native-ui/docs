---
title: "集成 Cordova 插件"
sourceRevision: "563b7b0ef1837a9870341245f95ac84419d806460e2f3dbc3c038987a241a363"
---

# 集成 Cordova 插件

让 Cordova 插件的原生组件与 Web 布局、导航和覆盖层共存 [相同的展示模型](../concepts.md) 成为 Capacitor.

相同的 npm 包、 Swift 库以及 Android AAR 支持，适用于 Capacitor 和 Cordova。Engine 是插件维护者使用的库，而不是单独注册的一个 Cordova 插件。Cordova 应用程序不需要 `@capacitor/core` 或 Capacitor 原生 SDK。

消费插件仍然拥有其原生视图和相应的DOM，包括放置位置、大小以及堆叠顺序。需要提供现有的选择器，如`native-ad`或`#player`。DOM可能在初始化后添加。图像准备、滚动处理、覆盖层以及恢复功能都使用共同的Engine实现。

请参阅[原生初始化](initialization.md)了解所需的输入和所有权信息。以下平台示例添加了与 Cordova 相关的功能。
启动、通知转发和卸载。将`runtime`设置为Cordova。
尽管在构造函数中是可选的。

对于在 feed 中显示原生广告的 Cordova 插件，应用程序
已经拥有 DOM 插槽，而插件拥有 SDK 交互功能。这条路径将两者连接起来。
将该插槽分配给投影功能，无需添加 Capacitor 依赖项，也无需替换原有功能。
SDK的点击处理；对于已加载的内容，仍然需要允许捕获。

## 需求

该集成已通过 cordova-ios 8.1.1 和 cordova-android 15.1.0 进行验证，使用的是标准 WebViews。Engine 本身需要 iOS 15 及以上版本以及 Android API 23 及以上版本；Cordova 主机或 SDK 可能需要更高的最低版本。复合式 Android 捕获功能需要 API 26 及以上版本。

## 选择网络目标

在层中提供一个布局化的容器，例如`native-ad`或`#player`。
预计的外观应该是实时的。它可以在注册后插入，但是
在投影开始时必须存在。原生视图的矩形无法识别
它在 DOM 堆叠树中的预期位置。请检查。
在选择选择器之前，请查看[容器支持表](../reference/containers.md)。
对于Ionic应用程序，只需添加一次[覆盖支持](../configuration/ionic-overlays.md)；其他
框架通过通知来报告自己的过渡生命周期。

## 依赖项

请将以下依赖项中的`<engine-version>`替换为已发布的版本
请阅读该版本标签的相关文档，确保示例内容与其 APIs 版本一致。

Web 包和原生库应使用相同的 Engine 版本。固定匹配的版本，并保留依赖锁定文件，以确保可复现的构建结果。

```sh
npm install --save-exact '@webview-native-ui/engine@<engine-version>'
```

同时，在消费插件中声明原生依赖。仅通过 npm 安装并不能链接到这些原生库。

对于 Swift Package Manager：

```swift
.package(url: "https://github.com/webview-native-ui/engine.git", exact: "<engine-version>")
// In the plugin target's dependencies:
.product(name: "WebViewNativeUIEngine", package: "engine")
```

对于插件的 Android Gradle 配置：

```groovy
dependencies {
    implementation 'io.github.webview-native-ui:engine:<engine-version>'
}
```

在消费构建的依赖仓库中保留`google()`和`mavenCentral()`。

## iOS

在 Cordova SwiftPM 插件中，需要将 Cordova 和 Engine 都声明为插件目标的依赖项；这两个框架都不会成为 Engine 目标的依赖项。保持插件原有的 SwiftPM 产品和源文件声明。

在 `plugin.xml` 的 iOS 平台部分，如果插件渲染器应在首次应用程序调用之前出现，请注册该插件以使其在启动时显示：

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

请将这些条目合并到现有平台部分中，而不是添加重复的部分。[集成插件](https://github.com/webview-native-ui/engine/tree/v1.0.11/tests/cordova/plugin)包含了完整的plugin.xml、SwiftPM和Gradle配置。

这些示例是对现有渲染器进行扩展：`nativeView` 是其附加的、定位的视图，而不是由 Engine 创建的视图。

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

如果 iOS 渲染器在之后加载，请在其视图附加后创建注册，并在替换渲染器之前销毁旧的注册。

通过 `projection?.receive("shown")`、`receive("hidden")` 或 `receive("contentChanged")` 来转发插件现有的展示/内容通知。可以将此功能与现有的回调/事件传递方式结合使用，或者放在插件的共享通知方法中。`receive` 仅更新 Engine 会话：它不会触发第二个应用程序回调。在 JS 启动之前发出的匹配通知会被保留用于初始连接。

Cordova与iOS内置的`WkWebView.convertFilePath`功能可用于处理准备好的PNGs数据。引擎会内部处理这一流程，无需使用任何文件插件、额外权限，也不需要应用开发者提供的URL转换器。默认允许的来源包括`app://localhost`；如果应用更改了其方案或主机名，则需要使用实际的可信来源。

## Android

Declare the Maven dependency in the existing Cordova plugin Gradle configuration. Also declare `implementation 'androidx.webkit:webkit:1.14.0'` 当使用 `CordovaPluginPathHandler` signature; Cordova's internal WebKit dependency is not exposed on the plugin compile classpath. In the Android platform section of the plugin's `plugin.xml`, merge this registration so initialization runs before the first WebView navigation:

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

使用 `projection?.receive(eventName, data)` at the existing notification point, as on iOS. See the shared [通知合同](../configuration/events.md) for update and destination semantics. Native view creation and placement remain on the UI thread. If the renderer loads asynchronously, keep `install(web)` 在 `pluginInitialize()` 在视图准备后创建注册。在替换旧的注册之前关闭旧的注册 。

`PathHandler`将同源图像请求的委托任务交给Engine处理。它仅会在应用私有缓存存储中提供注册时的PNG文件；与当前路径无关的请求则返回`null`。如果插件已经拥有处理程序，可以将该处理程序与`projection?.handleResource(path) ?: existingHandler.handle(path)`结合使用。对于多个注册，将委托任务交给相应的所有者处理。请保持处理程序的安装，以适用于整个WebView生命周期。无需更换WebViewClient或获取存储权限。

默认情况下，支持 Cordova 的 `https://localhost` 和 `http://localhost`。如果主机名发生变化，请为 `install` 和每个注册操作传递相同的显式来源设置。此集成不支持通配符来源和 `file://` 应用来源。

## 有效期和验证

请保留 WebView 的注册信息，直至其生命周期结束。在文档重新加载后，引擎会重新连接并清除旧文档的图像状态。如果插件在 `onReset` 方法中破坏了其原生 UI，请更新其视图提供者并触发相应的事件；不要让注册信息指向已被破坏的视图。当插件/WebView 被销毁时，请释放注册信息。

Cordova集成需要标准的Cordova WebView资源处理程序。在Capacitor应用中运行Cordova插件并不受此集成的支持；主机必须使用Capacitor集成。有关选择器、布局和捕获规则，请参阅共享的[DOM和原生界面要求](../reference/projection.md#dom-and-native-surface-requirements)。[Ionic覆盖层支持](../configuration/ionic-overlays.md)仍然是可选的；普通的Cordova应用无需启用它。

该集成测试工具使用了 Cordova、CLI 13、cordova-ios 8.1.1 以及 cordova-android 15.1.0，并采用标准的 WebViews 接口。该工具会检查文档重新加载过程中的实际 PNG 切换、原生恢复功能以及隐藏状态的保持情况，而不仅仅是 JS 桥接层的模拟行为。较旧的 Cordova 版本以及自定义的 WebView 引擎则需要进行单独的验证。

使用已经启动的模拟器/仿真器进行实际消费者测试：

```sh
npm run test:cordova -- ios SIMULATOR_UDID
npm run test:cordova -- android emulator-5554
```

该脚本会创建一个一次性应用程序，使用本地的 SwiftPM/Maven 引擎工件，并将应用程序的结果记录到打印的临时目录中。该应用程序不会发布到 npm 或 Maven。Android 需要 JDK 21 及以上版本、SDK 36 以及 `ANDROID_HOME` 环境变量；iOS 则需要 Xcode。

## 接下来：选择可选行为

使用[配置指南](../configuration/README.md)进行通知路由设置，
值反射、捕获时机和回退策略。这些共享设置是
无需额外进行平台设置。对于已经对控件进行了批处理的渲染器，请参阅
[高级 API](../advanced/README.md)。
