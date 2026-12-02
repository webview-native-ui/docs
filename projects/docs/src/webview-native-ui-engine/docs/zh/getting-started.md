---
title: "快速入门"
sourceRevision: "03793c2d9f17f2cb0cb23e31da92b06452f9b5e41ea9255e1664ef84b8b9aa0e"
---

# WebView Native UI Engine

在 Capacitor 或 Cordova 插件中，将原生视图集成到 Web 驱动界面中。首先，请[注册一个原生视图及其 Web 容器](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/initialization)。

## 网络 UI。Native UI。一次体验。

原生组件应该感觉像是周围屏幕的一部分。例如：

- **一起滚动。**原生广告会随着读者在信息流中的滚动而跟随周围的网络内容一起移动。
- **叠加层。** 一个网络警报会显示在原生导航控件上。关闭该警报后，这些控件就可以再次用于原生交互了。

滚动和覆盖效果是实现这一更广泛目标的例子：让 Web UI 和 Native UI 在整个屏幕生命周期中能够共存。

![原生界面上叠加的Web界面以及WebView内容的概念图](docs/assets/hero.png)

_覆盖展示的概念视图。引擎将原生外观投射到Web层；它不会重新排序DOM中的实际原生视图。_

https://github.com/user-attachments/assets/2768f014-7325-49c7-b848-25052756c36d

在Web警报下方是原生控件，随后是滚动显示与Web内容相关的原生广告。录制于iOS模拟器上。

## 专为插件开发者打造

WebView Native UI Engine 是 **Capacitor 和 Cordova 插件开发者的** 一个库。将其集成到插件中，可以将原生组件引入到基于 Web 的界面中，而无需每个应用程序都自行处理渲染层之间的协调问题。

在 WebView 之上的原生视图不会自动参与 DOM 的滚动、裁剪或堆叠顺序。Web 模态窗口也无法简单地通过更高的 `z-index` 来覆盖它。Engine 会协调跨越这一边界的展示效果，因此您可以专注于插件提供的控制和原生功能。

可用于工具栏、标签栏、控件以及可捕获的SDK视图。保留您现有的插件API和业务逻辑；应用程序通过所使用的插件获得这些功能。

## 工作原理

该插件提供了一个原生视图和一个DOM容器，用于定义其在网页布局中的位置。Engine负责协调DOM的布局，支持原生滚动跟踪，并能在原生和网页展示之间实现切换。

当Web层需要拥有展示时，引擎会在该容器中显示原生组件的预置图像。当原生展示可以恢复时，它会协调交互视图的放置和恢复。

该图像仅为临时视觉展示，并非第二交互式控制。它不会转发点击操作或播放实时视频。仍适用资格获取和平台渲染限制，包括Liquid Glass高亮显示方面的差异。当合适的图像无法获取时，集成系统将使用其配置的Web备用方案。在选择组件之前，请参考[概念与限制](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/concepts)和[平台支持](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/reference/platforms)。

在 iOS 26 及更高版本上，Liquid Glass 捕获功能默认启用了一种使用**私有 Apple API**的实验性解决方法。在采用此版本之前，请评估相关风险，并在必要时[将其禁用](docs/experimental/glass-capture.md)。

## 开始构建

该引擎支持**iOS和Android**。Ionic和Angular是可选的。首先创建一个原生视图及其DOM容器，然后连接UI所需的生命周期通知。集成指南涵盖了运行时启动和可选框架支持。

| 从这里开始                                                                                                                  | 为什么                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [基本初始化](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/initialization) | 通过最少的必要设置，注册一个原生视图及其DOM容器。         |
| [Capacitor插件指南](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/capacitor)    | 将 Engine 连接到现有的 Capacitor 插件。                                   |
| [Cordova插件指南](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/getting-started/cordova)        | 通过 Cordova 的原生钩子使用相同的生活周期。                                |
| [文档](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/overview)                              | 请查找您需要解决的问题相关的可选设置、渲染器 APIs 以及相关参考信息。 |

在 npm 和原生依赖项中使用匹配的引擎版本，并保留依赖项锁定文件，以确保可重现的构建结果。Android 部署要求使用 API 23 及以上版本，从 API 26 开始提供组合快照。

## 可选的Ionic集成

对于使用 Engine 启用的插件的 Ionic 应用程序，`@webview-native-ui/engine/ionic` 入口点将 Ionic 覆盖生命周期事件与原生投影连接起来。

```ts
import { enableSupportIonicOverlays } from '@webview-native-ui/engine/ionic';

enableSupportIonicOverlays();
```

在应用程序启动时调用一次，除非您的插件已经启用了此功能。直接导入此功能的应用程序需要将`@webview-native-ui/engine`作为直接依赖项。这个共享框架集成可以协调各个插件的覆盖范围；每个插件都可以保留对其自身展示API的控制权。有关设置、支持的覆盖层以及渲染器辅助工具，请参阅[Ionic覆盖层支持](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/configuration/ionic-overlays)。

## 贡献

有关仓库开发、验证和发布，请参阅[开发和发布](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/maintenance)。

## 许可证

[MIT](LICENSE)。根据许可证的声明和归属要求，允许商业使用、修改和重新分发。Engine的许可证并不改变依赖于它的应用程序或插件的许可证。

关于可选的共享控制运行时和适配器边界，请参阅[共享控件](https://webview-native-ui.com/projects/webview-native-ui-engine/docs/controls)。
