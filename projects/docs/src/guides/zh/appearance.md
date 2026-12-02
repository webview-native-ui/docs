---
title: '添加外观切换开关'
sourceRevision: '37887a9a5963416b81e624182183decdd98b715058a1c750da59a1194edbd2b2'
---

# 添加外观切换开关

添加 Use device colors（使用设备配色）和 Dark mode（深色模式）两个开关，将所选外观应用到整个应用。

从已经完成[Ionic应用设置](/standard-setup)的应用开始。首先准备共享外观和行为，然后从设置页面中的切换按钮调用它。

## 要添加的设置

这些切换选项可以独立选择调色板来源和明暗效果。例如，可以在亮模式下使用设备颜色，或者在暗模式下使用默认主题颜色。

| 设置              | 开启                                             | 关闭             |
| ----------------- | ------------------------------------------------ | ---------------- |
| Use device colors | 在支持的 Android 12 及更高版本设备上使用设备配色 | 使用主题默认配色 |
| Dark mode         | 深色                                             | 浅色             |

## 1. 让应用程序选择浅色或深色外观

请修改 src/global.css 以及在设置过程中生成的 src/native-ui.ts。这样设置页面就可以改变整个应用程序的外观。

### 更改控制明暗外观的样式表

已安装的 system.css 文件遵循 OS 的样式。请将其替换为 class.css，这样应用程序就可以选择浅色或深色风格。class.css 会响应 ion-palette-dark 类的变化，而 setMode 会为您添加或删除此类样式。

将差异应用到你的全局样式表中。如果 Angular 使用 src/global.scss，请修改该文件。

<!-- prettier-ignore -->
```diff:src/global.css
@@
- @import '@rdlabo/ionic-theme-ios26/styles/system.css' supports(not (overflow-anchor: auto));
- @import '@rdlabo/ionic-theme-ios27/styles/system.css' supports(overflow-anchor: auto);
+ @import '@rdlabo/ionic-theme-ios26/styles/class.css' supports(not (overflow-anchor: auto));
+ @import '@rdlabo/ionic-theme-ios27/styles/class.css' supports(overflow-anchor: auto);
 @import '@rdlabo/ionic-theme-md3/styles/theme.css';
```

### 保留变量中的当前设置

在 src/native-ui.ts 中，将两个设置保存在 preferences 变量中。deviceColors 控制是否使用设备配色，dark 控制深色模式。应用启动时，根据当前系统外观初始化 dark。

appearance 保存了 enableDynamicColors 方法返回的对象。下一次更改会存储该结果，以便之后可以使用 setMode 和 refresh 方法。

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
- import { Capacitor } from '@capacitor/core';
+ import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
@@
 import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';
+ import type { DynamicColorTheme } from '@rdlabo/ionic-theme-md3/dynamic-colors';
@@
 let startup: Promise<void> | undefined;
+ 
+ export type AppearancePreferences = {
+   deviceColors: boolean;
+   dark: boolean;
+ };
+ 
+ let appearance: DynamicColorTheme;
+ let preferences: AppearancePreferences = {
+   deviceColors: true,
+   dark: globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
+ };
```

### 在应用程序启动时使用这些设置

将初始的明暗选择传递给 enableDynamicColors，并将其结果存储在 appearance 中。启动后，appearance.setMode 会在明暗模式之间切换，而 appearance.refresh 会再次选择调色板。

当设备颜色处于关闭状态时，请保留设备调色板，以便主题使用其默认设置。在 iOS 上，还应在启动时调用 syncIOSSystemBars；其定义如下。

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
-   await enableDynamicColors({
-     getScheme: getDynamicColorScheme,
+   appearance = await enableDynamicColors({
+     mode: preferences.dark ? 'dark' : 'light',
+     getScheme: async () => {
+       const scheme = await getDynamicColorScheme();
+       return preferences.deviceColors
+         ? scheme
+         : { available: false as const, systemDark: scheme.systemDark };
+     },
     listen: addDynamicColorListener,
   });
@@
   if (Capacitor.getPlatform() === 'ios') {
+     await syncIOSSystemBars();
```

### 为设置页面添加调用函数

将这些函数添加到同一文件的末尾。

- getAppearancePreferences 返回当前设置，以便设置页面能够显示初始的切换值。
- setAppearancePreferences可以接受更改的设置，并将其应用于主题。更改一个选项会保留另一个选项的值。
- syncIOSSystemBars将iOS状态栏的文本和图标与应用程序外观进行匹配，使得在暗屏环境下也能清晰看到时钟和电池电量。

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
       .catch(console.error);
   }
 }
+ 
+ export function getAppearancePreferences(): AppearancePreferences {
+   return { ...preferences };
+ }
+ 
+ export async function setAppearancePreferences(patch: Partial<AppearancePreferences>): Promise<void> {
+   const paletteChanged = patch.deviceColors !== undefined && patch.deviceColors !== preferences.deviceColors;
+   preferences = { ...preferences, ...patch };
+   await startNativeUI();
+   appearance.setMode(preferences.dark ? 'dark' : 'light');
+   if (paletteChanged) await appearance.refresh();
+   await syncIOSSystemBars();
+ }
+ 
+ async function syncIOSSystemBars(): Promise<void> {
+   if (Capacitor.getPlatform() !== 'ios') return;
+   await SystemBars.setStyle({
+     style: preferences.dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
+   });
+ }
```

现在，设置页面可以读取当前值并更改应用程序的外观。接下来，将这两种操作与其切换按钮关联起来。

## 2. 在设置页面中添加两个开关选项

在现有的设置页面中添加两个 ion-item 元素，每个元素包含一个 ion-toggle。使用 getAppearancePreferences 获取初始值，然后将切换的更改传递给 setAppearancePreferences。

将示例应用于您的框架。

### Angular / Ionic 9

根据当前偏好设置初始化 Signal Forms 模型。当切换选项时，effect 调用 setAppearancePreferences 来将更改应用到应用程序中。

<!-- prettier-ignore -->
```diff:src/app/appearance.page.ts
@@
- import { Component } from '@angular/core';
+ import { Component, effect, signal } from '@angular/core';
+ import { form, FormField } from '@angular/forms/signals';
+ import { IonItem, IonToggle } from '@ionic/angular';
+ import { getAppearancePreferences, setAppearancePreferences } from '../native-ui';

 @Component({
   selector: 'app-appearance',
+   imports: [FormField, IonItem, IonToggle],
   template: `
     <section aria-label="Appearance">
       <h1>Appearance</h1>
+       <ion-item>
+         <ion-toggle [formField]="fields.deviceColors"
+           helperText="Uses device colors on supported Android 12+ devices; otherwise uses theme colors.">
+           Use device colors
+         </ion-toggle>
+       </ion-item>
+       <ion-item>
+         <ion-toggle [formField]="fields.dark">Dark mode</ion-toggle>
+       </ion-item>
     </section>
   `,
 })
- export class AppearancePage {}
+ export class AppearancePage {
+   readonly model = signal(getAppearancePreferences());
+   readonly fields = form(this.model);
+ 
+   constructor() {
+     effect(() => {
+       void setAppearancePreferences(this.model()).catch(console.error);
+     });
+   }
+ }
```

### React

将当前值传递给 checked。在 onIonChange 事件中，会提供新的值到 event.detail.checked；将其传递给 setAppearancePreferences。同时更新页面状态，以便其切换功能显示相同的值。

<!-- prettier-ignore -->
```diff:src/Appearance.tsx
@@
+ import { useState } from 'react';
+ import { IonItem, IonToggle } from '@ionic/react';
+ import {
+   getAppearancePreferences,
+   setAppearancePreferences,
+   type AppearancePreferences,
+ } from './native-ui';
+ 
 export default function Appearance() {
+   const [preferences, setPreferences] = useState(getAppearancePreferences);
+ 
+   function apply(patch: Partial<AppearancePreferences>): void {
+     setPreferences((current) => ({ ...current, ...patch }));
+     void setAppearancePreferences(patch).catch(console.error);
+   }
+ 
   return (
     <section aria-label="Appearance">
       <h1>Appearance</h1>
+       <IonItem>
+         <IonToggle
+           checked={preferences.deviceColors}
+           onIonChange={(event) => apply({ deviceColors: event.detail.checked })}
+           helperText="Uses device colors on supported Android 12+ devices; otherwise uses theme colors."
+         >Use device colors</IonToggle>
+       </IonItem>
+       <IonItem>
+         <IonToggle checked={preferences.dark}
+           onIonChange={(event) => apply({ dark: event.detail.checked })}>Dark mode</IonToggle>
+       </IonItem>
     </section>
   );
 }
```

### Vue

将当前值传递给 checked 属性。ionChange 会在 event.detail.checked 中提供新值；将其传递给 setAppearancePreferences，并更新由 reactive 持有的页面状态。

<!-- prettier-ignore -->
```diff:src/Appearance.vue
@@
 <script setup lang="ts">
+ import { reactive } from 'vue';
+ import { IonItem, IonToggle } from '@ionic/vue';
+ import {
+   getAppearancePreferences,
+   setAppearancePreferences,
+   type AppearancePreferences,
+ } from './native-ui';
+ 
+ const preferences = reactive(getAppearancePreferences());
+ 
+ function apply(patch: Partial<AppearancePreferences>): void {
+   Object.assign(preferences, patch);
+   void setAppearancePreferences(patch).catch(console.error);
+ }
+ 
+ function updateDeviceColors(event: CustomEvent<{ checked: boolean }>): void {
+   apply({ deviceColors: event.detail.checked });
+ }
+ 
+ function updateDark(event: CustomEvent<{ checked: boolean }>): void {
+   apply({ dark: event.detail.checked });
+ }
 </script>

 <template>
   <section aria-label="Appearance">
     <h1>Appearance</h1>
+     <ion-item>
+       <ion-toggle :checked="preferences.deviceColors" @ionChange="updateDeviceColors"
+         helper-text="Uses device colors on supported Android 12+ devices; otherwise uses theme colors.">
+         Use device colors
+       </ion-toggle>
+     </ion-item>
+     <ion-item>
+       <ion-toggle :checked="preferences.dark" @ionChange="updateDark">Dark mode</ion-toggle>
+     </ion-item>
   </section>
 </template>
```

应用共享这两个设置，重新打开设置页时会保留当前值。示例仅将值保存在内存中。重启应用或完全刷新浏览器后，设备配色默认开启，深色模式根据当前系统外观初始化。应用运行期间以开关的值为准。

## 3. 切换选项并查看结果

在浏览器中，启动开发服务器并重新加载页面。对于原生应用，运行 npm run build 和 npx cap sync ios 或 npx cap sync android 以同步目标平台的数据，然后重新构建并启动应用。

先打开再关闭 Dark mode，确认整个应用的背景和文字在深色与浅色之间切换。

在支持此功能的 Android 12 及更高版本设备上，再切换 Use device colors。打开时使用设备调色板，关闭时使用主题默认配色。打开此开关后更换壁纸，再返回应用，检查配色是否更新。iOS、浏览器和不支持此功能的 Android 设备始终使用主题默认配色。

尝试所有四种组合：更改调色板源时必须保留明暗模式，而更改明暗模式时必须保留调色板源。重新打开设置页面，确认这两种选项仍然可见。

在 iOS 上，先将系统设为浅色、应用设为深色，再测试相反的组合。两种情况下时钟和电池图标都应清晰可见。如果应用已将设置持久化，请在恢复设置时更新 SystemBars，并在重启后再次检查。

对于需要打印或导出 PDFs 的应用程序，请检查调色板或明暗模式的变化是否会影响输出颜色。如有需要，请使用独立的打印调色板。同时，请检查实际设置以及应用程序的主界面。

请参阅[Dynamic Color 参考](/projects/capacitor-native-ui/docs/dynamic-colors)以获取颜色映射信息。
