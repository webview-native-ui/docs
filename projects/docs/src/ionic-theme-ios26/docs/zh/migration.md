---
title: "迁移"
sourceRevision: "ffdf5f0b3f847737ba5f52689f4435990c3a8abab0a1c6b8a6b77e91fe560811"
---

# 迁移

按升序顺序，逐一检查当前安装版本之后更新的所有章节。例如，在从 1.x 升级到 9.0.0 时，在完成 2.0.0 和 3.0.0 的迁移步骤之后，再开始检查 9.0.0。

可选的 setup 部分解释了如何采用这些封装层。版本化的部分
文档升级变更及兼容性指南。

## 可选：简化设置过程

现有的单个CSS路径和动画导出仍然被支持。您可以
在简化设置时，采用 `ios26ThemeConfig` 和组合主题样式表。新功能
应用程序可以遵循[设置主题](setup.md)的步骤。

将手动主题和Ionic深色调色板导入替换为匹配的样式表
您当前的深色模式策略。对于系统深色应用的系统深色版本，请应用此更改。
在 Ionic 的基础 CSS 之后，但在应用覆盖之前。

```diff
- @import '@ionic/core/css/palettes/dark.system.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/md-remove-ios-class-effect.css';
- @import '@rdlabo/ionic-theme-ios26/dist/css/ionic-theme-ios26-dark-system.css';
+ @import '@rdlabo/ionic-theme-ios26/styles/system.css';
```

对于手动设置深色模式，请使用`styles/class.css`，并保留您的文档根目录。
`ion-palette-dark` 开关。如需始终呈现深色效果，请使用 `styles/always.css`。
样式表包含了匹配的Ionic调色板。保留其他选择性样式。
例如`md-ion-list-inset.css`，请根据您的应用程序现有需求进行选择。

用配置文件替换手动组装的配置。这个例子
在配置之后，会保留一个具体的应用程序选项，`animated: false`。

```diff
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

 const ionicConfig = {
-   mode: 'ios',
-   navAnimation: iosTransitionAnimation,
-   popoverEnter: popoverEnterAnimation,
-   popoverLeave: popoverLeaveAnimation,
+   ...ios26ThemeConfig,
   animated: false,
 };
```

将对象传递给相同的`provideIonicAngular`、`setupIonicReact`，或
`app.use(IonicVue, ...)` 已经调用了你的应用程序。此之后的属性
在配置中，包括自定义动画和显式设置中，spread具有优先权。
提供了`undefined`值。请保留扩展后的自定义选项。

该配置设置了`mode: 'ios'`，并包含了iOS动画效果。保留基于平台的特性。
通过有条件地仅针对有效的 iOS 模式分发配置，实现模式策略。
此示例保留了应用程序现有的平台选择。

```diff
 import { isPlatform, type IonicConfig } from '@ionic/core';
- import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios26';
+ import { ios26ThemeConfig } from '@rdlabo/ionic-theme-ios26';

 const mode = isPlatform('ios') ? 'ios' : 'md';
 const ionicConfig: IonicConfig = {
-   ...(mode === 'ios'
-     ? { navAnimation: iosTransitionAnimation, popoverEnter: popoverEnterAnimation, popoverLeave: popoverLeaveAnimation }
-     : {}),
+   ...(mode === 'ios' ? ios26ThemeConfig : {}),
   mode,
 };
```

在无条件配置展开后更改`mode`时，其动画效果仍然会保持。
在 Ionic 初始化之前，同时选择配置和模式。请保持你的
在选择组合主题样式表时，沿用现有的深色模式政策。对于单独的CSS代码，则遵循相应的规则。
动画选项和混合主题配方，请参阅[配置](configuration.md)。

## 迁移到9.2.0版本

### 与版本无关的主题名称

“主题退出类”和 CSS 变量已重新命名，以去除其公共名称中的 OS 版本。旧名称已不再推荐使用；在新代码中应使用新名称，并在方便时迁移现有的自定义设置。

| 已弃用的名称                     | 新名称                             |
| ----------------------------------- | ------------------------------------ |
| `ios26-disabled`                    | `ios-theme-disabled`                 |
| `--ios26-content-box-shadow-rgb`    | `--ios-theme-content-box-shadow-rgb` |
| `--ios26-*` (其他主题变量) | `--ios-theme-*`（相同的后缀）        |

```diff
- <ion-button class="ios26-disabled">Standard Ionic button</ion-button>
+ <ion-button class="ios-theme-disabled">Standard Ionic button</ion-button>
```

```diff
ion-content {
-  --ios26-content-box-shadow-rgb: 255, 255, 255;
+  --ios-theme-content-box-shadow-rgb: 255, 255, 255;
}
```

`ios26-disabled`仍然作为一个别名被支持。旧的CSS变量仍然作为回退选项被支持，当两个变量都被设置时，新的变量会优先生效。因此，现有的应用程序在迁移过程中可以继续使用这些已弃用的名称。包名和样式表路径保持不变。

## 迁移到9.0.0

版本9将主题的主要版本与Ionic Framework 9保持一致。除了之前迁移部分中记录的那些变更外，没有引入其他破坏性变更。

Ionic 8和Ionic 9都仍然受到支持。版本9需要`@ionic/core >=8.8.1 <10`。

## 迁移到3.0.0版本

### 将`.header-item-group`重命名为`.item-group-header`

用作部分标题的`ion-item-group`类已更名，以与其所修饰的元素保持一致。请在所有应用程序模板和样式中替换所有出现的`.header-item-group`。

```diff
- <ion-item-group class="header-item-group">
+ <ion-item-group class="item-group-header">
    ...
  </ion-item-group>
```

旧的类不再受主题的样式影响。此重命名也适用于与`@rdlabo/ionic-theme-md3`共享的标记。

## 迁移到2.0.0版本

### 配置 `iosTransitionAnimation`

版本2需要包导航过渡功能。它遵循Ionic默认的iOS过渡方式，但没有使用过时的`animateBackButton()`方法，该方法原本用于将大标题动画效果应用到返回按钮标签上。

```ts
import { isPlatform } from '@ionic/core'; // or @ionic/angular/standalone, @ionic/react, @ionic/vue
import { iosTransitionAnimation } from '@rdlabo/ionic-theme-ios26';

// Angular
provideIonicAngular({
  // ...
  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
});

// React
setupIonicReact({
  // ...
  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
});

// Vue
createApp(App).use(IonicVue, {
  // ...
  navAnimation: isPlatform('ios') ? iosTransitionAnimation : undefined,
});
```

在配置此过渡后，可以使用`<ion-buttons><ion-back-button></ion-back-button></ion-buttons>`，而不会受到旧动画带来的不必要的过渡影响。

## 迁移到1.0.0版本

### 更新 SCSS 导入路径

当将 JavaScript 文件添加到包中时，源文件被移动到了 `src/styles` 目录下。

```diff
- @import '@rdlabo/ionic-theme-ios26/src/default-variables.scss';
+ @import '@rdlabo/ionic-theme-ios26/src/styles/default-variables.scss';
```

`dist`下的生成CSS路径没有发生变化。

### 重命名 `--ios26-color-background-rgb`

```diff
  :root {
-   --ios26-color-background-rgb: 255, 255, 255;
+   --ios26-content-box-shadow-rgb: 255, 255, 255;
  }
```

### 重命名亮度变量

请将每个`--ion-color-*-brightness-rgb`变量替换为`--ion-color-*-brightness`，并使用颜色值而不是RGB通道列表。

```diff
  :root {
-   --ion-color-primary-brightness-rgb: 130, 255, 255;
+   --ion-color-primary-brightness: #96feff;
  }
```
