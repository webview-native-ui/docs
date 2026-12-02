---
title: '推荐配置'
sourceRevision: '73f5c91d77893e7cdb46a9448e970d48829ac376534132fcaa88be5926cf3eca'
---

# 推荐配置

旧版本要求应用分别配置各个软件包。本指南介绍如何为 Ionic 应用已经使用的主题和原生功能采用当前推荐的配置。

对于从 Capacitor 8 升级，请先访问 [迁移](/guides/migrations)。

## 1. 确认已安装的软件包

请使用 Node.js 24 或更高版本，并准备一个面向 iOS 16 及以上或 Android API 26 及以上（compileSdk 37）的 [Capacitor 9 应用](https://capacitorjs.com/docs/updating/9-0)。插件和 iOS 27 主题都从 `next` 安装。已有应用还需替换旧包并更新 import。Engine 1.0.11 将 Capacitor 8 声明为对等依赖；如果启用了 npm 的严格依赖解析，请先[在应用中设置覆盖规则](/projects/capacitor-native-ui/docs/migration#move-to-the-new-npm-package)。

对于基于Ionic 9和Capacitor 9的应用程序，列出已安装的主题和插件，以便在第二步中选择要更新的包。关于Cordova，请参阅[Cordova插件指南](/projects/cordova-native-ui/docs/readme)。

```sh
npm ls @rdlabo/capacitor-native-ui @rdlabo/ionic-theme-ios26 @rdlabo/ionic-theme-ios27 @rdlabo/ionic-theme-md3 @webview-native-ui/capacitor-plugin @erkamyaman/capacitor-foldable
```

## 2. 更新正在使用的软件包

使用该清单，仅更新已使用的包。combined-install命令仅适用于此配置。此步骤完成后，依赖项和锁定文件已更新；现有的源代码配置尚未发生变化。

对于结合使用的Ionic和Capacitor应用，请同时更新这些包，确保Foldable保持在主要版本9及以上。对于仅包含主题的应用，只需更新已安装的主题即可。保留由npm生成的锁定文件。不要通过复制每个替代命令来改变框架、主题和原生行为。

```sh
npm uninstall @rdlabo/capacitor-native-ui
npm install @rdlabo/ionic-theme-ios26@latest @rdlabo/ionic-theme-ios27@next @rdlabo/ionic-theme-md3@latest @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

如果您的应用程序使用了与旧版 iOS 27 主题捆绑的 Native UI，请遵循[包迁移指南](/projects/ionic-theme-ios27/docs/migration#native-ui-package-separation)。

## 3. 保留外观设置，简化样式导入

仅当此样式表的旧类组与您的应用程序匹配时，才应用此差异。如果这是已安装的默认策略，则保持系统/始终策略不变。所选策略未发生变化；只是其导入结构得到了简化。

已经使用iOS 27类调色板的应用程序可以将以下匹配组替换为预设值。对于由系统管理的主题专用应用程序，保留system.css；对于始终显示深色主题的应用程序，保留always.css。对于结合了iOS 26/27和MD3的配置，保留[应用程序设置](/standard-setup)中的导入文件以及单个iOS预设；不要在此之外添加仅适用于iOS 27的导入文件。

合并后的应用设置默认保留两个iOS主题的系统导入，从而保持与操作系统一致的明暗切换行为。在仅主题更新的情况下，这些导入仍然保持不变。只有在[外观设置任务](/guides/appearance)中，当添加由应用控制的明暗切换时，才会将其改为类导入；这一政策变更与选择设备颜色无关。下面的旧类调色板差异已经使用了手动策略，并且保留了这一策略。

<!-- prettier-ignore -->
```diff:src/global.css
@@
 @import '@ionic/core/css/core.css';
- @import '@ionic/core/css/palettes/dark.class.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/ionic-theme-ios27-dark-class.css';
- @import '@rdlabo/ionic-theme-ios27/dist/css/md-remove-ios-class-effect.css';
+ @import '@rdlabo/ionic-theme-ios27/styles/class.css';
```

## 4. 更新现有的布局处理逻辑

如果存在一个旧的设备布局回调，只需使用此差异来修改其导入和解析器映射。所示的监听器是现有上下文。否则，跳过此步骤。最后，一个现有的订阅会应用解析器结果。

如果应用程序将 getBarPlacement 直接映射到边缘和内嵌元素，请在其现有的 layoutChange 处理程序中替换该映射。该解析器还提供了 toolbarTop。不要添加另一个订阅，也不要更改由 OS 生成的外观预设，也不要手动调整共享的 iOS 预设的导航动画。保持应用程序外壳的普通 Native UI 启动功能不变。

如果应用程序没有设备布局集成，可以跳过此步骤。

<!-- prettier-ignore -->
```diff:src/native-ui.ts
@@
- import { enableNativeUI } from '@rdlabo/capacitor-native-ui';
+ import { enableNativeUI } from '@webview-native-ui/capacitor-plugin';
 import { Foldable } from '@erkamyaman/capacitor-foldable';
+ import { resolveVerticalBarsLayout } from '@webview-native-ui/capacitor-plugin/integration';
 import { setVerticalBarsLayout } from '@rdlabo/ionic-theme-ios27';

 export async function startLegacyUI(): Promise<void> {
   await enableNativeUI();
   const updateLayout = async () => {
-     const placement = await Foldable.getBarPlacement();
-     setVerticalBarsLayout({ edge: placement.edge, inset: placement.inset });
+     setVerticalBarsLayout(await resolveVerticalBarsLayout(Foldable));
   };
   void Foldable.addListener('layoutChange', () => void updateLayout().catch(console.error))
     .then(updateLayout)
```

## 5. 重新构建并验证现有功能

适用的源代码已进行更改。从应用目录构建，并仅运行目标命令，以保留现有的原生功能。仅包含浏览器/主题的应用在Web检查完成后完成。原生应用在重建、同步和重新启动后，实际使用的功能仍然可以正常工作时完成；可选的Rails或扩展不再是新的必备条件。

对于仅包含浏览器/主题的应用程序，请运行Web构建，并检查所选主题的外观、明暗模式以及导航功能。这样即可完成迁移过程；如果上述功能不存在，则无需执行Native UI和布局相关的步骤。无需使用原生项目或导轨设备。

对于具有原生功能的应用程序，请构建Web资源，并仅运行每个现有目标的命令。检查应用程序实际使用的原生功能、相同的Web处理程序和导航功能，包括取消功能。仅在安装且受支持的情况下测试设备颜色或 Rails；否则，验证可用设备上的回退方案。不需要自定义扩展。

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

对于[使用现有主题的原生界面](/projects/capacitor-native-ui/docs/ionic-vertical-bars)、[不使用Ionic的HTML版本](/projects/capacitor-native-ui/docs/framework-independent)，或[Cordova](/projects/cordova-native-ui/docs/readme)，请使用这些集成方案。在更改应用程序之前，请[选择其他设置方案](/#choose-setup)。
