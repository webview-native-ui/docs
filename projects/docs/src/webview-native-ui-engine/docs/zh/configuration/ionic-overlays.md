---
title: "Ionic 浮层"
sourceRevision: "41d31027302afd3d1102af693adae6b78d3f7c94305b4881ef48262167959213"
---

# 使用 Ionic 覆盖层实现原生 UI

当需要使用Ionic模态框或其他覆盖式Web覆盖层时，请使用此适配器。
以上为开发者文档，包含以下内容：引擎管理的原生内容。原生注册负责捕获和处理相关操作。
可以恢复，但它无法从原生代码中推断出Ionic的展示生命周期。
查看。这个共享监控器为所有注册项提供了覆盖决策。

应用程序使用此适配器与启用了 Engine 的插件一起使用。插件作者首先
通过[Capacitor](../getting-started/capacitor.md)进行集成
[Cordova](../getting-started/cordova.md) 指南。不使用 Ionic 的应用使用自己的
生命周期通知，请勿安装此适配器。

`/ionic`入口点提供了共享框架集成功能。它遵循Ionic的规范。
覆盖并确定它们覆盖哪些已注册的表面。插件的明确说明
演示控件仍然是该插件 API 的一部分，通过……进行连接。
[项目通知](events.md)或现有通知
[渲染器 API](../advanced/renderer.md)。

例如，打开Ionic设置模态窗口应该涵盖原生背景。
在保留模态框自身的原生关闭按钮的同时，使用标签页栏。全面隐藏
通知无法表达那种关系。共享监控器会评估每一个情况。
主机与覆盖堆栈相对独立，因此独立插件使用相同的覆盖规则。

## 启用一次

对于Ionic应用程序，在应用程序启动时调用一次此函数。如果从应用程序直接调用，需将`@webview-native-ui/engine`作为直接的应用程序依赖项进行安装。

```ts
import { enableSupportIonicOverlays } from '@webview-native-ui/engine/ionic';

enableSupportIonicOverlays();
```

插件维护者可以在应用程序设置说明中包含此代码片段，或者在其现有的 JS 初始化器中调用该代码。`@webview-native-ui/capacitor-plugin` 已经在内部调用了相同的初始化器；其用户无需额外调用该代码。非 Ionic 应用程序则无需使用此代码。仅进行原生注册并不能安装 Ionic 事件监听器。

## 覆盖范围和生命周期

每个文档共享一个监视器，包括npm模块和由Swift/Android注入的运行时。重复初始化不会添加监听器或删除显式配置。销毁一个投影仅会移除其订阅；它不会停止其他插件使用的监视器。监视器与文档一同存在。

默认情况下，该功能会覆盖模态框、弹出窗口、警报、操作表单、加载提示、选择器、提示框和菜单的生命周期事件。它会将每个投影的DOM与活跃的覆盖层进行比较：模态框内的内容保持原生样式，而被覆盖的内容会暂时使用预先准备的图片。提示框和非活动操作表单的背景不会覆盖表面。嵌套的覆盖层会一直保持覆盖状态，直到剩余的覆盖层允许恢复。缺失的图片会保留正常的网络回退样式。这种临时覆盖永远不会覆盖插件指定的`web`或`none`目标。后来注册的项目会读取当前状态。

这里，Alert指的是Ionic的`ion-alert`。这个适配器不会进行拦截。
`window.alert()`，自动检测HTML中的`<dialog>`元素，或观察原生对话框。
自定义网页覆盖可以通过`additional`字段提供生命周期事件。

在原生窗口中显示的弹出窗口与在其他界面中呈现的弹出窗口是不同的。
WebView：其DOM占位符不得被视为覆盖性的网页覆盖层。
`@webview-native-ui/capacitor-plugin`插件报告了此原生展示的归属权
传递给监视器。如果其原生呈现失败，它会释放该所有权。
显示器恢复正常的网页覆盖功能。这一例外情况取决于……
显式集成；不能仅从弹出窗口的DOM推断出来。

## 自定义不寻常的布局

可选设置适用于整个文档。对于普通的Ionic覆盖层，请保持默认设置。
`IonicOverlayOptions`，从同一个 `/ionic` 入口点导出，是 TypeScript 的
这些设置的类型；它不是另一个初始化函数。
使用`exclude`用于不应覆盖原生内容的应用程序覆盖层，以及
当同一个应用程序还使用具有自己生命周期的自定义对话框时，`additional`
事件。仅在DOM包含关系和背景状态无法描述时，使用`covers`
which hosts 所支持的自定义布局实际上包括：

```ts
enableSupportIonicOverlays({
  exclude: '[data-nonblocking-overlay]',
  additional: [
    {
      selector: 'app-dialog',
      events: {
        willPresent: 'appDialogWillPresent',
        didDismiss: 'appDialogDidDismiss',
      },
    },
  ],
});
```

仅在需要自定义覆盖规则的已注册DOM投影时使用`covers(overlay, target)`；默认情况下返回`undefined`，或返回一个布尔值以覆盖该规则。排除规则和明确的原生窗口所有权具有优先权。标准关系基于覆盖顺序、DOM包含关系和背景状态，而不是试图解释任意的CSS堆叠上下文。需要特殊布局时，请明确进行配置。

## 当插件需要知道哪个模态框位于另一个模态框之后时

对于普通的应用程序设置，请使用`enableSupportIonicOverlays()`，如上所示。
然后，Engine会处理Ionic覆盖层，而无需进行额外的调用。

一个将原生控件放置在 Ionic 模态框中的插件，可能也需要了解以下内容
正在打开的模态窗口背后的另一个模态窗口。来自同一个 `/ionic` 的两个辅助工具
入口点让插件能够读取由 Engine 已经跟踪的模态订单信息。

例如，打开模态框A，然后在其上方的模态框B：

- `ionicModalStack(document)` 返回 `[A, B]`, 从后往前排列。
- `coveredIonicSurface(B)` 返回的是位于 B 下方的模态窗口 A。
- 如果弹窗在 B 上方打开，`coveredIonicSurface(popover)` 会返回 B。
- `coveredIonicSurface(A)` 返回 `undefined`：A 后面的页面不是模态的。

这里的A和B是实际的`ion-modal` DOM元素。这些辅助工具仅用于读取
已跟踪的模态窗口顺序；它们不会打开或关闭覆盖层、切换投影方式
开始监控。在 `enableSupportIonicOverlays()` 启用后调用它们。
监控工具及相关覆盖层已进入其展示生命周期。
