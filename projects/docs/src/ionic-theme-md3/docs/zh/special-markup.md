---
title: "特殊标记"
sourceRevision: "25c89a278484b7da79db4fe59f9af4761ba95738ebe06d22073a69a4bbb294a6"
---

# 特殊标记

大多数Ionic标记无需修改即可使用。共享的标记具有相同的含义。
`@rdlabo/ionic-theme-ios27` 以及这个主题；其外观遵循当前平台的标准。
Android Settings是MD3的视觉参考。共享的标记并不适用于iOS。
Android上的玻璃外观。

## 提交按钮

使用`type="submit"`进行真正的表单提交。如果通过表单提交则不行。
可能的，`type="button" class="button-submit"`标识了相应的操作；
该类仅描述外观，并不提交、验证或安装处理器。
对于填充的主要操作，可以使用 Ionic 的公开属性 `fill="solid"`。MD3 已经实现了该功能。
使用调色板的基础/对比对来设计按钮，因此这两种形式具有相似性。
具有相同的 Android 外观，无需额外的效果或 JavaScript 辅助。

```html preview
<ion-button type="submit" fill="solid" color="primary">Submit</ion-button>
<ion-button type="button" class="button-submit" fill="solid" color="primary">Continue</ion-button>
```

显式的Ionic颜色、禁用状态，以及`fill="clear"`/`fill="outline"`属性会保持它们的状态。
正常含义。该类别并不强制使用不同的填充方式。

## 相连按钮组

给 `ion-segment` 添加 `.segment-group`，即可用 Material 3 相连按钮组呈现一组相关选项。Ionic 负责管理选中的值、键盘导航和禁用状态。按下按钮时，内侧圆角变小，Ionic 从触点绘制涟漪。松开后，选中的按钮呈胶囊形。与 Android 17 的 Transit 音量设置一样，在整个交互过程中，按钮宽度和间距保持不变。

默认按钮的背景高度为 40px，触控区域高度为 48px。在 `.segment-group` 的基础上添加 `.segment-group-large` 即可使用 56px 高的按钮。两种尺寸都适用于工具栏和页面正文。

在正文中，按钮组居中显示，每个按钮的宽度随标签文字调整，最小宽度为 88px。在工具栏中，按钮组占用起始端与末端操作按钮之间的可用空间，空间充足时各按钮等宽。设置 `class="segment-group segment-expand"` 可让按钮组占满可用宽度。

如果选项超出可用宽度，可以横向滚动。给 `ion-segment` 设置 `scrollable="true"` 可启用 Ionic 的滚动布局，让已选按钮在首次显示时出现在可视区域内。

```html preview
<ion-segment class="segment-group" value="week" aria-label="Calendar view">
  <ion-segment-button value="day"><ion-label>Day</ion-label></ion-segment-button>
  <ion-segment-button value="week"><ion-label>Week</ion-label></ion-segment-button>
  <ion-segment-button value="month"><ion-label>Month</ion-label></ion-segment-button>
</ion-segment>
```

[Material 3 按钮组](https://m3.material.io/components/button-groups/overview)

## 工具栏按钮徽章

地点地点 `ion-badge` 直接在 `ion-button` 中 `ion-toolbar`。 两者
独立的按钮以及 `ion-buttons` 中的按钮支持此标记。
空徽章表示未读状态；如`3`或`99+`这样的文本则表示数量。
对于指示器，保持内容完全为空（`<ion-badge></ion-badge>`）。
在标签之间没有空格或换行符。

独立工具栏按钮：

```html preview
<ion-toolbar>
  <ion-button slot="end" aria-label="Notifications">
    <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
    <ion-badge>3</ion-badge>
  </ion-button>
</ion-toolbar>
```

分组工具栏按钮，包括空白、数字和宽型徽章：

```html preview
<ion-toolbar>
  <ion-buttons slot="end">
    <ion-button aria-label="Unread notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge></ion-badge>
    </ion-button>
    <ion-button aria-label="3 notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge>3</ion-badge>
    </ion-button>
    <ion-button aria-label="99 or more notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge>99+</ion-badge>
    </ion-button>
  </ion-buttons>
</ion-toolbar>
```

使用徽章的`color`属性来选择Ionic颜色。设置`hidden`或
`display: none`，或者移除徽章，可以在不更改操作的情况下将其隐藏。
布局。在操作的可访问标签中包含通知状态。

该处理仅限于工具栏按钮中的直接儿童徽章。工具栏中的徽章
标签页、工具栏外部的内容，或者嵌套在其他子元素中的内容，会保持原有的样式。
工具栏、组、按钮或徽章上的主题退出功能仍然受到支持。

## 首选的覆盖操作

对于警报和操作表，使用`role: 'preferred'`来表示推荐的操作。
符合 iOS 27 主题的设计规范。外观遵循覆盖层的设计理念：
警报使用填充的主要/次要操作，而行动表则保持
与其他选项具有相同的全宽行布局，并突出了文本/图标部分
采用主要颜色和中等权重。Action Sheet的取消组是分开的
通过空格和分隔符来划分选项。颜色来源于Ionic调色板。
除非提供了可选的材质角色。普通/默认操作仍保持为文本形式。
actions；仅使用`confirm`并不能实现强调效果。需要取消、选择等操作才能实现。
破坏性角色与推荐功能是分开的。

```ts
buttons: [
  { text: 'Cancel', role: 'cancel' },
  { text: 'Continue', role: 'preferred' },
];
```

此自定义的Ionic角色不会自动选择或调用某个操作。
按钮的处理程序正常运行， dismissal 报告了 `preferred`；处理程序如下
如果应用程序检查驳回结果，则明确指定角色。`cancel` 保持不变
Ionic的取消行为。请勿替换`cancel`、`selected`或`destructive`。
使用 `preferred` 来更改它们的颜色。

## 两行内嵌列表项

放置未绘制的 `ion-label` 与一个未排列的 `ion-note` 将一个双行项目变成双行项目。 `ion-item-group` 和保持 `ion-list-header` 使用 `slot="end"` 日期 于 `ion-note` 当您想要标准尾注版式时。

```html preview
<ion-list inset="true">
  <ion-item-group>
    <ion-item>
      <ion-label>Network &amp; internet</ion-label>
      <ion-note>Mobile, Wi-Fi, hotspot</ion-note>
    </ion-item>
  </ion-item-group>
</ion-list>
```

## 方形按钮

当按钮需要使用更多的方形角时，请添加`.button-square`类。该类适用于文本按钮和仅包含图标的按钮。

```html preview
<ion-button class="button-square" fill="solid">Continue</ion-button>
<ion-button class="button-square" fill="solid">
  <ion-icon name="add" slot="icon-only"></ion-icon>
</ion-button>
```

## 列表项标题部分

添加添加添加 `.item-group-header` 至 a `ion-item-group` to create the centered icon, title, and description used at the top of the component demo pages.

这是一个介绍性小组。将常规列表项放在后面的一个单独的`ion-item-group`中。

```html preview
<ion-list inset="true">
  <ion-item-group class="item-group-header">
    <ion-item>
      <ion-label>
        <ion-icon name="list" style="background: var(--ion-color-primary)"></ion-icon>
        <h2>Lists</h2>
        <ion-text>Inset-list examples</ion-text>
      </ion-label>
    </ion-item>
  </ion-item-group>
  <ion-item-group>
    <ion-item><ion-label>First item</ion-label></ion-item>
  </ion-item-group>
</ion-list>
```

## Android 设置控制

默认情况下，该功能没有图标。Ionic的`enableOnOffLabels`仍然可用。
当应用程序明确请求标签时：

```html preview
<ion-list inset="true">
  <ion-item-group>
    <ion-item><ion-toggle justify="space-between">Notifications</ion-toggle></ion-item>
    <ion-item>
      <ion-toggle justify="space-between" enable-on-off-labels="true">Notifications with on/off labels</ion-toggle>
    </ion-item>
  </ion-item-group>
</ion-list>
```

开关的轨道为 52×28px，滑块为 20px。分组列表项的最小高度为 56px，单选项为 72px；内容超过该高度时，列表项会随之增高。请使用 Ionic 的公共 CSS 变量调整尺寸，并保留[共用的列表结构](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/using-ion-item-group)。

主要主题使用本地谷歌Sans Flex字体，提供仅基于CSS的MD字体默认样式。
在可用时采用标准回退方案，否则采用其他方式。应用程序的
`--ion-font-family` 具有优先权。图标由 Ionic 管理；主题由主题提供者负责。
不捆绑替代方案。请参阅[Android 设置外观](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/android-settings)
适用于字体默认设置、回退方案以及应用程序的覆盖。
请查看[迁移指南](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/migration)
在更新具有自定义维度的应用程序时。这些选项保留了Ionic的特性。
调色板意图和显式组件属性。

## 平台特定扩展

上述共享结构可以在没有特定平台模板的情况下使用。仅适用于 iOS 平台。
`segment-style-glass`、`searchbar-classic`，浮动式的iPad页面，以及iOS的标签栏
定位并非 Android 的外观要求。MD3 保留 Ionic 的细分市场。
搜索栏、模态框和标签栏的行为。`.button-square`是一个可选的MD3形状。
扩展，并非必需的共享标记规范。

<a id="opting-out"></a>

## 禁用组件的主题

当某个Ionic组件需要保留Ionic的标准Material样式时，可以在该组件中添加`.md3-disabled`属性。

```html preview
<ion-button fill="solid">MD3 theme</ion-button> <ion-button class="md3-disabled" fill="solid">Standard Ionic</ion-button>
```
