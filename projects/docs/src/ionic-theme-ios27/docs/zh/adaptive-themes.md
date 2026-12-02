---
title: "自适应主题"
sourceRevision: "8d406fd1f0d213624cc2138082aad25e33bfcc8242da812b4ea7509005c5fec9"
---

# 使用 iOS 26、iOS 27 和 MD3 主题

当您希望浏览器功能选择iOS样式，或者希望在Material Design模式下使用MD3时，可以使用此可选设置。对于单一的iOS 27外观，请遵循[主题设置](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/setup)。这些步骤取代了该指南中的样式表和动画配置。

## 1. 安装主题

在现有的 Ionic 8 或 9 应用中安装这两个主题（`@ionic/core` 8.8.1 或更高版本）：

```bash
npm install @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

## 2. 加载样式

在你的全局Sass样式表（例如，`src/styles.scss`）中，根据浏览器的能力加载样式：

```scss
@use 'sass:meta';

@supports (overflow-anchor: auto) {
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect');
}

@supports (text-wrap: pretty) and (not (overflow-anchor: auto)) {
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect');
}
```

如果汇编报告 `Can't find stylesheet to import.` a a `meta.load-css()` 拨打 `node_modules` 可用于 Sass. 的 Angular,在应用软件的构建下添加 `options` 内 `angular.json`:

```json
"stylePreprocessorOptions": {
  "includePaths": ["node_modules"]
}
```

或者,使用 Sass 文件的相对路径,其中含有 `meta.load-css()` 安装的软件包,例如 `../node_modules/@rdlabo/ionic-theme-ios27/src/styles/default-variables` 调自 `src/styles.scss`调整 `../` 文件位置的前缀, 并对每个主题导入应用相同的更改 。

### 选择了哪些样式？

这些检查选择的是浏览器功能，而不是 iOS 版本：

| Ionic `ios`模式中的浏览器功能               | 结果                          |
| ---------------------------------------------------- | ------------------------------- |
| `overflow-anchor: auto`                              | iOS 27主题。                   |
| `text-wrap: pretty`，不包含`overflow-anchor: auto` | iOS 26主题。                   |
| 没有这个功能                                      | Ionic默认的iOS外观。 |

该示例使用了基于类的深色模式：同时加载[Ionic的匹配深色调色板](https://ionicframework.com/docs/theming/dark-mode)。对于系统深色模式或始终深色模式，请将`-dark-class`导入替换为相应的变体；请参阅[深色模式组合](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/configuration#dark-mode)。`md-remove-ios-class-effect`样式可以防止iOS特有的类影响Material Design模式。

## 3. 配置动画效果

保持 iOS 27 页面过渡和弹出窗口动画在两种样式版本中均适用。在 Ionic 初始化之前解决这些选项。适用于 Angular：

```ts
import { isPlatform, provideIonicAngular } from '@ionic/angular/standalone'; // Ionic 8
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';

function loadIOSAnimations() {
  if (typeof CSS === 'undefined') return {};
  if (!CSS.supports('overflow-anchor: auto') && !CSS.supports('text-wrap: pretty')) return {};

  return {
    navAnimation: iosTransitionAnimation,
    popoverEnter: popoverEnterAnimation,
    popoverLeave: popoverLeaveAnimation,
  };
}

provideIonicAngular(isPlatform('ios') ? loadIOSAnimations() : {});
```

For Ionic 9 Angular, import `isPlatform` 和 `provideIonicAngular` 调自 `@ionic/angular`。反应和 Vue 可以将相同的选项传递给 `setupIonicReact` 或者 `IonicVue` 初始化过程中。 在服务器发送的应用程序中, 在浏览器初始化时运行选择 。

页面过渡半径默认值为`0`。原生应用可以在测量了WebView之后进行更新。

```ts
import { setConfig } from '@rdlabo/ionic-theme-ios27';

setConfig({ radius });
```

## 4. 检查主题

在iOS上进行测试。在桌面端预览时，在现有的框架初始化配置中将Ionic模式设置为`ios`（例如`mode: 'ios'`）。

使用此标记可以预览分组列表的外观。关于主题所期望的列表结构，请参阅[使用 ion-item-group](https://docs.rdlabo.dev/projects/ionic-theme-ios27/docs/using-ion-item-group)。

```html
<ion-list mode="ios" inset="true">
  <ion-item-group>
    <ion-item><ion-label>Notifications</ion-label></ion-item>
    <ion-item><ion-label>Appearance</ion-label></ion-item>
  </ion-item-group>
</ion-list>
```

## 适用于 MD3 主题

安装这三个主题，以便在支持的Safari版本上使用iOS 27，在之前的Safari版本中回退到iOS 26，并且当Ionic以Material Design模式运行时使用MD3。这三个主题都需要`@ionic/core` 8.8.1或更高版本：

```bash
npm install @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-ios27@next @rdlabo/ionic-theme-md3 @erkamyaman/capacitor-foldable@9
```

保持这两个iOS主题遵循与步骤2中使用的相同浏览器特性检查，然后无条件加载MD3。在整个代码中使用`meta.load-css()`也能确保在生成的CSS中，条件性iOS样式之后仍然保留MD3样式。

```scss
@use 'sass:meta';

@supports (overflow-anchor: auto) {
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/ionic-theme-ios27-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios27/src/styles/md-remove-ios-class-effect');
}

@supports (text-wrap: pretty) and (not (overflow-anchor: auto)) {
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/default-variables');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/ionic-theme-ios26-dark-class');
  @include meta.load-css('@rdlabo/ionic-theme-ios26/src/styles/md-remove-ios-class-effect');
}

@include meta.load-css('@rdlabo/ionic-theme-md3/dist/css/default-variables.css');
@include meta.load-css('@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css');
```

iOS样式仅适用于Ionic的`ios`模式，而MD3则适用于`md`模式。每个iOS分支中的`md-remove-ios-class-effect`样式表可以防止仅适用于iOS的实用类泄露到MD模式中。MD3已经包含了其内嵌列表样式，因此在此配置中无需加载任一iOS包的可选`md-ion-list-inset`样式表。

同时加载 Ionic 的匹配深色调色板。示例中使用了基于类的深色模式；对于系统深色模式或始终深色模式，请选择与 Ionic 和 iOS 主题相匹配的版本。

在 iOS 主题版本中保持 iOS 27 的过渡效果，并在 Material Design 模式下选择 MD3 过渡。按照上述方式扩展动画设置。

```ts
import { isPlatform, provideIonicAngular } from '@ionic/angular/standalone'; // Ionic 8
import { iosTransitionAnimation, popoverEnterAnimation, popoverLeaveAnimation } from '@rdlabo/ionic-theme-ios27';
import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';

function loadAnimations() {
  if (!isPlatform('ios')) return { navAnimation: mdTransitionAnimation };
  if (typeof CSS === 'undefined') return {};
  if (!CSS.supports('overflow-anchor: auto') && !CSS.supports('text-wrap: pretty')) return {};

  return {
    navAnimation: iosTransitionAnimation,
    popoverEnter: popoverEnterAnimation,
    popoverLeave: popoverLeaveAnimation,
  };
}

provideIonicAngular(loadAnimations());
```

For Ionic 9 Angular, import `isPlatform` 和 `provideIonicAngular` 调自 `@ionic/angular`。反应和 Vue 可以将相同的返回选项传递到 `setupIonicReact` 或者 `IonicVue`如果 Sass 无法在 `meta.load-css()`,使用 `stylePreprocessorOptions.includePaths` 或上文所述的相对路径设置。
