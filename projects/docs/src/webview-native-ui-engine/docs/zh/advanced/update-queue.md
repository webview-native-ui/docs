---
title: "更新串行化与恢复"
sourceRevision: "04fa29373a7332571832d110c95c91ce905742829895c92dfdffcd1c43ac0a4b"
---

# 序列化状态更新并恢复丢失的确认

当渲染器异步读取 DOM 状态并向原生端发送更新时，可以使用 `createNativeUpdateQueue`。队列通过 `requestAnimationFrame` 合并请求：一连串事件只触发一次当前状态读取。如果读取期间又收到请求，队列会等本轮结束后再执行一轮，避免读取重叠。此辅助函数不影响原生注册或其他投影 API。渲染器也可以保留自己的调度器，采用不同的执行频率或恢复策略。

例如，上一次原生更新仍在等待确认时，同一帧内先后发生尺寸变化、选中项更新和 DOM 变更。此时，将一次读取最新状态的操作加入队列即可。如果桥接层丢失确认，请先核对当前状态，再恢复更新。切勿用此队列重试购买、重复点击或重新加载广告。

```ts
import { createNativeUpdateQueue } from '@webview-native-ui/engine';

const updates = createNativeUpdateQueue(window, {
  async update(send) {
    const state = await renderer.readCurrentState();
    const reply = await send(
      () => renderer.sendState(state),
      (reply) => {
        if (reply.revision !== state.revision) throw new Error('Revision mismatch');
      },
    );
    if (reply) renderer.accept(state, reply);
  },
  retry: () => renderer.invalidateLastAcceptedState(),
  failed: (error) => renderer.stopAndRestoreFallback(error),
  reconnect: true,
});

// From existing layout/content notifications:
updates.request();
// After the existing connection check has reconciled native session/revision:
updates.reconnected();
// At renderer teardown:
updates.destroy();
```

`renderer` 代表集成中已有的渲染器代码。每轮更新按顺序调用 `send`，仅用于发送可替换的状态。不要用它发送点击、选择、购买操作或 SDK 请求。如果一次发送失败，队列会跳过本轮剩余的发送操作，并请求新一轮更新以重新读取当前状态，而不会重发旧数据。如果新一轮也失败，设置了 `reconnect: true` 的队列会等待外部连接握手，否则将报告最终失败。收到无效确认时，队列会立即等待状态核对。核对后，若重试仍失败或再次收到无效确认，恢复过程就会终止。完整的一轮更新成功后，可用的恢复次数会重置。队列不会轮询连接或创建订阅。

在传输层设置操作超时。超时不会取消已发出的原生调用；原生渲染器必须拒绝过时的修订版本，连接检查也必须先核对当前状态才能确认恢复。释放队列会丢弃迟到的发送结果并阻止后续更新，但无法撤销已发出的原生操作。使用 `dirty` 丢弃过时的 DOM 测量结果，使用 `running` 将连接状态的核对推迟到本轮更新结束后，使用 `waiting` 检查是否正在等待恢复。渲染器仍负责分配修订版本、决定采用的几何数据以及回退策略。
