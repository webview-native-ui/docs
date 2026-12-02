---
title: "Ionic主题iOS27"
sourceRevision: "d9b84b84e1894a274320c2d9901a66b9b662357b8241589e6a82a1bbfadbcc67"
---

将 iOS 27 的 Liquid Glass 样式和动画应用到 Ionic 组件上。

[设置](setup.md) · [浏览器演示](https://ionic-theme-ios27.rdlabo.dev/)

The setup guide uses Ionic 9. On Ionic 8, Angular apps import `provideIonicAngular` 调自 `@ionic/angular/standalone`.

<!-- rdlabo-docs-pick -->

<p>
  <img src="https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/ios27-settings.png" width="32%" alt="iOS 27 theme: Settings in light mode with a Liquid Glass search bar" />
  <img src="https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/ios27-settings-dark.png" width="32%" alt="iOS 27 theme: Settings in dark mode" />
  <img src="https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/c70beb9d1e5b39de696b2b2c47a3d9bc5ffcdfbe/screenshots/ios27-library.png" width="32%" alt="iOS 27 theme: Library with Liquid Glass buttons and tab bar" />
</p>

<!-- /rdlabo-docs-pick -->

<a id="get-started"></a>

## 您想要做什么？

使用 Cordova 时，首先向 Ionic 传递 `ios27ThemeConfig`，然后[配置 Cordova 集成](cordova.md)。

| 目标                                                    | 指南                                                                                                       |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 风格化现有的Ionic应用程序                             | [开始使用](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/setup)                                |
| 选择 iOS 26/27 的样式，并可选使用 MD3          | [自适应主题](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/adaptive-themes)                  |
| 在 Capacitor 应用中添加原生 iOS 控件              | [添加 Native UI](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/add-native-ui)                      |
| 在Ionic中添加侧边栏，同时保留您自己的主题风格   | [Vertical Bars 逐步操作](https://webview-native-ui.com/projects/capacitor-native-ui/docs/ionic-vertical-bars) |
| 可选：使用该主题以及 Native UI 和 Cordova      | [Cordova 配置](cordova.md)                                                                            |
| 单独配置样式、深色模式和动画效果 | [配置](docs/configuration.md)                                                                      |
| 升级现有安装                        | [迁移](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/migration)                              |

## 自定义您的应用程序

可以使用[配置](docs/configuration.md)来设置单独的CSS和动画效果。现有的应用程序可以选择通过[迁移指南](docs/migration.md#optional-simplify-the-setup)来简化设置过程。

- [功能](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/features)：CSS变量、Liquid Glass以及选择性组件导入。
- [特殊标记和类](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/special-markup)：可选组件行为。
- [使用 ion-item-group](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/using-ion-item-group)：内嵌列表标记。
- [动画](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/animation)：标签、分段和搜索效果。
- [ESLint](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/eslint): 捕获不支持的列表结构。
- [Vertical Bars 布局](https://webview-native-ui.com/projects/ionic-theme-ios27/docs/vertical-bars-layout)：间距、从右到左的布局（RTL）、设备放置、姿态以及分割面板。

## 仓库边界

Capacitor插件托管在[webview-native-ui/capacitor-plugin](https://github.com/webview-native-ui/capacitor-plugin)中。该仓库包含了Ionic主题、综合演示、浏览器截图以及模拟器集成测试。演示中通过npm安装`@webview-native-ui/capacitor-plugin`；主题更新不会发布或更改插件版本。

如果您的应用使用了该iOS主题，请单独安装该主题。请参阅[Cordova主题设置](cordova.md)。

要验证未发布的插件存档是否与真实演示一致，请运行：

```sh
npm run test:native-candidate -- /absolute/path/webview-native-ui-capacitor-plugin-VERSION.tgz --e2e
```

这将创建一个孤立的临时检出, 使您的列表和锁定文件保持不变 。 添加 `--shard=1/2` 并并 `--e2e` 要运行一个 Playwright 碎片; 运行每个碎片以覆盖整个套房。 每个碎片保留软件包检查、 单位测试和生产结构。 添加 `--simulator=UDID` for native UI, search, and edge simulator suites. Diagnostics and the temporary demo are retained at the printed path. Plugin-only unit and native library tests live in the plugin repository. Its CI tests each candidate archive against this repository’s main branch.

## 维护

Release the root theme package with `npm run release` from a clean, up-to-date `main`. 该 `ios27-v…` tag workflow publishes only the theme, using `next` for prereleases and `latest` for stable releases.

主题和插件版本是独立的。对于独立的`@rdlabo/ionic-theme-ios27`包，Capacitor Native UI是一个必需的依赖项，因此主题和应用程序共享同一个插件实例。npm 7及以上版本会自动为仅使用主题的应用程序安装该依赖项；其他包管理器则需要手动安装所需的依赖项。使用原生控件的应用程序还必须直接声明该插件，以便Capacitor能够识别。已发布的npm版本不能被覆盖。
