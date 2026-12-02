---
title: "开始使用 Cordova"
sourceRevision: "55d276c960fcb2656787871e306b1fe9e82df2a1a4481c0912a900d5df439950"
---

# 开始使用 Cordova

使用已发布的`@webview-native-ui/cordova-plugin` v0.1.7版本，将Native UI添加到Cordova应用程序中。该适配器与Capacitor插件共享Native UI核心功能；它不需要使用Capacitor或JavaScript运行环境。标准HTML功能可通过`/core`实现，而包根部分则添加了Ionic集成功能。

在 iOS 上，带有明确 Ionic `color` 属性的垂直栏操作会保持系统玻璃背景，并使用所选颜色作为图标颜色。

当虚拟列表在标签页切换后持续更新时，Core会在原生切换动画完成后准备图像以供网页展示。

## 需求与支持

- Cordova CLI 13，配合 cordova-ios 8.1+ 使用 Swift Package Manager，或 cordova-android 15+。
- 原生iOS控件需要iOS 26及以上版本以及Xcode 26及以上版本。较旧的iOS版本仍支持Web展示功能。CocoaPods及较旧的Cordova版本不受支持。
- Ionic集成需要`@ionic/core >=8.8.1 <10`。通过 `/core` 访问的标准HTML不需要Ionic。
- Android需要API 24及以上版本、SDK 36、JDK 21、Kotlin 2.2.20以及Compose。标准控件仍保留网页展示形式；应用程序本地使用的Compose扩展功能需单独支持。请注意，iOS平台的工具栏和搜索功能可能并不相同。

## 在两个项目中安装相同版本的软件

在 Cordova 项目中执行此命令：

```sh
cordova plugin add @webview-native-ui/cordova-plugin@0.1.7
```

对于打包的Web应用程序，还需要在构建Web资产的npm项目中运行此命令：

```sh
npm install --save-exact @webview-native-ui/cordova-plugin@0.1.7
```

Cordova命令用于安装原生插件。npm依赖项会为Web打包器提供导入功能。请确保它们的版本保持一致。在Cordova入口HTML文件中保留`<script src="cordova.js"></script>`，然后将Web资源构建到`www`目录下，最后运行`cordova prepare`以重新构建原生应用程序。重新加载Web资源不会更新原生代码。直接通过Git URL进行安装是不被支持的。

将这些偏好设置添加到 Android 的 `config.xml` 文件中：

```xml
<preference name="GradlePluginKotlinEnabled" value="true" />
<preference name="GradlePluginKotlinVersion" value="2.2.20" />
<preference name="AndroidGradlePluginVersion" value="8.13.0" />
<preference name="AndroidJavaSourceCompatibility" value="21" />
<preference name="AndroidJavaTargetCompatibility" value="21" />
<preference name="AndroidKotlinJVMTarget" value="21" />
```

## 在 Cordova 准备后开始

对于捆绑的浏览器API，在`deviceready`之后保留处理程序并开始执行：

```js
let nativeUI;

document.addEventListener('deviceready', async () => {
  nativeUI = await window.NativeUI.enableNativeUI();
}, { once: true });
```

当应用程序不再使用 Native UI时，调用 `await nativeUI.destroy()`。在诊断 Web 回退时，检查 `nativeUI.getStatus()`。在 iOS 上，请在 CSS 中提供安全区域间距，例如 `env(safe-area-inset-top)`；自动的滚动视图内嵌功能已禁用。

在 ESM 应用中，使用标准 HTML 时，从 `@webview-native-ui/cordova-plugin/core` 导入 `enableNativeUI`；使用 Ionic 时，从 `@webview-native-ui/cordova-plugin` 导入。请选择一种启动方式，避免同时通过 npm 和 `window.NativeUI` 启动。

## Android Dynamic Color

在 Cordova 准备就绪后，请使用 Android 12 或更高版本来读取设备调色板。您可以独立于原生控件使用颜色 API。

```ts
import { getDynamicColorScheme } from '@webview-native-ui/cordova-plugin/core';

const scheme = await getDynamicColorScheme();
```

## 可选 iOS 主题

如果您的应用使用了该iOS主题，请单独安装该主题。请参阅[Cordova主题设置](/ionic-theme-ios27/docs/cordova)。

**iPhone Duo:** Cordova中没有与`@erkamyaman/capacitor-foldable`相对应的组件；此配置不支持iPhone Duo。

## 工具栏按钮徽章

地点地点 `ion-badge` 直接在 `ion-button` 中 `ion-toolbar`.

```html
<ion-toolbar>
  <ion-buttons slot="end">
    <ion-button aria-label="3 notifications">
      <ion-icon name="ellipsis-horizontal" slot="icon-only"></ion-icon>
      <ion-badge color="primary">3</ion-badge>
    </ion-button>
  </ion-buttons>
</ion-toolbar>
```

在支持原生 Vertical Bars 的 iOS 设备上，徽标会使用源元素的文本以及 Ionic 的背景色和文字颜色。回退到 Web 侧栏时，徽标仍保留原有的显示状态。修改计数、颜色，或隐藏、移除徽标，都会更新现有操作按钮。要显示未读提示点，请使用完全为空的 `<ion-badge></ion-badge>`，标签之间不要留空格或换行，并在无障碍标签中说明通知状态。更新两个插件后，运行 `cordova prepare` 并重新构建原生应用。

## 下一步操作

- [引擎概念与限制](/webview-native-ui-engine/docs/concepts)解释了共享的展示模型。
- [包 README](https://github.com/webview-native-ui/cordova-plugin/blob/v0.1.7/README.md) 涵盖了本地归档、故障排除、共享源代码以及开发检查等内容。
- 在[Cordova仓库](https://github.com/webview-native-ui/cordova-plugin/issues)中报告Cordova安装、回调和生命周期问题。
