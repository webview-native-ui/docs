---
title: "添加 Native UI"
sourceRevision: "54d521aeb1c1b1bf071a735248e42100c3f0f096e00fb143422a93a46407287e"
---

# 将 Native UI 添加到您的主题中

对于 iOS 原生 UI 和 Android Dynamic Color，请使用 [WebView Native UI 标准设置](https://webview-native-ui.com/standard-setup)。该页面可将原生 UI 添加到现有的 iOS 主题中。

已经在 Capacitor 应用中使用 `@rdlabo/ionic-theme-ios27` 主题了吗？在保持主题样式、网页内容和路由配置的同时，为 iOS 平台添加原生控件。不支持的控件、浏览器以及 Android 平台则保留其网页外观。

如果您尚未配置主题，请先执行[主题设置](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/setup)。如果您使用不同的网页外观，请参考[现有主题设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars)。

请阅读[投影的工作原理](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui)，了解原生控件如何与您的Web DOM和处理器保持连接。

## 1. 安装原生插件

本指南假设使用的是带有 iOS 项目的 Capacitor 9 应用程序。对于 Cordova，请参考单独的 [Cordova 设置](cordova.md)。仅用于网页的主题用户无需使用 Capacitor；但要添加原生 iOS 控件，则需要先设置好原生项目。有关支持的 Ionic、iOS 和 Xcode 版本，请参阅 [原生 UI 要求](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#requirements)。

该主题与 Native UI 是独立版本控制的。请安装与主题所声明的依赖项兼容的 Native UI 版本，并将 Foldable 作为单独的应用程序依赖项进行安装。

```sh
npm install @rdlabo/ionic-theme-ios27@next @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

保留来自[主题设置](setup.md)的样式表，其中包括 Vertical Bars 布局。使用Foldable 9.x与Capacitor 9。Capacitor的默认插件发现需要直接依赖；仅通过主题安装的副本无法注册原生插件。

## 2. 启用原生控件

在 `ion-app` 渲染完成后运行一次。普通控件和 Vertical Bars 默认是启用的。在应用初始布局之前，请订阅设备的变化。

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
import { Foldable } from '@erkamyaman/capacitor-foldable';
import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

await enableNativeUI();

const updateLayout = async () => {
  setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
};

void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
  .then(updateLayout)
  .catch(console.error);
```

在 Angular 中，将这段代码放置在 app shell 的 `afterNextRender` 回调函数中。在 React 或 Vue 中，需要在安装 app shell 后运行这段代码。该主题会应用设备间距；Native UI 会处理原生投影。如果设置为 null，则恢复普通布局。

保留来自主题包中的`navAnimation: iosTransitionAnimation`。它在页面过渡和回退手势时已经协调了原生控件；无需再次添加。如果您使用自定义动画，请遵循[过渡适配器说明](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#native-ui-transition-adapter)。

安装插件或配置主题动画并不会激活原生控件。应用程序会在上述启动调用中启用这些控件。

## 3. 在iOS上同步和运行

对于 CocoaPods 项目，请先完成 [Engine Podfile 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#native-project-setup)。SwiftPM 会自动解析 Engine。构建您的 Web 资源，然后运行：

```sh
npx cap sync ios
```

在支持的iOS设备或模拟器上运行该应用程序。符合条件的固定控件应使用原生呈现方式，并仍可以调用其现有的处理程序。向前和向后导航，然后在浏览器中检查同一应用程序，以确认Web回退功能。如果在支持的iOS设备上，所有内容仍然在Web上显示，则确认直接依赖、启动调用、同步和原生重建功能。有关符合条件的标记和Web回退行为的详细信息，请参阅[supported controls](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#supported-markup)。对于未计划使用的Web内容和控件，请保留您的主题样式。

## 升级现有的原生集成

如果您之前从主题包中导入了原生 API，请遵循[原生导入迁移](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#2-replace-native-imports)和[原生项目迁移](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration#3-sync-the-native-project)。保留普通的主题导入文件和样式表。
