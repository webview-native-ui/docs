---
title: "特殊标记与类名"
sourceRevision: "a7c2b48ce7774407912f29f9a71a3ad092c5a26e0fb54dd907b62411b7f06cbd"
---

# 特殊标记与类名

大多数Ionic标记无需修改即可使用。以下组合是由主题明确提供的可选选项。

<a id="primary-submit-buttons"></a>

## 提交按钮

Solid提交按钮使用Ionic颜色的对比度值作为前景颜色。它们的方向边缘处理遵循iOS 27中显著的按钮样式，不需要额外的亮度颜色。

```html preview
<ion-button type="submit" color="primary">Submit</ion-button>
<ion-button class="button-submit" fill="solid" color="primary">Continue</ion-button>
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
buttons: [
  { text: 'Cancel', role: 'cancel' },
  { text: 'Continue', role: 'preferred' },
];
```

根据操作语义选择角色：

| 角色                 | 外观与行为                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `preferred`          | 已填充的主要操作；驳回报告 `preferred`。不会自动选择或调用该操作。 |
| 无角色或 `default` | 正常文本颜色。                                                                                |
| `cancel`             | 保留了Ionic的取消行为。                                                            |
| `selected`           | 保留选择状态。                                                                          |
| `destructive`        | 使用 `--ios-theme-destructive-color`。                                                             |
| `confirm`            | 不视为首选。对于推荐的操作，应使用`preferred`，而不仅仅是简单的确认。  |

## 悬浮式iPad页面

通过`expandToScroll`选择纸张的滚动行为：

| 设置          | iPad外观                               | 滚动和调整大小                                                                                                                                     |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `false`          | 底部角落有浮动效果，底部有20像素的间隙。 | 内容在当前断点内滚动；拖动手柄可以调整页面的大小。Ionic会在每个断点处调整可见页面的大小，以便可以使用CSS进行样式设置。 |
| `true`（默认） | Ionic的底部附加布局。               | 滚动展开行为。                                                                                                                                 |

## 标签栏位置

在 iOS 的 `ion-tab-bar` 上选择一个类，将整个栏位置于安全区域内：

| 类                     | 放置位置                       |
| ------------------------- | ------------------------------- |
| `tab-bar-position-start`  | 阅读开始。 |
| `tab-bar-position-center` | 中心。                         |
| `tab-bar-position-end`    | 阅读方向结束。   |
| None                      | 现有布局保持不变。   |

所有三个类都支持 `slot="top"` 和 `slot="bottom"` 模式，能够保持宽度和按压动画效果，并能够正确处理 RTL 模式下的起始/结束位置。

```html
<ion-tab-bar slot="bottom" class="tab-bar-position-center">
  <ion-tab-button tab="home">Home</ion-tab-button>
  <ion-tab-button tab="settings">Settings</ion-tab-button>
</ion-tab-bar>
```

这些类不会重新定位单独的 `ion-fab`；在选择栏的位置时，请为其留出空间。

## 支持 iPhone Duo

从版本 2.0.0 开始，包括独立运行的 Vertical Bars 在内的 iPhone Duo 支持已经稳定。

iPhone Duo支持——包括垂直系统栏、铰链式姿态以及基于姿态的分割面板布局——与iOS 27主题和完整的原生UI无关。有关完整设置，请参阅[设备布局和分割面板](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/vertical-bars-layout)，其中包含了无需投影运行时即可监控设备布局的内容。

有关轨道布局类、控制资格和原生按钮外观的信息，请参见[Vertical Bars](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/vertical-bars)。

如果您希望保持现有的主题，进行独立设置，请参见[使用现有主题的iPhone Duo](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/ionic-vertical-bars)。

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

对于彩色部分，可以使用 Ionic 的 `color` 属性（例如，`color="primary"` 或 `color="secondary"`）。Ionic 会使用调色板中的基础颜色来为柔和的色调部分着色，同时保持所选表面和标签的颜色中性。当某个部分没有自己的颜色时，周围的彩色工具栏才会提供颜色。可选的移动玻璃部分会继承所选表面的颜色，而自定义的 Ionic 调色板则无需额外注册即可使用。

当分割按钮需要均匀分配可用宽度时，请添加`.segment-expand`类。使用`registerSegmentEffect`时，该类还会改变Liquid Glass效果的大小。

### 段位大小与点击行为

| 放置位置                                 | 最小高度 | 容器行为                                               |
| ----------------------------------------- | -------------- | ---------------------------------------------------------------- |
| 在内容中                                | 32px           | 紧凑、扁平的背景和指示器；外部边界保持固定。 |
| 在 `ion-toolbar` 内部                      | 48像素           | 玻璃容器；按压时外部容器会缩小。           |
| `.segment-expand`，用于工具栏中 | 32px           | 紧凑、扁平的背景和指示器；外部边界保持固定。 |

可选的移动玻璃镜头与容器的背景是独立的。

```html preview
<ion-segment class="segment-expand" value="new">
  <ion-segment-button value="new"><ion-label>New</ion-label></ion-segment-button>
  <ion-segment-button value="replied"><ion-label>Replied</ion-label></ion-segment-button>
</ion-segment>
```

## 精简标题中的经典搜索栏

主题给 iOS 搜索栏 iOS 27 以默认方式出现。 `.searchbar-classic` 中大标题下显示的查找字段 `ion-header` 与 `collapse="condense"`它使用常规填充 iOS 和表面的崩溃 与大标题 而不是留在固定页眉中。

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

<a id="opting-out"></a>

## 禁用组件的主题

当某个Ionic组件需要保留Ionic的标准iOS样式时，可以在该组件中添加`.ios-theme-disabled`属性。

`.ios26-disabled` 已不再被推荐使用，但作为具有相同行为的别名仍然被支持。对于新代码，请使用 `.ios-theme-disabled`。

```html preview
<ion-button>iOS 27 theme</ion-button> <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

关于插图列表背后的背景模型，请参阅[使用 `ion-item-group`](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/using-ion-item-group)。
