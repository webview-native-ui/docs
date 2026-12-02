---
title: "Cordova主题设置"
sourceRevision: "e7aabfaf7b837e6447b5d855aec2e5d20925765b53ffcea082e5cd15fad74f23"
---

在完成[Cordova设置](/cordova-native-ui/docs/readme)后，在Web项目中安装独立主题。

```sh
npm install @rdlabo/ionic-theme-ios27
```

## 可选 iOS 主题

保留Ionic的基础样式，并使用预设样式以匹配您现有的深色模式策略。关于系统外观：

```css
@import '@rdlabo/ionic-theme-ios27/styles/system.css';
```

将 `ios27ThemeConfig` 传递给您现有的 Ionic 初始化器，以启用页面过渡和弹出窗口动画。请参阅 [Angular、React 和 Vue 示例](setup.md)。

如果使用 JavaScript 辅助函数，请从主题包中导入它们。在你的 Web 打包器中，映射确切的模块名称。

`@webview-native-ui/capacitor-plugin/integration` → `@webview-native-ui/cordova-plugin/integration`

```ts
// vite.config.ts
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: [{
      find: /^@rdlabo\/capacitor-native-ui\/integration$/,
      replacement: '@webview-native-ui/cordova-plugin/integration',
    }],
  },
});
```

## 在 Cordova 之后开始执行 Native UI，应用程序已准备就绪。

保留 `<script src="cordova.js"></script>` 在您的 Cordova 条目条目 HTML。在启动时登记设备准备即备听器,等待框架的挂载 `ion-app` 启用前 Native UI:

```ts
import { enableNativeUI } from '@webview-native-ui/cordova-plugin';

const deviceReady = new Promise<void>((resolve) => {
  document.addEventListener('deviceready', () => resolve(), { once: true });
});

export async function startNativeUI(appMounted: Promise<void>) {
  await Promise.all([deviceReady, appMounted]);
  return enableNativeUI();
}
```

从应用程序的挂载生命周期中获取`appMounted`，调用`startNativeUI()`一次，并保留返回的句柄。当应用程序不再使用Native UI时，调用`await handle.destroy()`。不要为每个页面创建新的运行时，也不要在基于npm的启动过程中同时调用`window.NativeUI.enableNativeUI()`。浏览器预览不会触发Cordova的`deviceready`事件；请保留此启动路径用于Cordova构建，并通过常规浏览器入口预览Web主题。

将您的Web资源构建到Cordova应用程序的`www`目录中，然后准备并重新构建原生应用程序。

```sh
cordova prepare ios
cordova build ios
```

在完成相关要求后，可以使用`android`进行Android构建。不要使用`npx cap sync`进行Cordova构建。在iOS上，适配器会禁用自动的scroll-view内边距；请按照[插件指南](https://github.com/webview-native-ui/cordova-plugin#start-native-ui)中的说明，在页面CSS中应用安全区域间距。

## 将现有的主题应用迁移到此集成中

版本 0.1.5 及更早版本将主题直接嵌入到插件中。从 0.1.6 版本开始，请按照以下方式替换旧的导入代码。将主题版本固定在 2.2.0，以保持 0.1.5 版本中的外观不变。

- `@webview-native-ui/cordova-plugin/theme` → `@rdlabo/ionic-theme-ios27`
- `@webview-native-ui/cordova-plugin/theme/css/*` → `@rdlabo/ionic-theme-ios27/dist/css/*`
