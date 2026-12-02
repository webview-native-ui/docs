---
title: "投影约定与生命周期"
sourceRevision: "d6e205890bb47cc1f699356a5bad18552de59a45acff1f2d38b356df21572027"
---

# 投影参考

使用此参考文档来检查集成合同和平台限制。从…开始
[概念和集成选择](../concepts.md) 用于确定 Engine 是否适用
您的用户界面。使用[原生初始化](../getting-started/initialization.md)来区分所需的内容。
输入、可选设置和高级API，然后按照[Capacitor](../getting-started/capacitor.md)进行操作。
[Cordova](../getting-started/cordova.md) 或 [renderer](../advanced/renderer.md) 指南。

本页面介绍了DOM生命周期、目标优先级、主机要求以及原生功能。
资格要求。有关捕获详情，请参阅[平台限制](platforms.md)，有关预测状态，请参阅[状态说明](state.md)。
用于意图属性，以及 [容器支持](containers.md) 适用于 HTML/Ionic 宿主。

在决定什么在过渡后仍然需要保留时，可以使用此合同。例如，
在原生恢复回复仍在处理中时，模态窗口关闭，框架
替换页面DOM。旧回复不得显示被移除页面的控件；
以下的生命周期和目的地规则定义了该边界。

## DOM和页面生命周期

原生注册与 JavaScript 框架无关。其选择器用于标识
当前文档中的一个备用容器；它可能在注册后出现。
当框架移除或替换该容器时，引擎会注销旧的容器。
投影并绑定当前匹配的元素。正在进行的拖拽或原生绘制操作
逝去容器的确认信息不应影响其替代者。
在父元素之间移动相同的元素可以重新设置其滚动绑定。
需要插件再次注册。

完整的 HTML 导航会创建一个新的文档和运行时会话。原生
注册会在新文档中安装运行时环境，并保留插件的功能。
显式投影目标；图片和回复属于原始内容
文档。保留对原生渲染器的注册，而不是在它的生命周期内。
为每个框架页面事件重新创建它们。

这些规则适用于基于选择器的原生注册。较低级别
`createWebProjectionScope(element)` 会特意绑定该特定元素；
其渲染器负责在元素发生变化时替换范围。

引擎无法从DOM中推断出每个框架的过渡或模态语义。
变异。对于这些转换，使用现有的投影通知。
在需要时进行显式覆盖集成。Ionic 支持是可选的；并非强制要求。
用于普通的DOM生命周期处理。框架特定的事件不会被安装。
自动生成。原生视图创建、布局约束和SDK
生命周期仍由插件拥有。

## 投影合同

通知指定了**表面的所属位置**，而不是如何捕获它。引擎选择特定平台的移交方式，无需插件保留另一个投影状态的副本。

| 预定目的地 | 必需的行为                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `native`             | 在确认几何结构时，显示交互式原生视图。在运动过程中，可以使用支持的原生跟踪功能，或者使用准备好的图像。              |
| `web`                | 通过移除原生投影，将原生内容保持在覆盖的网页层之下；使用准备好的图片或插件的网页回退选项。 |
| `none`               | 移除原生内容、投影图像和备用内容。后续的更新/捕获回调不得再次显示这些内容。                   |

覆盖层可能会暂时将`native`改为`web`；但它永远不会覆盖`none`。捕获失败不会改变预期的目标。`failedFallback: native`仅适用于自行保持原生放置的消费者，并且永远不会覆盖明确的`web`、`none`或覆盖层。

引擎负责处理图像准备和恢复确认。在替换图像准备好之前，不得隐藏原生像素；在原生恢复成功之前，也不得移除替换图像。仅位置移动会重用已准备的内容；外观、大小和渲染器身份的变化会导致内容失效。如果图像缺失，应立即使用声明的回退图像，而不是在过渡期间等待捕获。

注册和通知转发在启动和重新连接过程中保持最新的意图；它们不会重新执行业务事件。销毁操作会撤销注册及其缓存的图像。通知是意图的体现，而非完成的承诺：一个承诺完成隐藏的API必须等待在DOM和原生界面要求下描述的明确撤销确认。

需要检查 CSS 可见性的渲染器可以调用 npm 包中的`getUnprojectedVisibility(element)`函数。该函数读取样式表中指定或继承的可见性，而不考虑Engine的隐藏规则，并在返回之前恢复投影所有权。请勿使用Engine标记属性来推断投影所有权或在消费插件中修改它们。有关如何排除Engine拥有的突变以避免渲染器失效，请参阅[renderer DOM集成](../advanced/web-projection.md)。此辅助函数执行样式读取，并可以触发属性观察者；它不会消除测量或传输成本。

## DOM和原生界面要求

`projectionSelector`是必需的，必须在投影开始时解析为**一个现有的容器**，使用有效的CSS选择器。支持ID、类、属性和后代选择器；零个或多个匹配项将使Native隐藏。引擎不会创建回退容器，也不会选择其大小、位置、层或z-index。保持容器的正常布局以及任何交互式Web控件；空的零大小占位符不是可用的回退选项。这是一个固定的作用域，而不是发现根。

在注册时，容器不一定需要存在。缺失的DOM会等待，而不会显示原生内容；替换后会创建一个新的绑定，并移除旧的图像。引擎会保留容器的子元素、监听器和值。将原生视图本身通过`view`传递；一组控件可以使用它们共同的原生容器。引擎会管理内部标识符，因此不需要ID列表或视图字典。独立的界面使用单独的注册。

A Web Component host can be the destination, for example `projectionSelector: 'native-ad[placement="home"]'`. Give the host a layout box (`display: block` with the intended dimensions); the engine observes insertion, removal and selector attribute changes. The selector runs in the document and does not search inside shadow roots. The engine suppresses fallback content and pseudo-elements in the light DOM and open shadow roots during projection. Closed shadow content cannot be inspected and must inherit the host's `visibility`; provide a container whose shadow/slot structure can display the inserted image.

有关HTML和完整的Ionic元素表格、尺寸条件以及包装器示例，请参阅[投影容器支持](containers.md)。

### 原生界面要求

当插件显示多个独立移动的原生视图时——例如，
滚动式广告流中的多个广告——创建单独的注册页面
每个视图都提供一个选择器，该选择器与其对应的DOM容器相匹配。这样就能
一种视图移动、隐藏或被替换的方式，而不会影响另一个视图的投影。

如果这些注册共享插件通知，请使用 `receiveListeners.match`。
将每个通知路由到其预定的注册地址。匹配的字段包括
由您的插件选择，而非保留引擎标识符。例如，包含
`viewKey`用于识别要显示的项目，`instanceId`用于区分连续的项。
该项目的加载实例：

```swift
match: ["viewKey": viewKey, "instanceId": instanceId]
```

```kotlin
match = mapOf("viewKey" to viewKey, "instanceId" to instanceId)
```

在通知 payload 中包含相同的字段。释放旧的注册信息。
在替换其加载的内容时，即使原生容器被重复使用，也是如此
之前实例的通知不会影响替换操作。

对于第三方 SDK 视图，请继续在您的插件中进行加载和处理交互操作。
使用`canCapture`来报告当前内容是否可能被捕获
SDK的规则以及您的集成所支持的捕获条件。例如，
广告 SDK在处理视频和静态内容时可能需要不同的处理方式。
引擎不授予捕获 SDK 内容或替换其内容的权限。
点击和印象处理。

对于没有相应网页回退功能的 SDK 用户，请设置 `failedFallback: .native`。
在 iOS 上，或者在 Android 上当 `failedFallback = NativeUIProjection.FailedFallback.NATIVE` 时。
默认设置为`.web` / `WEB`，保留现有的消费者。如果自动移动
无法使用准备好的图片（尚未准备好、不支持的捕获或被拒绝的传输）。
`native` 保留了原生视图，并将备用 DOM 隐藏起来。消费者
必须继续定位该视图；此选项不会创建原生滚动功能。
在 Android 上跟踪。明确的 `web`、`none` 和覆盖覆盖方式具有优先权：
此选项永远不会在有意覆盖的Web层之上显示原生视图。

在 Android 上，那些异步隐藏方法承诺所有像素都已被处理的消费者
消失时必须调用`projection.hide { completed -> ... }`，并且仅在满足以下条件时才会解决：
`completed`为true。原生切换时，副本会立即消失；完成状态会等待。
用于同步 Web 代理的退役。超时会报告失败，而不是成功。
在再次展示时，除了正常的插件事件之外，还需要调用`projection.show()`。
如果事件订阅仍然在启动，这也会保留演示意图。

滚动观察遵循由组成树祖先构成的顺序，包括分配的插槽。
在 Ionic 的 Shadow DOM 内，未跨越边界的滚动事件由监听器在事件源上观察；
应用程序不会添加额外的监听器或分发合成文档事件。
监听器会遵循宿主的重新父级关系和槽位重新分配，在销毁时会被移除。

滚动是内部实现的：iOS在可用时使用独特的原生滚动绑定；否则，包括Android在内，滚动会暂时使用准备好的图像，并在动作稳定后恢复原生内容。自动滚动处理不会覆盖明确的`web`或`none`设置。不支持的捕获或几何形状会保持正常的DOM回退；它不会在过渡路径上等待新的捕获。最新的明确目标在WebView重新加载后仍然有效，而旧文档的回复无法完成新文档的请求。

内部通道仅限于主框架。Capacitor的来源来自捆绑的`capacitor.config.json`：`server.url`优先于本地主机名/方案。要覆盖这些设置，需要传递精确的`allowedOrigins`（在Android上，导航前需传递至`install`；注册时会继承这些设置）。 neither `allowNavigation` nor the current WebView URL会扩展这一设置。Android需要WebView的`WEB_MESSAGE_LISTENER`和`DOCUMENT_START_SCRIPT`功能；在不受支持的WebView实现上，注册会明确失败。不要对远程可导航的WebViews使用通配符来源。

关于捕捉模式、半透明表面、图像颜色以及私有存储，请参见
[capture and platform limits](platforms.md)。自定义渲染器桥接和滚动功能
绑定在[原生切换](../advanced/native-handoff.md)中有详细说明。

[文档概述](../README.md)
