---
title: "基本初始化"
sourceRevision: "b62111c3b49c28acbd9a19c15cde2762cf785e0f0d7bdbd6d29eb19584b33f44"
---

# 初始化原生视图注册

当插件拥有原生视图和相应的时，从`NativeUIProjection`开始。
Web容器。注册会启动运行时，绑定该容器并对其进行协调。
原生视图与网页布局之间的呈现。这是相同的起始状态。
在滚动信息流中指向某个组件，或者位于网页覆盖层下方。您不需要
该路由的渲染器API。有关详细信息，请参阅[共享模型](../concepts.md)
这些情况与平台限制适用的范围相关。

使用[Capacitor](capacitor.md)或[Cordova](cordova.md)指南
依赖安装、插件生命周期钩子和通知转发。
以下示例展示了这些钩子中最小的注册情况，随后是
必填项。初始化后，配置指南会列出可选项。
行为方面，高级的 APIs 有自己独立的进入点。

例如，一个插件已经绘制了原生标签栏，但一个应用程序会打开
在其上方的网页设置表。注册该栏及其备用导航主机，以便
引擎可以将捕获的条形图放在该表格下方，并恢复原生输入功能。
当它关闭时。该插件保留其现有的标签页选择 API。

## 最小初始化

在渲染器附加其原生组件后，创建并保留一个注册信息。
查看。选择器可能会匹配后来添加的DOM容器，但原生展示效果
等待该容器存在。为其提供一个[支持的布局框](../reference/containers.md)。

在 Capacitor Swift 插件中，`load()` 函数或现有的渲染器初始化器中：

```swift
projection = try NativeUIProjection(
    webView: bridge?.webView,
    plugin: jsName,
    projectionSelector: "#native-ui-fallback",
    view: { [weak self] in self?.nativeView }
)
```

在 Capacitor Kotlin 插件中，在 `load()` 方法中安装共享频道。 **在...之前
首次 WebView 导航**。注册可以在视图准备后创建：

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

Java可以使用相同的默认设置，而无需提供每个可选参数：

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

这些代码片段应放在集成指南的错误边界内；请保留原样。
如果初始化失败，则使用现有的网页回退方案。`projection`和`nativeView`是
您的插件的属性。在 iOS 上使用 `destroy()` 释放注册。
在 Android 上，当该渲染器被退役时调用 `close()`。所有原生生命周期调用
在 UI 线程上运行。

Cordova使用相同的注册方式，即`runtime: .cordova` / `runtime = Runtime.CORDOVA`。
以及其自身的WebView和插件标识。请遵循[Cordova指南](cordova.md)
针对这些钩子和 Android 的资源处理程序。

## 必填输入项

| 输入                | 平台     | 它识别的内容以及原因                                                                                                                                                                                                                                         |
| -------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `webView`            | iOS / Android | 该应用程序的WebView负责处理目标文档和桥梁功能。Swift允许使用可选引用，因此如果WebView缺失，会在初始化过程中引发错误。                                                                              |
| `plugin`             | iOS / Android | 现有的插件身份路由会将通知发送到此插件，而不是另一个 Engine 消费者。Capacitor：在 iOS 上为 `jsName`，在 Android 上为 `pluginHandle.id`。Cordova：配置好的服务名称。                                                              |
| `projectionSelector` | iOS / Android | 当演示开始时，一个CSS选择器会精确匹配一个现有的Web容器。它可以为图像提供正确的布局和覆盖层；原生矩形无法识别该DOM层。                                                                   |
| `view`               | iOS / Android | 一个回调函数，返回渲染器的当前原生视图，如果不存在则返回 nil/null。在渲染器生命周期内返回当前视图。更换渲染器时，需要解除其注册并创建一个新的渲染器；插件负责布局和普通可见性。 |
| `window`             | Android       | 包含 WebView 和原生界面的窗口，用于复合捕获和交互跟踪。                                                                                                                                                      |

这些输入表明了所有权。它们不会告诉引擎何时包含内容。
更改或当应用程序转换时应更改演示文稿。

## 下一步：配置 UI 的更改

最简单的注册即可确立所有权。请继续完成[可选设置](../configuration/README.md)
用于事件连接、值反射、捕获和故障策略。每个设置都进行了说明。
它的默认状态，在需要时使用。仅当查看[高级API](../advanced/README.md)时才会涉及。
您的渲染器已经可以处理批量处理、位置安排或更新协调工作。

[文档概述](../README.md)
