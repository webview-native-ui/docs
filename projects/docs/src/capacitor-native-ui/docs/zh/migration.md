---
title: "迁移"
sourceRevision: "e159dbe86f3719f26d3cadb9370f80dfd7d6ed76811fe3bffb098f0418102a4a"
---

# 迁移

## 迁移到新的 npm 包

对于 Capacitor 8 应用，请继续使用 `@rdlabo/capacitor-native-ui@2`。

在更换套餐之前，请将应用程序升级到 Capacitor 9。使用 Node.js 24 或更高版本，iOS 部署目标至少为 16，Android 的 minSdk 为 26，compileSdk 为 37。请遵循 [Capacitor 9 应用程序迁移指南](https://capacitorjs.com/docs/updating/9-0)。

在第一个`@webview-native-ui/capacitor-plugin`版本在 npm 上发布后进行迁移。如果您的 Ionic 主题使用了该插件，请选择一个支持新包名称的版本。

Engine 1.0.11 声明了 Capacitor 8 的同级依赖。在 Capacitor 9 中，npm 的默认设置会在安装插件时给出同级警告。如果您的项目使用严格的同级依赖策略，请在安装插件之前，在应用程序的 `package.json` 根目录下添加以下覆盖配置。应用程序必须将 `@capacitor/core` 声明为直接依赖。

```json
{
  "overrides": {
    "@webview-native-ui/engine": {
      "@capacitor/core": "$@capacitor/core"
    }
  }
}
```

1. 从 Capacitor 应用目录中替换依赖项。将生成的清单文件和锁定文件一起提交。

   ```sh
   npm uninstall @rdlabo/capacitor-native-ui
   npm install @webview-native-ui/capacitor-plugin@next
   ```

2. 在应用程序导入、惰性导入、测试模拟以及 Bundler 别名中替换包前缀。保留原有的子路径。例如，`@rdlabo/capacitor-native-ui/core` 变为 `@webview-native-ui/capacitor-plugin/core`。同样的替换规则也适用于根目录条目、 `/integration` 和 `/vertical-bars`。

3. 对于iOS，Capacitor同步会更新生成的SwiftPM产品或Podfile条目。如果您手动链接插件，请将`RdlaboCapacitorNativeUi`替换为`WebviewNativeUiCapacitorPlugin`，并将任何本地插件路径更新为`node_modules/@webview-native-ui/capacitor-plugin`。SwiftPM应用程序可以保留`import NativeUIPlugin`。在CocoaPods应用程序中，将任何显式的`import RdlaboCapacitorNativeUi`替换为`import WebviewNativeUiCapacitorPlugin`。CocoaPods应用程序在同步之前还必须[使本地Engine pod与安装的插件保持一致](configuration.md#native-project-setup)。

4. 构建应用程序的Web资源，然后同步并重新构建已发布的原生应用程序。

   ```sh
   npm run build
   npx cap sync
   ```

   请检查同步输出中是否每个平台都列出了`@webview-native-ui/capacitor-plugin`。如果还列出了旧名称，请运行`npm explain @rdlabo/capacitor-native-ui`以识别仍然安装该依赖项的依赖项。

## 简化现有的iOS设置

如果您从之前的指南中复制了一个 `mountNativeUI()` 包装器，请将其移除以及相关的清理代码。在应用壳渲染完成后，执行以下操作：

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

await enableNativeUI();
```

普通控件和 Vertical Bars 默认是启用的。除非您特意只希望保留导轨功能，否则请移除 `controls: 'verticalOnly'`。请保留您的 Ionic 路由，并将 `ios27ThemeConfig` 用于主题配置。

对于设备布局，订阅Foldable的`layoutChange`事件，然后使用`resolveVerticalBarsLayout(Foldable)`和`setVerticalBarsLayout`来应用初始布局。这将替代直接的`getBarPlacement()`映射，并包含`toolbarTop`元素。请参阅[启动和设备布局示例](device-layout.md)。

## 从2.1.0升级

本节同时涵盖了主题和 Native UI 指南中的相同升级内容；只需遵循其中任一指南即可。请保留现有的主题导入文件、样式表以及动画设置。Native UI 的启用是可选的。如果启用了该功能，请保留现有的 `enableNativeUI()` 调用、控制选择以及应用程序根目录的运行环境。下面的旧版包分离迁移无需重复进行。

### 更新依赖项

对于仅适用于主题的应用程序，请更新主题：

```sh
npm install @rdlabo/ionic-theme-ios27@latest
```

对于使用设备导轨几何结构或 Native UI 的应用程序，需要更新所有三个软件包，包括 Foldable。这些软件包具有独立的版本控制；请根据主题的相互依赖关系选择兼容的版本。

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

以下的解析器导入提供了布局值，但不启用原生投影。仅主题的应用程序，如果没有设备导轨，可以跳过设备几何形状步骤。

### 更新设备几何结构

如果您的应用直接将 `getBarPlacement()` 映射到 `setVerticalBarsLayout({ edge, inset })`，请使用解析器从保留区域中包含工具栏的起始位置。

```diff
- import { Foldable, type BarPlacement } from '@erkamyaman/capacitor-foldable';
+ import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
 import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

- const applyPlacement = ({ verticalBarEdge, inset }: BarPlacement) =>
-   setVerticalBarsLayout({ edge: verticalBarEdge, inset });
- const listener = await Foldable.addListener('barPlacementChange', applyPlacement);
- applyPlacement(await Foldable.getBarPlacement());
+ const updateLayout = async () => {
+   setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
+ };
+ const listener = await Foldable.addListener('layoutChange', () => void updateLayout());
+ await updateLayout();
```

请替换旧的布局监听器，而不是添加第二个更新路径。在现有应用程序的清理过程中，请保留`await listener.remove()`。如果你已经有一个`layoutChange`处理程序，请将解析器调用放在那里。保留现有的`foldStateChange` / `applyFoldStateClasses`连接，因为解析器只提供轨道几何信息。

直接使用所报告的轨道布局，无需在`isDeviceFoldable()`中设置门控、设备名称或视口大小启发式规则。移除用于模仿设备几何形状的固定工具栏顶部解决方案。有意使用的CSS覆盖仍然被支持。默认设置保留在主题的`setVerticalBarsLayout`中，而不是在解析器中。主题的外部显示默认值为174px；所报告的设备几何形状可以提供内部显示的原点，为124px。请参阅[布局值和回退行为](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout#apply-device-layout-values)。

### 模态框修复与提交外观

Floating cards and sheets now use measured bounds to avoid overlapping the Duo rail, and Native UI correctly recognizes floating dialogs that overlap the rail. This fixes the modal layout and native-control handling; no application code change is required. If you added forced-full-width CSS specifically to work around this bug, you can remove that workaround. Keep explicit full-screen sizing when it is a product requirement. With `ios-theme-vertical-bars` 或者 `ios-theme-fold-expanded` 日期 于 `ion-app`,浮动卡片和工作表在每侧至少离开8px。查看至少600px高上限,其宽度为653px;较短的视图站使用可用宽度减去16px。最高通关在安全区域后,最低通关为8px。工作表断点仍然控制可见高度。应用程序通过缩放 `--width`, `--max-width` 和 `--height` 仍然支持。普通电话和平板默认值在两个布局类都不活动时保持不变。

Solid Ionic的提交按钮会自动使用突出的原生玻璃设计：

```html
<ion-button type="submit" fill="solid">Save</ion-button>
```

具有实心填充色的现有`.button-submit`操作也具有相同的外观。该类提供的是样式设置，而非表单提交功能。透明填充或轮廓填充不会增加提交强调效果。现有的显式`data-native-ui="button-submit"`声明仍然被支持。

原生控件在导航过程中保持所有权，模态动画和图片切换也是如此。在 WebView 中显示的图片仍然是原生控件的呈现方式，而不是回到原始 Web 按钮。重新测试并移除那些迫使这些控件回到 Web 的过渡性解决方案。对于不受支持的控件或原生控件出现故障时，仍需进行有意的选项设置和处理；不需要额外的动画标志或第二运行环境。

检查两条边线、边线的消失、折叠/旋转、卡片/表单/全屏展示功能，以及实心的提交按钮。同时检查普通iPhone和浏览器的回退方案。对于Cordova，使用[内置集成](https://github.com/webview-native-ui/cordova-plugin)；其固定的主题和原生功能是通过Cordova插件发布来实现的，而不是通过这些Capacitor安装命令。

## 从1.2.1升级

本指南适用于使用 `@rdlabo/ionic-theme-ios27` **1.2.1** 版本的应用程序，包括其原生UI外壳预览和独立的垂直控制区域。

- **仅主题部分：** 更新主题包。现有的主题导入、CSS/Sass路径以及动画导入仍然有效；不需要使用原生启动程序。
- **原生UI或垂直控制区域：** 直接安装原生包，替换以下导入和启动设置，然后同步Capacitor并重新构建原生应用。

Native UI在2.0.0版本中从预览版升级为正式支持。实验性扩展功能在[当前扩展指南](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions)中有详细说明；该指南涵盖了已发布的1.2.1版本的控制台设置和配置。

## Native UI 数据包分离

对于新的原生集成，请遵循[原生UI设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)，或者，如果您已经使用了iOS主题，请[将原生UI添加到您的主题中](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/add-native-ui)。以下步骤涵盖了现有应用程序的包名和原生项目的迁移。

主题和原生控件现在分别位于不同的包中。根据您的应用程序使用的功能来选择依赖项：

| 应用程序行为                                           | 直接使用的包               |
| ------------------------------------------------------ | ------------------------------------- |
| 主题样式、Ionic Web行为以及主题动画 | `@rdlabo/ionic-theme-ios27`           |
| Native UI或独立垂直控制区域          | `@webview-native-ui/capacitor-plugin` |
| 主题样式设计与原生控件结合            | 两个软件包                         |

该主题具有Ionic的Web元素的外观和行为。原生UI将支持的控件投影到原生iOS界面中，并协调它们的生命周期与Web导航。即使没有iOS 27主题，也可以使用原生UI；安装该主题并不会应用主题样式。Android和浏览器上的标准控件仍保留Web表现；Android可以渲染[应用本地Compose扩展](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#2b-register-compose-content-on-android)。

该主题在内部使用了原生包的共享过渡/搜索集成。此依赖项不会自动启用原生控件。使用原生控件的应用程序必须直接声明原生包，以便 Capacitor 能够发现该插件。

### 1. 更新应用程序依赖项

主题和原生UI是独立进行版本管理的。当同时使用两者时，请选择与主题所声明的依赖项兼容的原生UI版本。以下命令还会将[Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable)作为单独的应用程序依赖项进行安装，用于姿势和姿态报告。Foldable有自己的发布版本。

对于仅包含主题的应用程序，请更新主题包。保留现有的主题导入和CSS/Sass路径；仅使用主题时不需要进行原生启动或插件设置。

```sh
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

对于同时使用主题和原生控件的应用程序，需将两者都作为直接的应用程序依赖项进行安装：

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

对于具有现有Web外观的原生控件，请遵循[仅原生UI](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)。直接安装原生包，并保持现有的Web样式。该插件不再需要主题变量来选择支持的控件；Web布局由您的应用程序或主题负责。原生启动需要Capacitor 9。Ionic适配器需要Ionic 8.8.1或更高版本（在Ionic 8或9中）；`/core`条目不需要Ionic。

### 2. 替换原生导入

| 之前导入                           | 替换                                         |
| ----------------------------------------- | --------------------------------------------------- |
| `@rdlabo/ionic-theme-ios27/native`        | `@webview-native-ui/capacitor-plugin`               |
| `@rdlabo/ionic-theme-ios27/vertical-bars` | `@webview-native-ui/capacitor-plugin/vertical-bars` |

更新了值导入和类型导入，包括惰性导入、测试别名和 Bundler 配置。旧的主题 `/native` 和 `/vertical-bars` 条目已被移除；不再有兼容的别名。

```diff
- import { enableNativeUIShell } from '@rdlabo/ionic-theme-ios27/native';
+ import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
```

请保留现有的控制标记；请查看[启动选项的变化](#startup-options)，包括部分`controls`的默认值。普通的`@rdlabo/ionic-theme-ios27`条目、主题CSS/Sass路径以及主题动画导入保持不变。关于自定义导航动画，请参见下面的[过渡适配器说明](#native-ui-transition-adapter)。

### 3. 同步原生项目

在更新了依赖项和导入之后，使用常规的构建命令重新构建应用程序的Web资源，然后运行：

```sh
npx cap sync ios
```

Capacitor插件现在由原生包提供。请手动删除旧的Swift包中链接的副本，以便只有新的包提供该插件。Swift包/产品和CocoaPods包现在为`WebviewNativeUiCapacitorPlugin`；Swift模块为`NativeUIPlugin`。在JavaScript、iOS和Android平台上，Capacitor桥的名称现在为`NativeUI`。请为所使用的每个原生平台运行Capacitor同步，并重新构建原生应用。仅限Web的OTA更新无法迁移仅包含旧插件的已安装二进制文件。请使用匹配的JavaScript和原生包版本。

使用 Capacitor 生成的集成来处理 npm 依赖项；应用程序无需检查此仓库或手动链接 Swift 包。

### 4. 验证迁移过程

- 请检查启用原生的应用程序是否直接声明了`@webview-native-ui/capacitor-plugin`，然后进行构建，确认已删除的主题条目不再被导入。
- 在同步后构建并发布 iOS 应用。在卸载后检查原生控件、导航/后退手势以及恢复的 Web 控件。
- 检查浏览器和Android Web展示效果，确保应用支持该功能，并确认主题显示是否正确。
- 检查在展开部分预览设置后，之前被禁用的控制类型是否仍然处于禁用状态。测试工具栏分组、单独选择的操作以及水平和垂直布局中的返回导航功能。

## 命名变更：Native UI

该拆分包在整个文档中使用了Native UI的名称。这些名称是重新命名的，旧名称并非别名。以下提到的旧名称指的是已发布的1.2.1预览版。

| 原名                                                                                                                                      | 新名称                                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `enableNativeUIShell()`                                                                                                                            | `enableNativeUI()`                                                                                                   |
| `NativeUIShellOptions`, `NativeUIShellHandle`, `NativeUIShellStatus`, `NativeUIShellSuspension`, `NativeUIShellControls`, `NativeUIShellComponent` | `NativeUIOptions`, `NativeUIHandle`, `NativeUIStatus`, `NativeUISuspension`, `NativeUIControls`, `NativeUIComponent` |
| `IonicNativeUIShell`（插件导出和桥接注册）                                                                                       | `NativeUI`                                                                                                           |
| `withNativeUIShellTransition()`                                                                                                                    | `withNativeUITransition()`（仍由主题包导出）                                                     |
| `IonicNativeUIShellPlugin`（Swift模块/原生类）                                                                                             | `NativeUIPlugin`                                                                                                     |
| `RdlaboIonicThemeIos27`（SPM软件包/产品）                                                                                                      | `WebviewNativeUiCapacitorPlugin`                                                                                     |
| `data-shell="disabled"`                                                                                                                            | `data-native-ui="disabled"`                                                                                          |
| `.ios-theme-shell-disabled`                                                                                                                        | `.native-ui-disabled`                                                                                                |

运行时拥有的属性/事件属于内部功能，而非配置项：`data-native-ui-shell` 现在变为 `data-native-ui-projected`；其他 `data-native-ui-shell-*` 属性使用 `data-native-ui-*`；`nativeUIShell*` 事件使用 `nativeUI*`；`.ios-theme-native-ui-shell-*` 类使用 `.native-ui-*`。请更新检查这些属性的应用程序测试或诊断代码。**保持如 `data-native-ui="button"` 这样的显式源声明不变**；“projected”标记是独立的，由运行时管理。

## Native UI过渡适配器

Ionic过渡适配器现在属于`@rdlabo/ionic-theme-ios27`。将`withNativeUIShellTransition`的1.2.1版本导入从`@rdlabo/ionic-theme-ios27/vertical-bars`替换为来自主题根目录的`withNativeUITransition`。仅支持原生应用的可以直接使用`shell.suspend()`以及返回的`resume()`方法。

使用 `withNativeUITransition()` 可以在保留现有 Ionic 导航动画的同时，协调 Native UI 控制功能。

- If you already import `iosTransitionAnimation` 调自 `@rdlabo/ionic-theme-ios27`, keep the [动画设置包](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#use-the-themes-ios-animation); 无需进行任何配置更改。现在它内部使用了共享适配器；无需添加另一个包装层。
- 如果您使用 Ionic 的默认动画，而无需 `navAnimation` 选项，请遵循[保留 Ionic 的默认动画](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#keep-ionics-default-animation)。该示例从过渡模式中选择 Ionic 标准的 iOS 或 MD 构建器。
- 如果您在 Native UI 或独立的垂直控制区域中使用自定义导航动画，在配置 Ionic 时请使用现有的构建工具：

```diff
+ import { withNativeUITransition } from '@rdlabo/ionic-theme-ios27';

  const ionicConfig = {
-   navAnimation: existingTransition,
+   navAnimation: withNativeUITransition(existingTransition),
  };
```

请在初始化之前，将此选项合并到您现有的 Ionic 配置中。该适配器能够保留动画的效果、持续时间和缓动效果，同时协调原生退出、滑动进度以及取消操作。请保留您现有的主题样式表导入文件，并启用 Native UI 或垂直控制区域功能。

仅使用适配器进行导航操作；保持模态框和弹出窗口的动画不变。您的构建器必须为每次导航操作创建一个新的`Animation`，因为Ionic会在之后销毁它。保留生命周期事件，用于控制注册和无需动画的过渡。如果自定义构建器单独动画了水平返回按钮，那么在`.ios-theme-vertical-bars`生效期间请排除该效果。

有关设置和支持的范围，请参阅[连接您的导航动画](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#2-connect-your-navigation-animation)。

## 创业选择

在1.2.1版本中，提供`controls`功能**仅适用于设置为`true`的字段**。在新的API中，省略的字段默认设置为`true`，即使是在部分对象中也是如此。在迁移过程中，请扩展您原有的选择范围。

| 1.2.1                               | 新配置                                                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 没有 `controls`                       | 无`controls`：所有支持的类别默认保持选中状态。                                                                                            |
| `controls: {}`                      | 将 `controls: false` 用于禁用默认选择功能，或者将 `ionic: { auto: false }` 用于完全禁用 Ionic 发现功能。                                        |
| `controls.toolbar`                  | 将 `controls.buttonGroup`、`controls.button` 和 `controls.backButton` 设置为旧的工具栏值。                                                        |
| `controls.tabs`, `.segment`, `.fab` | 使用相同的名称，但对于之前省略的字段，明确使用 `false`。                                                                                     |
| `buttonProjection`                  | `ionic.verticalBars.buttonProjection`                                                                                                                     |
| `buttonDefaultFill: null`           | `ionic.verticalBars.buttonDefaultFill: 'glass'`（也是默认设置）                                                                                        |
| `buttonDefaultFill: 'solid'`        | `ionic.verticalBars.buttonDefaultFill: 'solid'`                                                                                                           |
| `verticalBarsOnly: true`            | `controls: 'verticalOnly'` 用于轨道中的默认选择。对于部分选择，对每个启用的类型使用 `'verticalOnly'`，其余类型使用 `false`。 |
| `enabled: false`                    | 不要启动运行时，也不要调用当前句柄的`destroy()`方法。                                                                                        |

旧的启动选项名称已被移除，不再使用别名。独立的 `enableVerticalControlArea()` 条目仍然可用，且默认将 `controls` 设置为 `'verticalOnly'`；其外观设置也归属于 `ionic.verticalBars`。每个应用程序仅允许使用一个启动选项。

### 保留仅使用制表的配置

```diff
- import { enableNativeUIShell } from '@rdlabo/ionic-theme-ios27/native';
+ import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

- const shell = await enableNativeUIShell({
-   controls: { tabs: true },
-   buttonProjection: 'source',
-   buttonDefaultFill: null,
+ const shell = await enableNativeUI({
+   controls: {
+     buttonGroup: false,
+     button: false,
+     backButton: false,
+     tabs: true,
+     segment: false,
+     fab: false,
+   },
+   ionic: {
+     verticalBars: { buttonProjection: 'source', buttonDefaultFill: 'glass' },
+   },
  });
```

### 根据位置选择控件

All six control fields accept `boolean | 'horizontalOnly' | 'verticalOnly'`. A scalar `controls` value applies to every field. Horizontal and vertical mean ordinary placement and the rail, not device orientation or model.

```ts
const shell = await enableNativeUI({ controls: 'verticalOnly' });
```

这些是选择默认, 不是硬投影范围。 明确 `data-native-ui` 和当地来源 `data-horizontal-bars="true"` / `data-vertical-bars="true"` 即使在匹配默认值为默认值时也可以选择 `false`删除明确的标记或使用 `data-native-ui="disabled"` 将单个来源留在网上。 `ionic.auto: false` disables automatic Ionic discovery, including local layout opt-ins, but leaves explicit source declarations enabled.

`buttonGroup`仅用于分组功能，不会选择子元素：`buttonGroup: true, button: false`会触发无普通动作的操作，除非有明确的选择。`backButton`可以独立控制返回导航，包括在`ion-buttons`容器中。有关完整的选择矩阵以及本地覆盖的[工具栏分组](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#toolbar-selection-and-grouping)，请参阅[所有设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration)。

## 网页布局所有权

导入 `setVerticalBarsLayout` 和 `applyFoldStateClasses` 调自 `@rdlabo/ionic-theme-ios27` for theme CSS. Replace `setVerticalControlAreaPlacement({ edge, nativeEdge, inset })` 与 `setVerticalBarsLayout({ edge, inset })`. Native UI now reads availability from its own device metrics; `nativeEdge` is ignored by the deprecated compatibility helper. Normal startup, disabled rails and teardown do not remove theme classes or alter reserved Web spacing. An unavailable native rail keeps the application’s Web rail layout; applications wanting a horizontal layout must select it themselves. Native-only applications can continue to use their own layout CSS.
