---
title: "暂停和恢复自定义浮层"
sourceRevision: "6bc991883033a91a4b656683f020629a717ca2d9bec6de1070bbe4acdef407f6"
---

# 使用自定义网页覆盖层覆盖原生UI界面

使用 `pause()` before presenting a custom modal or `div` over native UI and
在关闭时调用`resume()`。对于Ionic覆盖层，使用自动功能。
[Ionic集成](ionic-overlays.md)，它共享了这种协调，但仅
覆盖覆盖层后面的表面。

## 插件作者：重新导出引擎功能

```ts
export { pause, resume } from '@webview-native-ui/engine';
```

这些功能在启用了 Engine 的插件和包中共享一个暂停次数。
相同的文档。不需要封装或原生插件方法。

## 应用程序开发者：将每个暂停与恢复部分配对。

```ts
import { pause, resume } from 'your-plugin';

pause();
try {
  await showCustomModal();
} finally {
  resume();
}
```

`showCustomModal()`必须在模态窗口关闭时执行。对于事件驱动的模态窗口，
在离职、取消或失败时调用 `resume()`。每个覆盖层使用一对。
即使使用了多个插件，嵌套的覆盖层也需要各自拥有一对对应的插件。

暂停将可见的原生界面替换为准备好的网页图片或原有的界面
网络备用方案。隐藏的表面仍然保持隐藏状态。最终的`resume()`函数会释放这些状态。
请求中保留了每个插件的展示意图和剩余的Ionic特性。
覆盖范围。

该计数器不跟踪调用者或记录单个调用。需要额外的`resume()`方法。
while paused 可以释放另一个覆盖层的请求；只有以零值为参数的`resume()`才能执行。
无效果。每个所有者必须对其请求的每次暂停进行 exactly 一次释放。

这两个函数会立即返回，无需等待原生确认或
绘画。从 `pause()` 返回并不意味着原生 UI 已经移动。
在网页覆盖层后面；在切换完成之前，它可能会保持在前面。
最后的 `resume()` 函数会将原生恢复操作推迟到第二个动画帧。
允许移除覆盖层，以便进行绘画，但不保证合成器能够完成操作。
在移除覆盖层或完成操作后调用
它的 dismiss 动画。新的 `pause()` 会取消正在进行的恢复操作。
拨打 `pause()` 就在封锁前 `window.alert()` 因此,
不保证完成交接。它们不会自动检测自定义覆盖层。
