---
title: "色彩系统"
sourceRevision: "ec66c1ae2be4c001b4ea3fd74f64025bf08e35ecd03c04f1497e9e8f46e9cd90"
---

# 色彩系统

仅使用 Ionic 的标准调色板即可应用此主题，无需 JavaScript、Capacitor 插件或完整的 Material 配色方案。可以按需指定 Material 颜色角色，微调组件的配色。

## 仅使用Ionic的默认设置

导入常用的 Ionic 样式和本主题，照常定义 Ionic 的命名颜色及其对比色、背景色和文字颜色。浅色和深色调色板遵循相同规则，主题没有额外内置一套固定的 MD3 调色板。

常规组件沿用 Ionic 的配色。内容区和菜单使用 `--ion-background-color`；工具栏、卡片、列表项和标签栏继续使用各自的 Ionic 背景色和文字颜色变量，以及相应的回退值。常规卡片、页面、列表和浮层不会自动生成中性色调的表面背景。仍可设置 `color` 属性，也可用组件的 `--background` 和 `--color` 覆盖默认值。Material 的可选颜色角色可以微调 Ionic 的基础配色，应用仍可通过组件的 `--background` 和 `--color` 最终决定颜色。

指定一个 Material 颜色角色只会影响用到该角色的组件。未指定的角色回退到组件自身的 Ionic 颜色。提供一个角色不会启用一整套自动生成的中性调色板。浅色和深色模式采用相同机制。

显式使用变体（`.md3-tonal`、`.md3-elevated`、`.md3-filled`、`.md3-outlined`、`.md3-selected`）才会启用额外的配色处理。如果这些变体缺少容器色或轮廓色，可以通过 CSS 混合 Ionic 调色板中的颜色来补齐。计算结果仅用于所选变体。未提供可选的 Material 强调色或容器色配对时，强调控件沿用 Ionic 的主色和对比色。

## 可选角色

只需在根元素或局部容器上覆盖所需的颜色角色：

```css
.my-section {
  --md-sys-color-secondary-container: #d8e2ff;
  --md-sys-color-on-secondary-container: #001a41;
}

.ion-palette-dark .my-section {
  --md-sys-color-secondary-container: #243e68;
  --md-sys-color-on-secondary-container: #d8e2ff;
}
```

修改配对的前景色和背景色时，请同时提供两者的角色值。未设置的角色继续使用 Ionic 的颜色，无需单独注册或提供完整的配色方案。

Material You 可以提供这些颜色值。如需读取设备调色板并控制外观，请参阅 [Android Dynamic Color](dynamic-colors.md)。MD3 组件会保留 Material 的 `on*` 颜色角色。对于 Ionic 的命名颜色，若提供了 `onPrimary`、`onSecondary`、`onTertiary` 或 `onError`，就将相应的值用作对比色；未提供的角色逐一回退至 Ionic 的对比色计算。shade 和 tint 仍由 Ionic 计算。原生 API 还提供可选的固定色和反色角色，供自定义组件使用。

为自定义 Sass 组件配色时，从包导出的 `src/styles` 路径导入 `utils/colors`，在该模块的命名空间下调用 `color(secondary-container)`。函数输出可选颜色角色的引用和相应的 Ionic 回退值。支持的角色定义在 `utils/_colors.scss` 中；使用未知角色会导致 Sass 构建失败。生成的容器回退色仅用于显式指定的变体，常规组件保留自身的 Ionic 回退链。使用纯 CSS 编写自定义组件时，采用相同的 `var(--md-sys-color-..., ...)` 写法并提供 Ionic 回退值。

## 组件分配

下表中的 **Base** 在浅色模式下表示 `surface-container-lowest`，在深色模式下表示 `surface-container-low`。**Panel** 在浅色模式下表示 `surface-container-lowest`，在深色模式下表示 `surface-container-high`。未提供角色时，组件沿用其 Ionic 背景，因此默认的浅色表面仍为白色。`color="light"` 会显式选择另一组配色：浅色模式为 `surface-container-low`，深色模式为 `surface-container-highest`。

下表列出各组件使用的可选 Material 颜色角色。未设置某个角色时，组件沿用上文说明的 Ionic 回退值。

| 组件或变体 | 背景 | 前景及细节 |
| --- | --- | --- |
| 实心按钮 | primary | on-primary |
| 色调按钮（`md3-tonal`，实心填充） | secondary-container | on-secondary-container |
| 浮起按钮（`md3-elevated`，实心填充） | surface-container-low | primary |
| 轮廓按钮／文本按钮 | 透明 | primary；轮廓按钮的边框使用 outline |
| 卡片（默认浮起） | Panel | on-surface；副标题使用 on-surface-variant |
| 填充卡片（`md3-filled`） | surface-container-highest | on-surface |
| 轮廓卡片（`md3-outlined`） | surface | on-surface；边框使用 outline-variant |
| 悬浮操作按钮（FAB） | primary-container | on-primary-container |
| 标签／选中的标签（`md3-selected`） | surface-container-low／secondary-container | on-surface-variant／on-secondary-container |
| 内容区／菜单 | Base | on-surface |
| 工具栏 | Panel | on-surface |
| 列表／常规列表项 | Panel | on-surface |
| 内嵌列表项 | Panel；缺少 Panel 角色时，先尝试 surface，再回退至 Ionic 颜色 | on-surface；2px 透明间距 |
| 导航栏 | Panel | on-surface-variant；选中指示器使用 secondary-container，选中图标使用 on-secondary-container |
| 分段控件 | 继承表面背景 | 选中时使用 primary，其余使用 on-surface-variant |
| 搜索框 | surface-container-high；在未显式指定颜色的深色工具栏或列表项中使用 surface-container-highest | on-surface；图标使用 on-surface-variant，占位文本沿用 Ionic 行为 |
| 开关、复选框、单选按钮、进度条、滑块 | 关闭或未激活时使用中性表面或 secondary-container；选中时使用 primary | 根据状态使用 on-primary、outline 或 on-surface-variant |
| 文本输入框 | Ionic 填充状态的背景色 | on-surface；聚焦时使用 primary，输入无效时使用 error |
| 模态框／弹出层 | Base | 沿用 Ionic 文本颜色；嵌套组件自行确定角色；选择器弹出层的选项沿用浮层背景 |
| 操作菜单 | Base | 操作使用 on-surface，首选操作使用 primary，破坏性操作使用 error，标题使用 on-surface-variant |
| 提示框 | Base | on-surface；首选操作使用 primary/on-primary，破坏性操作使用 error/on-error，取消按钮采用轮廓样式 |
| 加载指示器／日期时间控件／选择器 | surface-container-high | on-surface；操作和加载动画使用 primary |
| Snackbar／Toast | inverse-surface | inverse-on-surface；操作使用 inverse-primary |

Ionic 的 `color="..."` 属性仍可显式选择调色板，其优先级高于这些 MD3 默认值。单个组件可通过 `md3-disabled` 停用 MD3 样式。组件已有的 CSS 变量仍可按正常的层叠规则覆盖所选角色。变体类只影响外观；`md3-selected` 不实现选择逻辑或无障碍状态。

```html
<ion-button class="md3-tonal" fill="solid">Tonal action</ion-button>
<ion-card class="md3-filled">Filled card</ion-card>
<ion-button color="danger">Explicit Ionic danger palette</ion-button>
```

演示应用的 Color palette 页面并排比较仅使用 Ionic 调色板和在局部容器中额外提供颜色角色时的效果。浏览器测试覆盖浅色和深色模式、局部修改 Ionic 颜色、移除可选角色、显式选色、按组件停用样式，以及禁用应用 JavaScript 的情况。

视觉设计参考 Android 17 的系统设置，并辅以 Material 指南。上文的 Base 和 Panel 角色可以在保留 Ionic 配色的基础上微调常规表面。未设置这些角色时，沿用原有的 Ionic 背景。分组仍采用 20px 外圆角和 2px 间距。表中仅列出可选角色，未指定的角色不会自动生成表面颜色。

工具栏中仅有图标的返回按钮保留 56px 的触摸区域和可容纳 40px 圆形的空间。圆形默认透明，指定 `--md-sys-color-surface-container-highest` 即可填充。若工具栏已显式指定颜色，返回按钮保留透明背景和 Ionic 的对比前景色。要自定义按钮背景，请在按钮上设置 `--md3-back-background`。

无图标开关的轨道为 52×28px，滑块为 20px，尺寸来自运行 Android 17 的 Pixel 设备上的“互联网”面板。仅安装 CSS 时会保留 Ionic 标准滑块及其 `enableOnOffLabels` API。标准开关和演示均使用无图标滑块。仍可对单个组件设置 `md3-disabled` 或显式指定 Ionic 颜色。

有关排版、Ionic 返回按钮的行为和开关状态图标，请参阅 [Android 设置外观](android-settings.md)。这些设置不会改变调色板，也无需获取设备配色。

主题的颜色和尺寸无需可选的 JavaScript 辅助函数或 Capacitor 插件即可生效。在自定义 HTML 表面上使用范围滑块时，请将 `--md3-range-gap-color` 设为该表面的颜色。标准 Ionic 容器会自动提供背景色。

针对测量后的平板电脑对话框尺寸、角落位置、键盘行为以及历史数据
原生引用请参见[Android 17平板电脑评测](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android17-tablet-2026-11-07.md)。
关于后续的Ionic-default颜色校正及其浏览器验证，请参见
[Ionic颜色继承审查](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/ionic-color-inheritance-2026-11-07.md)

<a id="tablet-alert-sizing"></a>

关于对话框的尺寸，请参见[Tablet Alert尺寸](android-settings.md#tablet-alert-sizing)。
