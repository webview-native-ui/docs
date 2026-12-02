---
title: "Ionic 配置"
sourceRevision: "1d42db0eae1b4f0c818c9e4d650cf5bd2a46403333b4beef030648e10cb77985"
---

# 在 Ionic 应用中设置 Native UI

本指南适用于使用 Capacitor 9 和 iOS 27 主题的 Ionic 应用。若希望保留当前主题，请参考 [在现有主题中设置垂直条](ionic-vertical-bars.md)。普通控件和 **垂直条默认是启用的**；设备会决定是否支持原生栏。

## 1. 安装软件包

如果您的应用程序已经依赖于`@rdlabo/capacitor-native-ui`，请遵循[包重命名迁移指南](migration.md#move-to-the-new-npm-package)。

```sh
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios27@next @erkamyaman/capacitor-foldable@9
```

iOS版本需要安装一个iOS项目。此设置使用了iOS 27的主题预设和Foldable 9.x版本。

## 2. 配置主题

保留Ionic的基础CSS样式。使用这个单一条目作为应用程序的主题和深色调样式表：

```css
@import '@rdlabo/ionic-theme-ios27/styles/system.css';
```

在渲染之前，将预设传递给应用程序的Ionic初始化器：

```ts
import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';

const ionicConfig = {
  ...ios27ThemeConfig,
};
```

| 框架         | Ionic初始化器                                                   |
| ----------------- | ------------------------------------------------------------------- |
| Angular / Ionic 8 | `provideIonicAngular(ionicConfig)` 调自 `@ionic/angular/standalone` |
| Angular / Ionic 9 | `provideIonicAngular(ionicConfig)` 调自 `@ionic/angular`            |
| React             | `setupIonicReact(ionicConfig)` 调自 `@ionic/react`                  |
| Vue               | `app.use(IonicVue, ionicConfig)` 与 `IonicVue` 调自 `@ionic/vue`  |

该样式表包含了轨道布局和系统深色调色板。预设中提供了 Ionic 模式和动画效果，还包括 Native UI 导航协调功能。

## 3. 启动 Native UI

在应用外壳挂载完成后，启动默认的运行时环境：

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

await enableNativeUI();
```

在相同的标准设置下，在 `ion-app` 渲染完成后，再连接设备布局。这样可以实现 iPhone Duo / Vertical Bars 的间距调整，并在当前显示内容发生变化时自动更新间距。

```ts
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

const updateLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};

void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
  .then(updateLayout)
  .catch(console.error);
```

For Angular, call `enableNativeUI()` 之后 `bootstrapApplication` 分辨率,然后将布局代码放入应用程序 shell 的现有 `afterNextRender` callback. For React or Vue, run both after the app shell renders. These steps include ordinary controls and device-adaptive Vertical Bars; no additional rail option is needed.

## 4. 构建、同步和运行

构建应用程序的Web资源，然后同步原生项目：

```sh
npx cap sync ios
```

在 iOS 26 及以上版本上使用 Xcode 26 及以上版本进行重建和运行。原生轨道渲染还需要满足[支持的设备和操作系统要求](vertical-bars.md#native-rendering)；其他设备则保持普通布局。SwiftPM 会自动解析 Engine。现有的 CocoaPods 应用程序可以使用[原生项目设置](configuration.md#native-project-setup)。

验证现有的工具栏操作和标签是否调用了原始的处理器。在导轨设备上向前和向后导航，取消后退手势，并更改活动显示。检查浏览器中的网页回退功能。

## 下一步操作

- 使用现有的Web主题，而不是标准的主题预设。[使用现有的Web主题](ionic-vertical-bars.md)
- [无需使用Ionic即可使用HTML](framework-independent.md)。
- [配置外观和应用程序覆盖](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/configuration)。
- [支持的控件](native-ui.md)和[配置参考](configuration.md)。
- [更新早期集成](migration.md#simplify-an-existing-ios-setup)。
