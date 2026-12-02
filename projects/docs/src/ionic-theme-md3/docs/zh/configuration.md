---
title: "主题配置"
sourceRevision: "3bd549a3c1dbed82dc6a7a49de2e46052aa608d7be3ab8990828eba2fd5926cf"
---

# 主题配置

[设置指南](setup.md)使用了组合的MD3主题样式表以及`md3ThemeConfig`。
各个样式表与动画导出支持自定义组合。

## 加载单个样式表

将这些导入语句放在 Ionic 核心 CSS 之后，以及你选择的 Ionic 深色调色板之后：

```css
@import '@rdlabo/ionic-theme-md3/dist/css/default-variables.css';
@import '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
```

这两个文件构成了 `styles/theme.css`。可以使用主题样式表或单独使用它们。
导入。将应用程序的CSS覆盖放在主题之后。

Ionic拥有深色调的选择。可以选择`dark.system.css`、`dark.class.css`或
`dark.always.css` 调自 `@ionic/core/css/palettes/` 根据您的应用程序外观
政策。[Android Dynamic Color](dynamic-colors.md)管理`ion-palette-dark`并使用
`dark.class.css`.

## 直接配置动画效果

在现有的初始化文件中，使用 MD3 过渡效果来实现 Ionic 的 Material Design 模式：

```ts
import { isPlatform } from '@ionic/core';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  navAnimation: isPlatform('ios') ? undefined : mdTransitionAnimation,
};
```

将此对象传递给 Angular 的 `provideIonicAngular(ionicConfig)`，React 的
`setupIonicReact(ionicConfig)` 或 Vue 的 `app.use(IonicVue, ionicConfig)`。Angular
进口进口 `provideIonicAngular` 调自 `@ionic/angular` in Ionic 9 and from
在Ionic 8中，`@ionic/angular/standalone`。React从`setupIonicReact`中导入。
`@ionic/react`和 Vue 进口量 `IonicVue` 调自 `@ionic/vue`.

[组合主题配置](#use-md3-and-ios-27-together) 基于平台的展示
当两种主题都安装时发生的过渡效果。

## 保留现有的模式选择

`md3ThemeConfig` 同时包含 `mode: 'md'` 和 MD3 过渡效果。选择它即可。
应用程序选择Material Design模式时的配置：

```ts
import { isPlatform } from '@ionic/core';
import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  ...(isPlatform('ios') ? { mode: 'ios' as const } : md3ThemeConfig),
  // animated: false,
};
```

iOS分支采用Ionic标准的iOS外观和动画效果。后续选项
这些扩展会覆盖选定的默认设置，包括明确的选项。
`navAnimation: undefined` 是 Ionic 的默认过渡效果。详见
[migration](migration.md#optional-simplify-the-setup) 关于迁移前后的情况
示例。

## 同时使用MD3和iOS 27

安装 iOS 27 主题，以在同一应用中为 Ionic 模式提供相同的样式。

这两个主题的当前版本需要 `@ionic/core` 8.8.1或更高版本。如果您的应用程序使用的是8.8.0或更低版本，请在使用此设置之前升级Ionic。

```bash
npm install @rdlabo/ionic-theme-ios27
```

当您的全局样式表使用Sass时，按以下顺序初始化主题：

```scss
@use '@rdlabo/ionic-theme-ios27/src/styles/default-variables.scss' as ios27-vars;
@use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27.scss';
@use '@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class.scss';
@use '@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect.scss';
@use '@rdlabo/ionic-theme-md3/dist/css/default-variables.css' as md3-vars;
@use '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
```

该示例使用了Ionic的基于类的深色模式。您的全局样式表还必须加载与Ionic深色调色板相匹配的样式，例如适用于Angular的`@ionic/angular/css/palettes/dark.class.css`。当使用`dark-system`或`dark-always`时，请为Ionic的调色板和iOS 27主题选择相同的变体。请参阅Ionic的[深色模式文档](https://ionicframework.com/docs/theming/dark-mode)。显式的`ios27-vars`和`md3-vars`命名空间防止两个变量模块使用相同的默认命名空间。

在安装了两个主题时，配置两种过渡实现。

```ts
import { isPlatform } from '@ionic/core';
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

const ios = isPlatform('ios');
const ionicConfig = {
  // Add application options here.
  navAnimation: ios ? iosTransitionAnimation : mdTransitionAnimation,
  popoverEnter: ios ? popoverEnterAnimation : undefined,
  popoverLeave: ios ? popoverLeaveAnimation : undefined,
};
```

使用描述的导入语句将此对象传递给您现有的框架初始化器。
在[直接配置动画](#configure-animations-directly)中。

导出的主题配置对象也可以同时选择两种模式：

```ts
import { isPlatform } from '@ionic/core';
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  ...(isPlatform('ios') ? ios27ThemeConfig : md3ThemeConfig),
  // animated: false,
};
```
