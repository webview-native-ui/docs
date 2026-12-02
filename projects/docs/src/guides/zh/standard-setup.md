---
title: '配置 Ionic 应用'
sourceRevision: 'abb75b024b51885de9ea9799ae3e91d6197d6a019ed8b72dffb9e1f881b561c6'
---

# 配置 Ionic 应用

为现有的 Ionic + Capacitor 应用配置主题：iOS 默认使用 iOS 26 主题，支持相应特性的浏览器使用 iOS 27 样式，Android 则使用 Material Design 3。本指南还介绍如何接入 iOS 原生控件、iPhone Duo 的 Vertical Bars 和 Android Dynamic Color。

## 1. 安装软件包

请使用 Node.js 24 或更高版本，并准备一个面向 iOS 16 及以上或 Android API 26 及以上（compileSdk 37）的 [Capacitor 9 应用](https://capacitorjs.com/docs/updating/9-0)。插件和 iOS 27 主题都从 `next` 安装。已有应用还需替换旧包并更新 import。Engine 1.0.11 将 Capacitor 8 声明为对等依赖；如果启用了 npm 的严格依赖解析，请先[在应用中设置覆盖规则](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package)。

```sh
npm install @webview-native-ui/capacitor-plugin@next @rdlabo/ionic-theme-ios26 \
  @rdlabo/ionic-theme-ios27@next @rdlabo/ionic-theme-md3 \
  @erkamyaman/capacitor-foldable@9
```

使用 Foldable 9.x 进行条形图布局。

## 2. 配置两个主题

这些包已经安装完毕。接下来应用样式表差异，然后只处理框架的初始化差异。上下文行属于现有文件，保持不变；所有未显示的提供者、路由器设置以及应用程序选项都将被保留。最后，主题和Ionic选项被配置好了，但原生启动功能仍然缺失。

样式表对比使用 src/global.css 作为现有的全局样式表。如果您的应用使用 global.scss 或其他文件，请在这些文件中应用该样式表，而不是创建另一个样式表。被移除的 dark.system.css 是实际的起始调色板；在此移除过程中，不要使用其他类或始终使用调色板。

这些系统预设保留了遵循操作系统明暗外观的现有策略。安装主题并不会引入应用程序控制的明暗效果。只有在[外观设置任务](/guides/appearance)中添加该覆盖设置时，才需要更改类预设。启动控制器保持其默认的系统模式。

<!-- prettier-ignore -->
```diff:src/global.css
@@
 @import '@ionic/core/css/core.css';
 @import '@ionic/core/css/structure.css';
- @import '@ionic/core/css/palettes/dark.system.css';
+ @import '@rdlabo/ionic-theme-ios26/styles/system.css' supports(not (overflow-anchor: auto));
+ @import '@rdlabo/ionic-theme-ios27/styles/system.css' supports(overflow-anchor: auto);
+ @import '@rdlabo/ionic-theme-md3/styles/theme.css';

 :root { --app-content-width: 72rem; }
```

当浏览器支持`overflow-anchor: auto`时，CSS默认选择iOS 26，当支持时则选择iOS 27。Material Design模式使用MD3。两种iOS主题都使用相同的`ios27ThemeConfig`，包括原生过渡同步。将平台预设传递给你的应用已经调用的Ionic初始化器。

请使用此示例适用于您的框架。将应用程序现有的Ionic初始化代码替换为该示例；只需初始化一次Ionic。

### Angular / Ionic 9

在现有的应用程序配置中，将预设传递给Ionic提供者。保留提供者数组中的其他条目，包括路由器和HTTP提供者。

<!-- prettier-ignore -->
```diff:src/app/app.config.ts
@@
 import { provideIonicAngular } from '@ionic/angular';
 import { provideRouter } from '@angular/router';
 import { routes } from './app.routes';
+ import { Capacitor } from '@capacitor/core';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';
+ 
+ const ionicConfig = Capacitor.getPlatform() === 'ios' ? ios27ThemeConfig : md3ThemeConfig;

 export const appConfig: ApplicationConfig = {
   providers: [
     provideRouter(routes),
-     provideIonicAngular(),
+     provideIonicAngular(ionicConfig),
     provideHttpClient(),
   ],
 };
```

### React

在现有的入口文件中，在现有的根渲染之前调用此函数。请保留你的React根组件、路由以及CSS导入语句。

<!-- prettier-ignore -->
```diff:src/main.tsx
@@
 import { setupIonicReact } from '@ionic/react';
+ import { Capacitor } from '@capacitor/core';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';
 import { createRoot } from 'react-dom/client';
 import App from './App';
 import './global.css';

- setupIonicReact();
+ const ionicConfig = Capacitor.getPlatform() === 'ios' ? ios27ThemeConfig : md3ThemeConfig;
+ 
+ setupIonicReact(ionicConfig);

 createRoot(document.getElementById('root')!).render(<App />);
```

### Vue

在现有的入口文件中，在注册IonicVue之前，传递预设值。在创建和安装应用程序之间，保持现有的路由器和其他插件注册。

<!-- prettier-ignore -->
```diff:src/main.ts
@@
 import { createApp } from 'vue';
 import { IonicVue } from '@ionic/vue';
+ import { Capacitor } from '@capacitor/core';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';
 import App from './App.vue';
 import router from './router';
 import './global.css';

+ const ionicConfig = Capacitor.getPlatform() === 'ios' ? ios27ThemeConfig : md3ThemeConfig;
+ 
 const app = createApp(App);
- app.use(IonicVue);
+ app.use(IonicVue, ionicConfig);
 app.use(router);
 router.isReady().then(() => app.mount('#app'));
```

## 3. 在应用壳渲染完成后开始

主题已配置完成。使用所有新增的差异信息创建新的共享模块，然后仅将您的框架差异应用于现有应用的根目录。保留其模板和路由器。现有根目录在渲染后将调用 startup 函数；不过，这种原生行为尚未构建或验证。

<!-- prettier-ignore -->
```diff:src/native-ui.ts
+ import { Capacitor } from '@capacitor/core';
+ import { enableNativeUI, getDynamicColorScheme, addDynamicColorListener } from '@webview-native-ui/capacitor-plugin';
+ import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
+ import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';
+ import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';
+ 
+ let startup: Promise<void> | undefined;
+ 
+ export function startNativeUI(): Promise<void> {
+   return (startup ??= connectNativeUI());
+ }
+ 
+ async function connectNativeUI(): Promise<void> {
+   await enableDynamicColors({
+     getScheme: getDynamicColorScheme,
+     listen: addDynamicColorListener,
+   });
+ 
+   if (Capacitor.getPlatform() === 'ios') {
+     await enableNativeUI();
+ 
+     const updateLayout = async () => {
+       setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
+     };
+ 
+     void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
+       .then(updateLayout)
+       .catch(console.error);
+   }
+ }
```

### Angular

将此差异应用到现有的根组件上。显示的模板和组件导入内容保持不变，包括您现有的菜单和路由器。

<!-- prettier-ignore -->
```diff:src/app/app.component.ts
@@
- import { Component } from '@angular/core';
+ import { Component, afterNextRender } from '@angular/core';
 import { IonApp, IonRouterOutlet } from '@ionic/angular';
+ import { startNativeUI } from '../native-ui';

 @Component({
   selector: 'app-root',
   imports: [IonApp, IonRouterOutlet],
   template: '<ion-app><ion-router-outlet /></ion-app>',
 })
- export class AppComponent {}
+ export class AppComponent {
+   constructor() {
+     afterNextRender(() => {
+       void startNativeUI().catch(console.error);
+     });
+   }
+ }
```

### React

将此差异应用于现有的App组件。ExistingRouter表示已由应用程序渲染的路由器；保留该路由器及其路由。

<!-- prettier-ignore -->
```diff:src/App.tsx
@@
+ import { useEffect } from 'react';
+ import { startNativeUI } from './native-ui';
 import { IonApp } from '@ionic/react';
 import { ExistingRouter } from './router';

 export default function App() {
+   useEffect(() => {
+     void startNativeUI().catch(console.error);
+   }, []);
+ 
   return <IonApp><ExistingRouter /></IonApp>;
 }
```

### Vue

将此差异应用到现有的 App.vue 脚本中。当前的模板、router outlet 和菜单保持不变。

<!-- prettier-ignore -->
```diff:src/App.vue
@@
 <script setup lang="ts">
+ import { onMounted } from 'vue';
 import { IonApp, IonRouterOutlet } from '@ionic/vue';
+ import { startNativeUI } from './native-ui';
+ 
+ onMounted(() => {
+   void startNativeUI().catch(console.error);
+ });
 </script>

 <template>
```

## 4. 构建、同步和运行

Startup已做好准备。从应用程序目录中构建Web资源，并仅运行针对目标平台的命令。在Xcode或Android Studio中构建并启动已打开的项目。最后，原生应用程序将包含新的Web资源和插件；在第五步之前，不允许安装这些组件。

```sh
npm run build
```

### iOS

```sh
npx cap sync ios
npx cap open ios
```

### Android

```sh
npx cap sync android
npx cap open android
```

SwiftPM会自动解析Engine。现有的CocoaPods项目使用[原生项目设置](/projects/capacitor-native-ui/docs/configuration#native-project-setup)。

## 5. 验证集成情况

iOS原生控件需要iOS 26及以上版本以及Xcode 26及以上版本。Android Dynamic Color 功能需要Android 12及以上版本；旧设备将保留默认调色板。原生垂直条渲染还需要[支持的设备与操作系统](/projects/capacitor-native-ui/docs/vertical-bars#native-rendering)。

通过设置，已启用了对支持的Ionic控件和设备布局更新的原生展示功能。请使用现有的屏幕和处理器来验证它们；无需添加工具栏操作、自定义组件或布局预览代码。

### 所有目标：完成检查

| 目标                   | 检查                                                                       | 完成时                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 所有目标               | 打开现有页面，进行导航，并更改浅色/深色外观。                              | 路由、处理程序以及可阅读的Web控件仍然可以正常工作。                                                    |
| iOS                    | 在 iOS 26 及以上版本，使用 Xcode 26 及以上版本运行，并检查支持的控制面板。 | 现有的受支持控件可以原生渲染；激活它时会运行原始的Web处理程序一次。较旧的系统仍然保留着可用的Web控件。 |
| Android                | 打开原生应用；在 Android 12 及以上版本中，更改设备调色板后重新打开应用。   | MD3在支持的设备上使用设备颜色；不支持的设备则使用可用的备用调色板和Web控件。                           |
| 具有原生轨道支持的设备 | 更改其布局并恢复它。                                                       | Vertical Bars遵循了所报告的布局，并再次去除了间距。在其他设备上，普通的布局是预期的结果。              |
| 浏览器                 | 预览主题并使用现有的操作。                                                 | 网页的外观和行为正常；这并非表明有原生控件、设备颜色或 Rails 的影响。                                  |

### 仅适用于 iOS 26+ / Xcode 26+：添加临时检查

如果某个 iOS 控件仍然保持网页外观，可以使用以下的可选 Safari 检查功能。

在 iOS 26 及更高版本，使用 Xcode 26 及以上版本时，在验证过程中只需一次检查现有运行时。在 src/native-ui.ts 文件中，将 iOS 分支内现有的 await enableNativeUI() 替换为以下两行代码。这将对同一个句柄进行只读检查，而不会启动另一个运行时。

<!-- prettier-ignore -->
```diff:src/native-ui.ts (iOS verification)
@@
-     await enableNativeUI();
+     const shell = await enableNativeUI();
+     Object.assign(window, { inspectNativeUI: () => shell.getStatus() });
```

重新构建开发应用程序，并使用第4步同步iOS。在Safari Web Inspector中打开应用程序的WebView。显示一个包含支持的工具栏按钮或标签栏的现有页面，然后在页面渲染完成后在控制台中运行此代码：

```js
window.inspectNativeUI();
```

对于支持的原生控件，state 的值应为 native，projected 应大于 0。激活控件时，原来的 Web 处理程序应恰好执行一次。投影是异步的：如果 projected 起初为 0，请等页面显示完毕后再检查。如果仍为 0，就还不能确认原生渲染成功。在受支持的 iOS 构建中，如果 state 仍为 web，请查看 reason，并检查是否已同步、重新构建原生项目，以及控件是否受支持。在不受支持的系统上，应回退到 Web；请确认 Web 控件仍可操作。检查完毕后移除临时函数，恢复原来的 await enableNativeUI() 调用。

### 仅适用于 iOS 26+ / Xcode 26+：删除临时检查

仅当您使用了上述支持的iOS检查功能后，才应用此移除差异。仅限Android用户和较旧的iOS用户可以跳过此部分，包括其中的命令，并继续完成设置流程。

<!-- prettier-ignore -->
```diff:src/native-ui.ts (iOS verification)
@@
-     const shell = await enableNativeUI();
-     Object.assign(window, { inspectNativeUI: () => shell.getStatus() });
+     await enableNativeUI();
```

从应用目录中运行以下构建和同步命令，停止正在运行的iOS应用，然后重新启动它。重新打开Safari Web Inspector，并查看控制台中的表达式；返回值应为 undefined。正常的控件和原始处理程序仍然可以正常工作。这样，旧的窗口钩子就被清除了，同时也从源代码中移除了它。

```sh
npm run build
npx cap sync ios
```

```js
typeof window.inspectNativeUI;
```

## 设置完成

当所选平台通过上述检查后，设置即已完成。可以选择一个可选任务来添加功能：[外观设置](/guides/appearance)或[自定义原生UI](/guides/extensions)。

## 单个选项

如果没有这些主题，对于原生UI，请使用[现有主题设置](/projects/capacitor-native-ui/docs/ionic-vertical-bars)或[HTML设置](/projects/capacitor-native-ui/docs/framework-independent)。有关外观偏好设置和颜色映射，请参阅[Dynamic Color](/projects/capacitor-native-ui/docs/dynamic-colors)；有关原生UI选项，请参阅[配置](/projects/capacitor-native-ui/docs/configuration)；有关现有集成，请参阅[迁移](/projects/capacitor-native-ui/docs/migration)。
