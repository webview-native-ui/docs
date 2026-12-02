---
title: "Web 投影与批处理"
sourceRevision: "0131428ef645a9f2ff4db71fc35a790e7574fdcf6f1cec4bc5402b8defc8ae78"
---

# 低级别网页投影

仅在表面辅助工具不符合您的渲染器要求时，才使用以下基础元素。
现有的所有权模型。`createWebProjectionSurface`已经管理了范围。
批量交接；手动为相同的备用方案创建另一个管理者
介绍竞争所有权。

例如，渲染器每个原生面板都拥有一个备用容器。
通过自己的修订协议接受原生更新。投影范围允许
它保留那些所有权决策，同时委托进行图像准备和返回工作。
协调。如果页面或模态框已经进行了分组，则优先使用表面辅助工具；
同一容器中的第二个管理者会争夺其像素资源。

一个作用域在其生命周期内绑定一个现有的Web回退元素。可以从插件的DOM中获取该元素；引擎不会创建新的主机或选择页面、堆叠顺序或z-index。不同的回退元素需要一个新的作用域。其文档是从`element.ownerDocument`派生而来的。

```ts
import { createWebProjectionScope, createWebProjection } from '@webview-native-ui/engine';

const fallback = container.querySelector<HTMLElement>('[data-web-fallback]');
if (!fallback) throw new Error('Web fallback is missing');
const scope = createWebProjectionScope(fallback, 'my-plugin');
const projection = await createWebProjection(
  scope,
  {
    send: (request) => plugin.snapshot(request),
    listen: (listener) => plugin.addListener('snapshotInteraction', listener),
  },
  {
    wake: () => schedulePluginUpdate(),
    blocked: () => overlayIsActive(),
    revision: () => lastSentRevision,
  },
);
```

上述容器、桥接和更新回调属于消费插件。不会向投影管理器传递`document`、`target`、`layer`、CSS选择器或层解析器。

1. 在通过审核的本地更新完成后，调用 `projection.consider(revision, sources)`。源文件会将本地 IDs 和视口帧与其源 DOM 关联起来；这些元素不必位于回退元素内。图像会提前被捕获并解码。
2. 调用 `projection.changed()` 来处理外观变化，或者调用 `projection.changed(scrollElement)` 来使滚动几何无效。布局更新通过 `consider` 进行；对于其他几何变化，请使用 `invalidate()`。
3. 在通过 Web 覆盖层处理原生内容之前，请调用 `projection.begin()`。此时会显示已经准备好的像素，这些像素位于固定的备用位置。此时不会开始新的捕获或解码操作。如果图像尚未准备好，则不会获取任何像素租约。插件会保留其原有的所有权，并自行决定如何处理不可用的图像。
4. 在像素被委托给图片时，将`projection.owners`从常规的原生更新中排除。在恢复原生功能时，`visibleOwners`会保留它们的返回像素；`preparedOwners`则标识了拥有已准备好的图片的源。这些数组是只读的快照。
5. 调用 `projection.end()`，发送常规的本地更新，然后调用 `projection.updated(snapshotToken, acceptedIDs, revision)`。一个包含所有捕获的 IDs 的新确认会替换当前图像。
6. 在释放表面时调用 `projection.destroy()`。它仅释放自己的图像和监听器；插件负责最终的 Native 重置以及其 DOM。

图像请求、像素交接以及渲染器的所有权是分开的。`begin()` 会发起一个图像请求；它不会释放原生对象的所有权，也不会表明像素已经准备好。该请求在延迟初始化和准备过程中会持续存在，直到 `end()` 取消它为止。文档的暂停功能也会独立保持同一请求。

| 图片状态                     | `owners`         | `visibleOwners`            | 渲染器操作                                                                           |
| ------------------------------- | ---------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| 闲置/准备中                | 空            | 空                      | 保持正常的原生渲染。仅预存的缓存并不能传输像素。            |
| 封面待定（已准备的像素图） | 捕获的源代码 | 空                      | 使用有序封面传输方式；Native的标题文案传达了其致谢之意。         |
| 显示的图片                 | 捕获的源代码 | 捕获的源代码           | 在原生更新中暂时省略这些控制项，但仍保留渲染器的源代码所有权。 |
| 恢复原生功能                | 空            | 之前可见的源文件 | 再次发送 Native 控件。保留该图片，直到收到更新、完整的确认信息。   |

图像状态是这些只读数组的唯一来源。动作、缓存未命中以及图像传递的结束本身并不会将渲染器的来源返回给Web。负责处理的渲染器会自行决定如何处理被移除/不符合要求的来源、被拒绝的原生控件或已处理的资源。`painted`通知在从原生资源中移除之前会中断渲染机会；它并非复合器完成API。

For composite controls, `sources` declares the exact DOM elements represented by the image and replaces the default `[element]`. 该 `element` remains the control/layout anchor; include it explicitly only when the image also represents that whole element. For a partial button group, list only the selected children so unselected siblings retain their own presentation. For searchable tabs, include the represented trigger/footer companions. `options.current(sources)` receives this same captured source set when validating presentation and restoration, so moving a companion to another context invalidates its old image even if the layout anchor remains connected.

该引擎会在回退容器内部准备一个非交互式的 `img`（如果存在的话，则直接位于其开放的 ShadowRoot 内部）。当 Native 可见时，该引擎会重用已解码的图像和 DOM 节点，并在作用域被退役或销毁时释放它们。该图像为 `inert`，无法被访问，且不会被用于命中测试。现有的回退节点及其子节点不会被克隆、替换、移除或分配给 `inert`/`aria-hidden`；它们的监听器、值和应用程序设置在投影过程中保持不变。`::before` 和 `::after` 仍然对应用程序可用。

为现有的容器（如 `div`、`button` 或自定义元素）提供替换内容。对于 `img`、`input` 和 `video` 等替换/空元素，由于不支持作为作用域，因此应使用它们现有的备用容器。渲染器可以将同一个容器在父元素之间移动，但不得替换低级作用域的元素，也不得让两个管理器同时控制该元素。在投影过程中更改其位置时，应通过 `moved()` 方法通知管理器。

该图像被完全定位在“fallback”内部，因此保留了其布局框。当图像可见时，静态主机会被定位。主机及其父元素的裁剪、变换和滤镜效果仍然生效。Open ShadowRoot插入方式绕过了内部插槽包装层，而并未涉及主机自身的裁剪处理。无法检查封闭阴影根节点；因此需要提供一个能够渲染图像的备用容器。

引擎拥有的节点在整个池化生命周期中都会携带`data-native-ui-projection-node`属性。检查备用子节点的渲染器必须将这些节点排除在应用程序内容发现之外。使用MutationObserver进行无效捕获的渲染器还必须忽略这些节点的插入/删除以及属性变化，包括节点内部的更改，以及引擎拥有的`data-native-ui-snapshot-*`属性。继续观察作者内容、尺寸和禁用状态的变化；忽略对投影宿主的所有变更会隐藏真实的更新。否则，图像准备可能会自行无效，导致重复捕获/释放循环。引擎仅在处置时才会移除自己的节点。子节点的插入可能会影响备用中的结构选择器，但不会在弹性布局、网格或虚拟列表中添加与之相关的项目。

### 现有插件的通知

低级管理者可以通过`options.events`订阅现有插件的事件。

```ts
events: {
  addListener: (name, listener) => plugin.addListener(name, listener),
  update: ['setColors', 'setTabs', 'tabSelected'],
  projection: {
    native: ['shown'],
    web: ['transitionStarted'],
    none: ['hidden'],
  },
}
```

这些是**通知**，而非被拦截的方法名称。插件在其原生更改成功后会发出更新事件。在移动开始之前，必须先到达一个Web投影事件；该事件使用之前准备好的图像。一个原生事件请求恢复，但图像会一直保留，直到正常的渲染器确认Native已准备好。一个隐藏事件跟随插件的原生隐藏操作，并移除图像；它不会调用`hide()`方法，也不会改变应用程序拥有的回退DOM。外观更新会保留请求的目标状态，包括`none`。

对于具有多个面的插件，提供 `accepts(event)` 来选择此范围的稳定面身份。由 `update` 和目的地共享的事件会一次性被订阅并一起处理。对于同一事件，如果存在冲突的目的地，则会在订阅之前被拒绝。销毁管理器会移除所有订阅，包括那些在初始化失败后才会解析的注册。没有公共插件方法被包装或重新播放。

管理员在内部使用主机运行时的资源URL转换（适用于Capacitor或Cordova）。插件作者不提供URL解析器。

本节描述了针对已经拥有批量协调功能的渲染器的底层管理工具，而不是单一的原生视图注册方式。建议在插件指南中使用原生注册方式来进行新集成；原生注册方式负责启动、测量以及绘图确认等操作。

### 一次原生交易中多个备选方案

例如，工具栏包含两个按钮组，每个按钮组都有不同的回退主机。
但是，渲染器会在一个原生操作中隐藏并恢复它们。独立地
管理者可以依次暴露不同的群组。一个批次使用一个转移令牌。
为了让这些组能够一起跨越渲染边界。

当多个备用元素需要同时切换时，请使用 `createWebProjectionBatch(transport, options)`。它使用相同的图像引擎、一个监听器以及一个捕获/覆盖/恢复令牌。将每个条目的 `{ scope, element, control, ... }` 传递给 `batch.consider(revision, sources)`。多个原生 IDs 可以共享同一个作用域，例如一个按钮组。

批量操作从第一个非空的`consider`中获取文档，所有后续的范围和来源都必须属于该文档。在第一次更新之前，`begin()`不执行任何操作，`destroy()`是安全的。如果发生了变化，则需要一个新的范围。范围身份参与缓存失效；活动的演示在恢复完成之前会保留其捕获的范围。

`WebProjectionRequest` 是一个动作区分的联合类型。`prepare` 方法需要 `revision`、`viewportWidth` 和 `ids`；`cover` 方法需要 `token`，并且包含 `viewportWidth` 和目的地 `parts` 以实现临时移动；`restore` 方法需要 `token`、`viewportWidth` 和目的地 `parts`；`painted`、`restored` 和 `release` 方法需要 `token`；`reset` 方法不接收任何有效载荷。空的准备结果以及 `{ shown: false }` 表示插件应使用其默认的 Web 回退方式。使用插件的现有有序桥接方式；引擎不会重试用户操作。
