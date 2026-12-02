---
title: "端到端截图测试"
sourceRevision: "36c551fdceca8117e6a2c28a49f3b0e573a461d91a526be517018f0727c235a1"
---

# 端到端截图测试

此维护者指南解释了如何运行 Playwright 的视觉回归测试套件，用于 iOS26 演示。该套件涵盖了 `demo/e2e/screenshot.spec.ts` 中声明的每个条目，并适用于亮色模式和暗色模式。叠加变体是从 `demo/src/app/overlay-types.ts` 中的共享数组生成的。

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
npm run test:e2e:update   # Regenerate intentional baseline changes
```

要重现 CI 使用的 Linux 环境，请运行 `demo/` 目录下的 Docker 版本。

```bash
npm run test:e2e:docker
npm run test:e2e:docker:update
```

Docker命令使用了存储在`demo/package.json`中的Playwright镜像。

## 审查故障

截图不匹配可能是回归问题，也可能是有意为之的视觉调整。在更新基准之前：

1. 在 `demo/test-results/` 目录下，查看实际图像、预期图像和差异图像。
2. 在亮色模式和暗色模式下都检查受影响的路线。
3. 确认组件变更是出于故意为之。
4. 使用 `npm run test:e2e:update` 重新生成基准版本，或在匹配 CI 渲染时使用 Docker 版本。

HTML 报告被写入到 `demo/playwright-report/` 文件夹中，可以使用以下方式打开：

```bash
npx playwright show-report
```

## 添加覆盖率

在添加演示路由或覆盖变体时，请更新 `demo/e2e/screenshot.spec.ts` 文件，并重新生成相关的基线。在审核视觉差异后，才提交基线更改。

针对 `main` 或 `ios26` 的拉取请求会运行 `.github/workflows/e2e-pull_request.yml` 中的端到端工作流程；而推送到任一分支的提交则会运行 `.github/workflows/e2e-main.yml`。GitHub 会根据目标分支生成拉取请求合并引用，因此 `ios26` 的拉取请求会以 iOS 26 的快照为起点。由拉取请求有意提交的快照更改将作为合并结果的一部分进行测试。`/update-screenshots` 命令会从拉取请求的目标分支加载更新程序，并将重新生成的屏幕截图提交到拉取请求分支。
