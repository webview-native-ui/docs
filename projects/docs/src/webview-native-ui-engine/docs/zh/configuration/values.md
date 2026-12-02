---
title: "值绑定"
sourceRevision: "42394149a5a0bdbcca6d15e7c39ec5074d71356039852e4e3a0f232c58570df9"
---

# 将 Reflect 组件的值转换为 DOM 结构

原生切换、标签选择或文本控制可以在其网页回退模式下发生变化
是隐藏的。反映其当前的值，以便回退方案和应用程序能够使用。
当他们变得可见时，观察相同的选择。这与……是分开的。
[投影状态](../reference/state.md): 选定的标签页为组件数据，而非
请求在原生环境和网页环境之间切换渲染方式。

例如，用户在隐藏其网页回退选项时，会启用原生切换选项。
如果稍后捕获功能不可用，则会显示未更改的备用选项。
通过`readValues`返回当前的布尔值，并将其映射到支持的主机
`checked`属性。应用程序表单通知仍使用组件的
现有的适配器；Engine仅保持显示的数据对齐。

在插件的现有 `NativeUIProjection` 中配置此连接。
初始化。不需要应用程序端的封装。这些选项适用于
Capacitor和Cordova的注册信息。这些值都应用于同一个元素。
通过 `projectionSelector` 进行匹配，不是子控件或独立的绑定目标。
选择一种[支持的投影容器](../reference/containers.md)：例如，
一个 `ion-toggle` 或应用程序自定义元素，该元素具有 `checked` 或 `value` 属性。
HTML中的`input`、`select`和`textarea`不是直接投影容器。当
使用一个包装器、其自身的属性观察者或属性设置器是必须的。
将值传递给内部控件。引擎不会发现该控件。
这些绑定属于原生注册；底层渲染器 APIs 会保留它们。
渲染器的现有值同步。

## 从数据属性开始

提供 `readValues` 以启用反射功能。它读取插件的**当前**值。
包括程序化更改；事件负载不用作值存储。
每个返回的键默认都带有`data-native-ui-value-<key>`的命名。如果省略`readValues`参数，则不会使用此命名规则。
保持现有行为的无值请求。

例如，在 Swift 的注册函数中，这些参数会暴露选中的标签页。
`data-native-ui-value-selected`:

```swift
receiveListeners: .init(update: ["updated", "tabSelected"]),
readValues: { [weak self] in
    ["selected": self?.selectedTabID ?? ""]
},
```

使用以字母开头的小写字母作为键，后面可以接字母、数字或连字符。
返回与 JSON 兼容的值。字符串按原样输出；数字、布尔值...
数组、对象和 null 使用 JSON 格式。null 的属性文本为 `null`。
空字符串会产生一个空属性。两者都不会删除该属性。
省略的键会使前一个值保持不变。在 Swift 中可以使用 `NSNull()` 来表示该键。
在 Kotlin 中，`JSONObject.NULL` 用于返回 JSON 中的 null 值（`JSONObject.put(key, null)`）
而是移除该键）。

当匹配到的DOM出现时，在页面重新连接后，引擎会读取相应的值。
以及已配置的`update`事件。它会忽略已离开用户的回复。
DOM或替代请求。回调函数在原生UI线程上运行：读取存储的数据
而不是进行封锁性的工作，而是处于状态之中。

## 当组件需要某个DOM属性时，请选择该属性。

受支持的 Web 组件宿主可能會暴露 `value`、`checked` 或其他数据
使用属性而不是读取属性值。仅覆盖那些带有`values`的键。

```swift
receiveListeners: .init(update: ["updated", "selectionChanged"]),
values: ["selected": .init(property: "value")],
readValues: { [weak self] in
    ["selected": self?.selectedTabID ?? ""]
},
```

相应的 Kotlin 注册参数为：

```kotlin
receiveListeners = NativeUIProjection.ReceiveListeners(
    update = listOf("updated", "selectionChanged")
),
values = mapOf(
    "selected" to NativeUIProjection.ValueBinding(property = "value")
),
readValues = { JSONObject().put("selected", selectedTabID) },
```

属性赋值会保留 JSON 类型：布尔值将保持为布尔值，而不是其他类型。
成为一个属性字符串。选择一个可被修改的数据属性，该属性需要被支持。
组件。HTML、样式和事件处理器属性不是绑定目标。
属性覆盖替代了该键的属性反射。其他返回内容
键仍然使用默认的数据属性。

当属性绑定指向一个自主的自定义元素（如 `<my-toggle>`）时
尚未定义，该
引擎在读取和分配值之前会等待其定义。这样可以保持
这是一项早期的任务，要求隐藏组件的最终setter。它会重新检查DOM。
等待后的所有权和待定更新。仅属性绑定可以反映
在自定义元素定义之前的值。定义自定义的内置功能（例如
在启用属性绑定之前，需要先定义这些自定义属性；它们的自定义定义如下：`<input is="my-input">`
名称无法从DOM中可靠地获取。

## 在组件适配器中使用应用程序事件

引擎将原生状态连接到DOM。它并不实现框架功能。
双向绑定或分发 `input`、`change`、`ionChange` 或其他组件
事件。初始读取、用户选择和程序化更新都遵循这一流程。
相同的反射路径。并发读取会使用最新的响应，而响应
已删除的容器将被忽略。

在插件的现有事件 API 上保持应用程序通知。适配器
对于表单控件、自定义元素或框架，由它们来决定如何触发原生事件。
更新了应用程序模型。例如，一个标签页插件的`tabSelected`事件
可以在引擎单独运行时更新应用程序的选定标签页状态
将当前选择内容反映到回退选项的`value`属性中。不要
从那个事件处理程序中读取DOM，预期会看到异步的Engine刷新
已完成；请使用插件事件中定义的负载。

自定义元素可以通过其reflected属性来响应。
`attributeChangedCallback`，或者通过其setter接受属性。使用该方法
钩子用于渲染当前值。会触发应用程序事件的设置器会保留
他们自己的行为；引擎既不抑制这些事件，也不创造新的
通用事件形状。仅反映一个属性本身并不能连接多个事件。
框架形式。

引擎不会调用原生设置方法，而是观察 DOM 属性来传递值。
回到原生状态，或重新执行操作。保留组件的现有从网页到原生的转换功能。
处理并避免无条件的设置器/事件循环。

在卸载过程中，反射值仍对 Web 回退可用。引擎
移除其投影状态标记，但不重置组件数据。
