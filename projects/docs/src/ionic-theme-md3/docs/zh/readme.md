---
title: "快速入门"
sourceRevision: "5c612bfeb9e9e8383925222ba1bf0660ee882b2b1b10166ba916ed0294079e19"
---

# Ionic主题 Material Design 3

使用与 iOS 主题相同的标记，为 Ionic 组件应用 Material Design 3 风格。

[设置主题](https://webview-native-ui.com/projects/ionic-theme-md3/docs/setup) · [尝试浏览器演示](https://ionic-theme-md3.rdlabo.dev/)

安装指南以 Ionic 9 为例。使用 Ionic 8（8.8.0 或更高版本）的 Angular 应用应从 `@ionic/angular/standalone` 导入 `provideIonicAngular`。

<!-- rdlabo-docs-pick -->

![Ionic MD3主题，在Android 17上使用默认的Ionic调色板](https://raw.githubusercontent.com/webview-native-ui/ionic-theme-md3/v9.3.1/screenshots/md3.png)

<!-- /rdlabo-docs-pick -->

## 安装

使用[安装指南](https://webview-native-ui.com/projects/ionic-theme-md3/docs/setup)来安装该软件包，进行导入。
`@rdlabo/ionic-theme-md3/styles/theme.css`，并将 `md3ThemeConfig` 展开到你的代码中
现有的Ionic初始化器选项。支持Ionic `>=8.8.0 <10` 版本。在较旧的Ionic版本上的应用程序
版本可以使用`@rdlabo/ionic-theme-md3@1.0.2`。

对于现有应用程序，请遵循[可选的设置简化](https://webview-native-ui.com/projects/ionic-theme-md3/docs/migration#optional-simplify-the-setup)。
对于单独的CSS文件和动画设置，请使用[配置文件](https://webview-native-ui.com/projects/ionic-theme-md3/docs/configuration)。

<a id="android-settings-appearance"></a>
<a id="optional%3A-use-the-md3-and-ios-27-themes-together"></a>
<a id="optional-use-the-md3-and-ios-27-themes-together"></a>

## 文档

- [结合 MD3 和 iOS 27](https://webview-native-ui.com/projects/ionic-theme-md3/docs/configuration#use-md3-and-ios-27-together) — 在 Ionic 的不同模式中共享标记。
- [配置](https://webview-native-ui.com/projects/ionic-theme-md3/docs/configuration) — 单独的样式表、动画以及现有的模式选择。
- [Android Dynamic Color](https://webview-native-ui.com/projects/ionic-theme-md3/docs/dynamic-colors) — 可选的Material You设置、明暗外观、生命周期和角色映射。
- [颜色系统](https://webview-native-ui.com/projects/ionic-theme-md3/docs/color-system) — Ionic调色板默认值，可选的Material角色和组件颜色分配。
- [Android 设置外观](https://webview-native-ui.com/projects/ionic-theme-md3/docs/android-settings) — 默认几何尺寸、CSS 字体默认设置以及 Ionic 的自定义设置。
- [使用 ion-item-group](https://webview-native-ui.com/projects/ionic-theme-md3/docs/using-ion-item-group) — 适用于 iOS 27 和 MD3 的共享 inset-list 标记。
- [特殊标记](https://webview-native-ui.com/projects/ionic-theme-md3/docs/special-markup) — 使用 `ion-segment.segment-group` 等可选标记创建相连按钮组。
- [ESLint](https://webview-native-ui.com/projects/ionic-theme-md3/docs/eslint) — 使用 ESLint 规则检查列表结构。
- [迁移](https://webview-native-ui.com/projects/ionic-theme-md3/docs/migration) — 可选的设置简化和特定版本的升级步骤。

## 相关项目

如果您需要更全面的 Material Design 3 实现，您可能还会感兴趣：

- **[md3-for-ionic](https://github.com/danielkleebinder/md3-for-ionic)** 由 danielkleebinder 开发

> **注意：** 该主题是为与Ionic的设计风格以及`@rdlabo/ionic-theme-ios27`完美兼容而专门设计的，并非旨在完全复制MD3格式的设计风格。

<!-- rdlabo-docs-omit -->

**完整文档：** [https://webview-native-ui.com/projects/ionic-theme-md3](https://webview-native-ui.com/projects/ionic-theme-md3)

## 开发与测试

### JavaScript模块构建

在 TypeScript 源代码中保持相对导入，与 Ionic 的源代码保持一致
共享样式样式 `rdlabo-build-theme` CLI from `@rdlabo/ionic-theme-utils` 用途
tsdown 在生成 ESM JavaScript 和类型声明时解决导入问题。
依赖项保持外部状态，源文件不会被重写。

运行 `npm run build && npm run test:esm` 以构建并验证包含 npm 压缩包的版本。
共享的 `rdlabo-check-esm` CLI。可以导入公开的JavaScript入口点。
在 Node.js 中没有 DOM；UI 操作仍然需要浏览器或支持的环境
原生环境。该软件包仅包含ESM版本。

### 演示应用

相同的演示适用于两个支持的Ionic版本：

- [Ionic 9 演示](https://ionic-theme-md3.rdlabo.dev) — 标准版
- [Ionic 8 演示](https://ionic8-theme-md3.rdlabo.dev) — 兼容性

`demo/` 目录包含了两个部署版本都使用的 Angular 应用程序。要本地运行它：

```bash
cd demo
npm install
npm start
```

### 视觉回归测试

我们使用 Playwright 进行视觉回归测试，以确保所有组件的样式保持一致。测试套件会自动捕获所有路由在亮色模式和暗色模式下的屏幕截图。

#### 测试正在进行中

```bash
cd demo

# Run all E2E tests
npm run test:e2e

# Run tests in UI mode (interactive)
npm run test:e2e:ui

# Debug tests
npm run test:e2e:debug

# For a PR, request baseline updates with a /update-screenshots comment.
# Review the CI-generated changes before accepting them.
```

### 预发布频道

An open, non-draft pull request can be published to the npm `beta` dist-tag after its `Lint`, `E2E Screenshot Tests Pull Request`,和 `Package Candidate` workflows pass. A repository owner or maintainer must add a comment whose entire body is:

```text
/beta
```

该请求仅授权在添加评论时存在的拉取请求头部SHA值。在发布之前，工作流程会立即重新验证所有者或维护者的权限以及头部SHA值。任何新的提交都会使请求无效，无论其作者是谁；新的SHA值必须通过CI测试，并收到新的所有者或维护者 `/beta` 评论。支持分叉拉取请求。如果拉取请求改变了锁定发布的流程，那么在这些流程更改在`main`上生效之前，该拉取请求无法被发布为测试版。

Beta版本使用`<base>-beta.pr<PR number>.sha<12-character SHA>`。该拉取请求会收到一条包含不可变版本以及确切的`npm install`命令的评论。

当拉拉请求合并为 `main`, it is automatically published to the npm `beta` 仅在 `Lint`, `E2E Screenshot Tests`,和 `Package Candidate` 全部成功 。 直接推动 `main` 合并候选人使用 `<base>-beta.pr<PR number>.sha<12-character SHA>` 合并的拉动请求会收到准确的安装命令 。

候选代码是在只读工作流程中构建的，无需通过 npm 发布凭据。特权发布工作流程不会检出或执行拉取请求中的代码；它会重新验证源工作流程和包身份，然后仅发布具有禁用生命周期脚本的不可变打包工件。install-command 注释是一种独立的尽力通知，无法使成功的 npm 发布无效。

只有 `npm run release` 可以创建发布标签。稳定的 `vX.Y.Z` 标签（主要、次要或补丁版本）会发布到 npm `latest`；修订版/预发布标签则发布到 `next`。无论是 `beta` 还是 `next` 发布都不会改变 npm `latest` 的发行标签。

<!-- /rdlabo-docs-omit -->

<!-- rdlabo-docs-omit -->

## 维护者

- [rdlabo](https://rdlabo.dev/)

<!-- /rdlabo-docs-omit -->
