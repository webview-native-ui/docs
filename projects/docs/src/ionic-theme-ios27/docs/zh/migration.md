---
title: "主题迁移"
sourceRevision: "f5d6c4096e7e93eb1f351f0d62edce8099964fca021b1eadc11cfb7fb2333cb2"
---

本指南介绍了iOS 27主题及其Capacitor集成的更新内容。对于Cordova，需单独安装该主题，并遵循[Cordova设置指南](cordova.md)。

## 可选：简化设置过程

捆绑的主题样式和`ios27ThemeConfig`是额外的便利功能。是否采用这些功能是可选的，现有的独立CSS路径和动画功能仍然被支持。新应用程序请参考[设置](setup.md)，单独设置请参考[配置](configuration.md)。

### 替换相应的样式表组

在选择样式表时，请保持应用程序当前的外观策略。例如，使用基于类的深色模式的应用程序可以在Ionic的基础CSS之后替换这个组。

```diff
- @import '@ionic/core/css/palettes/dark.class.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/md-remove-ios-class-effect.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27-dark-class.css';
+ @import '@rdlabo/ionic-theme-ios27/styles/class.css';
```

对于现有的系统深色模式，请使用`styles/system.css`；对于现有的始终深色模式，请使用`styles/always.css`。保留Ionic的基础CSS以及应用程序的变量覆盖，应用程序的覆盖应遵循样式表的规定。基于类的应用程序可以保留其现有的`ion-palette-dark`切换选项。请一并替换相应的导入语句，以避免加载第二个调色板或重复的主题样式。具有自定义部分样式表组合的应用程序可以继续使用[单独导入](configuration.md#compose-individual-stylesheets)。

### 替换动画默认设置并保留应用程序选项

请将手动组装的动画默认值替换为配置表格。在表格之后保留具体的应用程序设置，以便它们具有优先权。

```diff
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

 const ionicConfig = {
-   mode: 'ios' as const,
-   navAnimation: iosTransitionAnimation,
-   popoverEnter: popoverEnterAnimation,
-   popoverLeave: popoverLeaveAnimation,
+   ...ios27ThemeConfig,
   animated: false, // Keep this application's reduced-motion setting.
 };
```

该配置在每个平台上都支持iOS模式。如果应用程序之前已经选择了平台模式，那么在应用推广之前，请整体选择该配置。这样可以保留Ionic的Material Design默认设置，而不影响iOS平台。

```ts
import { isPlatform } from '@ionic/core';
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...(isPlatform('ios') ? ios27ThemeConfig : { mode: 'md' as const }),
  animated: false, // Optional application preference on both platforms.
};
```

如果应用程序使用了不同的策略，请使用其自带的模式选择功能。在分发配置后，只需更改`mode`即可保留配置的动画属性。保持现有的框架初始化器，并在渲染之前将其与组装好的配置一起传递。

在扩展参数之后，还可以提供自定义的动画效果以及明确的`undefined`动画值。例如，这样的配置将弹窗进入动画的选择权交给了Ionic。

```ts
const ionicConfig = {
  ...ios27ThemeConfig,
  popoverEnter: undefined, // Use Ionic's default enter animation.
  // navAnimation: myNavigationAnimation, // Your application's custom transition.
};
```

在采用此配置时，请将旧的 theme-default 赋值替换为 spread。在之后仍保留有意的应用程序覆盖。浏览器能力条件和多主题选择可以保留其现有的[自适应配置](adaptive-themes.md)。

在采用该功能后，请检查应用程序之前支持的相同模式和明暗状态，然后验证导航和弹出窗口的功能。设备的布局以及 Native UI 的启动方式仍将继续使用各自的 APIs 模式。

## 从2.1.0升级

本节同时涵盖了主题和 Native UI 指南中的相同升级内容；只需遵循其中任一指南即可。请保留现有的主题导入文件、样式表以及动画设置。Native UI 的启用是可选的。如果启用了该功能，请保留现有的 `enableNativeUI()` 调用、控制选择以及应用程序根目录的运行环境。下面的旧版包分离迁移无需重复进行。

### 更新依赖项

对于仅适用于主题的应用程序，请更新主题：

```sh
npm install @rdlabo/ionic-theme-ios27@next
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

直接使用所报告的轨道布局，无需在`isDeviceFoldable()`中设置门控、设备名称或视口大小启发式规则。移除用于模仿设备几何形状的固定工具栏顶部解决方案。有意使用的CSS覆盖仍然被支持。默认设置保留在主题的`setVerticalBarsLayout`中，而不是在解析器中。主题的外部显示默认值为174px；所报告的设备几何形状可以提供内部显示的原点，为124px。请参阅[布局值和回退行为](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/vertical-bars-layout#apply-device-layout-values)。

### 模态框修复与提交外观

Floating cards and sheets now use measured bounds to avoid overlapping the Duo rail, and Native UI correctly recognizes floating dialogs that overlap the rail. This fixes the modal layout and native-control handling; no application code change is required. If you added forced-full-width CSS specifically to work around this bug, you can remove that workaround. Keep explicit full-screen sizing when it is a product requirement. With `ios-theme-vertical-bars` 或者 `ios-theme-fold-expanded` 日期 于 `ion-app`,浮动卡片和工作表在每侧至少离开8px。查看至少600px高上限,其宽度为653px;较短的视图站使用可用宽度减去16px。最高通关在安全区域后,最低通关为8px。工作表断点仍然控制可见高度。应用程序通过缩放 `--width`, `--max-width` 和 `--height` 仍然支持。普通电话和平板默认值在两个布局类都不活动时保持不变。

Solid Ionic的提交按钮会自动使用突出的原生玻璃设计：

```html
<ion-button type="submit" fill="solid">Save</ion-button>
```

具有实心填充色的现有`.button-submit`操作也具有相同的外观。该类提供的是样式设置，而非表单提交功能。透明填充或轮廓填充不会增加提交强调效果。现有的显式`data-native-ui="button-submit"`声明仍然被支持。

原生控件在导航过程中保持所有权，模态动画和图片切换也是如此。在 WebView 中显示的图片仍然是原生控件的呈现方式，而不是回到原始 Web 按钮。重新测试并移除那些迫使这些控件回到 Web 的过渡性解决方案。对于不受支持的控件或原生控件出现故障时，仍需进行有意的选项设置和处理；不需要额外的动画标志或第二运行环境。

检查两条边线、边线的消失、折叠/旋转、卡片/表格/全屏展示功能，以及稳定的提交操作。同时检查普通iPhone和浏览器回退方案。

## Native UI 数据包分离

主题样式和普通主题API导入仍然受到支持。如果您之前通过此包使用过原生控件，那么 `/native` 和 `/vertical-bars` 条目已被移除。

| 之前导入                           | 替换                                 |
| ----------------------------------------- | ------------------------------------------- |
| `@rdlabo/ionic-theme-ios27/native`        | `@webview-native-ui/capacitor-plugin`               |
| `@rdlabo/ionic-theme-ios27/vertical-bars` | `@webview-native-ui/capacitor-plugin/vertical-bars` |

将原生包作为直接的应用程序依赖项，更新导入文件，重新构建Web资产，并运行`npx cap sync ios`。请参考[原生UI迁移指南](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/migration)，了解1.2.1版本的启动设置和原生项目变更。仅主题的应用程序不需要原生启动或插件设置。

## 2.0版本的设备布局

将 Foldable 与主题一起安装，作为标准设置的一部分。

```sh
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

请将原有的设备布局 APIs 替换为 Foldable 订阅：

| 上一个 API                         | 替换                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------- |
| `DeviceLayout`, `HingeStatus`        | `BarPlacement`, `FoldState` 和 `HingeStatus` 调自 `@erkamyaman/capacitor-foldable` |
| `getDeviceLayout()`                  | `Foldable.getBarPlacement()`和`Foldable.getFoldState()`                          |
| `deviceLayoutChange`                 | `barPlacementChange`和`foldStateChange`监听器                                |
| 启动/停止设备布局监控  | 使用 `addListener()` 进行订阅；在清理过程中移除每个监听器                    |
| 一次性 WebView 角落圆角功能说明 | Native UI的`getWebViewMetrics()`                                                   |

使用 `setVerticalBarsLayout` 设置布局，并使用 `applyFoldStateClasses` 设置折叠状态，这两个功能都从主题中导入。阅读初始状态以及订阅变化。有关当前设置的详细信息，请参阅[设备布局和分割窗格](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/vertical-bars-layout#read-the-device-layout)和[轨道投影](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/vertical-bars#use-with-capacitor-foldable)。仅安装包并不能订阅设备事件或激活投影功能。

## 来自iOS 26主题

对于使用`@rdlabo/ionic-theme-ios26`的应用程序，推荐的迁移方案是保留该包，并添加`@rdlabo/ionic-theme-ios27`。[自适应主题设置](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/adaptive-themes)会根据浏览器的能力选择iOS 27或iOS 26风格，而在旧浏览器上则保持Ionic的默认iOS外观。

### 1. 添加新包

保留iOS 26包，并添加iOS 27。新的主题需要`@ionic/core` 8.8.1或更高版本（Ionic 8或9）。

```bash
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

### 2. 使样式具有自适应性

请将全局Sass样式表中的无条件iOS 26导入替换为两个互斥的分支。此示例采用基于类的深色模式：

```diff
+ @use 'sass:meta';
+
- @use '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect.scss';
+ @supports (overflow-anchor: auto) {
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/default-variables');
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27');
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class');
+  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect');
+ }
+
+ @supports (text-wrap: pretty) and (not (overflow-anchor: auto)) {
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/default-variables');
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26');
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class');
+  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect');
+ }
```

保留Ionic的匹配深色调色板。对于系统模式或始终深色模式，请将`-dark-class`导入替换为相应的变体。如果您使用`md-ion-list-inset`，请在每个分支内加载相应包的内置样式表。不具备这些功能的浏览器将保留Ionic的默认样式。

### 3. 切换动画效果

在同一浏览器功能上，替换 iOS 26 的动画导入，并启用 iOS 27 的动画效果。在 Ionic 初始化之前，解决相关选项问题。

```diff
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
+ import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
+
+ function loadIOSAnimations() {
+  if (typeof CSS === 'undefined') return {};
+  if (!CSS.supports('overflow-anchor: auto') && !CSS.supports('text-wrap: pretty')) return {};
+
+  return {
+    navAnimation: iosTransitionAnimation,
+    popoverEnter: popoverEnterAnimation,
+    popoverLeave: popoverLeaveAnimation,
+  };
+ }

  provideIonicAngular({
-  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
-  popoverEnter: isPlatform('ios') ? popoverEnterAnimation : undefined,
-  popoverLeave: isPlatform('ios') ? popoverLeaveAnimation : undefined,
+  ...(isPlatform('ios') ? loadIOSAnimations() : {}),
  });
```

iOS 27的页面过渡和弹出窗口动画适用于不同版本的浏览器。较旧的浏览器仍使用Ionic的默认设置。该示例使用了Angular；可以将相同的选项传递给React的`setupIonicReact`或Vue的`IonicVue`。

### 4. 更新自定义设置

重命名应用程序使用的主题变量和退出类。例如：

```diff
  ion-content {
-  --ios26-content-box-shadow-rgb: 0, 0, 0;
+  --ios-theme-content-box-shadow-rgb: 0, 0, 0;
  }

- <ion-button class="ios26-disabled">Standard Ionic button</ion-button>
+ <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

旧的名称仍作为过时的备选方案保留。请查看您支持的浏览器在明暗模式下的结果屏幕。

### 仅适用于 iOS 27

要完全切换到 iOS 27，请移除 iOS 26 包，并更换其样式表和动画导入文件。样式表的更改如下：

```diff
- @use '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class.scss';
- @use '@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/default-variables.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class.scss';
+ @use '@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect.scss';
```

将动画导入从`@rdlabo/ionic-theme-ios26`更改为`@rdlabo/ionic-theme-ios27`；现有的`isPlatform('ios')`配置可以保持不变。请参阅[iOS 27设置](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/setup)。无条件导入将在使用Ionic iOS模式的所有浏览器上应用新的样式。

## iOS 27命名

对于 iOS 27 分支或仅支持 iOS 27 的应用，应使用 `@rdlabo/ionic-theme-ios27`。其样式表为 `ionic-theme-ios27.scss` 或 `ionic-theme-ios27.css`，包括 `-dark-always`、`-dark-system` 和 `-dark-class` 等多种变体。在自适应设置中，仍保留 iOS 26 样式表名称，适用于 iOS 26 分支。

| 自定义设置       | 当前名称                                                      | 旧行为                                                                                   |
| ------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| CSS变量       | `--ios-theme-*`，例如`--ios-theme-content-box-shadow-rgb` | 相应的 `--ios26-*` 名称仍被弃用作为备选方案。当两者都设置时，当前名称会生效。 |
| 主题退出类 | `ios-theme-disabled`                                              | `ios26-disabled`已不再使用，建议将现有标记迁移到新的别名。             |

使用与版本无关的命名方式来进行新的自定义设置。

有关当前名称的详细信息，请参阅[特殊标记和类](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/special-markup)以及[默认变量](../src/styles/default-variables.scss)。

早期的迁移说明保存在[iOS 26迁移指南](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/migration)中。

## 提交按钮外观

现在，提交按钮采用了每种Ionic颜色的标准对比度值，并采用了iOS 27方向性边缘处理效果。已移除与主题相关的亮度变量。

```diff
  :root {
-  --ion-color-primary-brightness-rgb: 130, 255, 255;
-  --ion-color-primary-brightness: #96feff;
  }
```
