---
title: "原生适配器共用的控件"
sourceRevision: "df25f5115089f83ef851866adc2db0f16a2ce21ac4a1eed70cb497b56c35c2ba"
---

# 原生适配器共用的控件

现有的 Engine 包还包含 Capacitor Native UI 所使用的控制实现。
不需要额外的 npm 包或工作区。

- `@webview-native-ui/engine`: 通用投影API；依赖边界未改变。
- `@webview-native-ui/engine/controls`: 控制运行时和传输协议。
- `@webview-native-ui/engine/controls/ionic`: 可选的Ionic覆盖层实现。
- `@webview-native-ui/engine/integration`: 单一的共享过渡/搜索集成状态。

适配器会创建一个 `createNativeUI({ plugin, getPlatform, isAvailable })` 实例，并保留它。
在其生命周期内。该插件实现了`NativeUIPlugin`传输接口。适配器拥有
主机注册、方法分发、监听器传递以及生命周期钩子；引擎负责渲染工作。
DOM所有权、扩展确认以及清理顺序。Cordova可以提供这些功能。
无需导入 Capacitor，即可进行传输。Cordova 和 Native UI 插件本身则属于后续改进措施。

SwiftPM exposes the optional `WebViewNativeUIControls` product, depending on `WebViewNativeUIEngine`.
CocoaPods提供了相同的依赖项`WebViewNativeUIControls`。Android则提供了此依赖项（可选）。
`io.github.webview-native-ui:controls` 工件来自 `android/controls`；它依赖于 `engine`。
组合。通用引擎消费者会保留其现有的依赖项，同时最低要求为 Android 到 SDK 23。
控件需要 Android API 24。原生适配器会创建 `NativeUIController` 并转发请求。
以及事件。iOS接收JSON字典和完成闭包；Android接收JSONObjects。

Ionic主题直接导入了Engine集成。Capacitor的兼容集成导出功能
重新导出该模块。在应用程序中解析单个 Engine 版本；不要打包私有内容。
集成到主题或适配器中的副本。 `/controls` 条目不会加载 Ionic 运行时代码；
仅在选择使用 Ionic 覆盖功能时加载 `/controls/ionic`。

## 验证与发布顺序

运行 `npm run test:controls` 进行迁移后的控制测试，运行 `npm test` 进行通用测试。
SwiftPM的`WebViewNativeUIEngine-Package`方案涵盖了原生目标。Android的
`:controls:testReleaseUnitTest` 涵盖了迁移后的快照解析器。现有的 Capacitor 传输
并且，托管的生命周期测试仍保留在其仓库中，主题也保留了真实的端到端演示套件。

首先构建并验证 Engine，包括将签名的 Maven 工件合并到同一个 Central 包中。
两个npm分发的podspec都发布了相同版本的Engine原生资产和npm包。
在刷新 Capacitor 和主题注册表锁文件之前。候选验证使用本地 npm。
压缩包以及一个临时的 SwiftPM 路径或本地 Maven 仓库；不要将这些临时路径提交到代码库中。
