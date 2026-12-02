---
title: "在现有主题中使用 Vertical Bars"
sourceRevision: "a78f4dce1cc8cc638774950705a44709448b1dcda34f1da684f1105cf6a628d2"
---

Vertical Bars是默认Native UI设置的一部分。请使用本指南来保留应用程序现有的Web主题，而不是采用标准的iOS 27主题预设。您可以根据应用程序的组件选择相应的设置，无论您使用的是Angular、React、Vue还是其他框架。

请阅读[投影的工作原理](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works)，了解源 DOM、投影控件与操作之间的关系。然后选择以下设置。

## 选择配置

| 您的应用                                                                       | 从这里开始                                                                                                                                                                                                                                                  | 您添加的内容                                                                                              |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 带有您自己主题、Ionic默认样式或其他主题的Ionic组件 | [下面的Ionic设置](#try-it-in-your-existing-ionic-app)                                                                                                                                                                                                     | Foldable设备放置方式，独立的导轨CSS以及Ionic、Native UI适配器。保持您现有的主题不变。 |
| 没有 Ionic 组件（纯 HTML、React、Vue、Angular 等）                    | [HTML 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent), 那么就是 [设备导轨设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#device-placement-for-vertical-bars) | `@webview-native-ui/capacitor-plugin/core` 和 Foldable。您的应用提供 Rail 布局；不需要主题包。     |
| 已使用 iOS 27 主题和 Native UI                                   | [连接设备放置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#use-with-capacitor-foldable)                                                                                                                       | 重用您现有的运行环境。不要启动另一个运行环境。                                                    |

**如果没有使用Ionic，请遵循HTML指南，而不是以下步骤。** 您不需要`@rdlabo/ionic-theme-ios27`、`vertical-bars.css`、`ion-app`，或者Ionic导航动画。系统会支持明确标记的HTML按钮和返回按钮；任意的HTML标签不会自动转换。浏览器预览需要应用风格的`webHost`；原生 Rails 展示还需要支持iOS硬件和软件。

本页面的其余部分适用于**Ionic应用程序**。支持Ionic的`ios`和`md`模式。标签页和支持的工具栏操作已移至一侧；内容区和水平控件保持原有的外观。

iPhone Duo 的支持功能以及 Vertical Bars 功能在版本 2.0.0 起已稳定可用。

## 在您现有的Ionic应用中尝试使用它。

### 1. 安装并加载独立样式表

从您现有的Ionic应用程序开始（Ionic `>=9 <10`，Capacitor 9）。已安装的 Foldable 版本必须满足[设备布局API要求](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#use-with-capacitor-foldable)：版本9.x。同时安装Native UI、布局样式表包以及所需的设备状态插件。

```bash
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

保留现有的主题导入。将此代码添加到你的全局Sass文件中：

```scss
@use '@rdlabo/ionic-theme-ios27/dist/css/vertical-bars.css';
```

不需要完整的iOS 27主题样式表。请保留此样式表，而不是使用Foldable的`ionic-tabs.css`；同时加载这两个文件会导致相同的标签位置发生变化。

我们采用[Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable)作为标准设备集成方案，因为它可以暴露设备的放置方式、姿态及其变化，同时让布局决策权归您应用程序所有。通过调用`resolveVerticalBarsLayout(Foldable)`来解析设备报告，并将返回的边缘、内边距和工具栏原点传递给主题的布局辅助函数。原生UI会独立检查原生导轨的可用性。

### 2. 连接您的导航动画

在 Ionic 初始化之前配置 `navAnimation`。启动 rail 运行时不会注册此选项。适配器会准备原生控件，并协调导航进度和取消操作，同时保留您现有的页面动画。

#### 保留Ionic的默认动画效果

如果您尚未配置`navAnimation`，请使用Ionic的标准构建器。从Ionic的过渡`mode`中选择构建器，这样`ios`和`md`都会保持其原有的动画效果。

```ts
import { iosTransitionAnimation, mdTransitionAnimation, type AnimationBuilder } from '@ionic/core';
import { withNativeUITransition } from '@rdlabo/ionic-theme-ios27';

const defaultTransition: AnimationBuilder = (baseEl, opts) =>
  (opts.mode === 'ios' ? iosTransitionAnimation : mdTransitionAnimation)(baseEl, opts);

const ionicConfig = {
  navAnimation: withNativeUITransition(defaultTransition),
};
```

在初始化之前，请将此选项合并到您现有的Ionic配置中：将其传递给Angular的`provideIonicAngular()`、React的`setupIonicReact()`或Vue的`IonicVue`插件选项。请保留您现有的主题样式表导入。不需要使用iOS 27主题样式表。

#### 使用该主题的 iOS 动画

如果您已经使用了 iOS 27 的过渡效果，请保持此配置。该配置包含原生适配器，并排除了垂直布局中的水平返回按钮效果；无需额外的包装器。导入此 JavaScript 入口点不会加载主题样式表。

```ts
import { iosTransitionAnimation } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  navAnimation: iosTransitionAnimation,
};
```

将此选项应用于您现有的iOS模式配置，并保留您的MD配置。

#### 保留您的自定义动画效果

如果您的应用使用其他构建器来设置`navAnimation`，请将其包裹起来：

```ts
import type { AnimationBuilder } from '@ionic/core';
import { withNativeUITransition } from '@rdlabo/ionic-theme-ios27';

// Pass the animation builder your app already uses.
const configureNavigation = (existingTransition: AnimationBuilder) => ({
  navAnimation: withNativeUITransition(existingTransition),
});
```

该适配器会返回原始的 `Animation`，保留其效果、持续时间和缓动特性。仅适用于导航操作，不适用于模态窗口或弹出窗口的动画效果。构建器必须为每次导航操作返回一个新的 `Animation`；过渡结束后，Ionic 会销毁该对象。对于需要控制注册以及无需动画处理的过渡操作，应保持原有的生命周期事件。

The adapter keeps the builder's animation targets, including any horizontal back-button effect. If you need the iOS 27 transition with that effect excluded in vertical layouts, use `iosTransitionAnimation` 调自 `@rdlabo/ionic-theme-ios27` as your `navAnimation` instead. It already includes the adapter, so no wrapper is needed.

### 3. 连接设备放置并开始控制

使用[应用程序启动和设备布局](device-layout.md)来启动默认的`enableNativeUI()`运行时，并配置Foldable的初始布局以及`layoutChange`事件。将步骤1和2中的样式表和Ionic动画应用于此应用程序的主题配置。

在应用壳渲染完成后，立即启动 Native UI。将设备布局传递给主题；Native UI负责处理投影效果。如果边缘为空，则恢复正常的布局。

### 初始布局时机

在`ion-app`被挂载后，立即从应用程序的启动模块执行步骤3；不要等待路由页面的数据请求。`setVerticalBarsLayout()`需要该元素存在，并且在挂载之前不会保存提供的位置。在应用壳中连接设备报告，如[应用程序启动和设备布局](device-layout.md)所示。

原生启动、设备放置和控制渲染是异步进行的。调用`enableNativeUI()`会获得运行时处理对象，但并不能保证控件已经完全绘制完成。立即开始运行可以避免应用程序添加的等待时间，但在原生绘制完成之前，初始的网页布局可能仍然可见。

### 4. 在iOS上进行构建、同步和运行

构建应用程序的Web资源，然后同步原生项目：

```sh
npx cap sync ios
```

请使用 Xcode 26 或更高版本进行开发，并在 iOS 26 或更高版本的模拟器或设备上运行，包括普通 iPhone。继续使用现有的 SPM 或 CocoaPods 集成方式；请参阅 [原生 UI 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup#4-build-sync-and-run)。确认支持的控制项使用原生展示方式，同时现有的 Web 处理程序和导航功能仍然正常工作。如果设备报告了空边缘，则必须保持普通布局：这是已完成的集成，而不是缺失的 rails。仅当您测试原生 rails 时，建议使用支持硬件，例如 iOS 27.1 及以上的 iPhone Duo，并使用与 iOS 27.1 及以上 SDK 兼容的二进制文件。浏览器间距预览并不能证明原生 rails 的支持。

**当设备报告“rail”时，您应该看到的内容：** 您现有的标签栏和符合条件的固定工具栏操作将移置到一侧。内容保持其主题，并保留测量的内边距。支持的iOS Rails使用SwiftUI；不可用的原生演示仍保留Web Rails。报告为null边缘的设备仍保持其常规布局。使用 [可选浏览器预览](#optional-browser-preview) 模拟没有设备报告的铁路情况。

保持您现有的点击处理器、路由和组合。默认情况下,行动需要 `ion-icon` or SVG with `slot="icon-only"` 在一个固定工具栏中填写所有填充( A)`default`, `clear`, `solid`, `outline`)遵循此规则,包括提交按钮。其他动作仍为水平。使用 `.ios-theme-horizontal-only` 上 `ion-buttons` 群体或个人 `ion-button` 以保持动作水平。

### 可选：选择原生按钮外观

有关外观设置和本地覆盖，请参见[选择按钮外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#choose-button-appearance)。

使用默认的`system`投影，SwiftUI会提供玻璃背景。将按钮的Ionic`color`设置为其图标的色调。若想使用主题的填充效果，请更新现有的启动调用：

```ts
const shell = await enableNativeUI({
  ionic: { verticalBars: { buttonProjection: 'source', buttonDefaultFill: 'solid' } },
});
```

`solid`默认样式适用于普通的Ionic按钮。但`ion-buttons`中的按钮默认是透明的；需要明确设置`fill="solid"`，以显示按钮的背景色。对于个别例外情况，可以使用[本地投影设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#override-individual-buttons-or-groups)。这些设置仅影响原生垂直按钮；Web克隆版本会保持原有的外观。

### 如果轨道没有出现

| 您所看到的内容                                | 需要检查的内容                                                                                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 普通布局                             | 检查Check Foldable报告的边缘情况。空边缘是为了保持正常的布局而故意设计的。                                                                                                |
| 已报告边缘问题，但无侧边间距           | 装入 `vertical-bars.css` and apply the initial layout and `layoutChange` events after `ion-app` mounts.                                                                         |
| 空格已出现，但控件保持水平排列 | 启动运行时一次。使用现有的标签或固定头部/尾部工具栏中的支持的`slot="icon-only"`操作。                                                             |
| 一个动作保持水平状态                 | 检查其图标插槽，修复了放置位置和排除条件。详见 [控制要求](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#toolbar-actions). |

## 可选浏览器预览

对于无需设备报告的本地布局测试，请暂时跳过步骤3中的Foldable订阅，并在`ion-app`安装后执行模拟放置操作。

```ts
setVerticalBarsLayout({ edge: 'trailing', inset: 80 });
```

保持相同的样式表以及单一的 Native UI 运行模式。可以使用 `leading` 来预览另一个逻辑边缘，或者使用 `null` 来恢复正常的布局。该辅助工具负责管理 `ios-theme-vertical-bars` 及其“物理左侧”变体；手动类不属于设备设置的一部分。详见… [布局类](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#reserve-the-vertical-rail) 仅用于CSS预览。

在点击并拖动时，Web rail 标签会显示图标并显示标签内容。浏览器预览功能用于验证 Web 布局及操作效果，而非原生 SwiftUI 的外观。请为该设备版本恢复 Foldable 订阅功能。

## 使用铰链姿势，无需突出显示控件

如果现有的主题只需要一个基于姿态的分割面板或布局切换，请不要启动投影运行时，也不要添加`.ios-theme-vertical-bars`。将`Foldable.getFoldState()`的结果和`foldStateChange`事件传递给`applyFoldStateClasses(root, fold)`，完成后移除监听器。无需单独进行启动/停止监控调用。

有关订阅示例、空值和监控生命周期的详细信息，请参见[阅读设备布局](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#read-the-device-layout)。有关选择宽度规则和中开状态的详细信息，请参见[调整分割面板](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#adapt-the-split-pane)。

## 共享布局规则与API

安全区域处理、覆盖层、RTL、控制资格、网页模拟以及处理API的相关内容都记录在[Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars)中。在需要自定义此设置时，请阅读该参考文档；这并非额外的安装步骤。

## 解决设备布局问题

步骤3已经连接了解析器；无需在此添加其他设备订阅。请将该连接保留在应用程序自有的服务或集成模块中，在`ion-app`挂载后初始化。路由页面保持其原始的标记和业务处理程序。

Foldable负责报告设备几何信息。`resolveVerticalBarsLayout`是一种无需使用SDK的适配器，它返回`edge`、`inset`和`toolbarTop`；它不会启动Native UI、订阅事件或写入CSS。主题的`setVerticalBarsLayout`负责处理网页布局及相关设置；Native UI则负责处理投影相关功能，并独立检查设备的原生可用性。`layoutChange`负责处理那些不会改变边缘和内嵌部分的显示变化。请在初次读取数据前订阅该监听器，并在应用程序销毁时移除该监听器。

Missing or failed reads remain undefined so the applying theme retains its defaults. Provider frames and insets use browser viewport CSS pixels. Foldable's points match the usual device-width, initial-scale=1 viewport; other scales require a normalized provider. The nearest `dir` 日期 于 `ion-app` 或它的祖先决定 物理轨道侧, 与主题匹配。
