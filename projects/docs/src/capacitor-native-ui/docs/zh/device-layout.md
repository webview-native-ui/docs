---
title: "应用启动与设备布局"
sourceRevision: "e50c0aea133a453d987b3f94707d605d5be993556193101f1c17bdc0a8ac08a9"
---

# 连接应用程序启动和设备布局

在应用壳渲染完成后，立即启动 Native UI。将 Foldable 的布局报告连接到主题中，以确保 Web 间距与设备的设置保持一致。

## 设备布局

在`ion-app`渲染完成后，订阅`layoutChange`事件，然后读取初始布局：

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

使用 Foldable 9.x 版本。该解析器会在视口 CSS 像素中返回 `edge`、`inset` 和 `toolbarTop`。该主题将这些值应用于网页布局；当边缘值为 null 时，会恢复为常规布局。Native UI 则单独处理控制投影的显示方式。

## Angular Bootstrap

在 `src/main.ts` 中，启动 Angular 后开始 Native UI 的操作：

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

void bootstrapApplication(AppComponent, appConfig)
  .then(() => {
    void enableNativeUI().catch(console.error);
  })
  .catch(console.error);
```

将上述设备布局代码放置在 app shell 现有的 `afterNextRender` 回调函数中。保持应用程序的 Ionic 路由和页面处理器的原状。不需要额外的服务或生命周期包装器。

## React、Vue及其他框架

在应用壳渲染完成后，启动 Native UI，并连接上述的设备布局代码：

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';

void enableNativeUI().catch(console.error);
```

在挂载后使用应用程序的启动入口，而不是路由页面。HTML应用程序使用 `/core` 入口，并使用自己的CSS更新器来替代 `setVerticalBarsLayout`。

## 验证设备行为

在支持Rail功能的设备上，切换当前显示的界面，并确认Web内容之间的间距以及工具栏的原点是否同时更新。在没有Rail功能的设备上，则保持原有的普通布局不变。通过浏览器预览可以验证Web页面的布局效果；而使用原生Rail功能则需要支持iOS功能的设备以及OS功能。
