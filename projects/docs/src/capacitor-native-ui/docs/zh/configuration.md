---
title: "配置"
sourceRevision: "67855a4a575832e35aa2824ae7bc41d08dce5eb4e979aa8f9fb1eec95941cb1f"
---

# 配置 Native UI

安装时，请使用最小化的[标准设置](setup.md)：`enableNativeUI()`默认包含普通控件和 Vertical Bars。此页面为设置参考；请勿将其扩展选项作为安装模板。首先了解[投影的工作原理](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works)，然后选择[Ionic设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)或[HTML设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)进行安装。

在应用程序的DOM加载完成后，调用`enableNativeUI()`一次。Ionic和明确标记的HTML控件共享标准的Swift渲染器。主题是可选的；网页布局、安全区域和间距属于你的应用程序或主题。

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const shell = await enableNativeUI();
```

如果没有使用Ionic，可以从`@webview-native-ui/capacitor-plugin/core`导入相同的API。该条目不会加载Ionic的可选弹出窗口集成功能。请参阅[纯HTML版本](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)。

## 平台行为

| 功能                                 | 支持的iOS版本                             | Android               | 浏览器 / 较旧的 iOS 设备   |
| --------------------------------------- | ----------------------------------------- | --------------------- | --------------------- |
| 自动 Ionic 控制项（`ionic.auto`） | 原生                                    | 原始 Web 控件 | 原始 Web 控件 |
| 显式元素按钮                | 原生                                    | 原始 Web 控件 | 原始 Web 控件 |
| 元素扩展                      | SwiftUI                                   | Kotlin / Compose      | 原始网页内容  |
| Vertical Bars                           | 有的情况下使用原生方式；否则使用网页框架 | 网络轨道              | 网络轨道              |
| `tab-accessory` 扩展              | 仅支持 iOS 标签页宿主               | 原始网页内容  | 原始网页内容  |

Web Rails需要Ionic布局，或者由应用程序自己管理的HTML`webHost`。设置不会创建设备功能。

关于HTML衍生的明暗效果，请参阅[明暗外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance)。外观是通过Web CSS进行配置的，而不是通过启动选项来设置的。

## 所有设置

`controls` chooses selection and grouping defaults. `verticalBars` configures the rail. `ionic` configures Ionic discovery and appearance. Omitted fields default to `true` 在 `controls`, including partial objects.

```ts
const shell = await enableNativeUI({
  root: document.body,
  controls: {
    buttonGroup: true,
    button: true,
    backButton: true,
    tabs: true,
    segment: true,
    fab: true,
  },
  verticalBars: {
    enabled: true,
    // Optional: placement: { edge: 'trailing', webHost: appOwnedHost },
  },
  extensions: [],
  ionic: {
    auto: true,
    verticalBars: {
      buttonProjection: 'system',
      buttonDefaultFill: 'glass',
      popover: false,
    },
  },
  debug: false,
});
```

### 选择默认值

每个控件都支持`ControlProjection`。`controls`本身接受与六个字段的简写形式相同的值。

| 值              | 普通放置 | 垂直导轨放置 |
| ------------------ | ------------------ | ----------------------- |
| `true`（默认）   | 精选           | 精选                |
| `false`            | 未选择       | 未选择            |
| `'horizontalOnly'` | 精选           | 未选择            |
| `'verticalOnly'`   | 未选择       | 精选                |

水平和垂直描述的是**控件的位置**，而不是屏幕的方向或设备型号。这些默认设置不会移动控件，也不会提供缺失的设备功能，或者使不支持的标记变得有效。

| 控制       | 责任                                                                   |
| ------------- | -------------------------------------------------------------------------------- |
| `buttonGroup` | 当该组满足条件时，会自动选择已选的动作。不会选择子项。 |
| `button`      | 选择普通按钮和Ionic菜单按钮。                                  |
| `backButton`  | 选择返回导航，与其父组无关。                       |
| `tabs`        | 选择标签及其已注册的搜索展示方式。                            |
| `segment`     | 选择支持的片段。                                                       |
| `fab`         | 选择支持的浮动操作按钮。                                        |

当地当地 `data-horizontal-bars="true|false"` 和 `data-vertical-bars="true|false"` override the matching selection default. On `ion-buttons` they control grouping only. Explicit `data-native-ui` sources are independent of these defaults. Structural exclusions and rail availability still apply. See [工具栏选择和分组](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#toolbar-selection-and-grouping).

### 工具栏按钮对应关系

原生工具栏按钮会自动获得展示标识。普通按钮根据工具栏、逻辑位置和在展示按钮中的顺序进行对应。位于最前面的菜单和返回按钮在水平和垂直条上都是对应的。改变布局轴会保留展示标识和分组顺序。每个界面都有自己的子位置，因此在一个组内添加或移除按钮不会改变后续界面及其按钮的标识。标签和点击处理程序可以更改，而不需要ID属性。页眉和页脚工具栏是独立的范围。

可以在单个按钮上设置`data-transition-id`，以便在对应的界面中重新排序时，该按钮会触发特定的操作：

```html
<!-- Source page -->
<ion-button data-transition-id="edit">Edit</ion-button>
<!-- Destination page -->
<ion-button data-transition-id="edit">Done</ion-button>
```

显式的键值会覆盖相应工具栏中的自动定位。它不会改变HTML的`id`、路由或点击传递。请在每个页面的源代码中保留原始的处理器按钮。空白值会使用自动对应；工具栏中重复的显式键值被视为独立的、不匹配的源。将属性添加到每个按钮上，包括`ion-buttons`组的子元素。子键值在相应的界面内匹配；它们不会在不同组之间移动动作。为了通过重新排序保留整个组，还需要为其`ion-buttons`元素提供一个界面键值。组键值标识了共享的背景，而子键值则标识了其按钮，即使只剩下一个子键也是如此。

这些身份驱动了原生 SwiftUI Vertical Bars 工具栏的显示。通过主题的导航动画适配器，相应的水平固定工具栏界面保持原生状态，并跟随 Ionic 页面动画的进度，包括交互式反转功能。在播放过程中，几何形状和内容会发生变化；只有在导航操作提交后，操作的所有权才会发生变化。取消滑动操作时，工具栏会恢复为原始状态。在导航和目的地更新完成之前，保留的水平工具栏操作将被忽略。

没有对应表面身份的控件在播放时仍保持原生状态，并随着页面进度逐渐淡出；取消操作时则会使控件重新显现。这种不透明度动画无法再现系统导航栏的模糊效果。新的目的地控件在播放前会先以原生方式准备，并在播放时逐渐显现，在导航完成后仍保持原有的原生视图。单个按钮和按钮组在工具栏中的每个位置都使用相同的编号方式，从逻辑外部边缘开始计数：从“inline-start”开始，从“inline-end”结束。按钮组的子控件也遵循相同的规则。在LTR中，这意味着从左侧开始，从右侧结束；而RTL则镜像了这些边缘。位于末尾位置的按钮组可以变成单个按钮；改变其子控件数量或填充方式并不会破坏原有的对应关系或重新编号后续控件。添加或删除按钮时，背景会随之调整大小。可选的`data-transition-id`功能可以覆盖某个控件的位置标识。移动页面内容、显式暂停运行、不支持的控件、原生拒绝机制以及覆盖显示方式等也都会使用Web展示方式。在Ionic中，位于`ion-buttons`内的清除按钮共享一个玻璃表面，包括那些被省略的`fill`按钮，这些按钮会被自动转换为清除功能。

进度更新使用了由原生插件支持的可选功能。那些不支持该功能的旧版原生二进制文件不会收到新的桥接方法通知：包括未匹配在内的所有输出工具栏界面在完成时间转移之前都会保持可见。旧的过渡适配器仍保持其原有行为。同时更新主题和原生插件可以实现进度同步。

Vertical Bars模仿了Web页面的层次结构，并采用SwiftUI、`NavigationStack`的布局方式，以使用其标准的推/拉工具栏动画效果。Web路由和各个源按钮仍然决定导航和操作行为；原生堆叠机制不会引入额外的导航历史记录。取消的导航会恢复之前的路径，而标签和模态页面则保留其原有的父子关系。在交互式滑动过程中，Vertical Bars会保持源工具栏的显示状态，直到手指抬起且手势完成。标准的工具栏过渡效果会在Web页面稳定后开始。 projected Web工具栏的源元素会保持隐藏状态，而原生轨道输入功能会在滑动操作稳定之前暂停。水平工具栏则会逐帧跟随页面的动画进度。自动的位置识别功能会根据位置进行匹配，因此当某个操作需要按照重新排序的方式执行时，需要使用明确的键来触发该操作。

### 其他设置

| 设置                                | 默认设置         | 含义                                                                                                                                                     |
| -------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`                                 | `document.body` | 连接的源代码子树。其外部的控制元素不会被投射出来。                                                                                            |
| `verticalBars.enabled`                 | `true`          | 在可用的情况下允许轨道投影。                                                                                                                       |
| `verticalBars.placement`               | 省略         | 任择 `{ edge: 'leading' \| 'trailing', webHost?: HTMLElement }`. Edge is a preference, not a capability declaration.                                    |
| `extensions`                           | `[]`            | **实验性。** 特定应用的 SwiftUI/Compose 扩展。与`controls`和`ionic.auto`无关；应用程序自行决定何时返回内容。   |
| `ionic.auto`                           | `true`          | 启用自动的Ionic发现功能。设置为`false`将禁用该功能，包括本地布局的启用选项。明确的`data-native-ui`源和扩展仍然保持独立。 |
| `ionic.verticalBars.buttonProjection`  | `'system'`      | `'system'`使用原生样式；`'source'`项目支持Ionic样式。本地外观的覆盖优先生效。                                    |
| `ionic.verticalBars.buttonDefaultFill` | `'glass'`       | `'glass'`或`'solid'`用于没有明确填充色的源样式独立Ionic按钮。明确的填充色以及组内的默认透明色具有优先级。 |
| `ionic.verticalBars.popover`           | `false`         | 选择使用锚定在原生栏按钮上的Ionic弹出窗口功能。需要安装Ionic框架及其可选组件。                                                   |
| `debug`                                | `false`         | 将日志源元素和回退原因反馈给开发者控制台。                                                                                          |

### HTML备用导轨主机

`webHost`是一个可选的、以应用程序为风格的HTML备用框架。其要求如下：

- 与 `root` 同一文档关联。
- 在 `root` 之外，任一元素都不能包含另一个元素。
- 由应用程序进行样式设置和定位，包括任何保留的内容间距。

使用有限的`root`，例如你的`<main>`，并拥有一个兄弟主机；默认的`document.body`无法拥有这样的主机。如果没有主机，不可用的HTML rails会保留原始控件。Ionic现有的Rail布局使用了自己的回退适配器。

HTML目前支持按钮和返回按钮。Tab、Segment和FAB的读取器仍然是Ionic适配器；启用这些设置并不意味着可以从任意HTML中推断出相应的结构。

## 常见配置

```ts
// Ionic or HTML: all supported controls, rail support enabled by default.
const shell = await enableNativeUI();

// Alternative: automatic selection only in the rail.
const railOnly = await enableNativeUI({ controls: 'verticalOnly' });

// Alternative: automatically select only tabs.
const tabsOnly = await enableNativeUI({
  controls: { buttonGroup: false, button: false, backButton: false, tabs: true, segment: false, fab: false },
});
```

这些是替代方案：仅启动一个 shell。重复相同的启动设置会返回其句柄；不同的设置需要销毁之前的 shell。

`controls: false` 会禁用所有默认的选择和分组功能，而本地属性仍然可以启用。使用 `ionic: { auto: false }` 则完全禁用自动的Ionic发现功能。这两种设置都不会禁用显式的HTML源或扩展功能。

`verticalBars.enabled: false` 会在 Web 上保留导轨控件，无论是否进行了选择。这不会影响普通的控件。`data-native-ui-placement="element"` 可以保留控件的原始位置，即使设置了 `controls: 'verticalOnly'`。对于 Ionic 组，需要将位置设置到整个 `ion-buttons` 组上，这样其共享的原生界面就只有一个位置。

## 在自定义的Ionic应用中明确选择控件

在保留原生 Rails 和自定义扩展的同时，禁用自动 Ionic 投影：

```ts
const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#content')!,
  ionic: { auto: false },
  verticalBars: {
    enabled: true,
    placement: {
      webHost: document.querySelector<HTMLElement>('#rail')!,
    },
  },
  extensions: [myExtension],
});
```

```html
<main id="content">
  <ion-button>Keep this on the Web</ion-button>
  <ion-button data-native-ui="button" data-native-ui-placement="rail">Project this action</ion-button>
  <button data-native-ui="button">Project at its original position</button>
</main>
<aside id="rail" aria-label="Actions"></aside>
```

在每个源代码中保留原有的控件。显式的`ion-button`使用标准的按钮样式，因此支持的内容与样式规则仍然适用；该属性并不支持任意自定义的标记。`data-native-ui-placement="rail"`在系统提供时请求使用 Rail 布局。可以自定义`webHost`的样式，并在应用中预留空间；如果没有这个设置，不可用的 Rail 布局将保持其原始控制样式。未标记的 Ionic 控件仍会采用网页渲染方式。自动显示的组中包含显式标记的源控件，会保留在网页上，以避免重复显示该源控件。

明确的内在来源支持个人 `button`, `ion-button`,和 `[role="button"]` elements with `data-native-ui="button"` 或者 `"back-button"`. This does not opt existing `ion-back-button`, `ion-menu-button`, button groups, tabs, segments, or FABs into their Ionic-specific readers. Keep automatic projection enabled for the corresponding kind, use a standard explicit button with your own click handler, or register an extension for custom UI.

`verticalBars.enabled` 仍然控制着栏的可用性。若要在网页上保留某个特定来源，请移除其显式标记，或使用 `data-native-ui="disabled"`。

## 启动后更改轨道使用

```ts
await shell.disableVerticalControlArea();
await shell.enableVerticalControlArea();
```

这些方法会更改此外壳中的`verticalBars.enabled`属性，同时保留外观、控制和位置。在转移所有权之前，它们会移除现有的投影效果，而不会创建另一个外壳。调用这些方法是序列化的。在`destroy()`之后调用任一方法将会导致拒绝。

```ts
const lease = await shell.suspend(); // temporarily restore all Web controls
await lease.resume();
await shell.destroy(); // stop the shell and restore sources
```

禁用轨道投影不会删除应用程序的CSS或改变应用程序拥有的间距。如果需要，请同时更新您自己的布局。

## 在未观察到变化后请求支票

```ts
shell.markForCheck();
```

在更改不会引起DOM变化的属性或读取器状态时，可以使用此功能。它会安排检查、批量处理重复请求，并仅发送已更改的本地快照。该函数返回`void`；它不会等待本地操作完成或渲染您的框架的DOM。在销毁之后调用的函数将被忽略。请参阅[源检查和观察](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#schedule-a-source-check)。

## 了解为什么某个来源会留在网络上

请暂时在现有的启动选项中添加`debug: true`，然后重新构建Web应用。不要启动第二个shell来启用诊断功能：

```ts
const shell = await enableNativeUI({ debug: true, extensions: [myExtension] });
console.info(shell.getStatus());
```

Open the WebView developer console and filter for `[Native UI]`. Diagnostics include the DOM source when available. Each reason is logged once per source during that activation, so scrolling or repeated `markForCheck()` calls do not flood the console. Props, action payloads and application exception messages are not logged.

| 诊断                                            | 需要检查的内容                                                                                                        |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `web-fallback`                                        | 平台支持、原生插件注册、同步以及原生重建。                                               |
| `unregistered-extension`                              | 原生注册名称与DOM定义一致，在启动前运行。同时也会检查新插入的源。 |
| `reader-error` / `invalid-props`                      | Reader实现、仅JSON值以及64K大小限制。                                                      |
| `unsupported-placement` / `missing-tab-owner`         | 平台及原生标签页宿主，用于标签页附件。                                                             |
| `source-hidden` / `source-clipped` / `source-focused` | 可见性、裁剪/转换的祖先节点，或者聚焦的Web后代节点。                                             |
| `reader-opt-out`                                      | 您的阅读器返回了空值。                                                                                           |
| `unsupported-control`                                 | 支持的标记、易于理解的名称、修复了布局与样式问题。                                                      |
| `native-rejected`                                     | 原生属性解码、放置或设备支持。桥接层会报告拒绝情况，而不是原生异常。          |

`getStatus()` 对 shell 进行了总结，并非针对每个元素的诊断报告。正常的导航、暂停以及不支持的内容仍可能保留网页展示形式。在调查结束后可以关闭调试功能；这不会改变项目的资格。

## 现有应用程序

独立的`enableVerticalControlArea()`默认设置为`'verticalOnly'`。其`setPlacement()`辅助函数是一个过时的Web CSS适配器；对于Web布局，请使用主题的`setVerticalBarsLayout({ edge, inset })`。该功能的原生可用性来自插件的设备指标。

有关包分离、删除的选项以及部分控制默认设置的更改，请参阅[从1.2.1升级](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration)。

## 原生项目设置

SwiftPM会自动解析Engine。对于现有的CocoaPods应用程序，请在安装Engine作为直接依赖之前，在应用程序的`package.json`根目录下添加[Engine对等覆盖](migration.md#move-to-the-new-npm-package)。使用已安装插件所需的版本。

```sh
npm install "@webview-native-ui/engine@$(node -p "require('./node_modules/@webview-native-ui/capacitor-plugin/package.json').dependencies['@webview-native-ui/engine']")"
```

将引擎添加到 `ios/App/Podfile` 中现有应用程序目标中，但不要放在生成的 `def capacitor_pods` 块之外：

```ruby
target 'App' do
  capacitor_pods
  pod 'WebViewNativeUIEngine', :path => '../../node_modules/@webview-native-ui/engine'
  # Keep your other application pods here.
end
```

请调整项目布局的路径，并在升级 Native UI 时重复进行版本对齐操作。这是 CocoaPods 的兼容性设置，并非应用程序 UI 的逻辑。

## 实验性Liquid Glass捕获

在 iOS 26 及更高版本中，`experimentalInPlaceFilteringEnabled` 默认设置为 `true`。它启用了一种实验性的**私有 Apple API**解决方案，用于冷启动 Glass 快照。要通过 Capacitor 插件的启动 API 禁用此功能：

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const ui = await enableNativeUI({ experimentalInPlaceFilteringEnabled: false });
```

该选项同样可以从 `/core` 中访问，它属于独立的 Vertical Bars 启动程序，也可以通过低级别的 `NativeUI.configure` 进行配置。Android 系统会忽略该选项。启动程序会通过 Capacitor 桥接和共享的 Native 核心将布尔值传递给 `NativeUICoveredSnapshots.experimentalInPlaceFilteringEnabled`。如果省略该选项或设置为 `true`，则启用该功能；如果明确设置为 `false`，则禁用该功能。如果在运行时激活了冲突的启动选项，则会拒绝执行，需要在使用新设置之前先销毁现有的句柄。

这是一个适用于整个流程的原生 Engine 策略，因此在从其他 Engine 集成模块注册控件之前，请先对其进行配置。重新配置会重置此插件的控件和缓存的捕获数据；但其他集成模块的缓存则不会被重置。无需对原生 `AppDelegate` 进行任何修改。启用的路径会等待屏幕更新，这可能会增加捕获的延迟。非公开的 API 使用方式存在被 App Store 审核的风险，以及未来与 OS 的兼容性问题；禁用该选项并不会移除编译后的二进制文件中的辅助代码。
