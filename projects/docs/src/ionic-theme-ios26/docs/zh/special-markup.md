---
title: "特殊标记与类名"
sourceRevision: "842ff9b07b2980b149982ca6724258ba54d371e6dab02f35c22a20b68ff4c1f1"
---

# 特殊标记与类名

大多数Ionic标记无需修改即可使用。以下组合是由主题明确提供的可选选项。

<a id="primary-submit-buttons"></a>

## 提交按钮

设置用于实心提交按钮的Ionic颜色的亮度变量。例如，危险颜色的按钮其前景和边缘的颜色表示为`--ion-color-danger-brightness`。

```css
:root {
  --ion-color-danger-brightness: #fff;
}
```

```html preview
<ion-button type="submit" color="danger">Submit</ion-button>
<ion-button class="button-submit" fill="solid" color="danger">Continue</ion-button>
```

使用 `.button-submit` when the button needs the same treatment but cannot use `type="submit"`.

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

对于 iOS 的警报和操作表单，在按钮上设置 `role: 'preferred'`，使其具有填充的 `--ion-color-primary` 背景以及 `--ion-color-primary-contrast` 文本和图标。当按钮被按下时，背景会使用 `--ion-color-primary-shade`。这是使用 Ionic 自定义按钮角色的主题约定；它不会自动选择或触发操作。取消警报时会将角色报告为 `preferred`。

```ts
const buttons = [
  { text: 'Cancel', role: 'cancel' },
  { text: 'Continue', role: 'preferred' },
];
```

没有角色或`default`属性的按钮保持正常的文本颜色。`cancel`保留Ionic的取消行为，`selected`保持选择状态，而`destructive`使用 `--ios-theme-destructive-color`颜色。现有的`confirm`角色并不被视为首选。对于推荐的操作，应使用`preferred`属性，而不是任何简单的确认选择的操作。

该主题遵循iOS 26.1/26.5版本中使用的居中、无锚点的`UIAlertController`展示方式。使用`ion-popover`来实现有锚点的菜单。`ios-theme-disabled`/`ios26-disabled`版本保留了原始的Ionic展示方式。长内容仍然可以滚动。可选的动画构建方式可以在[实验性动画](./experimental-animation.md)中查看；仅使用CSS无法替代Ionic的进入/离开动画。

## 标签栏位置

添加一个 `tab-bar-position-start`, `tab-bar-position-center`，或 `tab-bar-position-end` to an iOS `ion-tab-bar` 将整条栏置于其安全区内。这两个班与两个班合作 `slot="top"` 和 `slot="bottom"` and preserve the bar's width and press animation. Start and end follow the text direction (reversed in RTL). Without a class, the theme uses its default placement.

```html
<ion-tab-bar slot="bottom" class="tab-bar-position-center">
  <ion-tab-button tab="home">Home</ion-tab-button>
  <ion-tab-button tab="settings">Settings</ion-tab-button>
</ion-tab-bar>
```

这些类不会重新定位单独的 `ion-fab`；在选择栏的位置时，请为其留出空间。

## 两行内嵌列表项

将未分区的`ion-label`紧邻未分区的`ion-note`使用，以渲染两行项目。当使用iOS风格的 inset-list 背景时，将项目包装在`ion-item-group`中；将`ion-list-header`放在组之外。

```html preview
<ion-list inset="true">
  <ion-list-header>
    <ion-label>Connections</ion-label>
  </ion-list-header>
  <ion-item-group>
    <ion-item>
      <ion-label>Network &amp; internet</ion-label>
      <ion-note>Mobile, Wi-Fi, hotspot</ion-note>
    </ion-item>
  </ion-item-group>
</ion-list>
```

使用 `slot="end"` 日期 于 `ion-note` 当您想要标准尾注版式时。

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

## 全宽段落

添加`.segment-style-glass`类，使段落具有与标签栏相同的玻璃表面和选定的指示器处理效果。该类保留段落的现有尺寸和文本颜色，支持可滚动的段落，并遵循Ionic的`--background`属性。

```html
<ion-segment class="segment-style-glass" value="available">
  <ion-segment-button value="available">Available</ion-segment-button>
  <ion-segment-button value="away">Away</ion-segment-button>
</ion-segment>
```

当分割按钮需要均匀分配可用宽度时，请添加`.segment-expand`类。使用`registerSegmentEffect`时，该类还会改变Liquid Glass效果的大小。

```html preview
<ion-segment class="segment-expand" value="new">
  <ion-segment-button value="new"><ion-label>New</ion-label></ion-segment-button>
  <ion-segment-button value="replied"><ion-label>Replied</ion-label></ion-segment-button>
</ion-segment>
```

## 精简标题中的经典搜索栏

The theme gives iOS search bars the iOS 26 appearance by default. Add `.searchbar-classic` 中大标题下显示的查找字段 `ion-header` 与 `collapse="condense"`. It uses the conventional filled iOS appearance and collapses with the large title instead of remaining in the fixed header.

将其放在一个带有颜色的工具栏中，例如 `color="light"`；经典的背景颜色是根据该颜色的对比度值来确定的。

该示例使用了 Ionic 标准的可折叠大标题结构。滚动预览可以折叠大标题，并显示固定的标题栏。

```html preview
<div class="ion-page">
  <ion-header translucent="true">
    <ion-toolbar color="light">
      <ion-title>Search</ion-title>
    </ion-toolbar>
  </ion-header>
  <ion-content color="light" fullscreen="true">
    <ion-header collapse="condense">
      <ion-toolbar color="light">
        <ion-title size="large">Search</ion-title>
      </ion-toolbar>
      <ion-toolbar color="light">
        <ion-searchbar class="searchbar-classic" placeholder="Filter results"></ion-searchbar>
      </ion-toolbar>
    </ion-header>
    <ion-list inset="true">
      <ion-item-group>
        <ion-item><ion-label>Recent item 1</ion-label></ion-item>
        <ion-item><ion-label>Recent item 2</ion-label></ion-item>
        <ion-item><ion-label>Recent item 3</ion-label></ion-item>
        <ion-item><ion-label>Recent item 4</ion-label></ion-item>
        <ion-item><ion-label>Recent item 5</ion-label></ion-item>
        <ion-item><ion-label>Recent item 6</ion-label></ion-item>
        <ion-item><ion-label>Recent item 7</ion-label></ion-item>
        <ion-item><ion-label>Recent item 8</ion-label></ion-item>
        <ion-item><ion-label>Recent item 9</ion-label></ion-item>
        <ion-item><ion-label>Recent item 10</ion-label></ion-item>
      </ion-item-group>
    </ion-list>
  </ion-content>
</div>
```

`.ion-page` 包装器使得这种嵌入式预览表现得像一个完整的路由页面。使用 `ion-router-outlet` 的应用程序通常会自动接收到该页面容器。内嵌列表及其项仅提供足够的内容来演示滚动效果；它们并不是`.searchbar-classic` 所必需的。

## 搜索栏工具栏

添加添加添加 `.toolbar-searchbar` when an `ion-toolbar` combines a search bar with start or end buttons. The class centers the slotted controls and adjusts the spacing around the search field.

```html preview
<ion-toolbar class="toolbar-searchbar">
  <ion-buttons slot="start">
    <ion-button>Cancel</ion-button>
  </ion-buttons>
  <ion-searchbar></ion-searchbar>
</ion-toolbar>
```

<a id="opting-out"></a>

## 禁用组件的主题

当某个Ionic组件需要保留Ionic的标准iOS样式时，可以在该组件中添加`.ios-theme-disabled`属性。

```html preview
<ion-button>iOS 26 theme</ion-button> <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

关于插图列表背后的背景模型，请参阅[使用 `ion-item-group`](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/using-ion-item-group)。

`ios26-disabled` 仍然作为 `ios-theme-disabled` 的过时别名得到支持。
