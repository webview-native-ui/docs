---
title: "Vertical Bars"
sourceRevision: "9119d5e5ced1f5c373d2c08224444c8e73c3cc25dcd6ae1ca9c94795564b3371"
---

# Vertical Bars

Vertical Bars将符合条件的Ionic控件或明确标记的HTML按钮移动到侧轨中，同时让原始元素继续作为标签、图标和行为的来源。该功能可以与iOS主题或现有的Ionic主题配合使用，而无需考虑铰链姿态或完整的Native UI设置。

在使用此参考文档之前，请先选择适合您的设置：

- **Ionic 具有自定义或默认主题：** [Ionic 轨道设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#try-it-in-your-existing-ionic-app).
- **不使用 Ionic：** [HTML 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)及其[设备栏设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#device-placement-for-vertical-bars)。使用 `/core` 和您自己的布局；下面的 Ionic 设置不适用。
- **现有的 iOS 27 主题和 Native UI：** [连接设备放置](#use-with-capacitor-foldable) 使用您现有的运行时环境。

本页介绍了设备插件集成、控制资格、原生外观和运行时选项。关于基于姿态驱动的Ionic分割面板，请参阅[设备布局和分割面板](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout)。

从版本 2.0.0 开始，Vertical Bars 和 iPhone Duo 的支持是稳定的。

有关所有默认设置和实时使用的`rail.enableVerticalControlArea()` / `rail.disableVerticalControlArea()`方法，请参阅[共享配置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration)。[纯 HTML 控件](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)使用相同的原生 rail 渲染器。

## 启用 Vertical Bars

将 Native UI和所需的Foldable设备状态插件作为直接的应用程序依赖进行安装：

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

对于Ionic，请遵循[标准设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars)：加载你的Rail CSS，配置导航，然后在开始运行之前连接Foldable的初始布局以及`layoutChange`事件。[下面的集成](#use-with-capacitor-foldable)还涵盖了现有的运行环境和应用程序自有的CSS。构建你的Web资源，运行`npx cap sync ios`，然后重新构建原生应用。

仅运行环境并不能为Web空间预留空间。在标准设置中，需要保留设备订阅；手动放置则属于[可选浏览器预览](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#optional-browser-preview)。如果已经启用了Native UI，则复用它，而不是启动另一个运行环境。

`/vertical-bars` 入口点需要 `@capacitor/core` 的支持，包括浏览器版本。仅使用主题的栏 CSS 即可，无需原生运行时。对于原生设置和导航过渡，请参考 [现有主题指南](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars)。

在支持的 Capacitor iOS 上，符合条件的控件使用原生 SwiftUI 渲染。Web、Android 和不可用的原生投影则使用 Web 克隆。浏览器预览可以验证布局和操作，但无法与原生按钮的外观进行比较。

## 布局与网页布局

该应用程序或主题拥有网页间距、栏位定位和备用样式。该插件会读取提供的Ionic布局与位置信息；它不会自行预留网页内容的空间。对于iOS27主题，可以使用其`setVerticalBarsLayout({ edge, inset })`辅助函数。仅支持原生平台的应用程序会使用自己的CSS；无需使用主题辅助函数。原生功能取决于设备指标，与网页布局无关。

该 [主题独立的轨道样式表](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout) supplies one ready-made layout. Its classes and CSS variables are not a requirement to install the theme package: applications may provide equivalent layout themselves. The runtime currently uses the `ios-theme-vertical-bars` class on `ion-app` to identify the rail layout, regardless of who supplies its styles.

## 适用于 Capacitor 和 Foldable

[`@erkamyaman/capacitor-foldable`](https://github.com/erkamyaman/capacitor-foldable) 在标准的 Vertical Bars 设置中，该组件是必需的。请按照上述步骤使用 Native UI 进行安装，并将其设备放置功能连接到您的网页布局中。Native UI 不会自动订阅 Foldable。

这些布局示例需要 **9.x** 版本的 Foldable，该版本在保留区域发生变化时提供 `layoutChange` 通知，即使轨道边缘和内嵌部分保持不变。如果您的应用程序使用的是旧版本，请使用 `npm install @erkamyaman/capacitor-foldable@^9` 进行更新，然后同步并重新构建原生应用程序。

| 所有者                | 责任                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| Foldable             | 报告初始的设备几何结构以及后续的布局/姿态变化。                              |
| 应用程序或主题 | 将解决的边缘、内嵌和工具栏原点应用于网页布局；在应用布局时保持默认设置。 |
| Native UI            | 独立检查原生Rail的可用性，并确认项目符合源控制要求。                 |

### 使用主题的Ionic布局

加载[rail样式表](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout)并挂载`ion-app`后，连接设备放置并启动运行时一次：

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const applyLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};
const listener = await Foldable.addListener('layoutChange', () => void applyLayout());
await applyLayout();
const rail = await enableNativeUI();
```

如果某个运行时已经处于活动状态，请保留它，并仅添加放置订阅。`setVerticalBarsLayout`会为RTL模式确定逻辑边缘；如果边缘为空，则恢复普通的Web布局。使用测量的内边距而不是固定宽度。保留主题的栏样式表；对于此集成，不需要Foldable的`ionic-tabs.css`。

当应用程序所有者被处置时，请删除其订阅并销毁其所拥有的运行时。

```ts
await listener.remove();
await rail.destroy();
```

### 使用应用程序自带的CSS，或不使用Ionic

使用相同的`resolveVerticalBarsLayout(Foldable)` / `layoutChange`连接，但将所有返回的布局值（`edge`、`inset`和`toolbarTop`）通过您自己的应用程序布局来应用，而不是调用`setVerticalBarsLayout`。将这种集成保留在应用程序自己的服务或模块中，而不是在路由页面中。空边缘意味着您的布局应恢复其正常的间距。对于Ionic，保留上述的横条布局类；对于纯HTML，使用 `/core` 条目。 [设备导轨设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#device-placement-for-vertical-bars). Foldable和Native UI都不提供应用程序的CSS。明确的HTML栏标记在CSS之外仍然保持激活状态；要将这些来源恢复到空边缘的原始位置，请调用`disableVerticalControlArea()`，然后在栏边缘恢复时调用`enableVerticalControlArea()`。将这些更改与您的布局更新一起序列化。

将网页布局的更新与原生功能分开处理：不要通过已弃用的 `nativeEdge` 选项来传递 Foldable 的相关信息。Native UI 会自行读取该功能。只有可选的浏览器布局预览才会替代这种订阅方式下的模拟布局。

对于铰链驱动的内容布局，请阅读`getFoldState()`并分别订阅`foldStateChange`。Hinge姿态不会选择控件或启用导轨；请参阅主题的[姿态订阅和分割窗格示例](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#read-the-device-layout)。

## 原生渲染

支持的 iOS 添加版本 `.ios-theme-vertical-bars` 仅修改系统移动到有形侧轨的控制措施。 Native UI 显示符合条件的标签、后向导航、菜单按钮和工具栏动作 SwiftUI `TabView` 工具栏和工具栏,一旦应用了该类。当 OS 报导铁路边, iPhone Duo 与 iOS 27.1 或以后——它必须同意应用的定位;有不同意见的报告将栏杆保留在网上。没有设备报告的边缘,投影保留其网络的后退。 投影偏好不能让不支持的本地轨迹成为不支持的本地轨迹。 SwiftUI 适应性安置和适应性安置 Liquid Glass 外表; Ionic 标签、图标、选定/残疾状态、路线、提交表格和单击处理器的源代码。

Tab badges come from a visible `ion-badge` inside the original `ion-tab-button`. Updating its text updates the native badge; hiding or removing it clears the badge. The native rail uses SwiftUI's system badge appearance. Web fallback keeps the original Ionic tab and badge, including its CSS colors. Ionic hides empty badges by default, so an empty badge must be made visible in CSS to request a notification dot.

```html
<ion-tab-button tab="inbox">
  <ion-icon name="mail-outline"></ion-icon>
  <ion-label>Inbox</ion-label>
  <ion-badge color="danger">3</ion-badge>
</ion-tab-button>
```

SwiftUI界面被裁剪并测试了与系统栏的兼容性。网页内容在该物理区域之外仍然可见且可交互。运行时在将操作转发给原始`ion-tab-button`之前，会乐观地更新标签选择，同时使用与其他原生控件相同的事件和旧版本保护机制。当使用相应的样式表时，覆盖布局遵循[主题栏布局](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#reserve-the-vertical-rail)；自定义布局则由应用程序自行负责。

### 原生弹出窗口（仅适用于 Vertical Bars）

只有以 Vertical Bars 已接管的原生 `ion-button` 为锚点时，弹出层才支持原生显示。独立的 Vertical Bars 运行时也支持此功能，无需启用完整的 Native UI。启动运行时时请显式启用该选项（`popover` 默认为 `false`）：

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

const rail = await enableNativeUI({
  ionic: { verticalBars: { popover: true } },
});
```

使用`ion-popover`组件，其`trigger`可以标识出需要显示的按钮，或者将按钮的点击事件传递给`PopoverController.create({ event, ... })`。普通的工具栏和主体弹出窗口仍然会显示在网页上。如果以栏为锚点的弹出窗口恢复到网页渲染模式，那么栏也会恢复到网页显示模式，直到被关闭。请参阅[原生弹出窗口的行为和限制](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#popovers-anchored-to-vertical-bars)。

## 工具栏操作

标准的`ion-back-button`可以从固定工具栏外部延伸出来，包括路由内容或持久化的应用外壳。`ion-menu-button`和其他工具栏操作则需要一个固定的工具栏。

默认 `ion-button` 当铁轨包含一个时, `ion-icon` or SVG with `slot="icon-only"`按钮必须在一个固定的按钮中 `ion-toolbar` 直接在内 `ion-header` 或者 `ion-footer`外滚动 `ion-content`.

| 图标标记                              | 放置位置                   |
| ---------------------------------------- | --------------------------- |
| `slot="icon-only"`                       | 垂直轨道               |
| `slot="start"`, `slot="end"`, 或无插槽 | 原始的水平工具栏 |
| 无图标                                  | 原始的水平工具栏 |

```html
<ion-header>
  <ion-toolbar>
    <ion-buttons slot="end">
      <ion-button aria-label="Done">
        <ion-icon name="checkmark-outline" slot="icon-only"></ion-icon>
      </ion-button>
    </ion-buttons>
  </ion-toolbar>
</ion-header>
```

所有填充色（`default`、`clear`、`solid`和`outline`）以及Ionic的颜色都遵循这一布局规则。在源按钮上，应保留可访问的按钮名称以及原有的点击或表单提交处理程序。`type="submit"`和`.button-submit`并不采用不同的布局方式。与`fill="solid"`结合使用时，它们会采用与按钮背景相匹配的显眼玻璃色调，从而与主题的提交强调风格保持一致。

该规则适用于单个按钮以及 `ion-buttons` 中的按钮，适用于普通页面和最顶层的全宽模态窗口。居中显示的模态窗口、菜单和弹出窗口会保持自己的工具栏布局。在某个组或单个按钮上添加 `.ios-theme-horizontal-only` 属性，即可使其保持水平布局。按钮的放置是在页面进入时决定的；修改现有按钮的内容或图标位置并不会使按钮在工具栏和导轨之间移动，直到页面再次进入。

在投影活动期间，所有内容都移入栏位的工具栏会折叠。包含标题、直接文本、其他内容或仅水平方向的控件的工具栏仍然可见。移除投影可以恢复原始的工具栏。

### 独立选择操作和分组

使用`controls`来配置工具栏的选择和分组。每个字段可以接受`true`、`false`、`'horizontalOnly'`或`'verticalOnly'`，省略的字段默认值为`true`。使用`controls: 'verticalOnly'`可以实现所有默认的选择操作。局部属性可以覆盖选择设置；显式的源和扩展属性仍然保持独立。请参阅[所有选择默认值](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#selection-defaults)。

| 选项        | 责任                                                                                                     | 它不擅长做的事情                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `button`      | 自动选择符合条件的`ion-button`和`ion-menu-button`操作，无论这些操作位于`ion-buttons`内部还是外部。 | 不选择返回按钮。                        |
| `buttonGroup` | 在现有的分组规则允许的情况下，允许在`ion-buttons`中选择的动作以组的形式呈现。           | 不选择、启用或禁用任何子操作。 |
| `backButton`  | 自动选择符合条件的`ion-back-button`元素，无需考虑它们所属的父组。                     | 不会将返回按钮与其他操作进行分组。      |

对于组中仅包含普通图标的按钮，且没有本地属性的情况：

| `buttonGroup` | `button` | 结果                                                       |
| ------------- | -------- | ------------------------------------------------------------ |
| `true`        | `true`   | 符合条件的按钮在小组满足条件时一起展示。  |
| `false`       | `true`   | 符合条件的按钮可以单独进行项目化。                       |
| `true`        | `false`  | 这不是普通的按钮项目；仅仅分组并不能选择任何东西。 |
| `false`       | `false`  | 不是普通的按钮项目。                                 |

这些结果仅涉及普通操作。返回导航、标签和原生功能
搜索是独立的。例如，要选择工具栏中的仅返回导航功能。
操作：

```ts
const rail = await enableNativeUI({
  controls: { buttonGroup: false, button: false, backButton: 'verticalOnly', tabs: 'verticalOnly', segment: false, fab: false },
});
```

这不会禁用标签投影或标签栏CSS。

### 显式动作选择与局部分组

使用 `data-vertical-bars="true|false"` on the element whose behavior you want to
覆盖。该属性**不会继承**。

| 元素                          | `data-vertical-bars="true"`                                                    | `data-vertical-bars="false"`                                    | 缺失或无效时的默认情况                     |
| -------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------- | -------------------------------------------------- |
| `ion-button` / `ion-menu-button` | 选择操作，包括支持的文字操作，这些操作没有仅用于图标的插槽。 | 将操作从轨道中排除。                               | `controls.button`和自动形状规则。       |
| `ion-buttons`                    | 允许对已选中的操作进行分组。                                    | 项目中的选择动作是单独进行的。                          | `controls.buttonGroup`与资格分组相关。   |
| `ion-back-button`                | 独立于其组选择返回导航。                             | 将此返回按钮排除在栏位之外。                         | `controls.backButton`与返回按钮的适用条件。 |
| `ion-tab-bar`                    | 选择符合条件的铁路选项卡及其原生搜索展示方式。                | 禁用原生 Rail 标签选择；现有的 Web 布局保持不变。 | `controls.tabs`和标签栏的适用条件。           |

该组的属性不会选择或排除其子元素。所有选择仍然受结构排除和轨道可用性的限制。

忽略为空或未知的属性值。要禁用自动操作
选择并明确选择一个文本按钮：

```ts
const rail = await enableNativeUI({
  controls: { buttonGroup: 'verticalOnly', button: false, backButton: false, tabs: 'verticalOnly', segment: false, fab: false },
});
```

```html
<ion-buttons>
  <ion-button data-vertical-bars="true">Save</ion-button>
  <ion-button>Cancel</ion-button>
</ion-buttons>
```

仅保存移动操作；取消操作仍保留在水平工具栏中。添加
将`data-vertical-bars="true"`添加到该组中不会选择“取消”选项。

即使在 `buttonGroup: false` 的情况下，也能将两个明确选中的操作组合在一起：

```html
<ion-buttons data-vertical-bars="true">
  <ion-button data-vertical-bars="true">Save</ion-button>
  <ion-button data-vertical-bars="true">Done</ion-button>
</ion-buttons>
```

将组的属性设置为`false`，以便单独执行相同的操作。
分组保留了现有的资格规则：整个小组必须符合资格要求。
以及一个普通的按钮独立显示出来。一个具有水平方向的群组
内容会分别执行其选定的操作。源组及其
未选择的子节点会保留在原来的工具栏中。

显式动作选择仍然需要固定的标题/页脚工具栏。
仍然适用shell退出、仅水平方向的类以及覆盖限制。
路由页面访问的放置和分组信息被捕获：属性变更
离开页面后生效，重新进入页面后再次生效。要更改设置，请重启运行时。
启动选项。

### 组内的返回按钮

`ion-back-button`即使在`ion-buttons`内部也仍然表示导航操作。
它忽略了`buttonGroup`、`button`以及该组的`data-vertical-bars`属性。
其自身的属性覆盖了`backButton`。它使用了专用的后退位置。
从来都不是一个普通的动作组，也不会被复制为工具栏动作。

```html
<ion-buttons data-vertical-bars="false">
  <!-- Still projects when backButton is true. -->
  <ion-back-button></ion-back-button>
</ion-buttons>
```

Ionic DOM容器不重新定义导航角色。主题会进行转发。
对Ionic的预测性回退操作；它并不是用一种方式替代Ionic的路由功能。
原生导航堆栈。原生布局由系统管理。

现有的返回按钮资格仍然适用，包括支持的默认情况。
图标/颜色及页面位置规则。祖先属性`data-native-ui="disabled"`。
`.ios-theme-horizontal-only`应用于`ion-buttons`，以及其他结构上的排除项
保持退出选项；这些与分组设置是分开的。

### 布局与外观的对比

| 设置                    | 价值观                                               | 责任                                              | 适用于                                                                                                                                                                      |
| -------------------------- | ---------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-native-ui`           | `button`, `back-button`, `button-submit`, `disabled` | 明确声明源或排除子树。            | [显式源元素](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent#2-mark-source-controls); `disabled` 也适用于祖先节点。 |
| `data-native-ui-placement` | `element`, `rail`                                    | 选择原始元素的位置，或请求使用导轨。   | 显式来源；`element`还会将自动生成的Ionic控件保留在其原始位置。                                                                                     |
| `data-vertical-bars`       | `true`, `false`                                      | 覆盖轨道选择或分组默认设置。               | 上述列出的Ionic动作和组。                                                                                                                                          |
| `data-horizontal-bars`     | `true`, `false`                                      | 覆盖普通的放置选择或分组默认设置。 | [普通的 Ionic 控制器](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#toolbar-selection-and-grouping).                                            |
| `data-projection`          | `system`, `source`                                   | 选择原生外观，无需选择特定操作。       | 原生垂直方向的`ion-button`和`ion-menu-button`；继承自最近的`ion-buttons`。                                                                                   |

选择属性不会继承。外观遵循以下描述的按钮-然后-组优先级。某个属性永远不会使不支持的标记或缺失的原生 rails 可用。

这些轨道在投影控件上具有相同的明暗外观。在配置您的Web主题时，请参阅[共享 Vertical Bars 外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance#shared-vertical-bars-appearance)。

### 选择按钮外观

使用 `ionic.verticalBars.buttonProjection` 来选择原生按钮外观。

对于原生垂直方向的`ion-button`和`ion-menu-button`操作，请选择谁来控制外观：

| `buttonProjection`   | 外观                                                                                                            |
| -------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `'system'`（默认） | SwiftUI提供了玻璃背景。Ionic的显式`color`属性用于调整操作元素的颜色。其他操作则使用系统提供的颜色。 |
| `'source'`           | 应用了支持的Ionic填充颜色和计算颜色，如所述 [填充规则](#source-fill-rules).           |

```ts
const rail = await enableNativeUI({ ionic: { verticalBars: { buttonProjection: 'source' } } });
```

`enableNativeUI()`和独立的`enableVerticalControlArea()`方法可以在`ionic.verticalBars`中接受这些设置。使用一个运行时，并在以不同选项重新启动之前将其销毁。这两种模式都能保留操作、禁用状态和分组功能。禁用的图标会使用原生禁用样式。这些样式设置不会影响水平控件、源元素或Web回退克隆，因此请对比支持iOS系统的原生外观。

### 覆盖单个按钮或按钮组

使用`data-projection`处理本地例外情况。现有的类仍然受到支持：

| 属性                  | 等效类              |
| -------------------------- | ----------------------------- |
| `data-projection="source"` | `ios-theme-projection-source` |
| `data-projection="system"` | `ios-theme-projection-system` |

```html
<ion-buttons data-projection="source">
  <ion-button fill="solid" aria-label="Add">
    <ion-icon name="add-outline" slot="icon-only"></ion-icon>
  </ion-button>
  <ion-button data-projection="system" aria-label="Search">
    <ion-icon name="search-outline" slot="icon-only"></ion-icon>
  </ion-button>
</ion-buttons>
```

第一个匹配的设置获胜：

1. 按钮的本地设置。
2. 它最近的`ion-buttons`本地设置。
3. 启动项 `buttonProjection` 选项，或者如果省略则使用 `system`。

在相同的元素上，`data-projection` 的有效值会优先于类属性。空值或未知值将被忽略。如果同时存在两个类属性，则`system`属性会优先生效。移除某个属性后，系统会优先使用元素的类属性，然后是更高层级的属性。属性和类属性的更改无需重新启动运行时环境；元素的分组和位置保持不变。

只有原生垂直方向的 `ion-button` 和 `ion-menu-button` 操作才会解释这些设置。其他祖先元素、后退按钮、标签以及 FABs 则不会解释这些设置。这些设置不会改变网页的样式。若希望某个控件或子树在网页中完全保持原样，请使用相应的方法。 [`data-native-ui="disabled"`](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#supported-markup).

### 填充规则

用于 a `ion-button` 决心解决 `source`,填充与投影模式分开选择:

| 按钮                                                 | 有效填充      |
| ------------------------------------------------------ | ------------------- |
| 显式使用 `fill="clear"`、`"solid"` 或 `"outline"`      | 显式值  |
| Omitted fill or `fill="default"` inside `ion-buttons`  | `clear`             |
| Omitted fill or `fill="default"` outside `ion-buttons` | `buttonDefaultFill` |

`verticalBars.buttonDefaultFill` 可以接受 `'solid'` 或 `'glass'` 的值；不指定该值则默认为 `'glass'`。使用 `'solid'` 可以获取 Ionic 默认的按钮样式，而使用 `'glass'` 则可以获得玻璃风格的按钮样式。该属性适用于所有被解析为 `source` 的按钮，包括在全局 `system` 设置下的本地例外情况。

```ts
// Keep system styling globally; local source buttons use Ionic's default fill.
const rail = await enableNativeUI({ ionic: { verticalBars: { buttonDefaultFill: 'solid' } } });
```

```html
<!-- In a fixed toolbar, outside ion-buttons: omitted fill resolves to solid. -->
<ion-button data-projection="source" aria-label="Add">
  <ion-icon name="add-outline" slot="icon-only"></ion-icon>
</ion-button>
```

| 有效填充 | 在`source`模式下呈现原生外观                                  |
| -------------- | ------------------------------------------------------------------- |
| `clear`        | 图标颜色，无玻璃背景；CSS背景被忽略 |
| `solid`        | 计算出的背景颜色为醒目的玻璃按钮增添了色调            |
| `outline`      | 计算边界颜色和宽度，原生玻璃效果                  |
| `null`         | 带有源代码图标颜色的原生玻璃                                |

在 `ion-buttons` 中，明确设置 `fill="solid"` 以显示背景；`buttonDefaultFill: 'solid'` 不会覆盖该组的默认样式。Native Liquid Glass 的色调可能与 CSS 颜色有所不同，尤其是对于半透明背景。在 iOS 主题中，普通的 `ion-buttons` 会保持组内的背景效果；而 `ion-buttons.ios-theme-disabled` 则会对符合条件的按钮进行单独的背景处理。局部背景设置不会改变这种分组规则。

## 模态移动

模态栏控件在演示、拖动、对齐和关闭过程中保持原生源代码的所有权。在静止状态下，它们使用实时原生控件。在保留的工具栏边界以下进行移动时，使用模态对话框中携带的图像；在边界处或以上的移动则保持实时原生控件固定。演示和关闭过程使用预先准备好的图像进行过渡。这些规则适用于分组和单独显示的按钮。有关演示规则和裁剪范围的信息，请参阅[模态栏移动和玻璃边缘裁剪](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance#modal-rail-movement)。

## 标签栏

当应用程序包含`ion-tabs`时，其标签栏会移动到预留区域，并使用原生的Duo边缘间距；Ionic的`slot`值不会选择不同的位置。如果没有原生投影，稳定的Web导轨仅包含图标，与原生界面保持一致。当用户点击并拖动该导轨时，每个带有图标和标签的标签都会显示其标签，以便可识别即将到达的目的地。Web标签栏在模拟的系统区域接收指针输入。原生标签和恢复的Web标签栏会在180毫秒内淡入；消失则立即发生。减少动画效果会禁用此淡入效果。当导航应成为侧边栏时，使用`ion-menu`；这种模式不会将标签转换为菜单。即使不存在`ion-tabs`，Web克隆功能仍然有效。禁用该模式或离开页面会移除原生所有权或Web克隆，并恢复其原始状态。在模拟系统控制使用不同的垂直布局时，可以覆盖`--ios-theme-vertical-bars-toolbar-top`参数。

## 垂直控制区域API

以下生成的参考文档记录了 `enableVerticalControlArea()` 方法返回的 handle。

<docgen-index>

- [`setPlacement(...)`](#setplacement)
- [`enableVerticalControlArea()`](#enableverticalcontrolarea)
- [`disableVerticalControlArea()`](#disableverticalcontrolarea)
- [接口](#interfaces)
- [类型别名](#type-aliases)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

### setPlacement(...)

```typescript
setPlacement(placement: VerticalBarEdge | VerticalBarPlacement, rtl?: boolean | undefined) => void
```

旧版Web CSS适配器。建议使用setVerticalBarsLayout主题辅助函数替代。

| 参数           | 类型                                                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **`placement`** | <code><a href="#verticalbaredge">VerticalBarEdge</a> \| <a href="#verticalbarplacement">VerticalBarPlacement</a></code> |
| **`rtl`**       | <code>boolean</code>                                                                                                    |

---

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

### 接口

#### VerticalBarPlacement

| 属性             | 类型                                                        | 描述                                                                         |
| ---------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **`edge`**       | <code><a href="#verticalbaredge">VerticalBarEdge</a></code> |                                                                                     |
| **`inset`**      | <code>number</code>                                         | 在CSS中明确指定轨道宽度，以像素为单位；使用样式表的安全区域规则时则省略此设置。 |
| **`nativeEdge`** | <code><a href="#verticalbaredge">VerticalBarEdge</a></code> | 已忽略。原生可用性是从插件自身的设备指标中读取的。          |

### 类型别名

#### VerticalBarEdge

按阅读方向确定的逻辑边缘，与 UIVerticalBarEdge 和 capacitor-foldable 的定义一致。

<code>'leading' | 'trailing' | null</code>

</docgen-api>
