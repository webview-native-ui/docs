---
title: "快速入门"
sourceRevision: "9ec34ce9f004854e364e6100960095de3fbc8f2a5bcdb7cf217ec440d3cbc4cc"
---

# Capacitor Native UI

`@webview-native-ui/capacitor-plugin`能够在 iOS 上原生渲染支持的 Web 控件，提供 Android、Dynamic Color 的功能，并允许应用程序添加自定义的 SwiftUI 和 Compose 视图。

对于 Capacitor 8 应用，请继续使用 `@rdlabo/capacitor-native-ui@2`。

在 Capacitor 9 中，npm 的默认设置是以 Engine 对等警告的方式安装插件。需要使用严格对等解析的应用需要 [Engine 对等依赖覆盖](/docs/migration#move-to-the-new-npm-package)。

已经在使用`@rdlabo/capacitor-native-ui`吗？请遵循[包重命名迁移指南](/docs/migration#move-to-the-new-npm-package)。

要完成一个结合 iOS 原生 UI 和 Android Dynamic Color 的完整 Ionic 应用设置，请参考 [WebView Native UI 标准设置](https://webview-native-ui.com/standard-setup)。

## 单独指南

选择您需要的功能对应的指南。

### 1. 使用插件的 Native UI

该插件能够在iOS平台上原生渲染支持的Ionic和HTML控件。您的应用程序可以保留其状态、路由和处理程序。

| 您的应用                             | 指南                                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| 使用标准 iOS 27 主题的 Ionic | [Ionic 配置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/setup)                        |
| 基于现有Web主题的Ionic     | [现有主题设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars) |
| 无Ionic的HTML                   | [HTML 设置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/framework-independent)         |

#### 投影的工作原理

原生UI以原生方式呈现原始的Web控件，同时保留其状态和处理程序。请参阅[支持的控件和投影行为](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui)。

### 2. 使用 Dynamic Color

阅读 Android 的设备调色板，并通过你的主题进行应用。单独使用 [Dynamic Color 指南](https://webview-native-ui.com/projects/capacitor-native-ui/docs/dynamic-colors)来设置外观偏好和颜色映射。

### 3. 打造属于你自己的 Native UI

您可以通过[app-local扩展](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions)来渲染自己的SwiftUI或Android Compose内容。此功能处于实验阶段。

## 需求

原生启动需要 Capacitor 9 以及 iOS 或 Android 项目。Android 扩展需要 API 26 及以上版本以及 Kotlin/Compose。普通原生渲染需要 iOS 26 及以上版本以及 Xcode 26 及以上版本。Ionic 适配器要求使用 `>=8.8.1 <10` 版本的 Ionic，并且在 Ionic 9 上进行了自动的端到端验证；`/core` HTML 适配器不需要使用 Ionic 或主题包。[Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars)和[扩展位置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions#content-and-placement-are-independent)还有额外的设备要求。

对于标准控件，请遵循您的标记设置指南；Ionic和HTML适配器使用不同的导入语句。对于自定义原生内容，请直接参考[扩展指南](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui-extensions)。

## 参考

- [支持的Ionic控件](https://webview-native-ui.com/projects/capacitor-native-ui/docs/native-ui#supported-markup)以及回退行为。
- [配置](https://webview-native-ui.com/projects/capacitor-native-ui/docs/configuration)：默认设置、选定控件、仅Rail模式以及实时更改。
- [明暗外观](https://webview-native-ui.com/projects/capacitor-native-ui/docs/appearance)：继承Web主题，配置自定义HTML，了解共享导轨外观。
- [Vertical Bars](https://webview-native-ui.com/projects/capacitor-native-ui/docs/vertical-bars)：适用性、外观以及运行时API。
- [迁移](https://webview-native-ui.com/projects/capacitor-native-ui/docs/migration)：包名称、导入内容以及原生项目的更新。

## 开发

```sh
npm ci
npm run build
npm test
npm run test:packages
```

共享DOM和渲染器实现保存在本地`packages/native-ui-core`工作区中。该仓库负责Capacitor的注册以及主机适配器。`android/src/main/java/shared-core`是由`npm run sync:core`从本地Core源代码中生成的；请编辑Core代码，而不是这个副本。SwiftPM和CocoaPods会直接从`packages/native-ui-core/ios/Sources`编译共享的Swift源代码。基于Git的SwiftPM消费者不需要Node.js。现有的原生模块和Kotlin符号名称在应用本地扩展中得到了保留。

仓库的根目录仍然是 npm 插件目录：`src`、`ios`、`android` 以及 `package.json` 文件并存。其 TypeScript 单元测试位于 `tests` 目录下；Swift 和 Android 测试则与插件一起存放。`examples/native-ui-html` 示例展示了在不使用 Ionic 主题的情况下如何使用这些组件。

构建过程遵循 Capacitor 插件的布局：`src/index.ts` 通过 TypeScript 编译为 `dist/esm`，而 Rollup 会生成浏览器捆绑文件（`dist/plugin.js`）和 CommonJS 捆绑文件（`dist/plugin.cjs`）。`.cjs` 扩展名是必需的，因为此包使用了 `type: module` 类型。公共的 ESM 子路径在 `dist/esm` 中共享相同的模块。运行 `npm run watch` 以重新构建 TypeScript 的更改，或者运行 `npm run verify:web` 进行 Web 检查。

## 使用 Ionic 主题进行测试

完整的Ionic演示、截图测试、主题过渡测试以及模拟器集成配置都保存在[ionic-theme-ios27](https://github.com/webview-native-ui/ionic-theme-ios27)中。这些配置通过npm依赖方式安装此插件。请勿在此处重复演示内容。

要测试未发布的更改，请构建并打包此仓库：

```sh
npm run build
npm pack --ignore-scripts --pack-destination /tmp
```

在迁移后的主题 checkout 中，运行 `npm run test:native-candidate -- /tmp/webview-native-ui-capacitor-plugin-VERSION.tgz --e2e`。该命令会创建一个隔离的副本，安装主题和演示版本的归档文件，然后运行包检查、集成单元测试、生产构建以及浏览器测试。添加 `--simulator=UDID` 以运行现有的模拟器套件。原始 checkout 及其锁文件会被保留；临时副本仍可用于诊断。

## 版本发布

该插件与主题是独立版本。在获得发布权限后，请从最新的主版本运行 `npm run release`。`vVERSION` 标签工作流程仅用于发布该插件（预发布版本使用 `next`，稳定版本使用 `latest`）。

在npm清单、`Package.swift`、podspec以及Android Gradle依赖项中，将Pin Engine设置为完全相同的版本，并一起更新锁定文件。不稳定的npm版本可能会导致比原生依赖项更新的Pin Engine，从而影响安装。

在首次发布之前，配置 npm 信任的发布者，使 `@webview-native-ui/capacitor-plugin` 使用 GitHub 仓库 `webview-native-ui/capacitor-plugin`、工作流程 `release.yml` 以及环境 `npm`。根据需要配置该 GitHub 环境的审核策略。已发布的版本无法重新发布；因此，首次从此仓库发布时，请选择一个新的版本。

此仓库是从 `webview-native-ui/ionic-theme-ios27` 的提交 `1831bde5` 中提取的。更早的历史数据仍保留在该仓库中。

## 开发共享核心

Core 位于此仓库的 `packages/native-ui-core` 目录下。从仓库根目录运行 `npm ci`、`npm run build` 和 `npm test`；无需单独下载或获取 Core 的发布版本。构建过程中会将 Core 的 JavaScript 代码和声明嵌入到插件存档中。Core 是一个私有工作区，并非作为独立的 npm 依赖项发布。

在 `packages/native-ui-core` 中共享了 TypeScript、Swift 和 Kotlin 代码。`npm run sync:core` 会重新生成 Android 代码；`npm run check:core` 会检测代码是否发生变化。共享的渲染器/DOM 测试与 Capacitor 适配器测试一起通过根测试命令进行运行。原生核心测试则保留在其对应的 `ios` 和 `android` 目录中。

Capacitor迁移操作从此仓库的根目录开始执行。`package.json`、`Package.swift`、podspec以及`android/`则保持它们原有的标准位置。在SDK迁移之后，需要对原生构建结果进行验证；不过，保持当前的布局并不能保证与未来迁移工具之间的兼容性。

### Swift 包消费者

在 Xcode 中添加 `https://github.com/webview-native-ui/capacitor-plugin.git`，并选择 `NativeUICore` 产品，以在不链接 Capacitor 适配器的情况下使用 `import NativeUICore`。这两个产品共享仓库发布标签；SwiftPM 在解析包依赖时仍然可以获取 Capacitor。

Capacitor应用程序使用`WebviewNativeUiCapacitorPlugin`产品和`import NativeUIPlugin`。该模块重新实现了Core功能，因此现有的`NativeUI.register`调用仍然会使用与适配器相同的注册状态。根清单同时包含这两个目标；没有单独的嵌套Swift包。

CocoaPods会将适配器代码和共享源编译到`WebviewNativeUiCapacitorPlugin` Pod中。这一变更并未发布独立的Core Pod，也未实现Cordova适配器。
