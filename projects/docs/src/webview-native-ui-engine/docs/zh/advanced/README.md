---
title: "选择高级 API"
sourceRevision: "a9d93a094557880d1c338b5495ad9cf3782e319b2f2aa728b87258d609391804"
---

# 高级 API

基础注册已经包含了测量、捕获以及传输确认功能。
请勿为同一主机添加第二个投影管理器。请使用以下 APIs。
当您的渲染器已经拥有相应的作品，并且需要对其进行协调时：

| 需要                                                                       | API / 指南                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 在不透明的 Android 视图返回之前，应用延迟的本地放置 | `beforeNativeReveal`、`updatePlacement`、`isProjecting` 和 `bindProjectionPlacement`；详见 [Android放置转移](android-placement.md#final-placement-when-returning-from-an-opaque-image-android). 这两种回调默认情况下都不会进行自定义放置操作。 |
| 管理包含多个原生控件的独立页面或模态窗口     | `createWebProjectionSurface` / `createWebProjectionSurfaces`；详见相关文档 [渲染器指南](renderer.md).                                                                                                                                                          |
| 在一次原生事务中协调多个备用容器           | `createWebProjectionBatch`；参见 [批量转移](web-projection.md#multiple-fallbacks-in-one-native-transaction).                                                                                                                                              |
| 适配现有的所有权模型，以便辅助工具能够表达其功能        | `createWebProjectionScope` / `createWebProjection`；详见 [低级投影](web-projection.md).                                                                                                                                                            |
| 序列化可替换的状态更新，并恢复丢失的确认信息     | `createNativeUpdateQueue`；详见 [更新调度与恢复](update-queue.md).                                                                                                                                                                             |
| 实现自定义渲染器的原生桥接                          | Snapshot-manager的`handle`方法；详见 [原生切换](native-handoff.md).                                                                                                                                                                                   |
| 在 SDK 界面上拖动以滚动订阅源                          | `NativeUIScrollHosting`；参见 [原生滚动托管](native-scroll-hosting.md).                                                                                                                                                                               |

这些是集成选项，而不是完成常规操作的额外步骤。
`NativeUIProjection` 设置。保留业务操作、SDK 交互和应用程序
消费插件中的通知。

[文档概述](../README.md)
