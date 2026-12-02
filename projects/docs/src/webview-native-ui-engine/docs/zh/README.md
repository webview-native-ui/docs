---
title: "文档概览"
sourceRevision: "7ebbbea5c8145b6a73f8cdfac9b5d8cadb68978b49eed9a627ab79c91761a373"
---

# 文档

首先进行[基本注册](getting-started/initialization.md)，以将原生视图连接到其DOM容器。然后按照主机指南操作[Capacitor](getting-started/capacitor.md)或[Cordova](getting-started/cordova.md)。[共享模型](concepts.md)解释了滚动、覆盖层以及交互如何在两层之间实现。

## 根据你需要解决的问题来选择

| 案例                                                                                     | 从这里开始                                                                                            | 为什么                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 符合条件的原生SDK视图应位于滚动式Web信息流中。                              | [基础注册](getting-started/initialization.md) 和 [平台限制](reference/platforms.md) | 将其绑定到其DOM容器中；原生跟踪或临时图像展示取决于平台和布局。   |
| 网页模态框必须覆盖插件的原生标签栏。                                         | [基础注册](getting-started/initialization.md), 那么框架集成指南         | 注册视图及其DOM宿主，然后连接覆盖层生命周期；Engine负责协调切换和恢复操作。 |
| 一个隐藏的备用方案以旧切换选项返回                                  | [值绑定](configuration/values.md)                                                             | 在备用主机上反映当前原生数据，而不受数据显示位置的影响。                           |
| 背景工具栏按钮和前景模态按钮需要不同的切换生命周期。 | [渲染器界面](advanced/renderer.md)                                                             | 将所有者分开，这样关闭一个界面不会恢复另一个界面的控制。                                           |
| 现有的渲染器在更新过程中会出现重叠或失去原生确认功能。                  | [更新队列](advanced/update-queue.md)                                                              | 序列化新鲜状态的通行证，并重新连接，而无需重新执行用户操作。                           |

完整的阅读顺序如下。除非您的渲染器具备相关功能，否则无需查看高级内容 APIs。
案例中描述的 Arbeit。

## 1. 了解方法

[概念与限制](concepts.md)解释了投影是如何实现的，以及它的局限性。
与实时原生 UI 和 Web 回退方案有所不同，某些职责仍由…负责。
该插件。

## 2. 初始化与集成

请阅读[基本初始化](getting-started/initialization.md)以了解最小调用方式。
并且需要输入一些信息。然后选择一个平台-框架指南：

- [Capacitor 插件](getting-started/capacitor.md)：依赖项、原生插件钩子、事件转发和清理。
- [Cordova插件](getting-started/cordova.md)：与Cordova启动和资源处理相关的相同注册过程。

两条路线都不需要第二个应用端的 Engine 包装器或高级功能。
铸造者APIs

## 3. 添加可选功能

[注册设置](configuration/README.md)列出了默认值和各种情况
这需要每个选项都单独考虑。仅阅读相关细节：

- [通知](configuration/events.md)：在外观或展示发生变化时通知引擎。
- [值绑定](configuration/values.md)：保持备用主机上的组件数据与原生状态保持一致。
- [捕获时机](configuration/capture.md)：在原生外观稳定后准备像素。
- [Ionic覆盖层](configuration/ionic-overlays.md)：通过一个共享的应用初始化器将Ionic覆盖率连接起来。
- [自定义网页覆盖层](configuration/pause-resume.md)：从插件中重新导出暂停/恢复功能，使应用程序能够自定义自己的覆盖层。

## 4. 当您拥有渲染器时，请使用高级的 APIs 功能。

在添加高级 API 之前，请选择[一个高级 API](advanced/README.md)。这些指南将提供指导。
不同的现有渲染器需求；它们并非一系列必定的设置步骤。

- [页面和模态面板](advanced/renderer.md)
- [低级别网页投影与批量处理](advanced/web-projection.md)
- [原生切换和滚动绑定](advanced/native-handoff.md)
- [延迟的 Android 放置](advanced/android-placement.md)
- [更新序列化与恢复](advanced/update-queue.md)

## 参考

使用这些工具来检查合同以及在实现任一路由时的支持行为：

- [投影合约与生命周期](reference/projection.md)
- [HTML和Ionic容器支持](reference/containers.md)
- [Observable 展示意图](reference/state.md)
- [捕获和平台限制](reference/platforms.md)

## 贡献

[开发与发布](maintenance.md) 涵盖了仓库结构、本地操作。
核实、CI和出版。使用引擎不需要。

关于原生接触获取、窗口集成以及时间事件，请参阅[预交互捕获](advanced/preinteraction-capture.md)。

关于在iOS设备上启用私有API以解决Liquid Glass捕获问题的默认解决方案，以及如何禁用该解决方案，请参阅[实验性Glass捕获](experimental/glass-capture.md)。这不是苹果官方支持的API。
