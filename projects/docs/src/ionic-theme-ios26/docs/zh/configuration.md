---
title: "主题配置"
sourceRevision: "36061e46f2985d65dcea4943c29d94916962f784c7c91f1a11fd8bba6e2ba08d"
---

# 配置 iOS 26主题

在自定义主题时，可以使用这些单独的样式表以及动画导出文件。
对于简短的设置介绍，请参考[设置主题](setup.md)。

## 单独加载样式

首先保留 Ionic 的基础样式，然后加载 Ionic 的调色板和主题文件。
这个订单。这个示例遵循了系统的深色外观。

```css
@import '@ionic/core/css/palettes/dark.system.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/default-variables.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/md-remove-ios-class-effect.css';
@import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26-dark-system.css';
```

`md-remove-ios-class-effect.css` 在处理 iOS 特定的实用类时
应用程序使用Material设计模式。在这些之后加载应用程序的覆盖版本。
导入。对于 Android 上的内嵌分组列表设计，可以选择性地添加
`@rdlabo/ionic-theme-ios26/dist/css/md-ion-list-inset.css`。MD3包含这些列表
样式已经存在。

将某个Ionic调色板与对应的主题变体进行搭配使用。

| 策略      | Ionic调色板在`@ionic/core/css/palettes/`之下 | `dist/css/`下的主题             | 组合样式表 |
| ----------- | ----------------------------------------------- | ----------------------------------- | ------------------- |
| 系统      | `dark.system.css`                               | `ionic-theme-ios26-dark-system.css` | `styles/system.css` |
| 手册      | `dark.class.css`                                | `ionic-theme-ios26-dark-class.css`  | `styles/class.css`  |
| 始终深色 | `dark.always.css`                               | `ionic-theme-ios26-dark-always.css` | `styles/always.css` |

Manual dark mode uses `ion-palette-dark` 日期 于 `document.documentElement`. Each combined stylesheet
包含与之匹配的Ionic调色板以及上述显示的全部五个导入项。请替换原有内容。
在采用组合样式表时，相应的个人导入。

## 单独配置动画效果

在Ionic初始化之前解决应用程序的模式问题，并为动画提供支持。
该模式。此示例在其他平台上保持Material Design模式。

```ts
import { isPlatform, type IonicConfig } from '@ionic/core';
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';

const mode = isPlatform('ios') ? 'ios' : 'md';
const ionicConfig: IonicConfig = {
  ...(mode === 'ios'
    ? { navAnimation: iosTransitionAnimation, popoverEnter: popoverEnterAnimation, popoverLeave: popoverLeaveAnimation }
    : {}),
  mode,
  // animated: false,
};
```

向此对象添加特定于应用程序的Ionic选项。将`ionicConfig`传递给你的应用程序。
框架现有的初始化器。

| 框架         | 初始化器                        | 导入                      |
| ----------------- | ---------------------------------- | --------------------------- |
| Angular / Ionic 9 | `provideIonicAngular(ionicConfig)` | `@ionic/angular`            |
| Angular / Ionic 8 | `provideIonicAngular(ionicConfig)` | `@ionic/angular/standalone` |
| React             | `setupIonicReact(ionicConfig)`     | `@ionic/react`              |
| Vue               | `app.use(IonicVue, ionicConfig)`   | `@ionic/vue`                |

## 主题配置与自定义

`ios26ThemeConfig` 是一个带类型化的 Ionic 配置对象，其中包含 `mode: 'ios'` 属性。
以及 iOS 的导航和弹出窗口动画。将其应用到你的 Ionic 选项中。
然后添加覆盖项。

```ts
import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

const ionicConfig = {
  ...ios26ThemeConfig,
  // animated: false,
};
```

展开后的属性具有优先级，包括自定义的`navAnimation`。
`popoverEnter`和`popoverLeave`函数。显式的`undefined`属性也是如此
通过常规的 JavaScript 对象展开语义来覆盖配置值。
该对象不读取浏览器全局变量，可以在服务器渲染的应用中导入。

对于基于平台的模式选择，仅在有效模式时分发配置
这是 iOS 版本。单独更改 `mode` 可以保留扩展动画功能，因此请选择
在初始化Ionic之前，先配置模式和设置。

```ts
import { isPlatform, type IonicConfig } from '@ionic/core';
import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

const mode = isPlatform('ios') ? 'ios' : 'md';
const ionicConfig: IonicConfig = {
  ...(mode === 'ios' ? ios26ThemeConfig : {}),
  mode,
  // animated: false,
};
```

如需替换现有的手动设置，请参阅[可选的包装器采用](migration.md#optional-simplify-the-setup)。

## 可选：同时使用 iOS 26和MD3主题

在同一个应用程序中安装 MD3 以同时应用 Ionic 模式。这两种主题都需要
`@ionic/core` 8.8.1或更高版本。

```sh
npm install @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-md3
```

当全局样式表使用Sass时，按以下顺序加载主题。此示例
使用基于类的深色模式。如需系统深色或始终为深色的显示效果，请选择
适用于Ionic调色板和iOS 26主题的匹配变体。

```scss
@use '@ionic/core/css/palettes/dark.class.css';
@use '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss' as ios26-vars;
@use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26.scss';
@use '@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class.scss';
@use '@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect.scss';
@use '@rdlabo/ionic-theme-md3/dist/css/default-variables.css' as md3-vars;
@use '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
```

显式的`ios26-vars`和`md3-vars`命名空间可以防止变量模块的出现。
使用相同的默认命名空间。MD3提供了其内嵌列表样式。
在 Ionic 初始化之前配置匹配的过渡效果。

```ts
import { isPlatform, type IonicConfig } from '@ionic/core';
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

const mode = isPlatform('ios') ? 'ios' : 'md';
const ios = mode === 'ios';
const ionicConfig: IonicConfig = {
  navAnimation: ios ? iosTransitionAnimation : mdTransitionAnimation,
  popoverEnter: ios ? popoverEnterAnimation : undefined,
  popoverLeave: ios ? popoverLeaveAnimation : undefined,
  mode,
  // animated: false,
};
```

请使用上述表格中的信息，将此对象传递给您框架的初始化器。
