---
title: "集成 Capacitor 插件"
sourceRevision: "22af9a21956bdde1a30e43b3a6a43527972d807ee1dcbd9f23743bb7b2c19fa8"
---

# 集成 Capacitor 插件

让现有的Capacitor插件原生组件与Web布局、导航和覆盖层共存，而无需更改其公共`registerPlugin()`导出函数。该插件保留其原生渲染器和应用程序API；注册过程通过[共享的展示模型](../concepts.md)将每个原生视图连接到其DOM容器。

本指南涵盖了依赖项、注册、通知和清理。请先阅读
最小调用所需的原生初始化[初始化](initialization.md)，所需输入
以及所有权；下面的插件差异增加了事件连接和生命周期处理。请使用[投影参考](../reference/projection.md)来了解具体的合同和平台限制。

对于 Capacitor 的标签栏插件，应用程序应持续调用相同的功能。
显示和选择方法。在原生插件中添加注册信息，然后
将成功的更新转发，以便Web模态框可以覆盖栏位，而无需
每个应用程序都应实现图像切换功能。

## 需求

可选的对等依赖 `@capacitor/core` 支持 Capacitor 8.x 和 9.x。Engine 库需要 iOS 15 及以上版本以及 Android API 23 及以上版本；使用 Capacitor 的版本或 SDK 可能需要更高的最低版本。复合式 Android 捕获功能需要 API 26 及以上版本，以及 [项目参考](../reference/projection.md#dom-and-native-surface-requirements) 中描述的 WebView 功能。

## 选择网络目标

为每个注册项提供一个布局良好的DOM容器，该容器位于其Web投影所属的层。该容器可以在注册之后插入。该插件仍然拥有原生视图放置和大小调整功能；引擎不会为您创建或调整任何视图。

在连接选择器之前，请选择一个[支持的容器](../reference/containers.md)。在集成自定义元素、SDK内容或多重表面之前，请阅读[DOM和原生表面要求](../reference/projection.md#dom-and-native-surface-requirements)。滚动跟踪和图像传递是注册过程中的内部功能。对于Ionic应用程序，可以在应用程序启动时选择性地启用[Ionic覆盖支持](../configuration/ionic-overlays.md)。其他框架会从它们自己的过渡和覆盖生命周期中发出配置好的投影通知。

## 作为插件安装

请将以下依赖项中的`<engine-version>`替换为已发布的版本
请阅读该版本标签的相关文档，确保示例内容与其 APIs 版本一致。

```sh
npm install --save-exact '@webview-native-ui/engine@<engine-version>'
```

npm 归档文件包含 TypeScript 声明、ESM、Swift 源代码以及 podspec。使用插件时，还需要声明原生依赖项；仅使用 npm 依赖项无法链接 Swift 库和 Android AAR。

主要的原生分发方式是 Swift Package Manager。您的插件需要依赖仓库根目录中的库。

```swift
.package(url: "https://github.com/webview-native-ui/engine.git", exact: "<engine-version>")
// In the plugin target's dependencies:
.product(name: "WebViewNativeUIEngine", package: "engine")
```

在 npm、SwiftPM、Gradle 和 CocoaPods 中，使用相同的 Engine 版本，并谨慎进行升级。应用程序应保留其依赖锁定文件，以确保可重现的构建结果。

SwiftPM会解析此仓库的版本标签，例如`v1.0.0`。对于未发布的集成测试，请使用本地检算或明确的测试提交。

`import WebViewNativeUIEngine` 不需要进行 Capacitor 注册。npm 提供的配套工具可以处理 DOM 测量和 Web 图片传输；SwiftPM 则可以在不依赖 npm 提升的情况下独立解决原生依赖问题。

### Android：添加Maven依赖项

在消费插件的`android/build.gradle`文件中，添加与其npm依赖匹配的Engine版本：

```groovy
dependencies {
    implementation 'io.github.webview-native-ui:engine:<engine-version>'
}
```

确保消费构建的依赖仓库中存在`google()`和`mavenCentral()`。对于使用集中式仓库的构建，将它们合并到`android/settings.gradle`中：

```groovy
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
```

如果构建使用的是项目级仓库，请将其添加到现有的`repositories`块中。安装npm包不会添加此Gradle依赖项。请使用可从Central获取POM和AAR版本的依赖项；`PUBLISHING`仅确认接受性，并不保证可下载。

### 通过 npm 实现 CocoaPods 的兼容性

CocoaPods 使用 npm 中提供的 Swift 源代码和 podspec；无需发布 CocoaPods Trunk。插件维护者在插件的 podspec 中声明了匹配的依赖项。

```ruby
s.dependency 'WebViewNativeUIEngine', '<engine-version>'
```

维护者还需要记录这一一次性应用程序设置。将相应的引擎版本作为直接的 npm 依赖项进行安装，然后添加本地 pod。 **在应用程序的目标环境中，位于 `def capacitor_pods` 之外**，Capacitor可以再生：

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

运行 `npx cap sync ios` 并重建。保持直接引擎版本与消耗的插件在升级时的依赖性保持对齐。 `:path` at the installed engine package directory. An npm dependency alone does not register a Pod, and a podspec dependency cannot specify this local path. The engine intentionally has no Capacitor plugin registration or Podfile rewriting hook. SwiftPM consumers do not need this CocoaPods setup.

## 通过原生插件进行注册

保持插件正常的`registerPlugin()`导出和公共方法不变。在创建原生渲染器后，创建并保留一个注册项。引擎会将其Web运行时与Swift/Android库一起提供，在当前文档和未来的文档中启动它，找到现有的备用DOM，并订阅插件的通知。应用程序不需要调用单独的JS初始化器。

[通知合约](../configuration/events.md) 定义了哪些成功的
需要报告的变更以及启动路由的工作方式。

该集成具有三个职责：

1. 消费者在正确的层提供了一个现有的、已布局的Web备用容器。将此投影目标作为必需的`projectionSelector: string`传递；不支持`null`或自动DOM创建模式。
2. 该插件在每个平台上都会注册其原生视图和通知名称。
3. 该插件在更新后发出通知，并在卸载时释放注册信息。

### iOS：将注册功能添加到你的`CAPPlugin`类中

在 `ios/Sources/ExamplePlugin/ExamplePlugin.swift` 中，将注册操作作为属性进行保留，并在 `load()` 方法中初始化它，**在现有的渲染器创建并附加其视图之后**。

在此差异中，`nativeView` 是您的插件已经拥有的 `UIView`；其现有的渲染代码通过注释表示。

使用现有的**`jsName`**，而不是`identifier`：Capacitor在JS插件调用和事件订阅中使用`jsName`。在Engine配置中不要重复插件名称。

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

直接传递 `bridge?.webView`。如果 WebView 不可用，引擎会在同一个 `catch` 中抛出初始化错误；此时无需额外的保护或强制解包。

如果视图是在现有的`initialize` / `show`方法中之后创建的，请将注册操作放在视图创建之后，而不是在`load()`方法中。为该渲染器保留一个注册项，在生命周期内不再创建新的注册项。在替换渲染器时，在注册新的渲染器之前，先销毁旧的注册项。

### Android：将注册功能添加到你的`Plugin`类中。

Make the corresponding changes in `android/src/main/java/<your-package>/ExamplePlugin.kt`. **`pluginHandle.id`** is Capacitor's registered plugin name, derived from `@CapacitorPlugin`; no second name string is needed.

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

On Android, call `NativeUIProjection.install(bridge.webView)` 插件中的插件 `load()`,
在首次导航之前，即使SDK视图稍后加载。包含安装过程
与注册处于相同的错误边界中；如果失败，保留现有的网页
备用方案，导航后不再重试安装。然后注册
分享那个受限于原地的主频道；他们不会安装新的消息。
监听已加载的 WebView。在导航之前安装频道可以避免 WebView 出现原生崩溃。
注册一个异步加载的视图。注册构造函数可以
仅在未浏览过的 WebView 上安装频道；延迟安装会导致失败
出现可处理的错误，而非尝试不安全的注入。所有注册操作...
相同的 WebView 必须使用相同的允许来源。关闭注册会移除
只有该频道的所有者可以访问，因此其他已注册的视图仍然可以正常工作。共享频道
在 WebView 的生命周期内保持安装状态；注册信息仍需保留
并通过其消费插件进行关闭。

这两个差异都增加了一个私有属性、原生注册、通知覆盖、更新通知以及清理操作。它们没有在`pluginMethods`中添加任何引擎方法，也没有提供公开的JS包装层，也没有在应用端提供引擎初始化器。

保留插件现有的`registerPlugin()`导出方法。在注册和`notifyListeners`中使用相同的事件名称；如果插件已经发出了合适的事件（例如`tabSelected`），则列出该事件，而不是再次发出相同的事件。

## 验证集成情况

显示控件，更改其外观，然后打开并关闭一个覆盖的网页
覆盖。检查准备好的外观是否属于当前控件。
在当前位置返回原生交互。同时查看隐藏功能。
容器替换和插件拆除：延迟回复不得透露已退役的信息
内容。执行缺失的图片以验证所选的网页回退方案。

在支持的设备上使用实际的控件和背景；仅靠桥梁的成功是不够的
无法验证视觉连续性。对于已经按批次处理控件的渲染器来说
请参阅[渲染器指南](../advanced/renderer.md)，无需重复编写。
每次切换的注册机制。

## 接下来：选择可选行为

使用[配置指南](../configuration/README.md)进行通知路由设置，
值反射、捕获时机和回退策略。这些共享设置是
无需额外进行平台设置。对于已经对控件进行了批处理的渲染器，请参阅
[高级 API](../advanced/README.md)。
