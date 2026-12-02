---
title: "Vertical Bars 布局"
sourceRevision: "fb2db46c55193d951ac652d1d9f688c16d1e3af05d3736f322c191e875facf87"
---

# Vertical Bars 布局

此可选的主题样式表具有垂直栏周围的网页间距和定位功能。它可以与您现有的主题一起使用，而无需加载完整的iOS 27外观。原生渲染和状态同步则由[Capacitor Native UI](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/vertical-bars)单独提供。

```sh
npm install @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

```scss
@use '@rdlabo/ionic-theme-ios27/dist/css/vertical-bars.css';
```

以下布局行为假设此样式表已加载。对于原生运行时设置和设备布局，请遵循[集成指南](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/ionic-vertical-bars)。

## 预留垂直导轨

在设备设置方面，请使用已安装的Foldable插件，并通过`setVerticalBarsLayout`应用其初始布局和事件；遵循[标准的Ionic栏设置](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/ionic-vertical-bars)。以下类目描述了样式的布局输入和可选的浏览器模拟，而非手动设备设置步骤。

添加添加添加 `.ios-theme-vertical-bars` 至 `ion-app` to reserve the rail region on the physical right, or add `.ios-theme-vertical-bars-left` as well to use the physical left:

```html
<ion-app class="ios-theme-vertical-bars">...</ion-app>
```

这些类是物理的——`-left`始终表示物理上的左侧边缘——因为CSS和原生渲染器都是基于物理坐标工作的。`setVerticalBarsLayout`会应用设备插件报告的逻辑`verticalBarEdge`，并通过文档的方向来解析它，因此RTL应用程序不需要进行自己的转换。

### 轨道宽度

| 来源                                   | 保留宽度                                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 仅类，包括 Chrome 预览 | `80px`; 无需原生插件。                                                                  |
| `setVerticalBarsLayout({ edge, inset })` | 提供的内嵌内容，甚至低于 `80px`。                                                              |
| 自定义CSS预览                       | 覆盖`--ios-theme-vertical-bars-safe-area-left`或`--ios-theme-vertical-bars-safe-area-right`。 |

### 网页工具栏位置

在没有设备几何尺寸的情况下，Web导轨默认采用测量得到的iPhone Duo外部显示栏布局：顶部原点为174像素，方形控制项大小为48像素，同一组内的控制项间距为4像素，不同组之间的间距为12像素。控制项至少距离物理边缘24像素，或者当需要更大的偏移时，位于预留的导轨中心。这些默认设置也适用于表单模态框后面的背景控制项。返回按钮占据一个控制项，后面跟着一组控制项。

`--ios-theme-vertical-bars-toolbar-top` 会覆盖顶部原点。模态工具栏的定位仍然会考虑页面偏移。当存在原生尺寸时，它们会优先于这些网页默认值。

### 应用设备布局值

在应用程序现有的初始布局中解决设备指标问题，并实现 Foldable 变更处理机制：

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

const metrics = await resolveVerticalBarsLayout(Foldable);
setVerticalBarsLayout(metrics);
```

该解析器使用无SDK的Native UI集成入口；它不会启动原生投影。可以重用应用程序的放置、姿态和大小调整订阅；解析器不会订阅或启动Native UI。如果读取结果可能会重叠，则丢弃现有处理程序中的过时结果。

该解析器接受一个对象，该对象包含 `getBarPlacement()` 和 `getReservedRegions()` 信息，而无需依赖 Foldable 本身。它返回逻辑上的 `edge`、`inset` 和 `toolbarTop`。不支持的 APIs 以及读取失败的情况会导致这些字段被定义为未定义状态。当前的视口和文档方向用于解析物理轨道侧边信息。区域框架使用视口中的 CSS 像素，并且已经包含了相应的边距信息。

**出于兼容性考虑，`setVerticalBarsLayout`中的默认值保持不变：** 缺失的放置会禁用Web导轨，省略的内嵌会保留样式的导轨宽度，省略的工具栏顶部会保留现有的CSS/内联覆盖设置，仅在未配置值时使用174px。清除几何尺寸或禁用导轨只会恢复之前的内联/CSS配置，前提是内联值和优先级仍与辅助工具的写入值相匹配。不同的后续应用程序值会被保留；相同应用程序的写入值无法与辅助工具的写入值区分开来。空的或无法使用的保留区域会使`toolbarTop`未定义，而不是创建一个设备测量值。测量的内部显示工具栏原点为124px；将提供者的结果传递过来以使用该值。固定的外部显示回退方式在几何尺寸不可用时无法再现内部显示的放置方式。

解决者是 Native UI 适应器 API,而不是主题或引擎设备 API。此示例要求有一个适配器版本的曝光 `resolveVerticalBarsLayout`; 无法在 Capacitor Native UI 2.1.0. 主题接受简单的布局值,而不导入设备 SDK.

### 内容和覆盖布局

| Surface                                        | 使用导轨样式表进行布局                                                                                                                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 路由器与组件背景信息              | 保持全视口。                                                                                                                                                                        |
| `ion-content`                                  | 在其滚动前景中叠加。                                                                                                                                                                |
| `ion-toolbar`                                  | 将其容器前景突出显示。                                                                                                                                                             |
| `ion-fab`                                      | 仅当放置在系统 UI 旁边时才会进行调整。                                                                                                                                               |
| `ion-modal` 与活动栏柱重叠 | 应用前景内嵌效果。在运行时启用的情况下，最顶层的模态框会将符合条件的工具栏控件投射到自己的轨道上；随着断点的变化，页面轨道会跟随可见边界进行移动。 |
| 活动轨道列中的模态清除          | 保留工具栏按钮，且不接受页面边框的插入。                                                                                                                                       |
| `ion-menu` / `ion-popover`                     | 内部前景组件保留了Ionic的标准安全区域处理方式，但不需要进行主页面的转换。                                                                                 |
| 系统 UI 旁边的菜单                      | 保留完整的视口动画宿主；仅将可见容器与内嵌元素之间的间距进行调整。                                                                                                     |
| 对面的菜单                      | 未改变。                                                                                                                                                                                   |

相应的Ionic安全区域变量在内嵌前景组件中被重置，因此子元素不会再次添加内嵌元素。

模态窗口的适用性取决于对话框的布局位置和宽度：与活动栏柱重叠的对话框可以包含符合条件的控件，包括悬浮的外部显示面板。不与该栏柱重叠的对话框则保留其工具栏控件。演示转换不会改变这一决策。全宽对话框在未提供内嵌尺寸时仍保持原有行为。在RTL模式下，左右边界仍保持物理坐标；Ionic的`side="start"`和`side="end"`属性则保持逻辑性。

With the iOS 27 theme loaded and either `ios-theme-vertical-bars` 或者 `ios-theme-fold-expanded` 启用开 `ion-app`,浮卡和工作表模式在每侧至少离开8px。查看端至少600px高上限,其宽度为653px;较短的视图端点使用可用宽度减去16px。其最大高度至少8px或最安全区域在模式上方。工作表断点继续控制可见高度。这些布局的大视图普通对话框使用相同的宽度和最高清空。正常的电话和平板默认值在不启用布局类时保持不变。

可以使用 Ionic 的 `--width`、`--max-width` 和 `--height` 属性来设置应用程序特定的尺寸。一个明确的全屏展示可以设置 `--width: 100%`、`--max-width: none` 和 `--height: 100%`；其布局适应性仍然遵循最终的对话框宽度。

该模式与组件模式无关：应用程序可以在 iOS 上保留 Ionic 和 `mode: 'md'`，同时仍然可以启用 Vertical Bars。没有任何组件需要 `mode="ios"`。

## 布局 API

```ts
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

setVerticalBarsLayout({ edge: 'trailing', inset: 80 });
// Optionally supply a root element and explicit RTL boolean as the next arguments.
setVerticalBarsLayout({ edge: null }); // restore ordinary Web layout
```

该辅助工具仅适用于Web CSS，无需使用Capacitor或Native UI启动即可运行。该应用程序提供设备状态，并拥有订阅功能。启动、禁用或销毁Native UI并不会改变这些布局类或预留的内边距。不支持的Native Rails将保留所选的Web Rails；如果应用程序希望采用水平布局，则明确选择`edge: null`。

## 阅读设备布局说明

标准主题和 Native UI 设置命令会将 Foldable 作为独立的应用程序依赖项进行安装。在构建完 Web 资源后，请同步原生项目：

```bash
npx cap sync
```

使用 Capacitor 9，并以 Xcode 27.1 或更高版本进行构建，适用于 iPhone Duo、iOS 27.1 和 APIs。Foldable 负责在标准设置中提供布局与姿态的安排。浏览器模拟可以暂时替代订阅功能，使用固定的布局值。请勿将插件的 `ionic-tabs.css` 与此包的轨道投影一起导入；两者都会重新定位相同的标签。

在`ion-app`被挂载后，将设备状态传递给`applyFoldStateClasses`。应用程序负责订阅和清理操作。对于基于姿态的布局，不需要投影运行时。

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { applyFoldStateClasses } from '@rdlabo/ionic-theme-ios27';

const root = document.querySelector('ion-app')!;
const listener = await Foldable.addListener('foldStateChange', (fold) => applyFoldStateClasses(root, fold));
applyFoldStateClasses(root, await Foldable.getFoldState());
```

当应用程序所有者被处置时：

```ts
await listener.remove();
```

先订阅变更信息，然后查看当前状态。同一个辅助工具会处理初始值和事件。

### 姿势课程

`applyFoldStateClasses` 在保留不相关的类的同时，更新所提供的根节点。

| 类                        | 适用时                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `ios-theme-fold-flat`        | 平躺姿势。                                                                                                            |
| `ios-theme-fold-half-opened` | 半开姿势。                                                                                                     |
| `ios-theme-fold-closed`      | 闭合姿势。                                                                                                          |
| `ios-theme-fold-expanded`    | 半开状态，或带有铰链几何形状的平态。已清理为无几何形状的平态（包括网络回退情况）和闭合姿态。 |

前三个类中只有一个被保留。该辅助工具不会订阅插件，也不会更改Ionic的split-pane `when`属性。

## 调整分割面板

在 iPhone Duo 上，要创建并排菜单，请将 `ion-split-pane` 添加到主题的基于姿态的布局中。此样式表在完全展开时默认为 `320px`，在半展开时默认为 `50vw`。这些是主题的默认设置，并不代表系统设置应用所选择的宽度。应用程序负责提供姿态；这两种状态都可以具有相同的视口宽度，因此宽度媒体查询无法区分它们。

```html
<ion-split-pane class="split-pane-fold-layout" contentId="main-content" when="(min-width: 900px)">
  <ion-menu contentId="main-content">...</ion-menu>
  <div id="main-content">...</div>
</ion-split-pane>
```

将分割窗格的宽度与应用程序样式表中的主题变量连接在一起，让半开类仅改变宽度值：

```css
ion-split-pane.split-pane-fold-layout {
  --ios-theme-menu-width: var(--ios-theme-split-pane-width);
  --side-width: var(--ios-theme-menu-width);
  --side-max-width: var(--ios-theme-menu-width);
  transition: --ios-theme-split-pane-width 300ms ease;
}
```

登记 `--ios-theme-split-pane-width` 默认默认值 `320px`. `applyFoldStateClasses` 套套套套套套 `ios-theme-fold-half-opened` 日期 于 `ion-app`;样式表然后只设置子 `split-pane-fold-layout` 至 `50vw`。再添加一次这个选择进入类;不需要依赖国家的类别约束。其他分割的板块保留了它们现有的宽度。

`ios-theme-fold-expanded` 描述了内部显示器的使用方式；它并不选择侧边栏的宽度。完全展开的显示器保持常规宽度。只有 `ios-theme-fold-half-opened` 会为已选中的分割面板选择 `50vw` 的宽度。

Ionic的`when`仍然用于控制菜单是否保持显示。示例中选择了固定的900px断点。如果您的应用在折叠状态和普通显示状态下需要不同的断点，可以使用辅助工具添加的`ios-theme-fold-expanded`类来在应用的布局代码中实现这一功能。辅助工具仅会更新状态类，而不会修改`when`。此布局不会启用Vertical Bars，也不会移动覆盖菜单。

## 迁移

将插件中调用`setVerticalControlAreaPlacement`的代码移动到主题中的`setVerticalBarsLayout({ edge, inset })`。也将`applyFoldStateClasses`的导入移动到主题中。移除`nativeEdge`：因为它不再报告可用性。旧的插件辅助功能已过时；使用[迁移指南](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/migration#web-layout-ownership)更新现有的导入。
