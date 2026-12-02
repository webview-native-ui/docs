---
title: "功能"
sourceRevision: "32202243b31dd709b70ccffb8055fd0059e18e7213a5a6255ac63792ccb7752f"
---

# 功能

您可以使用CSS变量和Sass混合宏来自定义主题，或者一次只采用一个组件。特定标记的选项在[特殊标记和类](https://docs.rdlabo.dev/projects/ionic-theme-ios26/docs/special-markup)中有详细说明。

## CSS变量

要自定义库的默认样式以匹配您的设计，提供了一些CSS变量。详情请参阅此文件：
https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios26-v9.5.0/src/styles/default-variables.scss

## Liquid Glass 插件

将主包中的SCSS文件导入，以使用liquid glass混合器。

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/api.scss';

ion-textarea label.textarea-wrapper {
  @include api.glass-background;
}
```

## 选择性组件导入

为了逐步实施，您可以导入单个组件，而不是整个主题文件。

```css
@import '@rdlabo/ionic-theme-ios26/dist/css/utils/translucent';
@import '@rdlabo/ionic-theme-ios26/dist/css/components/ion-action-sheet';
@import '@rdlabo/ionic-theme-ios26/dist/css/components/ion-alert';
@import '@rdlabo/ionic-theme-ios26/dist/css/components/ion-button';
/* Import the remaining components your application uses. */
```

### 带有单独组件的深色模式

在选择性导入支持深色模式的组件时，建议使用 SCSS，因为 Always、System 和 Class 模式下的选择器有所不同。

始终：

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/theme-dark';

:root {
  @include theme-dark.default-variables;
}
@include theme-dark.ion-button;
@include theme-dark.ion-fab;
@include theme-dark.ion-tabs;
@include theme-dark.ion-segment;
```

系统：

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/theme-dark';

@media (prefers-color-scheme: dark) {
  :root {
    @include theme-dark.default-variables;
  }
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

类：

```scss
@use '@rdlabo/ionic-theme-ios26/src/styles/utils/theme-dark';

.ion-palette-dark {
  @include theme-dark.default-variables;
  @include theme-dark.ion-button;
  @include theme-dark.ion-fab;
  @include theme-dark.ion-tabs;
  @include theme-dark.ion-segment;
}
```

## 交互式示例

[在演示中查看渲染的示例](https://ionic-theme-ios26.rdlabo.dev/main/docs)。
