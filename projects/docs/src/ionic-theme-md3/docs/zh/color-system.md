---
title: "色彩系统"
sourceRevision: "ec66c1ae2be4c001b4ea3fd74f64025bf08e35ecd03c04f1497e9e8f46e9cd90"
---

# 色彩系统

该主题仅使用Ionic的标准颜色调色板即可使用，无需其他额外配置。
JavaScript、Capacitor插件，或完整的Material方案。附加的Material
颜色角色是对同一组件设计的可选优化。

## 仅使用Ionic的默认设置

导入常用的Ionic样式和此主题。定义名为Ionic的标准样式。
颜色（包括对比度）、背景和文本颜色与以往相同。包括浅色和
深色调色板遵循相同的规则；没有单独的硬编码的 MD3 调色板。

普通组件保留了Ionic现有的颜色风格。内容和菜单使用
`--ion-background-color`; 工具栏、卡片、项目和标签栏保持其专用样式。
Ionic背景/文本变量及其常规回退链。无中立选项
表面色调是为普通卡片、页面、列表或覆盖层生成的。
显式的`color`属性以及组件中的`--background`/`--color`覆盖选项
保持可用。可选的材质角色明确细化了底层的Ionic调色板。
`--background` / `--color` 参数的值仍然由最终应用控制。

提供可选的 Material 角色仅会细化其消费者。未指定的角色
回退到组件的Ionic颜色；提供一个角色并不会开启
整个生成的中性调色板。亮色模式和暗色模式使用相同的机制。

显式变体（`.md3-tonal`、`.md3-elevated`、`.md3-filled`）
`.md3-outlined`, `.md3-selected`) 故意要求额外的颜色处理。
他们缺失的容器/轮廓颜色可以通过使用Ionic调色板来推导出来。
CSS颜色混合。这种衍生版本属于那些被要求的变体，而非……
更改每个未着色的组件。强调控件保留Ionic的主要/对比风格
当可选的 Material 强调/容器对不存在时。

## 可选角色

仅在根节点或本地容器中覆盖您需要的角色：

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

在更改角色对时，同时提供前景/背景角色对。省略
角色遵循Ionic的规范。不需要单独的注册或完整的方案。

Material You是这些值的其中一个可选提供者。详情请参阅
[Android Dynamic Color](dynamic-colors.md)用于原生获取和外观控制。
该提供商保留了 Material 的 `on*` 角色用于 MD3 组件；Ionic 命名
颜色使用提供的`onPrimary`、`onSecondary`、`onTertiary`和`onError`函数。
对比值，其中Ionic的对比计算作为每个角色的回退方案。
阴影和色调保留了对 Ionic 的计算方式。原生功能
该API还提供了可选的固定/逆角色功能，适用于自定义组件设计。

对于您自己的Sass组件，请从包中导入`utils/colors`。
`src/styles`路径，并在该模块下使用`color(secondary-container)`
命名空间。该函数会发出一个可选的角色，以及相同的Ionic回退选项。
它支持在`utils/_colors.scss`中定义的角色，并会导致Sass构建失败。
在未知角色上。其生成的容器回退版本是专门为明确的情况设计的。
请求的变体；普通组件保留其自身的Ionic回退链。对于纯CSS自定义组件，使用相同的`var(--md-sys-color-..., ...)`
带有Ionic回退模式的模式。

## 组件分配

对于普通表面，**基础**在轻模式下指的是`surface-container-lowest`，
深色模式下的`surface-container-low`。**Panel**指的是`surface-container-lowest`
在亮色模式下，以及暗色模式下的`surface-container-high`。缺失的角色仍保留着。
组件的Ionic背景替代方案。这会使默认的光源表面保持白色；
`color="light"`是一个独立的调色板选择（`surface-container-low`在浅色中），
`surface-container-highest`以深色显示，并非所有默认背景的别名。

表格列出了可选的 Material 角色消费者。如果某个角色不存在，则
组件保留了上述Ionic回退方案。

| 组件 / 变体                          | 背景                                                                              | 前景/细节                                                                                        |
| -------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 填充按钮                                | 主要                                                                                 | 次要模式                                                                                                 |
| 色调按钮（`md3-tonal`，实心填充）       | 次级容器                                                                     | 在辅助容器中                                                                                     |
| 提升按钮 (`md3-elevated`, 实心填充) | 表面容器低                                                                   | 主要                                                                                                    |
| 概述 / 文本按钮                       | 透明                                                                             | 主要；带轮廓的项目的轮廓边框                                                                       |
| 卡片（默认高亮）                      | 面板                                                                                   | 表面；表面变体字幕                                                                    |
| filled card (`md3-filled`)                   | 表面容器最高                                                               | 表面上的                                                                                                 |
| 概述卡片 (`md3-outlined`)               | 表面                                                                                 | 表面上的；轮廓变体的边界                                                                         |
| FAB                                          | 主容器                                                                       | on-primary-container                                                                                       |
| 芯片 / 选定的芯片 (`md3-selected`)        | surface-container-low / 辅助容器                                             | on-surface-variant / 次要容器                                                                |
| 内容 / 菜单                               | 基础                                                                                    | 表面上的                                                                                                 |
| 工具栏                                      | 面板                                                                                   | 表面上的                                                                                                 |
| 列表 / 普通列表项                    | 面板                                                                                   | 表面上的                                                                                                 |
| 内嵌列表项                              | 面板；在面板角色不存在时，Ionic回退前的表面                          | 表面上的；透明的 2像素间隙                                                                            |
| 导航栏                               | 面板                                                                                   | on-surface-variant; 选中了次要容器 / 在次要容器中被选中了图标          |
| 片段                                      | 继承的表面                                                                       | 主要选择；表面变体未选择                                                            |
| 搜索字段                                 | 表面容器高；表面容器最高，位于未着色的深色工具栏/项目中 | 表面；表面变体图标；Ionic占位符行为                                            |
| 开关、复选框、单选按钮、进度条、滑块    | 关闭/不活动时为中性表面或次级容器；选中时为主容器         | 匹配主模式、大纲模式或表面变体模式                                                        |
| 文本输入                                   | Ionic填充状态背景                                                             | 表面上的；主要焦点；错误状态无效                                                             |
| 模态窗口 / 弹出窗口                              | 基础                                                                                    | Ionic文本；嵌套组件自行确定角色；选择弹窗选项共享覆盖背景 |
| 行动指南                                 | 基础                                                                                    | 表面上的操作；首选的主要操作；破坏性错误操作；表面上的变体标题           |
| 警报                                        | 基础                                                                                    | 表面上的；优先的为主/为主和次要的；破坏性错误/错误相关的；已概述的取消                      |
| 加载中 / 日期时间 / 选择器                  | 表面容器高                                                                  | 表面上的；主要操作/旋转器                                                                        |
| snackbar/toast                               | 逆表面                                                                         | 逆表面动作；逆主动作                                                                |

现有的Ionic `color="..."`仍然是一个明确的调色板选择。这些
MD3默认设置无法替代它。`md3-disabled`选项可以单独禁用某个组件。
采用 MD3 样式。现有的每个组件的 CSS 变量仍然可以覆盖默认设置。
通过正常的级联方式选择角色。变体类仅影响外观；
`md3-selected` 不实现选择行为或可访问性状态。

```html
<ion-button class="md3-tonal" fill="solid">Tonal action</ion-button>
<ion-card class="md3-filled">Filled card</ion-card>
<ion-button color="danger">Explicit Ionic danger palette</ion-button>
```

演示中的颜色调色板页面将仅使用Ionic的结果与本地结果进行了对比。
提供了额外的角色。浏览器测试会检查外观和本地Ionic的情况。
更改、可选角色移除、显式颜色、退出选项，以及一份文档
应用程序的JavaScript被禁用了。

Android 17 设置是视觉参考；Material 指南提供了支持。
信息。上述的基础/面板角色可以改进普通表面
替换他们的Ionic颜色意图。如果没有这些角色，Ionic的背景将保持不变。
保持不变。组元素保留 20px 的外角宽度和 2px 的间距。上述分配如下
name 可选角色；它们并不暗示为省略的角色生成表面颜色。

仅包含图标的工具栏后退按钮保留了56像素的触摸目标，以及用于40像素圆形的几何结构。
该圆圈默认是透明的；提供 `--md-sys-color-surface-container-highest` 参数
它进行着色。显式着色的工具栏保留了透明的后退按钮背景。
以及Ionic的对比前景。在背景按钮上设置`--md3-back-background`
自定义其外观。
无图标开关使用52×28像素的轨道和20像素的图标，从像素点开始测量。
Android 17 网络面板。仅使用 CSS 进行安装，保留了 Ionic 的原有特性
拇指及其`enableOnOffLabels` API。标准切换和演示使用无图标的拇指。
组件`md3-disabled`和明确的Ionic颜色仍然可用。

字体设计、Ionic按钮的 Responsibilities 以及开关状态图标已得到记录。
在[Android 设置外观](android-settings.md)中。它们不会发生变化。
调色板或需要设备颜色。

该主题的颜色和几何效果在无需可选的JavaScript辅助工具或Capacitor插件的情况下也能正常工作。
对于任意HTML表面的一个范围，将`--md3-range-gap-color`设置为该表面颜色。
颜色；标准的Ionic容器会自动提供背景颜色。

针对测量后的平板电脑对话框尺寸、角落位置、键盘行为以及历史数据
原生引用请参见[Android 17平板电脑评测](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android17-tablet-2026-11-07.md)。
关于后续的Ionic-default颜色校正及其浏览器验证，请参见
[Ionic颜色继承审查](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/ionic-color-inheritance-2026-11-07.md)

<a id="tablet-alert-sizing"></a>

关于对话框的尺寸，请参见[Tablet Alert尺寸](android-settings.md#tablet-alert-sizing)。
