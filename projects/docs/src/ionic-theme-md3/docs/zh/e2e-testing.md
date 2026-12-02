---
title: "端到端截图测试"
sourceRevision: "3243fd490f863debf57d5e7974d310cfc70a9511efa4dc5b47186e978362703b"
---

# 端到端截图测试

此维护者指南解释了如何运行 Playwright 的视觉回归测试套件，用于 Material Design 3 演示。该测试套件涵盖了 `demo/e2e/screenshot.spec.ts` 中声明的每个入口，包括浅色模式和深色模式。叠加变体是从 `demo/src/app/overlay-types.ts` 中的共享数组生成的。

## 运行测试套件

首先安装演示依赖项：

```bash
cd demo
npm install
```

然后选择与任务相匹配的命令：

```bash
npm run test:e2e          # Run the suite
npm run test:e2e:ui       # Open Playwright UI mode
npm run test:e2e:debug    # Run with the Playwright debugger
# For accepted PR baseline changes, comment /update-screenshots on the PR.
```

要重现 CI 使用的 Linux 环境，请运行 `demo/` 目录下的 Docker 版本。

```bash
npm run test:e2e:docker
```

Docker命令使用了存储在`demo/package.json`中的Playwright镜像。

## 审查故障

截图不匹配可能是回归问题，也可能是有意为之的视觉调整。在更新基准之前：

1. 在 `demo/test-results/` 目录下，查看实际图像、预期图像和差异图像。
2. 在亮色模式和暗色模式下都检查受影响的路线。
3. 确认组件变更是出于故意为之。
4. 在 PR 上请求 `/update-screenshots`，并查看由 CI 生成的提交信息。
   本地 `test:e2e:update` / `test:e2e:docker:update` 运行可以用于调查
   在一次性结账环境中；不要将这些本地图像作为 PR 的基线进行保存。

HTML 报告被写入到 `demo/playwright-report/` 文件夹中，可以使用以下方式打开：

```bash
npx playwright show-report
```

## 添加覆盖率

在添加演示路由或覆盖变体时，请更新 `demo/e2e/screenshot.spec.ts` 文件，并重新生成相关的基线。使用 CI 更新流程，并查看其提交的视觉差异。

拉取请求通过`.github/workflows/e2e-pull_request.yml`执行端到端工作流程；推送到`main`则通过`.github/workflows/e2e-main.yml`执行。

## 更新 PR 基线

如果希望有意为之的PR外观变化，请在相应的PR上发布 `/update-screenshots` 命令。
工作流程会检查协作者的权限，并在固定位置生成图片。
使用 Playwright 创建容器，并将它们提交到 PR 分支。在提交之前先获取该提交。
继续工作。以明暗模式检查已更改的图像，并留意异常情况。
偏离了基准。本地截图是调查中的证据，而非……
此工作流程的替代基准。

## 文档预览

演示文档页面是从 `docs/special-markup.md` 生成的。编辑完成后，
运行 `npm --prefix demo run docs:generate`，提交生成的内容，并进行检查。
在运行演示中，`/main/docs` 被使用。`prestart` 和 `prebuild` 也会重新生成它。
请参考链接中的用户指南以了解设置说明，并在源代码中查看预览标记。
使用 Markdown 格式；请勿手动编辑 `docs-content.generated.ts` 文件。
