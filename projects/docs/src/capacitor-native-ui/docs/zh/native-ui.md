---
title: "Native UI"
sourceRevision: "b93a2deb3618af9d095a953ff9af36abc099f5732e1e8501e1c0b833c390149e"
---

# Native UI

原生UI项目支持将Web控件集成到原生界面中。应用程序本地[扩展功能](native-ui-extensions.md)目前仍处于试验阶段。

Native UI为Ionic应用程序提供了基于Web内容的原生导航和操作控件。可选的Capacitor、iOS插件可以渲染支持的固定式Ionic控件，这些控件采用UIKit或SwiftUI的样式，并采用系统的Liquid Glass材质。页面内容、滚动效果、应用程序状态以及路由功能均保留在Ionic的WebView中。

请阅读[投影机制](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works)，了解共享DOM和原生展示模型。可以将此页面作为支持的控件和API参考。对于首次安装和示例操作，请先参考[Ionic设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)或[HTML设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)。

## 启用 Native UI

已经在使用 iOS 主题了吗？请遵循[将原生 UI 添加到您的主题](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/add-native-ui)。对于其他 Web 外观，请使用[原生 UI 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)。

将原生包作为直接的应用程序依赖项进行安装，以便 Capacitor 能够识别它：

```bash
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
npx cap sync ios
```

请先使用[标准配置](setup.md)。其主题预设、设备服务和单次启动调用默认包含垂直条。以下是运行时API参考，而非另一次启动调用：

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const shell = await enableNativeUI();
```

`enableNativeUI()`还会读取 WebView 的有效左上角圆角半径，并将其应用于页面过渡。若仅配置过渡而不启用原生控件，请调用：

```ts
import { configureNativeTransition } from '@webview-native-ui/capacitor-plugin';

await configureNativeTransition();
```

### iOS 上的滚动动量

默认情况下，原生控制操作会停止当前 WebView 的动量滚动，包括在 `ion-content` 内部进行滚动。为了在激活原生控件时保持动量滚动，可以采取以下措施：

```ts
await enableNativeUI({ stopScrollOnActivate: false });
```

此操作仅取消当前的滚动操作；它不会锁定滚动或安排后续操作。下一次用户操作会在内容具有交互性的位置开始新的滚动。覆盖层具有其自身的交互规则，关闭一个覆盖层不会重新执行被取消的滚动操作。Android和Web平台上的回退行为保持不变。与其他启动设置一样，更改此选项需要销毁当前的处理程序并创建一个新的处理程序。

快照准备使用与 Engine 1.0.7 相同的设置。默认设置为 `true` 时，空闲快照会等待滚动稳定后再进行捕获；而 native-view 接触模式会在新的几何测量和像素采集之前停止运动。将设置改为 `false` 则会禁用捕获前停止和激活时停止这两种行为。如果捕获失败或已过期，系统会保留正常的 Web 回退模式。

### 导航和原生构建

| 设置                               | 操作                                                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 主题中的`iosTransitionAnimation`    | 保持原样；原生过渡已经协调好了。                                                                                        |
| Ionic默认或自定义动画   | 配置 [过渡适配器](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#native-ui-transition-adapter). |
| 插件已安装或更新         | 运行 `npx cap sync ios`，然后重新构建原生应用。                                                                                        |
| SPM 或 CocoaPods                    | 保留现有的依赖管理器；两者都得到支持。                                                                                   |
| 可选的 CocoaPods 到 SPM 迁移 | 运行 `npx cap spm-migration-assistant`，然后将生成的 `CapApp-SPM` 包链接到 Xcode 中的应用目标。                             |
| 普通天然玻璃               | 需要 Xcode 26 及以上版本、Capacitor 9 以及 iOS 26 及以上版本。                                                                                                |
| Web、Android、SSR或更旧的iOS      | 保留网络实现。                                                                                                              |

无需按页面进行注册，无需组件列表，也无需原生回调或 Swift 视图控制器。

这是一个可选的功能。普通的`@rdlabo/ionic-theme-ios27`主题入口点不会导入Capacitor。原生运行时的入口点需要`@capacitor/core`，包括浏览器构建中的入口点。当`@webview-native-ui/capacitor-plugin`是Capacitor项目的直接依赖时，即使应用程序没有调用`enableNativeUI()`，Capacitor的同步功能仍然会检测并构建原生资源。

每个源元素的计算样式都解决了原生明暗外观的问题。有关主题继承、优先级、实时更新以及共享的垂直条行为，请参阅[明暗外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance)。

## 连接恢复

支持 iOS 二进制文件的普通控件、Vertical Bars、扩展功能以及原生弹出窗口共享一个连接检查机制。在文档可见的情况下，该机制每秒运行一次，且不会测量布局情况。它会检查原生会话、已确认的修订版本、附加的界面以及事件订阅，包括在覆盖层保留页面更新时的情况。

丢失的订阅会在不重复调用回调的情况下被替换。丢失的本地状态会从当前网页状态重建；点击、提交和扩展操作不会重新执行。连接检查会依次进行，超时时间为五秒；超时并不会取消底层的桥接请求。连续三次失败的检查会停止本地投影并恢复网页渲染，即使此时更新同步已经在等待重新连接。一次成功的检查会重置失败预算。在多次更新失败之后，一次成功的连接检查会允许再次进行状态同步；持续的更新错误则会保留现有的网页回退选项，而不是无限重试更新。旧的二进制文件会保持原有的事件和更新重试行为。

## 工具栏选择和分组

使用`controls`可以根据位置选择选择和分组：

```ts
const shell = await enableNativeUI({
  controls: {
    buttonGroup: 'verticalOnly',
    button: true,
    backButton: true,
  },
});
```

在这里，普通的工具栏操作可以单独进行项目化，而符合条件的轨道操作则可以组合在一起。所有六个控制字段都可以接受`true`、`false`、`'horizontalOnly'`或`'verticalOnly'`；省略的字段默认为`true`。对于轨道中的所有自动控制项，请使用`controls: 'verticalOnly'`。有关完整的表格，请参见[选择默认值](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#selection-defaults)。

`button` 选择组内或组外的普通操作，包括菜单按钮。`buttonGroup` 仅对已选中的操作进行分组。当 `buttonGroup: true, button: false` 时，如果没有明确选择，则不会显示任何普通操作。`backButton` 独立选择返回导航，包括 `ion-buttons` 中的返回按钮；返回按钮永远不会被归入普通组。

`ionic.auto` 用于启用或禁用 Ionic 的自动发现功能。明确的 `data-native-ui` 源和扩展仍然与 `controls` 和 `ionic.auto` 无关。

重新启动运行时以更改这些启动选项。

| 属性              | 适用于              | `true`                                                 | `false`                                                   |
| ---------------------- | ----------------------- | ------------------------------------------------------ | --------------------------------------------------------- |
| `data-horizontal-bars` | 普通放置      | 选择操作，或允许在`ion-buttons`上实现分组。 | 排除该操作，或禁用`ion-buttons`上的分组功能。 |
| `data-vertical-bars`   | 垂直导轨放置 | 选择操作，或允许在`ion-buttons`上实现分组。 | 排除该操作，或禁用`ion-buttons`上的分组功能。 |

在按钮/返回按钮上，这些属性控制选择；在`ion-buttons`上，它们仅控制分组。两者都不具有继承性。缺失、无效或空的值将使用匹配的`controls`默认值。垂直操作的启用条件及其资格规则详见[Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#explicit-action-selection-and-local-grouping)。

```html
<ion-buttons data-horizontal-bars="false" data-vertical-bars="true">
  <ion-button fill="clear">First</ion-button>
  <ion-button fill="clear">Second</ion-button>
</ion-buttons>
```

在符合其他条件的情况下，上述水平操作会分别针对各个项目进行。
"垂直"属性可以进行分组，但不会选择仅包含文本的子元素；
在每个按钮中添加`data-vertical-bars="true"`，以明确选择它们。

这些设置不会删除CSS或更改源布局。如果应用程序会删除
源组的玻璃样式，`controls: { buttonGroup: 'verticalOnly' }` 也阻止了
共享原生组界面。现有组件模式，固定工具栏，
仍然适用填充/颜色和外壳的退出要求。一个水平清除按钮
在`ion-buttons`内部，当禁用分组或
整个群体不符合条件。返回按钮永远不会成为普通群体成员。
水平局部覆盖会在实时中重新评估；垂直位置则保持不变。
per-page-visit rules. `data-projection="source|system"` remains a separate native
垂直显示设置。

独立的`enableVerticalControlArea()`函数默认将`controls`设置为`'verticalOnly'`。显式的源文件和扩展功能仍然保持独立。每个应用程序应使用一个启动项。

## 支持的标记

下表描述了普通的 Native UI。Vertical Bars 使用单独的 [工具栏操作规则](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#toolbar-actions)。

| Ionic组件                               | 支持的外观和放置方式                                                                        | 原生渲染                                                      |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `ion-button`                                  | 工具栏样式：默认样式；在未分组的`ion-buttons`中显示透明样式；或者采用`type="submit"`或`.button-submit`样式。   | Glass `UIButton`，以实心提交按钮而著称                  |
| `ion-buttons`                                 | 修复了工具栏问题，当两个或多个具有相同主题的`ion-button`或`ion-menu-button`子元素同时显示时的问题。 | 一个带有独立原生按钮的`UIGlassEffect`界面           |
| `ion-back-button`                             | 固定标题/页脚工具栏中的标准图标和颜色                                                  | Glass `UIButton`，使用解析后的Ionic标签/图标                 |
| `ion-menu-button`                             | 修复了主题玻璃内的工具栏`ion-buttons`部分                                                       | Glass `UIButton`；原始的Ionic菜单切换                          |
| `ion-tab-bar`                                 | 已修复制表符、仅图标/仅标签项、每项一个图标、点/文本徽章、选择和禁用状态的问题。  | `UITabBar` 和 `UITabBarItem`                                         |
| `ion-segment`                                 | 修复了工具栏问题，现在可以正常滚动文本了。 **或者** 每个项目一个图标                                              | `UISegmentedControl`                                                  |
| `ion-fab` / `ion-fab-button` / `ion-fab-list` | Glass FAB位于`ion-content`固定位置；包含一个主按钮和可选的方向列表。                  | 每个按钮都有一个独立的持久玻璃`UIButton`；一个FAB同步组 |

实心提交按钮（`fill="solid"`且`type="submit"`或`.button-submit`）也支持Ionic的`color`属性，例如`color="primary"`。它们醒目的玻璃光泽来源于解析后的网页背景颜色。在混合的`ion-buttons`容器中，这些按钮会单独显示，而不是共享一个玻璃表面。其他单独显示的横向`ion-button`元素的颜色限制保持不变。

对于普通的 Native UI，只有支持 iOS 模式的组件才符合条件。不需要使用主题变量；调用 `enableNativeUI()` 可以启用原生投影功能。如后文所述，显式启用的 Vertical Bars 与模式无关。在元素或祖先节点上，`ios-theme-disabled` 和传统的 `ios26-disabled` 始终会排除该节点。如果一个标签页/片段项目处于禁用状态，那么该项目的整个组在网页上仍会被保留。

### 选择退出原生投影功能

使用 `data-native-ui="disabled"`（或等效的 `native-ui-disabled` 类），仅禁用 iOS 和 Native UI，同时保留网页主题。这将排除该元素及其所有子元素。在运行时添加或移除该属性或类，可自动恢复网页渲染效果，或重新评估该元素的原生适用性。

仅确切的值`disabled`可以禁用该功能；空值或未知值则不会禁用。移除该属性可以恢复Ionic的自动投影功能。对于明确声明的HTML控件，请恢复原始的`data-native-ui="button"`或`data-native-ui="back-button"`值。或者，可以在父元素上设置`data-native-ui="disabled"`，以禁用子树，同时保留其子控件的声明。如果同时存在`native-ui-disabled`类，请也移除它。这不会禁用点击功能或改变Web主题。运行时拥有的`data-native-ui-projected`标记是独立的；应用程序不应设置它。有关之前的禁用属性，请参阅[migration](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#native-ui-naming-changes)。

```html
<ion-toolbar data-native-ui="disabled">
  <ion-button>Web glass button</ion-button>
</ion-toolbar>
```

在普通布局中，在共享界面中显式使用 `data-native-ui="disabled"` 或 `.native-ui-disabled` 可以使得该界面及其子元素在网页上保持禁用状态，这包括按钮组、标签栏、分段以及FAB列表。这与使用 `buttonGroup` 进行分组禁用是不同的。禁用搜索FAB或搜索页脚的任意部分会禁用原生搜索功能；如果标签栏仍然符合条件，它仍然可以正常渲染。

### 放置要求

仅仅玻璃的外观是不够的。普通的投影需要固定的控制方式：

| 控制或定位                                                                                    | 资格要求                                                                                                                         |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| 按钮、返回按钮、菜单按钮组及按钮部分                                                 | 工具栏直接位于`ion-header`或`ion-footer`内部，该控件没有`ion-content`的父级元素。                            |
| 直接位于标题/页脚中的按钮、独立工具栏，或滚动内容中的工具栏/标题 | 持续在线。                                                                                                                    |
| FAB                                                                                                    | 必须使用`ion-content`固定插槽。                                                                                              |
| 启用`.ios-theme-vertical-bars`风格的返回按钮                                                    | 项目可以位于固定工具栏之外，包括路由内容或持久化的应用外壳。Vertical Bars不需要使用`ios`模式。 |
| 压缩标题，已选择不参与的控件和已离开的页面                                                | 已排除。                                                                                                                           |
| 全宽前景模态窗口                                                                            | 可以参与 Vertical Bars；其他覆盖表面保持各自的布局。                                                     |

定位跟随控制结构作用,而不是`collapse`属性的存在。 固定信头和脚脚仍然符合 `collapse="fade"` 的条件: 淡化背景不会使控制卷动。 `ion-content` 中的页眉和脚脚没有提供固定工具栏控制( Ionic 的大标题版式中的滚动复制件) 。 当固定信头和冷凝信头同时存在时, 只能选择固定信头的背按钮 。 Vertical Bars 仍然可以在路由内容或持续外壳中选择一个独立的后退按钮; 这不能让滚动信头/脚的控制符合资格 。

将某个投影控件移动到被排除的位置会恢复其网页渲染功能；将其移回原位置则会重新评估其适用性。应用程序会自行决定在何处启用 Vertical Bars，以及使用哪种 Ionic 组件模式。

### 标签布局

| 源布局                                                        | 结果                                                          |
| -------------------------------------------------------------------- | --------------------------------------------------------------- |
| 默认设置为`layout="icon-top"`的等宽项               | 原生堆叠图标/标签布局，适用于iPad和横屏模式。 |
| `icon-start`, `icon-end`, `icon-bottom`, `icon-hide` 或 `label-hide` | 整个标签栏会保留在网页上。                                |
| 不等项宽                                                  | 整个标签栏会保留在网页上。                                |
| 起始、居中或结束位置                                       | 遵循源代码条目的顺序，包括 RTL。                          |
| 定向 `ion-icon` 图标设计                                       | 保留其渲染后的 RTL 翻转效果。                                |

原生条形图使用本地紧凑的水平方向和规则的垂直尺寸类别，而不会改变应用程序的尺寸类别。标签的尺寸和权重遵循网页快照的标准。

### 普通按钮分组

这些规则适用于 Vertical Bars 之外的情况：

| 源或设定                                            | 结果                                                                                                            |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `ion-buttons` 内的清除按钮                            | 可以单独进行项目开发。                                                                                         |
| 独立式清晰、坚固或轮廓按钮                    | 持续在网页上显示。                                                                                                 |
| 启用了分组功能，有两个或更多符合条件的清除按钮     | 一个具有独立功能的原生界面。菜单按钮可以组合使用。                                                  |
| 单个菜单按钮                                           | 将其父组作为表面使用。                                                                             |
| 分组已禁用，混合填充或不支持的组子项 | 符合条件的操作仍然可以单独进行。明确的子树退出遵循上述共享表面规则。 |
| 返回按钮                                                  | 切勿加入普通的行动小组。                                                                             |

### 不支持的内容

以下内容保留在网页上；该插件不会将任意应用程序的CSS翻译成UIKit样式：

| 区域       | 不支持的配置                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 按钮    | 自定义按钮颜色或自定义背景图标/颜色。                                                                                     |
| 容器 | 合并标题、滚动内容中的工具栏，以及普通的模态内容。有关详细信息，请参阅下方的 Vertical Bars 模态策略。 |
| 片段   | 可滚动/展开的段落以及段落视图的集成。                                                                            |
| 内容    | 复杂的插槽和不受支持的 SVG 功能。                                                                                           |

### 背景和备用切换

原生玻璃组件会显示其背后实际绘制的网页内容。现有的工具栏背景和标题模糊效果仍会影响该内容。如果需要在标题下方滚动内容，请使用Ionic的普通半透明标题/全屏内容布局；该插件不会移动页面内容或覆盖应用程序自有的不透明工具栏背景。

虽然网页输入设备拥有软件键盘，但普通控件在关闭时会返回到网页渲染状态，并重新进行评估。这同样适用于iPad的布局，因为键盘不会移动可视视口。原生搜索字段拥有自己的原生键盘和搜索界面。

当某个现有控件不再受支持时，其Web源会被标记出来，然后其原生覆盖层会被移除。这样可以避免出现空白的过渡状态，但Web/UIKit的更新并不是原子性的，可能会短暂地出现重叠。这种边界行为与普通页面导航不同，在普通页面导航中，未改变的共享原生标签页会被保留。

## 状态与事件

### 菜单操作

菜单按钮使用 Ionic 的默认/配置图标，或者支持的插槽图标/标签。原生激活时，会点击原始的 `ion-menu-button`，同时保留 `menu` 的定向设置。非默认菜单按钮类型（`submit` / `reset`）则保留在 Web 端。`disabled`、`autoHide`、菜单可用性和分割窗格的可见性会根据实际的 DOM 结构进行调整。打开菜单会恢复 Web 端的控件，并移除它们的原生覆盖层；关闭菜单则会重新投影符合条件的控件。

### 标签几何结构及状态更新

DOM负责标签、SVG内容、位置、选定值以及应用程序行为。`ion-tab-bar`本身是位置参考；UIKit负责内部边距和面板大小调整。在投影之后，运行时会将测量的原生宽度应用到Web栏上，并在Web回退期间保留该宽度。布局请求仍然使用原始的CSS宽度，以防止重复投影导致栏位不断缩小。视口、位置和源代码的更改会使测量失效；销毁运行时会恢复原始的CSS设置。那些不报告宽度的旧版原生二进制文件会保留主题的样式设置。

| 源视图                                                          | 原生行为                                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| 源条矩形                                                        | 尺寸提案和放置锚点，考虑到 UIKit 较大的外部框架。 |
| `tab-bar-position-start`, `tab-bar-position-center`, `tab-bar-position-end` | 水平锚点，包括RTL；类名称的更改会自动同步。         |
| `slot="bottom"` / `slot="top"`                                              | 保留相应的上下边缘。                                       |
| 支持的堆叠布局和标签排版                               | 请遵循网页快照。即使有填充定位，UIKit也会限制内容宽度。 |
| 徽章或标题更新                                                      | 保留原生项目标识，并在同一锚点处重新测量。                  |
| 不同的原生宽度或高度                                            | 不会拒绝投影效果；图标不会被拉伸以强制使用CSS项宽度。    |
| 无法识别的原生布局                                                  | 恢复网页渲染。                                                          |

Web主题的标准外观目标包括：

| 测量                              | 目标                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 2/3 个标签                               | 最小标签宽度接近188/274点，在可用视口宽度内，长标签会自动扩展。 |
| 视口宽度至少为768像素，占4/5的标签数量 | 字体宽度分别接近336/414点。较小的视窗仍保持手机尺寸。                    |
| 栏高                               | 62点字                                                                                                    |
| 选择高度/内嵌                 | 54磅 / 4磅                                                                                              |
| 相邻按钮                         | 像 UIKit 控件一样进行重叠。                                                                            |

这些目标并不保证与自定义字体、图标或标签完全一致；UIKit会自行确定固有宽度。图标和标签的对齐方式是根据模拟器截图来检查的。该插件在测量原生标签页子树时，不会考虑私有类名或固定的内边距修正。

运行时重新检查：

- 结构变化、受影响的暗根以及尺寸调整。
- 页面生命周期事件和覆盖层。
- 祖先 `display: none`、`hidden`、主题类、组件移除以及禁用状态的变更。

在点击原始的Ionic元素之前，会先检查原生触摸事件是否与当前的DOM和修订版本相匹配。

### 表单和片段值

For forms, retain `ion-button type="submit"` and the form's existing submit handler. An external form is still passed as `[form]="formRef"`. The plugin does not call `form.submit()`, add a second submit path or change Angular form ownership. Segment values retain their original type because the original `ion-segment-button` is clicked; programmatic value changes do not emit a synthetic `ionChange`.

### 文本和插图

标签使用本地文本。 SVGs 并解决 `ion-icon` SVGs (包括 `name` 变化和变化 `name`)在显示比例尺上进行脱光,并缓存。 SwiftUI标签页 SVGs 文字颜色后面的文字颜色使用本地模板转换, 所以图标和标签会一起改变选择颜色, 而不等待其它桥图像。 多彩标签艺术作品保留其原始颜色。 外部引用, `<use>`,动画,嵌入 HTML/图像, SVG 文本和样式表不在此列。网络字体和任意的空格布局不完全复制。

### 触摸、徽章与可访问性

原生主机仅接受原生控件中的输入。Tab交互和可访问性由标准的[UITabBar](https://developer.apple.com/documentation/uikit/uitabbar)控件提供。空白区域会将触摸传递至WebView。Ionic iOS默认会隐藏空白徽章。可见的空白`ion-badge`会变成原生通知点；非空白的徽章会显示其文本。徽章的背景和文本颜色来自计算后的DOM样式，包括Ionic的`color`调色板。隐藏或移除的徽章会清除原生徽章。标签页使用UIKit的标准标签页控件进行选择、触摸行为、徽章和可访问性，同时保留在选择更新过程中的项目标识。UIKit负责测量栏内的项目布局，因此任意的CSS项目放置方式无法再现。原生控件将名称、禁用/选中特性以及徽章暴露给可访问性；在Web可访问性中，这些元素是隐藏的，但在UIKit中则会被显示。这并不能保证Web和UIKit之间的VoiceOver遍历具有完全相同的效果。

## 可搜索的标签页

现有的`attachTabBarSearchable(tabBar, fabButton, footer)`注册项在支持其底部标签栏和玻璃搜索控件时，会自动使用原生搜索功能。无需添加新的组件选项、路由、原生设置或页面监听器。普通的标签栏继续使用`UITabBar`；水平可搜索的组则使用持久的`UITabBarController`、`UITab` / `UISearchTab`以及`UISearchController`。原始的Capacitor WebView将继续渲染结果并处理导航操作。

通过垂直条，原生导航栏会保留每个标签及其选择状态。SwiftUI的`searchable`和`searchToolbarBehavior(.minimize)`提供了系统搜索按钮、字段、关闭控件以及在同一原生导航界面内的过渡效果。苹果会根据当前设备的布局来确定这些元素的放置位置，并在系统搜索启动时聚焦原生字段。输入、焦点设置、清除和提交事件使用与水平搜索相同的接口。一旦启用垂直条，Web投影会将注册的搜索按钮放置在可见的垂直标签上方，或者当标签隐藏时放置在导航栏底部，并将激活事件转发到原始的FAB。当可用时，原生搜索会替代Web投影。Web搜索的展示方式也会保留垂直标签。

Search registration does not bypass placement restrictions. Its searchbar and close button must be in fixed footer toolbars. Its trigger must belong to an `ion-fab[slot="fixed"]` 直接在内 `ion-content`, or directly on the existing non-scrolling `.ion-page` layout. A wrapper inside scrolling content is not a fixed slot.

对于水平标签栏，一旦支持搜索的布局被测量出来，Native UI就会在注册过程中保持可搜索的控制器，即使页面正在过渡或暂时不可用（`available: false`）。在隐藏页面上进行首次注册时，普通标签栏会一直保持，直到搜索控件能够被测量出来。同一个控制器会管理休眠标签栏和激活的搜索功能。在休眠状态下，其视图会适配到源`ion-tab-bar`中，以保持普通标签栏的源宽度。UIKit可以限制小标签组的宽度。UIKit负责安排搜索按钮的位置，位于标签栏旁边。如果UIKit无法将水平搜索组适配到源布局，那么搜索功能将留在网页上。符合条件的标签栏会保持原生样式，除非它们会覆盖网页上的搜索触发器；重叠的标签栏也会留在网页上。在目标页面完成进入之前进行注册（例如在`ionViewWillEnter`中）；一旦搜索控件能够被测量出来，就会开始进行投影操作。

开启搜索保留了选中的 Ionic 标签, 并且不会自动显示键盘( `automaticallyActivatesSearch` 停止运行) 。 关闭键盘时, 输入字段或拨打 `ion-searchbar.setFocus()` 。 在进行搜索的同时, Native UI 冻结了网络布局投影, 并将Capacitor 键盘调整为 `none` ; UIKit 在会话期间拥有制表/ 搜索铬, 但没有设置框架。 关闭搜索将普通标签恢复到源位置 。 普通本地标签保持乐观选择, 直到 Web `selected` 状态赶上为止 。 输入事件和应用程序 `value` 更新会持续到桥另一端搜索结束 。 触发器解析 SVG 、 无障碍标签和搜索图标预测从 Ionic10 开始, 包括 `ion-icon name` 。

Native edits pass through Ionic's input handlers, preserving `ionInput`  ⁇  `ionChange`, `ionFocus`, `ionBlur`,和 `ionClear`方案 `value` 更改不发布 `ionInput`; 区分同步应用校正和固定的本地输入。 土著编辑拥有标记文字和关节。 通过页脚的密切动作返回时保留了值,不释放 `ionCancel` 或者 `ionClear`.

### 支持的搜索配置

| 区域                       | 原生支持                                                      | 持续存在于网络世界中                                                                                         |
| -------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 搜索组               | 注册后可搜索的标签页，带有iOS模式的玻璃搜索栏。        | 通用独立搜索栏和经典搜索栏。                                                      |
| 键盘和文本设置 | 标准搜索键盘和默认的自纠正/大写功能。 | 自定义输入模式、回车键提示、最小/最大长度、自动完成、自动纠错或拼写检查设置。 |
| 清除/取消控制      | 默认清晰控制，无内部取消按钮。                   | 自定义清除图标或内部取消按钮。                                                           |
| 状态与重点            | 同步 `disabled`、`placeholder`、`value` 和 `setFocus()` 属性。   | 不支持的组配置使用网页渲染。                                                        |

### 搜索生命周期和恢复

页面关闭、覆盖层、主题排除以及丢失的原生所有权会关闭原生展示，同时保留最新的同步/应用数据。后续的搜索将从该关闭状态开始。注册信息在缓存的页面转换中仍然有效；无需在每次返回时重新连接。桥接等待时间是有限的。当打开请求失去桥接时，其待处理的进入操作可以通过现有的Web动画完成。断开连接的桥接无法恢复从未传递给JavaScript的原生字符。

替换已注册的`ion-searchbar`或其输入组件会终止旧的编辑会话。替换后的组件会保留其自身的应用程序值，并在重新打开时启动一个新的原生会话。

在启用状态下，Native UI会抑制 WebView 的顶部滚动边缘效果，因为 Ionic 已经绘制了标题边缘。这样可以避免在 OS 和 Web 主题不同时出现第二个深色渐变效果。在销毁时，原始设置会恢复。

原生搜索控制器在其自己的键盘上仍然可见。其他 projected 控件被隐藏，而 Web 输入则会打开键盘。UIKit 自身的可访问性和 Reduce Motion 行为适用于标准控件；但完整的 VoiceOver 遍历功能尚未得到验证。

原生标签，包括可搜索标签和 Vertical Bars，会使用所选的 Ionic 标签按钮的计算出的前景颜色作为原生选择色调。这一做法遵循了 `--color-selected` 的规定，即每个标签都有独立的覆盖设置，而明暗主题的变化则无需单独使用 RGB 调色板。如果没有选中标签，或者没有支持的计算出的 RGB 颜色，那么就会使用系统色调。带有 Ionic `color` 调色板的标签栏也会保持系统色调：它们的网页对比色假设有彩色背景，而原生玻璃界面无法再现这种彩色背景。普通颜色、禁用颜色、标签以及玻璃背景都遵循原生设计；彩色的网页背景则无法被再现。

## FAB 行为

FABs保留了Ionic的`activated`、每个子元素的`show`、`close()`以及原有的点击处理程序。多个列表、初始展开、小按钮以及`edge`都使用了每个按钮的预设布局。原生界面则展示了Ionic的错开显示效果，而无需添加额外的计时器或开闭控制器。主按钮的图标通过解析后的`closeIcon`进行渐变切换；而“减少动画”功能则会禁用此渐变效果。原生FAB按钮实例在开闭过程中依然保持不変。源代码中的FAB在普通的开闭过程中依然保持原有的显示效果。

### FAB资格

一个不受支持的子进程即使在列表关闭的情况下，仍然会持续占用整个 FAB 资源。

| 区域       | 支持                                                         | 持续存在于网络世界中                                              |
| ---------- | ----------------------------------------------------------------- | --------------------------------------------------------------- |
| 外观 | 标准圆形玻璃。                                          | 彩色实心按钮或自定义主机背景/形状/动画。 |
| 内容    | 文本及已解决的静态 SVG/`ion-icon` 数据，包括 RTL 的镜像数据。 | 不支持的艺术作品。                                            |
| 操作    | 原始的点击处理程序。                                          | 提交/重置或 `href` FABs。                                    |
| 放置位置  | `slot="fixed"` on a direct child of `ion-content`.                | Non-fixed placement or `slot="fixed"` on a page sibling.        |

例如，演示中的红色背景`floating-action-button-fixed`页面保留了其网页外观。

在FAB、列表或按钮上自定义主机动画或过渡声明会使该组保持在网页状态，直到被移除。按钮的变换支持标准的身份和隐藏子元素比例（0），而不是自定义比例。对于`display:none`列表中的子元素，即使声明了自定义变换，浏览器仍可能报告计算出的变换为`none`。当布局可用时，这些变换会被检查；如果需要，整个FAB会恢复到网页状态。该插件不会解析应用程序样式表，也不会临时打开列表来预测隐藏的布局。

## 过渡与恢复

The built-in `iosTransitionAnimation` prepares native controls before starting the Web animation. Supported fixed toolbar controls remain native; moving page controls return to Web presentation. Interactive progress and completion/cancellation are queued while preparation is in progress. Stationary shared tabs are retained. First render and transitions without an animation builder are covered by the startup runtime and Ionic lifecycle events. Default Ionic and custom navigation builders can use the same integration through `withNativeUITransition()`, exported by `@rdlabo/ionic-theme-ios27`. 请参阅 [连接您的导航动画](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#2-connect-your-navigation-animation) 用于设置。

普通的原生/网页切换共享 180 毫秒的不透明度渐变效果，包括 Vertical Bars 在双向切换中的表现。正在离开的视觉元素无法接收输入或获得焦点。使用“减少运动效果”和模态展示时，应采用即时切换方式；搜索控制器则保持由 UIKit 管理的过渡效果。

通过Tab键切换，可以跳过Web/原生界面的过渡效果，这样即将退出的UIKit界面就不会在下一个标签页上持续显示。检测使用的是路由器URL，而不是`ionViewWillLeave`中的当前选中的标签页（以及普通的`ionTabsWillChange`/`ionTabsDidChange` DOM事件）。通过导航适配器，垂直工具栏使用原生推送/弹出工具栏动画；在交互式滑动过程中，它们会保留原始工具栏，直到手势完成。水平工具栏导航则保留相应的原生界面，原生地准备新的目的地，并在页面进度变化时淡出未匹配的输出界面。取消操作则会使界面恢复原来的状态。退出时使用的是不透明度，而不是系统导航栏的模糊效果。有关身份规则及旧版原生二进制文件的行为，请参阅[工具栏按钮对应关系](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#toolbar-button-correspondence)。

标准 Ionic 覆盖层会暂停普通的原生投影功能，直到解除暂停。Vertical Bars 则采用不同的策略：

| 表面或状况                                                                                      | Vertical Bars的行为                                                                                |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| 网页提示框、普通弹出窗口或传统选择框覆盖层                                                      | 保持原生 Rails 的可见性、更新和互动性。                                                |
| 弹出窗口从 Vertical Bars 按钮打开，在网页上显示。                                               | 将轨道返回到网页投影状态，直到完成，包括原生拒绝或准备失败。 |
| 警报、操作提示或加载中                                                                            | 恢复网页渲染，使覆盖层及其渐变背景能够正确地覆盖控件。           |
| 菜单                                                                                                      | 保留现有的原生 Rails 行为。                                                               |
| 全宽前景模态窗口                                                                               | 将模态框的控制项投影到页面上，而不是投影到被覆盖的页面上。                                  |
| 无法使用 Vertical Bars 的模态窗口                                                                       | 恢复网页渲染功能。                                                                                |
| 显式暂停、不可用的原生布局、隐藏文档或不受支持的键盘/视图端口几何结构 | 保留现有的备用行为。                                                              |

只有在每次需要上网进行关闭的覆盖之后,才能恢复土著投影。 Vertical Bars 如下所述,popover 保留了自己的 SwiftUI 演示文稿和输入处理。 不支持的可搜索- tab 配置使用现有的 Web 动画, 并用 Web 玻璃手势共享此所有权 。 CSS 支持的含有表面的运动也导致临时网络转换。

在退役过程中，源内容会被恢复，并允许其重新进行渲染，之后才会移除其原有的覆盖层。在获取过程中，只有在成功获得当前原生响应后，源内容才会被显示。延迟的响应会按照每个控件进行重新验证：现有的符合条件的控件会保留其原有的覆盖层，而内容更新则会在之后进行。只有被移除或不符合条件的源内容才会返回到网页中；新获得的源内容则需要得到明确的确认。普通的页面变更不会触发全局清除操作。UIKit的标签页实例和项目会被保留，且相同的框架/选择不会被重新应用。重复的或过期的激活操作会被丢弃。WebKit和UIKit仍然会分别进行渲染：这种实现方式避免了故意创建空白框架的情况，但无法提供与OS级别相同的原子合成保证。在推广之前，请先对应用程序支持的模拟器上的自定义过渡效果和覆盖层进行验证；未知的覆盖层系统不在自动集成合同的范围内。

在一次桥接更新失败之后，运行时会保持连接状态，并使用最新的DOM进行状态同步。它不会重新执行点击或应用程序操作。正常成功的更新会保留快照去重功能。重试可能会延迟一次额外的更新尝试；每次桥接更新的超时时间为五秒，而包含在内的导航刷新则保持原有的五秒截止时间。对于支持共享连接恢复的二进制文件，如果重试失败或版本不匹配，则会等待成功握手后再进行下一次同步尝试；如果连续三次握手失败或再次同步失败，则恢复网页渲染。较旧的二进制文件在重试或版本不匹配失败后会立即恢复网页渲染。过期的导航截止时间也会停止原生投影。一旦停止，它将不会自动重新连接。`getStatus().reason`会报告失败原因；当网页回退仍然处于活动状态时，公共句柄会报告`state: 'web'`，而不是`stopped`。要故意重试，请调用该句柄的`destroy()`方法，然后再次调用`enableNativeUI()`。

在必要的启动桥调用中出现失败或超时时，会返回一个Web备用处理程序。如果不禁用原生控件，可选的WebView指标可能会失败。`destroy()`函数会等待清理操作完成；重复调用会共享其完成状态。在清理过程中请求新的激活操作时，需要等待清理完成，即使应用程序调用`destroy()`时也没有等待清理完成。当下一个应用程序操作依赖于清理时，需要等待这些承诺的实现，并处理任何拒绝情况。

用于诊断或应用程序清理：

```ts
const shell = await enableNativeUI(); // repeated calls share the runtime
console.log(shell.getStatus()); // state, projected control count, update count, failure reason
await shell.destroy(); // restore DOM, remove native controls and release listeners/cache
```

通过调用启动API可以启用投影功能。部分设置会覆盖默认设置。

```ts
const shell = await enableNativeUI({ controls: { tabs: false } }); // automatic Ionic projection except tabs
await shell.disableVerticalControlArea(); // retain ordinary native controls
await shell.enableVerticalControlArea();
await shell.destroy(); // stop all projection
```

有关默认设置、仅Rail用法和生命周期方法的详细信息，请参见[所有配置选项](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration)。对于没有Ionic的明确HTML源，请参见[与框架无关的设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)。

### 固定在 Vertical Bars 上的弹出窗口

**原生弹出式展示仅适用于 Vertical Bars。** 需要使用已被认可的原生 Vertical Bars `ion-button` 锚点；启用 `ionic.verticalBars.popover` 并不会使普通的工具栏或弹窗成为原生功能。此功能也适用于独立的 Vertical Bars 运行时，无需启用完整的 Native UI。

启用 `ionic.verticalBars.popover`，可以从已接受的原生 Vertical Bars `ion-button` 控件中显示弹出窗口。默认情况下，Ionic 按钮的自动投影功能已启用；当 `ionic.auto` 设置为 `false` 时，可以使用 `data-native-ui="button"` 标记单个锚点。

```ts
await enableNativeUI({
  ionic: { verticalBars: { popover: true } },
});
```

通过 `enableVerticalControlArea()` 也可以实现相同的功能。可以使用 `ion-popover`，其中 `trigger` 用于标识要显示的按钮；或者将按钮的点击事件传递给 `PopoverController.create({ event, ... })`。该按钮必须由原生 Vertical Bars 接受；常规工具栏按钮、主体控件以及被拒绝或无效的锚点仍会保留 Ionic 的网页呈现形式。

当 Vertical Bars 返回到网页渲染时，运行时会测量当前原生后退按钮、工具栏操作以及标签界面，并在移除这些元素之前进行相关处理。网页回退机制会利用这些矩形区域进行绘制，然后再移除原生元素。这些测量值与源元素和视口相关；如果无法获取测量值，则会使用 CSS 的布局方式。这样能够确保元素的放置和大小保持一致，但网页中的图标和元素渲染效果仍可能与系统默认样式有所不同。

在准备、展示和关闭过程中，页面的原生控件始终保持显示状态。如果同一个原生锚点在接受点击时，Ionic 仍在关闭状态，那么一次激活会被保留，并在清理后重新验证；重复的点击会合并。Ionic 在初始化内容时准备其子 WebView，完成 Web 进入动画，而不会在隐藏的源主机后面产生移动效果，并通过按钮的标准 SwiftUI 弹出窗口进行展示。它不会重新调整源 WebView 的大小或重新定位它。Ionic 保留其控制器、生命周期、实时应用程序处理程序以及关闭数据；实时内容会暂时移动到子文档中，并在清理过程中恢复。

原生弹出窗口参与上述共享连接恢复过程。如果错过了原生 dismiss 操作，会与 Ionic 进行同步。如果在 Ionic 仍然需要该展示内容时（包括 `backdropDismiss: false` 情况），展示内容会丢失，适配器会重新连接相同的实时内容，而不会重新执行打开操作。如果某个锚点不可用，会恢复网页内容并释放保留的控制项。

一次只能传递一个弹出窗口。在子文档中创建的嵌套弹出窗口或模态窗口会在子文档关闭之前作为实时元素被移回源文档，包括附加在传递内容外部的覆盖层。它作为Web覆盖层继续存在，具有其处理程序和关闭数据；其展示事件不会重新播放。打开另一个覆盖层或菜单、离开页面、暂停外壳或失去原生布局都会恢复Web渲染。模态窗口、表单和警报的传递不在此功能范围内。

原生展示拥有箭头、角落和动画效果；自定义的Web进入/离开动画不会替代这些效果。源进入构建器仅运行一次，持续时间为零，且不包含延迟（包括子动画），使用原生锚点矩形作为默认的`reference="trigger"`布局，并为Web fallback提供可见状态。明确的`reference="event"`会保留Ionic的事件坐标语义。如果未指定`enterAnimation`，则会使用此包的iOS弹出窗口构建器。可以在覆盖层上设置`enterAnimation`，以使用自定义构建器，而不是依赖全局的`popoverEnter`配置。Material Design（`md`）弹出窗口仍遵循Ionic的Web展示方式。初始内容尺寸来自Ionic。

#### 弹出窗口 fallback 条件

该中继器复制文档和弹出窗口的阴影样式，并保留内容边框间距。在演示之前，它会比较在源尺寸下选定的计算布局和外观属性。

| 条件                                                 | 结果                         |
| --------------------------------------------------------- | ------------------------------ |
| 检测到样式/布局差异                         | 恢复实时网页弹出窗口。 |
| 不支持的祖先视觉效果或尺寸容器    | 恢复实时网页弹出窗口。 |
| 内容超过1,000个元素                            | 恢复实时网页弹出窗口。 |
| 镜像的祖先属性或源头部样式发生了变化 | 恢复网页渲染。        |
| 准备失败或原生锚点不可用     | 恢复 Web 弹出窗口。      |

当 rail-button 弹出窗口返回到网页时，rail 也会保持网页投影状态，直到弹出窗口关闭。此兼容性检查并不保证可以处理任意的 CSS 规则（包括伪元素和动态 CSSOM 更改）、文档绑定查询，或者实现完全的 VoiceOver 和硬件键盘兼容性。

### 自定义覆盖式悬挂

对于 Native UI 无法检测到的自定义模态窗口或覆盖层，在显示之前需要先获取暂停权限。恢复的暂停权限意味着预测到的控件已返回到 Web 渲染模式。在关闭后，务必释放该权限。

```ts
const suspension = await shell.suspend();

try {
  await modal.present();
  await modal.onDidDismiss();
} finally {
  await suspension.resume();
}
```

对于由自定义覆盖层覆盖的非交互式背景，可以使用 `shell.suspend({ covered: true })` 来重用已准备好的原生图像。此功能适用于没有 Ionic 或主题 CSS 的 HTML 源。图像保留原生捕获时的尺寸及其与源 DOM 的偏移量；它们不会重新调整应用程序控件的尺寸。浏览器会结合源图像进行后续的转换和缩放操作。覆盖层关闭后，可以恢复实时 Native UI。在演示路径上不会捕获任何图像；缺失的图像或不受支持的原生二进制文件将保留现有的 Web 回退方案。Android 应用本地化的 Compose 扩展在 API 26+ 版本中同样使用相同的切换方式，包括用其背景捕获的半透明内容。当 Web 控件需要保持交互性时，应使用纯 `suspend()` 方式，包括导航功能。纯悬浮模式优先于嵌套的覆盖模式。

暂停功能可以嵌套使用，而`resume()`方法具有幂等性。原生投影功能仅在所有活跃的暂停操作释放后才会恢复，使用的是当前的DOM，而不是过时的快照。

原生材质和控制界面外观遵循当前的iOS版本；仅通过安装此主题，iOS 26设备无法获得iOS 27的外观。

## 支持 iPhone Duo

从版本 2.0.0 开始，包括独立运行的 Vertical Bars 在内的 iPhone Duo 支持已经稳定。

独立的垂直控制区域入口点（`@webview-native-ui/capacitor-plugin/vertical-bars`）可以与应用程序提供的Web布局配合使用。主题包提供了一个[独立导轨样式表](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout)，即`@rdlabo/ionic-theme-ios27/dist/css/vertical-bars.css`，无需加载完整的iOS 27外观即可使用。对于这种使用场景，可以调用`enableNativeUI({ controls: 'verticalOnly' })`；其默认设置会针对放置在垂直区域中的控件。已经调用`enableNativeUI()`的应用程序应保持单一的运行时，而不是同时启动两个。有关完整的设置，包括铰链姿态以及对于完全不使用此外壳的应用程序的分隔面板布局，请参阅[设备布局和分割面板](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout)。

Vertical Bars在系统栏中使用了SwiftUI的`TabView`和工具栏。Ionic负责处理标签、图标、选中/禁用状态以及操作功能。有关栏位布局、原生回退方案以及支持的覆盖层，请参阅[Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars)。

In Vertical Bars, automatic selection of fixed-toolbar `ion-button` actions requires an `ion-icon` or SVG with `slot="icon-only"`; `data-vertical-bars="true"` can explicitly select other supported buttons. All fills and Ionic colors are eligible; submit buttons follow the same placement rule. Add `.ios-theme-horizontal-only` to a button or its `ion-buttons` group to keep it horizontal. See [工具栏操作](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#toolbar-actions) 用于放置和排除规则。

**原生按钮外观：** Native vertical buttons default to `buttonProjection: 'system'`使用 `source` to project Ionic fill and colors, with `data-projection="source|system"` or the equivalent `ios-theme-projection-source` / `ios-theme-projection-system` classes for local exceptions. These settings affect native vertical `ion-button` 和 `ion-menu-button` actions only. Horizontal controls and Web clones keep their existing behavior. See [选择按钮外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#choose-button-appearance) 用于优先级和填充规则。

如果您希望保持现有的主题，并用于独立设置，请参见[使用现有主题的iPhone Duo](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars)。

## Native UI API

以下生成的参考文档记录了 `enableNativeUI()` 返回的处理方式。底层的 Capacitor 桥接及其控制快照协议属于实现细节。

<docgen-index>

- [`enableVerticalControlArea()`](#enableverticalcontrolarea)
- [`disableVerticalControlArea()`](#disableverticalcontrolarea)
- [`markForCheck()`](#markforcheck)
- [`getStatus()`](#getstatus)
- [`suspend(...)`](#suspend)
- [`destroy()`](#destroy)
- [接口](#interfaces)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

一个可运行的shell。位置更改会保留所有其他启动设置。

### enableVerticalControlArea()

```typescript
enableVerticalControlArea() => Promise<void>
```

在可用时启用轨道投影，同时保留其他设置。销毁后拒绝。

---

### disableVerticalControlArea()

```typescript
disableVerticalControlArea() => Promise<void>
```

在不中断普通原生控件的情况下，将轨道源代码恢复到网页。在销毁后拒绝。

---

### markForCheck()

```typescript
markForCheck() => void
```

安排对源代码的重新检查。调用会合并；未更改的快照不会被发送。在销毁后或没有运行时环境的情况下，操作为无操作。

---

### getStatus()

```typescript
getStatus() => NativeUIStatus
```

返回当前的Web/原生投影状态。

**返回值：** <code><a href="#nativeuistatus">NativeUIStatus</a></code>

---

### suspend(...)

```typescript
suspend(options?: { covered?: boolean | undefined; } | undefined) => Promise<NativeUISuspension>
```

恢复Web控件，直到重新恢复。仅在后台无交互时使用；准备好的原生图像会保留其外观。

| 参数         | 类型                                |
| ------------- | ----------------------------------- |
| **`options`** | <code>{ covered?: boolean; }</code> |

**返回类型：** <code>Promise&lt;<a href="#nativeuisuspension">NativeUISuspension</a>&gt;</code>

---

### destroy()

```typescript
destroy() => Promise<void>
```

停止同步，恢复Web控件并释放原生资源。

---

### 接口

#### NativeUIStatus

| 属性            | 类型                                        |
| --------------- | ------------------------------------------- |
| **`state`**     | <code>'native' \| 'stopped' \| 'web'</code> |
| **`projected`** | <code>number</code>                         |
| **`updates`**   | <code>number</code>                         |
| **`reason`**    | <code>string</code>                         |

#### NativeUISuspension

| 方法     | 签名                    | 描述                                                                                    |
| ---------- | ---------------------------- | ---------------------------------------------------------------------------------------------- |
| **简历** | () =&gt; Promise&lt;void&gt; | 此次暂停将解除。在所有主动暂停解除后，原生投影将恢复。 |

</docgen-api>
