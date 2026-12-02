---
title: "功能"
sourceRevision: "300d42b266dcc159c7503d5c859c6635d2e12fede351fe71919753380106099d"
---

# 功能

您可以使用CSS变量和Sass混合宏来自定义主题，或者一次只采用一个组件。特定标记的选项在[特殊标记和类](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/special-markup)中有详细说明。

## CSS变量

要自定义库的默认样式以匹配您的设计，提供了一些CSS变量。详情请参阅此文件：
[默认变量](../src/styles/default-variables.scss)

| 变量                              | 默认设置                                    | 目的                                                           |
| ------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `--ios-theme-menu-background-rgb`     | 浅色：`225, 230, 240`；深色：`26, 31, 34` | 菜单显示RGB通道；设置在`ion-menu`中。                     |
| `--ios-theme-menu-background-opacity` | `0.96`                                     | 菜单表面透明度；设置在`ion-menu`上。                          |
| `--ios-theme-button-press-duration`   | `380ms`                                    | 按钮的`:active`状态持续时间的轻微超调。 |

使用 `--ios-theme-button-press-duration` 而不是共享的 activated-transition 持续时间变量，来自定义按钮按压的缩放效果。

## Liquid Glass 插件

将主包中的SCSS文件导入，以使用liquid glass混合器。

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/api.scss';

ion-textarea label.textarea-wrapper {
  @include api.glass-background;
}
```

## Native UI

一旦您的主题生效，可以[添加原生UI](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/add-native-ui)，在iOS上使用UIKit和SwiftUI渲染支持的固定控件。请保留Web内容和备用控件的主题样式。原生UI从2.0.0版本开始正式支持，且需要用户自行选择启用；仅添加样式并不能启用原生UI。

## 选择性组件导入

为了逐步实施，您可以导入单个组件，而不是整个主题文件。

```css
@import '@rdlabo/ionic-theme-ios27/dist/css/utils/translucent';
@import '@rdlabo/ionic-theme-ios27/dist/css/components/ion-action-sheet';
@import '@rdlabo/ionic-theme-ios27/dist/css/components/ion-alert';
@import '@rdlabo/ionic-theme-ios27/dist/css/components/ion-button';
/* Import the remaining components your application uses. */
```

### 带有单独组件的深色模式

在选择性导入支持深色模式的组件时，建议使用 SCSS，因为 Always、System 和 Class 模式下的选择器有所不同。

始终：

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/theme-dark';

:root {
  @include theme-dark.default-variables;
}
@include theme-dark.ion-list;
@include theme-dark.ion-button;
@include theme-dark.ion-fab;
@include theme-dark.ion-tabs;
@include theme-dark.ion-segment;
```

系统：

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/theme-dark';

@media (prefers-color-scheme: dark) {
  :root {
    @include theme-dark.default-variables;
  }
  @include theme-dark.ion-list;
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

类：

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/utils/theme-dark';

.ion-palette-dark {
  @include theme-dark.default-variables;
  @include theme-dark.ion-list;
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

## 交互式示例

[在演示中查看渲染的示例](https://ionic-theme-ios27.rdlabo.dev/main/docs)。
