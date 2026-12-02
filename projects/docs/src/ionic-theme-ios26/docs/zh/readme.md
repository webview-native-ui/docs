---
title: "快速入门"
sourceRevision: "fe28a70dd3e5a307f1c8f967dd9abf34ad160f8ca54335f6c4913e5ef295d72c"
---

# Ionic主题iOS26

将 iOS 26 的样式和 Liquid Glass 的交互效果应用到 Ionic 组件上。

[设置主题](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/setup) · [尝试浏览器演示](https://ionic-theme-ios26.rdlabo.dev/)

The setup guide shows Ionic 9. On Ionic 8 (8.8.1 or later), Angular apps import `provideIonicAngular` 调自 `@ionic/angular/standalone`.

<!-- rdlabo-docs-pick -->

![以iOS 26为主题的Ionic屏幕，包含Liquid Glass标签栏、列表和控件](https://raw.githubusercontent.com/webview-native-ui/ionic-theme-ios27/ios26-v9.5.0/screenshots/ios26.png)

<!-- /rdlabo-docs-pick -->

## 安装

```sh
npm install @rdlabo/ionic-theme-ios26
```

请按照[设置指南](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/setup)来加载样式表，并在您的框架中启用主题动画。

## 文档

- [配置](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/configuration) — 单独的样式表与动画选项。
- [使用 ion-item-group](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/using-ion-item-group) — 用于内嵌列表的必需标记。
- [特殊标记和类](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/special-markup) — 由主题使用的可选标记和实用类。
- [ESLint](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/eslint) — 使用 ESLint 规则检查列表结构。
- [功能](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/features) — CSS变量、Liquid Glass、选择性导入以及深色模式。
- [实验性动画](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/experimental-animation) — 标签页栏和可搜索效果。
- [iOS 18](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/ios-18) — 该主题仅在 iOS 26 上加载。
- [迁移](https://webview-native-ui.com/projects/ionic-theme-ios26/docs/migration) — 可选的封装采用和特定版本的升级步骤。

<!-- rdlabo-docs-omit -->

**完整文档：** [https://webview-native-ui.com/projects/ionic-theme-ios26](https://webview-native-ui.com/projects/ionic-theme-ios26)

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

- [Ionic 9 演示](https://ionic-theme-ios26.rdlabo.dev) — 标准版
- [Ionic 8演示](https://ionic8-theme-ios26.rdlabo.dev) — 兼容性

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

# Update baseline screenshots (when intentionally changing UI)
npm run test:e2e:update
```

### 预发布频道

An open, non-draft pull request can be published to the npm `beta` dist-tag after its `Lint`, `E2E Screenshot Tests Pull Request`,和 `Package Candidate` workflows pass. A repository owner or maintainer must add a comment whose entire body is:

```text
/beta
```

该请求仅授权对添加评论时存在的拉取请求头分支 SHA 以及基础分支的访问权限。在发布之前，系统会重新验证所有者或维护者的权限，确保头分支 SHA 以及基础分支的状态是有效的。任何新的提交或重新目标化操作都会使该请求失效；新的状态必须通过 CI 的验证，并且需要获得新的所有者或维护者 `/beta` 的确认。分叉拉取请求是被支持的。如果拉取请求改变了发布限制的工作流，那么这些拉取请求在那些工作流更改生效并进入目标分支之前，无法被发布到测试版。

Beta版本使用`<base>-beta.pr<PR number>.sha<12-character SHA>`。该拉取请求会收到一条包含不可变版本以及确切的`npm install`命令的评论。

当拉拉请求合并为 `main` 或者 `ios26`, it is automatically published to the npm `beta` 仅在 `Lint`, `E2E Screenshot Tests`,和 `Package Candidate` all succeed for that exact merge commit. Direct pushes do not publish a candidate. Merge candidates use `<base>-beta.pr<PR number>.sha<12-character SHA>` 合并的拉动请求会收到准确的安装命令 。

候选代码是在只读工作流程中构建的，无需通过 npm 发布凭据。特权发布工作流程不会检出或执行拉取请求中的代码；它会重新验证源工作流程和包身份，然后仅发布具有禁用生命周期脚本的不可变打包工件。install-command 注释是一种独立的尽力通知，无法使成功的 npm 发布无效。

只有 `npm run release` 可以创建发布标签。稳定的 `ios26-vX.Y.Z` 标签（主要、次要或补丁版本）会发布到 npm `latest`；修订版/预发布标签则发布到 `next`。无论是 `beta` 还是 `next` 发布都不会改变 npm `latest` 的发行标签。

<!-- /rdlabo-docs-omit -->

<!-- rdlabo-docs-omit -->

## 维护者

- [rdlabo](https://rdlabo.dev/)

<!-- /rdlabo-docs-omit -->
