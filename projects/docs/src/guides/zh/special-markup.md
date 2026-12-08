---
iosOnlyHeadings: ['提交按钮', '全宽段落', '标签栏位置', '折叠式标题中的经典搜索栏']
ios26OnlyHeadings: ['搜索栏工具栏']
md3OnlyHeadings: ['相连按钮组', '方形按钮', 'Android 设置控制']
title: '特殊标记与类名'
sourceRevision: 'a671ddff331fc28d509a79797073474f1e2cd7e8918d953f16ee2953959cc3f6'
---

# 特殊标记与类名

预览 Ionic 标记在 iOS 26、iOS 27 和 Material Design 3 主题下的效果。在每个示例上方切换主题，即可比较同一段 HTML 的不同呈现。

## 禁用组件的主题

要在组件上使用标准的Ionic外观，请为iOS 26和27添加`ios-theme-disabled`，或为MD3添加`md3-disabled`。

```html
<ion-button>Themed</ion-button>
<ion-button class="ios-theme-disabled md3-disabled">Standard Ionic</ion-button>
```

## 提交按钮

使用`type="submit"`来提交表单，或者使用`button-submit`来让其他按钮具有相同的外观。在iOS 26中，可以为每个按钮颜色设置文本和高亮边框。例如，`color="danger"`会使用`--ion-color-danger-brightness`进行设置。

```html
<style>
  :root {
    --ion-color-primary-brightness: #96feff;
    --ion-color-danger-brightness: #ffe3e5;
  }
</style>

<ion-button type="submit" fill="solid" color="primary">Submit</ion-button>
<ion-button class="button-submit" fill="solid" color="danger">Delete</ion-button>
```

## 首选的覆盖操作

在覆盖层的`buttons`数组中为按钮设置角色。使用`preferred`表示推荐的操作，`destructive`表示破坏性操作，而`cancel`用于取消操作。没有角色的按钮将使用默认样式。该主题会突出显示`preferred`选项，但不会自动触发该操作。在示例中，选择“保存”会取消覆盖层，其角色为`preferred`。

在 iOS 上，首选按钮在两个覆盖层上都有填充背景。MD3 为首选警告按钮填充背景，并用其文本颜色和权重强调操作表单行。

<!-- prettier-ignore -->
```html
<ion-button id="open-alert">Alert</ion-button>
<ion-alert trigger="open-alert" header="Save changes?"></ion-alert>

<ion-button id="open-sheet">Action sheet</ion-button>
<ion-action-sheet trigger="open-sheet" header="Changes"></ion-action-sheet>

<script type="module">
  const buttons = [
    { text: 'Save', role: 'preferred' },
    { text: 'Discard', role: 'destructive' },
    { text: 'Cancel', role: 'cancel' },
  ];
  document.querySelector('ion-alert').buttons = buttons;
  document.querySelector('ion-action-sheet').buttons = buttons;
</script>
```

## 工具栏徽章

在其工具栏按钮内放置一个徽章。空徽章表示未读取的活动。

<!-- prettier-ignore -->
```html
<ion-toolbar>
  <ion-buttons slot="end">
    <ion-button title="Unread mail">
      <ion-icon slot="icon-only" name="mail-outline"></ion-icon>
      <ion-badge></ion-badge>
    </ion-button>
    <ion-button title="Messages">
      <ion-icon slot="icon-only" name="chatbubbles-outline"></ion-icon>
      <ion-badge>3</ion-badge>
    </ion-button>
  </ion-buttons>
</ion-toolbar>
```

## 两行列表项

将注释放在标签之后，以便在内嵌组内显示第二行。

```html
<ion-content color="light">
  <ion-list inset="true">
    <ion-item-group>
      <ion-item>
        <ion-label>Network</ion-label>
        <ion-note>Wi-Fi and mobile data</ion-note>
      </ion-item>
    </ion-item-group>
  </ion-list>
</ion-content>
```

## 全宽段落

选择一段代码。segment-style-glass类在iOS 26和27版本上应用了glass样式。

使用`segment-expand`可以使按钮具有相同的宽度。在iOS 27上，这还可以使工具栏中的段落保持紧凑。

```html
<ion-segment class="segment-style-glass segment-expand" value="photos">
  <ion-segment-button value="photos">Photos</ion-segment-button>
  <ion-segment-button value="albums">Albums</ion-segment-button>
</ion-segment>
```

## 相连按钮组

给 `ion-segment` 添加 `segment-group`，即可显示 Material 3 相连按钮组。在工具栏中，按钮组位于两端的操作按钮之间。在页面正文中，按钮组居中显示，宽度随标签文字调整。添加 `segment-group-large` 可增大按钮高度。参见 [MD3 按钮尺寸与宽度选项](/projects/ionic-theme-md3/docs/special-markup#connected-button-groups)。

<!-- prettier-ignore -->
```html
<ion-toolbar>
  <ion-segment class="segment-group" value="week" aria-label="Calendar view">
    <ion-segment-button value="day"><ion-label>Day</ion-label></ion-segment-button>
    <ion-segment-button value="week"><ion-label>Week</ion-label></ion-segment-button>
  </ion-segment>
</ion-toolbar>
```

## 方形按钮

"按钮方块"类改变了 MD3 中的角形形状。将其与默认的按钮进行比较。

```html
<ion-button>Default</ion-button> <ion-button class="button-square">Square</ion-button>
```

## 标签栏位置

在条带上设置`tab-bar-position-start`、`tab-bar-position-center`或`tab-bar-position-end`。起始和结束位置遵循阅读方向。这些类在顶部和底部位置均有效。

<!-- prettier-ignore -->
```html
<ion-tab-bar slot="bottom" class="tab-bar-position-start">
  <ion-tab-button tab="home">Home</ion-tab-button>
  <ion-tab-button tab="library">Library</ion-tab-button>
</ion-tab-bar>
```

## 列表项标题部分

在列表项组之前添加一个`item-group-header`组，以引入一个带有图标、标题和描述的章节。

<!-- prettier-ignore -->
```html
<ion-content color="light">
  <ion-list inset="true">
    <ion-item-group class="item-group-header">
      <ion-item>
        <ion-label>
          <ion-icon name="mail-outline"></ion-icon>
          <h2>Mail</h2>
          <ion-text>Manage your accounts.</ion-text>
        </ion-label>
      </ion-item>
    </ion-item-group>
  </ion-list>
</ion-content>
```

## 折叠式标题中的经典搜索栏

将 `searchbar-classic` 放置在折叠的头部中。为其工具栏设置与字段背景相同的颜色。滚动示例以将大标题和搜索字段一起折叠。

<!-- prettier-ignore -->
```html
<div class="ion-page">
  <ion-header translucent="true">
    <ion-toolbar color="light"><ion-title>Library</ion-title></ion-toolbar>
  </ion-header>
  <ion-content fullscreen="true" color="light">
    <ion-header collapse="condense">
      <ion-toolbar color="light"><ion-title size="large">Library</ion-title></ion-toolbar>
      <ion-toolbar color="light"><ion-searchbar class="searchbar-classic"></ion-searchbar></ion-toolbar>
    </ion-header>
    <div style="min-height: 100vh">Albums</div>
  </ion-content>
</div>
```

## 搜索栏工具栏

在 iOS 26 中，`toolbar-searchbar` 会将搜索字段与开始或结束位置中的按钮对齐。

<!-- prettier-ignore -->
```html
<ion-toolbar class="toolbar-searchbar">
  <ion-buttons slot="start"><ion-button>Cancel</ion-button></ion-buttons>
  <ion-searchbar></ion-searchbar>
</ion-toolbar>
```

## Android 设置控制

默认情况下，MD3切换按钮没有开/关符号。可以使用Ionic的`enableOnOffLabels`属性来启用这些符号。

<!-- prettier-ignore -->
```html
<ion-toggle enable-on-off-labels="true">Notifications</ion-toggle>
```

## 特定设备的布局

在支持 iOS 27 主题的 iPad 上，将 Sheet 模态窗口的 `expandToScroll` 设置为 `false` 时，其内容会在当前断点处滚动，并在 Sheet 下方留下一个空白区域。可以通过拖动手柄来调整其大小。

关于 iPhone Duo 的铰链和垂直导轨，请参见[设备布局与分割面板](/projects/ionic-theme-ios27/docs/vertical-bars-layout)。

通过[Ionic设置指南](/standard-setup)将主题应用于您的应用程序。
