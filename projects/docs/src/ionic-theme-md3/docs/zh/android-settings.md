---
title: "Android 设置界面外观"
sourceRevision: "33b555b0e7274259d03606af6961c7544bc7bdb7b627bfad770bb27971da641c"
---

# Android 设置界面外观

该主题以 Android 设置作为视觉参考，同时保留了 Ionic 的
组件 APIs，用于管理颜色和应用程序定义的样式。它并不替代其他组件。
带有 Android 小部件的 Ionic 组件。参考值为 Pixel 设置。
在 Android 17 上；其他 Android 制造商可以使用不同的设计。

## 默认主题和应用程序覆盖

| 功能                             | 默认主题                                                            | 应用程序定制                                                       |
| ----------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| 工具栏、分组列表和控件 | 与 Android 一致的尺寸                                               | Ionic CSS变量与应用CSS                                         |
| 切换拇指                        | 无状态图标                                                            | Ionic的`enableOnOffLabels`功能，或者下面的状态图标辅助功能                       |
| 字体                                | 设备本地使用 Google Sans Flex 字体，然后是 Roboto / Helvetica Neue / 无衬线字体 | Ionic `--ion-font-family`                                                       |
| 返回按钮                          | Ionic配置好的图标                                                  | Ionic自身的图标配置；未包含主题图标                        |
| 调色板                             | 现有的Ionic颜色意图                                              | 设备颜色是单独设置的。 [Android Dynamic Color](dynamic-colors.md) 功能 |

## 默认字体，仅适用于CSS

按照 **Ionic核心样式** 的要求，导入主主题，具体步骤如下：
[README](../README.md#installation)。其MD排版会自动包含在内；
不需要额外的样式表、JavaScript初始化、类或清理操作。

The theme sets `--ion-default-font` 日期 于 `html.md`. Ionic's `--ion-font-family`
除非应用程序提供自己的默认值，否则将继续使用默认设置。

```css
:root {
  --ion-font-family: 'My App Font', sans-serif;
}
```

该主题不会覆盖 `--ion-font-family`。对于特定组件的字体，需要单独处理。
使用其常规的`font-family`样式；仅局部自定义属性才会产生影响
使用它的组件。iOS系统的默认字体保持不变。单个
`md3-disabled`组件像其他Ionic组件一样继承了应用程序的字体样式。
组件；该类不会重置整个应用程序的排版风格。

本地字体别名仅在设备/浏览器支持时才会解析为`GoogleSansFlex-Regular`。
使其可用。没有字体文件被捆绑或下载。否则，浏览器
使用 Roboto、Helvetica Neue 或其通用无衬线字体作为替代。未覆盖的脚本
使用普通浏览器/平台回退方案：不会强制使用日语字体。相同的CSS
在原生 WebViews 和浏览器演示中运行。

该主题不监控DPR，将文本四舍五入到物理像素，覆盖字体设置。
指标，或强制变量字体轴。因此，文本布局会遵循所选的样式
字体、浏览器和用户设置。原生 Android TextView 和 WebView 文本可以
differ；匹配特定像素的字形边界并不保证可移植性。

## 返回按钮仍然是Ionic组件

该主题不会捆绑或替换返回箭头图标。Ionic 拥有其默认图标。
图标，`backButtonIcon` 配置，每个按钮的`icon`属性，导航
可访问性。应用程序可以直接使用现有的 Ionic 和 APIs。

该主题设置了按钮的间距、56像素的触摸目标和40像素的圆形填充效果。
区域。该圆圈是透明的，除非提供了其可选的颜色角色；详见
[颜色系统](color-system.md)。原生设置和Ionic字形可能会有所不同；
匹配原生箭头并非主题要求。

## 警报焦点外观

MD主题会隐藏对话框表面本身的浏览器轮廓。
Ionic仍然将重点放在提示上，并管理标签页导航。
焦点控制与取消。操作按钮保持键盘焦点状态。
指标。`md3-disabled`和iOS-mode警报保留Ionic的默认外观。

## 切换标签和可选状态图标

默认轨道的尺寸为52×28像素，带有20像素的图标，且不包含勾选/复选图标。适用于Ionic的
使用自己的开关标签，利用其公共属性：

```html
<ion-toggle enable-on-off-labels="true">Notifications</ion-toggle>
```

框架绑定使用相应的`enableOnOffLabels`属性。应用程序
尺寸覆盖仍然使用 Ionic CSS 变量：

```css
ion-toggle.app-toggle {
  --handle-width: 18px;
  --handle-height: 18px;
}
```

交叉/检查图标是专门为那些明确需要此功能的应用程序设计的独立变体：

```ts
import { applyToggleStateIcons } from '@rdlabo/ionic-theme-md3/toggle-state-icons';

const toggle = document.querySelector<HTMLElement>('ion-toggle')!;
const removeIcons = await applyToggleStateIcons(toggle);
// During teardown:
removeIcons();
```

在创建/连接切换功能后调用。该辅助工具会等待自定义元素。
注册以及当`componentOnReady()`可用时的调用。适用于没有该功能的构建版本。
方法，先等待 Shadow DOM 的渲染完成。如果在渲染过程中视图被销毁
在等待设置完成后，立即调用返回的清理方法。

该辅助工具在公共处理程序 Part 的 Shadow DOM 中添加了一个样式元素。
不拦截组件属性或观察文档。Ionic自身的标签
当`enableOnOffLabels`启用时，包括后续属性更改的情况。
`md3-disabled`和iOS模式会抑制此图标增强功能。演示中并未体现这一点。
自动附加此辅助工具。

## 平板警报尺寸

宽屏平板电脑的提醒功能遵循了Android 17设置中的比例：85%
横屏和竖屏模式下，Android平板电脑的打字体验保持相同的宽度。
IME会调整视口大小。手机大小的窗口仍保持Ionic的内容布局。

使用公共大小属性来自定义对话框。适用于由控制器创建的情况。
警报，设置`cssClass: 'app-alert'`，并在组件中定义规则
应用程序的全局样式表，位于主题之后：

```css
ion-alert.app-alert {
  --width: 400px;
  --max-width: min(400px, calc(100vw - 32px));
}
```

内联样式绑定同样有效。普通的 CSS 最小值/最大值限制
仍然适用，`md3-disabled`会恢复Ionic自身的尺寸默认设置。

## 升级与验证

请查看[迁移说明](migration.md#migrating-to-920-android-settings-alignment)
用于尺寸变化，并使用[分组列表标记](using-ion-item-group.md)
尺寸设置。明确的 Ionic 和 `color` 设置，禁用状态，交互方式及局部覆盖设置。
保留其含义。[测量报告](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android17-pixel-pass1-2026-11-09.md)
将物理设备证据与浏览器回归检查分离；它并不
声明完整的栅格一致性或原生平板接受性。
