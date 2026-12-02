---
title: "不使用 Ionic 的 Native UI"
sourceRevision: "3a1679e92af07ed14c86fa0f81437b411a992a45813a46c59c6543f142de928a"
---

# 不使用 Ionic 的 Native UI

无需使用Ionic或主题CSS，即可在现有的Web应用中添加原生按钮。标签、状态和点击处理程序可以保留在普通的HTML元素上。标准按钮不需要自定义的Swift注册。

在 iOS 项目中使用 Capacitor 9 应用，需要安装 Xcode 26 及以上版本，并选择运行在 iOS 26 及以上版本的设备或模拟器上。浏览器和 Android 设备仍支持 Web 控件。对于自定义的 Android 原生内容，请使用 [Kotlin/Compose 扩展](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#2b-register-compose-content-on-android)。

首先了解[投影的工作原理](https://webview-native-ui.com/projects/capacitor-native-ui/docs/readme#how-projection-works)：HTML元素作为源，而原生控件或Web代理则负责其呈现。

**Vertical Bars 是标准设置的一部分。**请遵循[Vertical Bars 的设备放置设置](#device-placement-for-vertical-bars)，同时执行以下第1至4步。无需固定放置偏好，可以直接使用第3步中的运行时配置。对于希望保留在网页上的按钮，请移除显性的标记。您不需要使用Ionic、`@rdlabo/ionic-theme-ios27`或`vertical-bars.css`。

对于使用 `ion-tabs`、`ion-toolbar` 或其他具有自定义主题的 Ionic 组件的应用程序中的 Vertical Bars，请使用 [Ionic Vertical Bars 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars#try-it-in-your-existing-ionic-app)。框架（Angular、React 或 Vue）本身并不决定使用哪种适配器。

## 1. 安装插件

[Capacitor Foldable](https://github.com/erkamyaman/capacitor-foldable)是我们用于设备状态的标准集成方案。其布局和姿态API允许您的应用程序控制布局的适配方式；安装完成后，需要配置其初始值和变化事件。

保留现有的 Capacitor 安装，并将 Native UI 和 Foldable 一起添加进来：

```sh
npm install @webview-native-ui/capacitor-plugin@next @erkamyaman/capacitor-foldable@9
```

`/core` 条目需要 `@capacitor/core` 依赖，但不需要 Ionic 依赖。如果当前这是一个仅限在浏览器中运行的应用程序，请在运行原生控件之前配置其 Capacitor 9 iOS 项目。

## 2. 管理源代码

```html
<main id="app">
  <button type="button" data-native-ui="button" data-native-ui-placement="element">Add</button>
  <button type="button" data-native-ui="back-button" data-native-ui-placement="rail">Back</button>
</main>
<aside id="rail" aria-label="Navigation"></aside>
```

| 属性                  | 值               | 效果                                                                                                             |
| -------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `data-native-ui`           | `button`            | 绘制一个标准操作按钮。                                                                                  |
| `data-native-ui`           | `back-button`       | 项目包含一个标准的返回按钮。源代码的点击处理程序负责导航操作；插件不会调用`history.back()`。 |
| `data-native-ui`           | `button-submit`     | 为按钮添加醒目的玻璃强调效果；其色调源自被解析出的前景颜色。           |
| `data-native-ui`           | `disabled`          | 将元素及其子树从投影中排除。                                                               |
| `data-native-ui-placement` | `element` (默认) | 使用源元素的矩形。                                                                                |
| `data-native-ui-placement` | `rail`              | 请求使用 Vertical Bars；当原生 Rail 展示不可用时，可以使用可选的 Web Rail 主机。                |

将 `button` 和 `back-button` 应用于 `<button>`、明确标记为 `ion-button` 的元素，或者具有 `role="button"` 且支持点击行为的元素。未标记的 HTML 永远不会被推断为控件。`data-native-ui-placement` 用于选择声明来源的放置方式；它不会将未标记的 HTML 元素设置为投影形式。

保留控件的数据及其行为特性，使其保持原样。

| 源属性      | 投影行为                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------ |
| 可访问性名称      | 从`aria-labelledby`开始解决，然后是`aria-label`，最后是文本。                             |
| 美术作品              | 使用支持的静态 SVG 格式。                                                                 |
| 禁用状态       | 尊重原生`disabled`属性、禁用的字段集，以及`aria-disabled="true"`属性。               |
| 可见性和范围 | 隐藏的、被移除的、被排除的或超出范围的来源已不再使用；过时的操作将被拒绝。 |
| 应用程序处理程序 | 保持原始元素不变。                                                            |

原生和Web代理操作会点击原始元素。因此，普通的`<button type="submit">`会保持其原始形式和行为。对于必须不提交的操作，应使用`type="button"`。原生桥接不会保留用于APIs操作的浏览器用户激活权限，例如弹出窗口的打开。

## 3. 在挂载控制设备后开始

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin/core';

const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#app')!,
});
```

在源根存在后调用一次。该插件不会添加页面填充或安全区域规则；请保留应用程序的CSS。对于Angular、React或Vue，请使用[应用程序启动和设备布局](device-layout.md)，并导入`/core`以及您自己的布局回调。对于动画导航，请使用[suspension through completion and cancellation](native-ui.md#custom-overlay-suspension)。

### Vertical Bars的设备放置方式

Foldable已经包含在第一步的标准安装中。请按照以下方式将其连接到您的应用程序布局中。

使用步骤3中的运行时 **无需`verticalBars.placement`**。原生UI将遵循设备报告的边缘；固定的`edge: 'trailing'`会限制其灵活性，并可能导致设备的前缘无法正常工作。

遵循[Foldable集成](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars#with-application-owned-css-or-without-ionic)：

1. 使用 Foldable 9.x。应用启动时，在首次读取布局**之前**订阅 `layoutChange`，并使用 `@webview-native-ui/capacitor-plugin/integration` 提供的 `resolveVerticalBarsLayout(Foldable)` 解析每次收到的布局。
2. 应用解析器的`edge`和`inset` **以及 `toolbarTop`** 通过应用程序现有的布局状态和CSS来实现。保留报告中的逻辑侧的内嵌，并将工具栏定位到报告中的原点。对于未定义的字段，保留你自己的默认值；不要自行设定设备尺寸。显示变化可能会改变`toolbarTop`的值，而不会改变边缘或内嵌，这就是为什么标准连接使用`layoutChange`的原因。
3. 在不存在或无法使用的边缘上，恢复正常的间距，并调用 `shell.disableVerticalControlArea()`；当边缘恢复时，调用 `shell.enableVerticalControlArea()`。使用应用程序的布局更新来序列化这些更改。

该解析器仅提供值；它既不订阅、也不写入 CSS，也不启动 Native UI。您的应用程序负责网页布局；而 Native UI则负责控制投影功能。无需使用主题辅助工具或主题样式表，且单个页面业务处理程序中也不包含任何设备策略。

保留步骤2中的显式源标记；它们用于声明控件及其所需的放置位置。若只想使用Back控件，请从“Add”中移除`data-native-ui="button"`。`controls`声明不会禁用显式声明。如果没有Web导轨宿主，不可用的原生导轨控件将保持在其原始的Web位置。此主题包不是必需的。

## 4. 在iOS上构建和运行

对于 CocoaPods 项目，请先完成 [本地项目设置](configuration.md#native-project-setup)。SwiftPM 会自动解析 Engine。

构建你的Web应用，运行`npx cap sync ios`，然后从Xcode中启动iOS项目。通过第三步的配置，Add会在其源位置渲染，并调用其原始的点击处理程序。当可用时，Back会请求设备报告的原生轨道数据；第三步中的设备连接会保持Web间距的同步。在浏览器中，同一个按钮仍然是一个普通的Web按钮。未标记的HTML保持不变。

如果某个按钮在支持的iOS设备上仍然可以在网页上看到，请检查该按钮是否在配置的根目录中可见，名称是否可访问，并且直接依赖的插件是否已同步，iOS应用程序是否已重新构建。

在同时使用Ionic的应用中，将`ionic: { auto: false }`设置为仅对显式来源和已注册的扩展进行项目化处理。请参阅[选择性Ionic项目化](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration#select-controls-explicitly-in-a-customized-ionic-app)。

### 自定义覆盖层

在呈现一个使背景非交互式的自定义模态窗口之前，调用`await shell.suspend({ covered: true })`并在关闭后恢复返回的租约。准备好的原生图片可以保持背景外观，而不会在您的HTML上施加原生尺寸。Rail图片被锚定到`webHost`中的代理图片上，因此滚动原始源图片不会移动它们。即使您的源图片和代理图片的CSS尺寸不同，它们的图片宽度和高度仍然来自原生图片。当控件在Web上必须保持交互性时，无需选项即可调用`shell.suspend()`。有关生命周期和回退行为，请参阅[自定义覆盖层暂停](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#custom-overlay-suspension)。

### 匹配HTML主题

对于自定义HTML主题，请在选择Web调色的同一CSS中声明`color-scheme: light`或`color-scheme: dark`。仅背景颜色并不能实现原生外观。有关手动切换示例、Ionic/主题变量存在时的优先级以及共享栏行为的详细信息，请参阅[明暗外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance)。

### 替代源根的应用

只有当您的应用程序卸载或替换了这个根目录时，才保留Foldable 的监听器句柄，并在调用`await shell.destroy()`之前将其移除。在替换运行时环境时，请参阅[运行时配置](configuration.md#common-configurations)。

## 可选的浏览器轨道预览

对于仅限浏览器使用的布局预览，请暂时使用此固定的Web栏，而不是步骤3中的启动调用和设备订阅。不要将固定的布局复制到标准设备设置中。在源根和主机挂载后调用一次，并在其所有者被释放时调用`await shell.destroy()`。

```ts
import { enableNativeUI } from '@webview-native-ui/capacitor-plugin/core';

const shell = await enableNativeUI({
  root: document.querySelector<HTMLElement>('#app')!,
  verticalBars: {
    placement: {
      edge: 'trailing',
      webHost: document.querySelector<HTMLElement>('#rail')!,
    },
  },
});
```

插件根据设备报告判断原生侧栏是否可用，并根据文档的阅读方向解析起始侧和结束侧。首选位置无法强制启用设备不支持的系统侧栏。如果原生投影被拒绝，将恢复 Web 显示。若指定了 `webHost`，标记为侧栏控件的 HTML 元素在原生投影不可用时会通过 Web 代理显示；否则，原始元素保持可见。由应用负责宿主的样式、位置及内容间距。宿主必须位于源根元素之外。

显式标记决定了元素的放置位置：“Back”将回到预览栏，而“Add”则保持在其原始位置。禁用栏的投影功能可以恢复栏的原始控制效果，并移除网络代理，而不会破坏常规的本地投影功能。在为设备构建之前，请先恢复第3步中的运行时设置以及Foldable订阅。

目前，HTML适配器支持按钮和返回按钮。任意的HTML标签、搜索栏以及FAB结构并未被翻译。Ionic适配器继续支持现有的控件。自定义元素扩展与相同的根元素范围协同工作；现有的`tab-accessory`扩展仍然需要有一个Ionic标签栏所有者来使用。

## 示例

[简单的 HTML 示例](https://github.com/webview-native-ui/capacitor-plugin/tree/v9.0.0-0/examples/native-ui-html)展示了添加无路由器首页/详情/返回导航功能，以及可选的 Web 栏投影和清理效果。该示例不使用 Ionic 或主题 CSS。
