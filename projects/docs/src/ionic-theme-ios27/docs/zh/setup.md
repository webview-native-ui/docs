---
title: "设置 iOS 27主题"
sourceRevision: "6e176dd4cad5bda623d1cbefafc9395dd6d76e0dda737324a9ba8afcc0809375"
---

应用 iOS 将27个主题改为 Ionic 9 Angular, Reactor 或 Vue App。此页面只安装主题。 Native UI 启动, 本地 Capacitor 项目和项目 Foldable 不需要配置。 保留应用程序的现有路线和事件处理程序 。


这些差异使用的是一个带有无参数Ionic初始化器的现有应用程序。请保留所有未显示的路由器、提供程序和渲染代码。如果您已经传递了应用程序选项，请在那些选项之前添加预设，这样您的自定义设置才能保留下来。示例的src/global.css意味着您现有的全局样式表（例如Angular的src/global.scss）；请编辑该文件，而不是创建另一个样式表。


样式表对比是从 dark.system.css 开始的，并保留 OS 之后的样式。如果您的应用已经采用基于类的样式或始终采用深色样式，请保持这一策略，选择相应的预设方案，而不是进行系统级的更改。

## 开始之前

保留Ionic的基础CSS样式。使用下面的示例适用于你的框架，并替换现有的主题初始化代码，而不是两次初始化Ionic。

## 1. 安装主题

在 npm 执行成功后，依赖项将被安装；样式表和初始化文件的更改仍待处理。

从应用程序目录安装该软件包：

```sh
npm install @rdlabo/ionic-theme-ios27
```

## 2. 加载一个样式表

在此差异之后，主题样式表已加载；Ionic配置仍待处理。

在全局样式表中，将现有的主题以及相应的Ionic深色调导入代码，替换为在Ionic基础CSS之后的这个导入代码。该预设包含了系统深色模式和主题的兼容样式。无需进行Sass配置。

```diff:src/global.css
@@
 @import '@ionic/core/css/core.css';
 @import '@ionic/core/css/structure.css';
- @import '@ionic/core/css/palettes/dark.system.css';
+ @import '@rdlabo/ionic-theme-ios27/styles/system.css';

 :root { --app-content-width: 72rem; }
```

对于手动设置深色模式，请选择 styles/class.css 并保留现有的 ion-palette-dark 类控制。对于始终显示深色模式的应用程序，请选择 styles/always.css。只加载其中一个预设。

## 3. 将主题配置传递给Ionic

仅应用你自己的框架差异。之后，配置样式表和初始化器；浏览器检查仍然需要执行。

选择一个框架示例。预设提供了主题的模式和动画效果，包括浏览器预览。可以通过在预设内容之后添加现有应用程序选项来保留这些选项。如果应用程序根据平台特意选择不同的模式，请保留该选择，并将此预设仅应用于相应的模式。

### Angular

在 src/app/app.config.ts 文件中，将预设传递给现有的 Ionic 提供者。示例中展示了 Ionic 提供者；请保留数组中的其他提供者，包括路由器和 HTTP 配置。

```diff:src/app/app.config.ts
@@
 import { ApplicationConfig } from '@angular/core';
 import { provideIonicAngular } from '@ionic/angular';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
 import { provideRouter } from '@angular/router';
 import { routes } from './app.routes';

 export const appConfig: ApplicationConfig = {
   providers: [
     provideRouter(routes),
-     provideIonicAngular(),
+     provideIonicAngular({ ...ios27ThemeConfig }),
     provideHttpClient(),
   ],
 };
```

### React

在 src/main.tsx 文件中，将现有的 setupIonicReact 调用替换为以下调用，在现有的 React root 渲染之前执行。保持 root 渲染、路由和 CSS 导入不变。

```diff:src/main.tsx
@@
 import { setupIonicReact } from '@ionic/react';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
 import { createRoot } from 'react-dom/client';
 import App from './App';
 import './global.css';

- setupIonicReact();
+ setupIonicReact({ ...ios27ThemeConfig });

 createRoot(document.getElementById('root')!).render(<App />);
```

### Vue

在 src/main.ts 文件中，在将 IonicVue 注册到现有应用程序之前，传递预设参数。示例展示了注册的位置；保留应用程序的路由器、其他插件以及现有的挂载顺序。

```diff:src/main.ts
@@
 import { createApp } from 'vue';
 import { IonicVue } from '@ionic/vue';
+ import { ios27ThemeConfig } from '@rdlabo/ionic-theme-ios27';
 import App from './App.vue';
 import router from './router';
@@

 const app = createApp(App);
- app.use(IonicVue);
+ app.use(IonicVue, { ...ios27ThemeConfig });
 app.use(router);
 router.isReady().then(() => app.mount('#app'));
```

## 4. 预览你的第一个屏幕

启动应用程序的常规开发服务器，并打开一个包含Ionic按钮或列表项的现有页面。检查iOS界面效果，切换至浅色或深色模式，并在各个页面之间导航。如果使用手动模式或始终使用深色模式，请确认所选的模式生效。当页面样式已设置，现有控件和导航功能正常运作，且所选的界面效果得到尊重时，安装即视为完成。此检查不需要原生构建或支持Rail模式的设备。

## 下一步操作

设备布局和原生控件是可选的附加功能。若需遵循设备推荐的布局方式，请参考[设备布局指南](vertical-bars-layout.md#read-the-device-layout)，并在相应位置安装Foldable。若需添加原生控件，请参考[原生UI集成](add-native-ui.md)。仅安装主题并不能启用原生控件。

对于个别样式和应用程序的覆盖，请使用[配置](configuration.md)。要更新现有的集成，请使用[migration](migration.md)。
