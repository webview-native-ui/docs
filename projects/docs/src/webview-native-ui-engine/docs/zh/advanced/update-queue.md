---
title: "更新串行化与恢复"
sourceRevision: "04fa29373a7332571832d110c95c91ce905742829895c92dfdffcd1c43ac0a4b"
---

# 序列化状态更新并恢复丢失的确认

当渲染器异步读取DOM状态时，使用`createNativeUpdateQueue`。
发送原生更新。事件爆发应只读取一次当前状态，并且
第二次读取不得与之前的读取重叠。此辅助功能是可选的：它确实会这样做。
不更改本地注册或其他投影 APIs。 保留现有的调度器
如果渲染器需要不同的节奏或恢复策略。队列会批量处理请求。
`requestAnimationFrame`：在某一帧周期中到达的请求会触发下一帧周期的帧绘制。

例如，尺寸调整、选择更新以及DOM变化都在一个帧内发生。
当前之前的原生更新仍在等待确认。请排队等待。
采用新鲜状态通行证，而不是开始重叠读取。如果桥梁丢失了一个
感谢，在恢复更新之前先协调当前状态；切勿使用此功能
要重新尝试购买，请点击或广告加载。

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

`renderer`表示集成现有的代码。`send`仅用于
可替换的状态，在更新过程中依次处理，不会触发点击操作。
选择操作、购买或SDK请求。如果发送失败，则跳过该批次中剩余的发送操作，并请求一次新的发送。
传递，而不是其有效负载的重新传输。如果这也失败了，`reconnect: true`会等待。
外部握手；没有它，队列会报告终端失败。无效的
确认等待立即进行协调。协调完成后，将再次进行
失败的重试或无效的确认是终端的；完全成功的更新则重置了
恢复预算。队列不会安装连接检测器或订阅。

在传输过程中保持操作超时时间。超时不会取消底层操作。
原生调用：原生渲染器必须拒绝过时的修订版本，并且需要建立连接。
在宣布恢复之前，检查必须协调当前状态。处置会抑制
延迟发送结果和未来批次的数据；无法撤销已经发送的本地操作。
使用 `dirty` 来拒绝过时的 DOM 测量数据，使用 `running` 来推迟连接操作。
在传递过程中进行协调，并使用`waiting`来检测待处理的恢复情况。
渲染器仍然拥有修订分配、已接受的几何信息和备用策略。
