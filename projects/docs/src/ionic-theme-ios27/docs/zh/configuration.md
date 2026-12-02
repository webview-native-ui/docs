---
title: "主题配置"
sourceRevision: "bf27925774e3a25244c80e7c755c8e8e8731ead247ee37c373f2458d35910492"
---

# 配置 iOS 27主题

[设置指南](setup.md)使用了一个捆绑的样式表以及`ios27ThemeConfig`。该指南描述了默认设置、应用程序的覆盖配置以及单独的CSS和动画API。现有应用程序可以通过[可选的迁移](migration.md#optional-simplify-the-setup)来简化设置过程。

## 深色模式

选择一个样式表，并在 Ionic 的基础 CSS 之后全局加载它。每个样式表都包含了匹配的 Ionic 调色板、默认主题变量、组件样式、Material Design 兼容样式以及深色主题变体。

| 外观策略 | 样式表                                    | 激活                               |
| ----------------- | --------------------------------------------- | ---------------------------------------- |
| 系统            | `@rdlabo/ionic-theme-ios27/styles/system.css` | 系统外观。                       |
| 手册            | `@rdlabo/ionic-theme-ios27/styles/class.css`  | 在文档根目录下使用`ion-palette-dark`。 |
| 始终深色       | `@rdlabo/ionic-theme-ios27/styles/always.css` | 始终处于活动状态。                           |

对于基于类的外观，应用程序负责切换类。

```ts
document.documentElement.classList.toggle('ion-palette-dark', dark);
```

请将相应的单个主题导入和Ionic深色调色板导入替换为选定的样式表，使每个样式表只加载一次。在样式表之后添加应用程序CSS变量覆盖。原生控件会继承由此产生的外观标记。请参阅[原生外观继承](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/appearance)。

## 组合单独的样式表

仍然支持单个样式表的导入。例如，系统深色模式在Ionic的基础CSS之后使用以下顺序。

```css
@import '@ionic/core/css/palettes/dark.system.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/default-variables.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/md-remove-ios-class-effect.css';
@import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27-dark-system.css';
```

根据相同的政策，将 Ionic 调色板和主题的深色版本进行搭配。

| 策略      | Ionic调色板在`@ionic/core/css/palettes/`之下 | `@rdlabo/ionic-theme-ios27/dist/css/`下的主题变体 |
| ----------- | ----------------------------------------------- | --------------------------------------------------------- |
| 系统      | `dark.system.css`                               | `ionic-theme-ios27-dark-system.css`                       |
| 手册      | `dark.class.css`                                | `ionic-theme-ios27-dark-class.css`                        |
| 始终深色 | `dark.always.css`                               | `ionic-theme-ios27-dark-always.css`                       |

兼容性样式表可以防止特定于iOS的实用类影响Material Design组件。对于条件性的iOS 26/27样式和MD3组合，请使用现有的[自适应主题组合](adaptive-themes.md)。

## 配置默认值和覆盖设置

`ios27ThemeConfig` 是一个带有 `mode: 'ios'`、`iosTransitionAnimation`、`popoverEnterAnimation` 和 `popoverLeaveAnimation` 属性的 Ionic 配置对象。在渲染之前，将其扩展到应用程序的 Ionic 配置中。在扩展之后添加的属性会覆盖相应的配置值，包括明确的 `undefined` 值。

```ts
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...ios27ThemeConfig,
  animated: false, // Application preference overrides Ionic's default.
  popoverEnter: undefined, // Use Ionic's default popover enter animation.
};
```

自定义过渡可以在展开后使用应用程序的动画函数替换`navAnimation`。为应用程序选项创建一个新的配置对象，这样共享配置的其他用户可以保留其默认设置。

将此对象传递给应用程序现有的Ionic初始化器。根据框架的不同，使用`provideIonicAngular`、`setupIonicReact`或`app.use(IonicVue, ionicConfig)`。[设置指南](setup.md#3-pass-theme-configuration-to-ionic)中列出了框架所需的导入模块。

### 保留基于平台的模式选择

该配置包含 iOS 模式和 iOS 动画功能。一个根据平台选择外观的应用程序应在 Ionic 初始化之前选择整个配置。例如，该应用在 iOS 上使用 iOS 27 主题，而在其他方面则使用 Ionic 的 Material Design 默认样式。

```ts
import { isPlatform } from '@ionic/core';
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...(isPlatform('ios') ? ios27ThemeConfig : { mode: 'md' as const }),
  animated: false, // Optional application setting, applied on both platforms.
};
```

当应用程序的模式选择策略与本示例不同时，请使用该策略。在分发配置后，只需更改`mode`即可保留其iOS动画属性。当模式和动画都需要更改时，应选择适当的整体配置。浏览器能力条件和多主题选择可以保持其[自适应配置](adaptive-themes.md)。

## 单独播放动画效果

单个动画导出仍然可供手动配置。

```ts
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  mode: 'ios' as const,
  navAnimation: iosTransitionAnimation,
  popoverEnter: popoverEnterAnimation,
  popoverLeave: popoverLeaveAnimation,
  // animated: false,
};
```

该主题的转换在启用时已经协调了原生UI。使用自定义转换的应用程序可以遵循[转换适配器说明](https://docs.rdlabo.dev/projects/capacitor-native-ui/docs/migration#native-ui-transition-adapter)。其他标签、分段和搜索效果在[动画](animation.md)中有描述。
