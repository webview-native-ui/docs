---
title: "页面和模态视图"
sourceRevision: "b410017ab9773a01d2552e663b0f20ffb8d0a52667fe1eff2253dc11d2de8b8d"
---

# 高级：在现有的渲染器中处理坐标页面和模态窗口

这里的**渲染器**指的是您的插件中用于创建原生视图的部分。
更新了布局和外观。当它管理多个原生应用时，请使用本指南。
可以控制更新批次，并知道哪些页面或模态框负责这些更新。
引擎负责图像准备、范围复用以及交接清理工作，因此
每个覆盖层不需要分别实现相关功能。

对于单个原生视图，请使用[Capacitor](../getting-started/capacitor.md)或
请使用[Cordova](../getting-started/cordova.md)进行注册。关于共享模型和限制条件，请参考相关文档。
阅读[概念](../concepts.md)。以下API适用于现有的渲染器，而非
这些插件指南还需要额外的步骤。请参阅[原生初始化](../getting-started/initialization.md)。
用于基本 API 及其在选择此路径之前的可选设置。

## 根据它们共有的生命周期对控件进行分组

一个**表面**组需要一起进行移交，例如按钮。
一个页面或模态窗口。它不一定是一个原生视图或图片。
`createWebProjectionSurface` 管理他们准备好的图像和备用范围；
`createWebProjectionSurfaces` 管理多个此类表面的生命周期。

单独分组很重要，因为仅覆盖背景页面并不足够。
覆盖前景模态框的控制选项。共享一个生命周期会使这些选项变得
独立的展示决策之间存在相互干扰。

例如，一个渲染工具栏按钮和标签栏可以使用独立的组件。
背景页面的界面以及每个模态窗口的界面：

| Surface         | 原生内容              | 当网络图片有用时                                                 |
| --------------- | --------------------------- | -------------------------------------------------------------------------- |
| 背景页面 | 工具栏按钮和标签栏 | 网页模态框或弹出窗口必须覆盖页面的控制项。                     |
| 模态窗口           | 关闭和确认按钮   | 在拖动过程中，模态框会移动，或者另一个网页覆盖层会覆盖其控件。 |

当模态窗口打开时，背景表面可以切换到其准备好的图片。
模态框自身的控件在适当情况下仍保持原生形式。关闭模态框会触发此操作。
将背景控件恢复到其当前位置；它们的图像是
在接受的原生更新后已移除。独立的表面防止脱离。
模态框中的图片，或是关于新暴露页面的后期回复。

## 连接现有的渲染器

将每个阶段与渲染器中的相应事件关联起来。这些代码片段
显示不同的生命周期点，而不是在初始化时一起执行的调用。
渲染器提供了 `transport`、源文件 IDs 以及帧数据、已接受的修订内容等。
现有的更新调度器。在这个例子中，`ownerOf(element)`是
渲染器对拥有该控件的页面或模态窗口的现有查找记录。

### 当所有者可用时创建表面

将原生控制源映射到现有的备用容器。该集合会重用
同一所有者反复更新的表面。所有者传递给`ensure`函数。
这是一个生命周期键，而非源过滤器：`surfaces.consider`负责广播批量操作。
每个界面都使用 `eligible` 来仅选择其自身的控件；
两个界面不得管理相同的回退容器。

```ts
import { createWebProjectionSurface, createWebProjectionSurfaces, type WebProjectionSurface } from '@webview-native-ui/engine';

const surfaces = createWebProjectionSurfaces<HTMLElement, WebProjectionSurface>();
const projection = await surfaces.ensure(page, () =>
  createWebProjectionSurface(transport, {
    namespace: 'my-renderer',
    target: (source) => source.element,
    eligible: (source) => ownerOf(source.element) === page,
    wake: scheduleUpdate,
    blocked: () => transitionIsActive,
  }),
);
```

### 在常规更新期间做好准备，在展示边界处进行交接。

已接受的原生更新为后续操作提供了外观准备。开始交接。
使用准备好的图片；结束请求需要恢复，而不是立即处理
将其移除。虽然表面拥有该图像，但将其 `owners` 排除在普通范围之外。
原生渲染，因此实时控件不会出现在覆盖的网页层之上。
在恢复过程中，使用`visibleOwners`来指定返回图像的归属权。请移除该图像。
只有在正常的原生更新被确认之后。

```ts
// After accepting an ordinary native update:
surfaces.consider(acceptedRevision, sources);

// When the framework reports coverage or motion for this owner:
projection?.begin();

// When that coverage or motion ends:
projection?.end();
// Send the renderer's normal native update, then on its acknowledgement:
surfaces.updated(token, restoredIDs, acceptedRevision);
```

### 移除页面或渲染器

删除所有者可以防止后期创建或恢复其控制权。
当渲染器本身被释放时，销毁收藏夹。

```ts
await surfaces.delete(page); // Page retirement.
// At renderer teardown:
await surfaces.destroy();
```

## 放置与共享监控

渲染器提供原生 IDs 和帧，包括源所有权、放置策略等。
已接受的更新确认。框架生命周期事件仍不在范围内。
引擎不会从任意的DOM变化中推断出模态语义。

对于由渲染器拥有的备用代理，`canRelocate(target)` 明确允许进行重新定位
`begin(layer)`用于将这些主机放置到提供的叠加层中。引擎会恢复
在恢复、失败或处置后，它们的父级和兄弟级顺序。应用程序
默认情况下，DOM不会重新定位，因此应用程序需要重新定位代理才能生效。
优先恢复其原始位置。

集合在外观、大小调整、方向以及文档可见性方面具有一致性
在其各个表面上监听，并忽略由 Engine 拥有的图像事件。渲染器可以
使用 `ignoreTarget` 排除他们自己的代理事件。`followMotion(moving, target)`
使用渲染器现有的移动元素地图，仅在图像发生重新基准化时进行操作
自己的主机会自动播放动画；祖先的变换功能已经可以在不进行轮询的情况下移动图片了。
所有监听器和定时帧均已移除。

重复的`ensure`调用会共享待创建的内容或现有的投影。删除，
DOM断开或渲染器被移除会防止后期结果变为活动状态；
引擎会将其销毁。如果创建失败，可以重新尝试。渲染器
信号页面通过其现有的生命周期进行退役，并可以检查`keys()`
以及在其正常的更新过程中调用 `values()`。该集合不会安装
第二种DOM变更观察器或连续轮询循环。

## 验证消费渲染器中的交接情况

在打开覆盖层、关闭、移动模态窗口以及移除所有者时进行操作
恢复。背景和前景必须保留各自的控件；后期
致谢不得恢复已离世的所有者。改变位置而不改变
查看图像是否可重复使用，然后更改内容或尺寸以进行验证。
无效化。同时补充缺失的图片：普通回退方案必须保持不变。
无需延迟覆盖启动即可使用。

引擎负责协调所有权，但只有使用该引擎的应用程序才能进行验证。
其层选择及原生布局。使用原生方式实现。
[native handoff contract](native-handoff.md)，在 iOS 上使用 `NativeUICoveredSnapshots.handle`，在  上使用 `NativeUISnapshots.handle`
Android。允许隐藏符合供应条件的原生边界和完整视图；引擎
验证请求并转换目标坐标。您的渲染器仍然
采用常规的原生布局，并报告已接受的更新确认。

对于不同的所有权需求，请参阅[低级Web投影](web-projection.md)。
更新调度是独立的：可以使用可选的[更新队列](update-queue.md)
仅当符合渲染器的协调策略时。
