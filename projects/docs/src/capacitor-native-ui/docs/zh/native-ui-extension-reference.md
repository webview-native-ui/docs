---
title: "Native UI 扩展参考"
sourceRevision: "6efdee7ba4ee270fa37f45cd27aac4bb4bb23441a30bf7a694e8b5e0cbbf54c7"
---

# 应用本地 Native UI 扩展参考（实验性）

要在 iOS 或 Android 上使用功能齐全的计数器，请遵循[扩展设置指南](native-ui-extensions.md)。

## 阅读器协议

| 部分           | 需求                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| 执行      | 同步且只读。                                                                                     |
| 网页备用   | 当源数据应保留在网页上时，返回 `null`。                                                          |
| `props`        | 包含有限数字、字符串、布尔值、空值、数组和对象的JSON对象；长度限制为64K字符。 |
| 操作目标 | 源本身或其后代。缺失、隐藏和禁用的目标无法被激活。                |
| 操作次数   | 每个源最多30个。                                                                                           |

## iOS上的原生滚动跟踪（实验性）

对于单个溢出滚动器内的元素，需要提供`scrollElement`。Web端负责布局管理；iOS则通过对应的`UIScrollView`来感知，并在滚动过程中仅更新原生位置和裁剪。同一容器中的元素共享同一个观察者。在滚动器处于静止状态时，绑定会校准DOM/原生坐标的原点，并在内容更新时保持这种映射关系。部分可见的控制元素保持原生状态，而完全被裁剪的控制元素则无法接收输入。

```ts
const scrollElement = await ionContent.getScrollElement();
const counter = defineNativeUI({
  name: 'app.counter',
  selector: '[data-counter]',
  scrollElement: () => scrollElement,
  read(element) {
    return {
      props: { count: Number(element.getAttribute('data-count') ?? 0) },
      actions: { increment: element.querySelector<HTMLButtonElement>('button') },
    };
  },
});
```

使用纯 HTML 时，将具有 `overflow: auto` 或 `scroll` 属性的元素返回。在元素准备好之前，返回 `null`，如果DOM状态没有发生变化，则调用 `shell.markForCheck()`。保持源尺寸和内容布局的变化可被观察；对于 shell 无法观察到的变化，使用 `markForCheck()`。

此方案使用 WebKit 内部的溢出视图层次结构，不公开类名称。绑定必须精确匹配一个原生滚动器；缺失或模糊匹配则保持交互式的 Web 源不变。嵌套滚动、圆形或形状裁剪、CSS 变换/缩放、粘性/固定后代、文档滚动、较旧的原生二进制文件以及 Android 不受此选项支持。可以省略 `scrollElement` 以保留现有的基于 JS 的放置路径。同一滚动器内的其他未绑定投影源仍需要普通的布局同步。每个 `scrollend` 通过正常的更新/确认路径进行一次协调，包括在临时绑定拒绝后的重试。

`NativeUIContext.sourceFrame`是最新的布局示例，并非针对每次滚动的通知机制。原生跟踪不会为滚动偏移重新构建SwiftUI内容。修复了标签页附件未使用此绑定的问题。网页模态窗口的转换仍遵循其原有的传递路径；非交互式覆盖内容可以使用准备好的图片，而交互式滚动内容则保持原生特性。

## 内容和位置是独立的。

| `placement`            | 行为                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------- |
| 省略或 `'element'` | 在 iOS 26+ 或 Android API 26+ 上，将原生内容显示在源元素的 Web 框架中。 |
| `'tab-accessory'`      | 在 iOS 26.1 及以上版本中，将视图附加到投影的标签页栏的 SwiftUI 标签页附件上。 |

扩展与`controls`和`ionic.auto`无关，包括通过`enableVerticalControlArea()`进行控制。应用程序负责管理它们的展示方式：当源内容应保留在网页上时，从读取器返回`null`，然后在该条件发生变化时调用`markForCheck()`。附加组件仍然需要其支持的原生标签页宿主。

### 选项卡附加要求

| 需求         | 支持的配置                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| 源代码位置     | 在其包含的 `ion-tabs` 内部，外壳会解析该元素的 `ion-tab-bar`。                    |
| 原生主机         | Vertical Bars、SwiftUI 在 iOS 26.1 及以上版本中作为标签页主机使用。                                                      |
| 配件数量     | 适用于宿主的单一配件。                                                                  |
| 网页备用布局 | 保持与网页布局相同的效果，例如固定的页脚；源文件在隐藏的情况下仍保留其空间。 |

普通的 UIKit 标签栏，缺少原生标签，iOS 26.0 或相应的配件将来源保留在网页上。应用程序不会传递原生控制器引用，且外壳不会用浮动覆盖层来模拟系统配件。

## 读取源代码几何和展示状态

该shell会自动测量源DOM元素。使用默认的`element`放置方式，它会调整SwiftUI宿主组件的位置和大小，使其与矩形区域匹配。您无需在`props`中发送坐标，也无需自行定位原生视图。

使用三个参数的注册闭包来接收这些信息：

```swift
try NativeUI.register("app.counter") {
    (props: CounterProps, actions: NativeUIActions, context: NativeUIContext) in
    CounterView(props: props, actions: actions)
        .padding(.horizontal, context.sourceFrame.width < 240 ? 4 : 12)
}
```

现有的`(props, actions)`闭包仍然被支持。这两种形式使用相同的注册名称以及重复名称检查。

| 上下文属性       | 含义                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `sourceID`             | 在当前生命周期中，这是一个不透明的源标识；并非 HTML 中的 `id`。                                                  |
| `sourceFrame`          | CSS中的DOM `getBoundingClientRect()`方法返回以网页视口为基准的坐标，包括`x`、`y`、`width`和`height`属性。 |
| `sourceFrameInWebView` | 在 WebView 的本地坐标系统中，源矩形被转换为 UIKit 点；而不是屏幕坐标。     |
| `viewportWidth`        | 该快照的坐标转换所使用的CSS viewport宽度。                                                   |
| `pointsPerCSSPixel`    | UIKit以CSS像素为单位计算点数，而非设备像素密度。                                                                |
| `placement`            | `.element` 或 `.tabAccessory`。                                                                                       |
| `colorScheme`          | `.light`或`.dark`，也适用于SwiftUI环境。                                                        |
| `layoutDirection`      | `.leftToRight`或`.rightToLeft`，也适用于SwiftUI环境。                                           |

当 shell 应用更新后的快照时，闭包会获得一个新的上下文，包括源代码移动、大小调整以及外观变化。应使用当前上下文，而不是将几何信息缓存到 `@State` 中。这些更新会跨越 Web/原生桥接，并非来自 Swift 的同步 DOM 测量。

对于 `tabAccessory`，`sourceFrame` 仍然描述原始的 DOM 元素。系统会分配该附件的实际位置和大小。你可以在视图中使用 SwiftUI 的 `GeometryReader` 来指定两种布局方式下的实际局部空间：

```swift
GeometryReader { geometry in
    CounterView(props: props, actions: actions)
        .frame(width: geometry.size.width, height: geometry.size.height)
}
```

请不要使用`sourceFrame.x`或`y`作为另一个SwiftUI偏移量：shell已经为`element`定位了宿主。您的视图在该宿主内布局其内容。

## 使用共享投影功能

| 能力                          | 扩展如何使用它                                                                                                                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 位置和大小                   | 自动主机放置加上`NativeUIContext`；通过`GeometryReader`获取实际的局部边界。                                                            |
| 暗黑模式与 RTL                   | `context` 或 SwiftUI `@Environment(\.colorScheme)` 和 `@Environment(\.layoutDirection)`。                                                                 |
| Reduce Motion与可访问性     | SwiftUI环境值，例如`@Environment(\.accessibilityReduceMotion)`以及原生可访问性修饰符。为自定义控件提供可访问的命名。 |
| 基于DOM的应用程序状态        | Return JSON `props` 调自 `read(element)`; DOM changes trigger synchronization. For changes without a DOM mutation, call `shell.markForCheck()`.           |
| 启用/可见的操作目标      | `actions.availableNames` 或 `actions.isAvailable("increment")`；不可用的DOM目标已省略。                                                      |
| 调用原始的Web操作      | `try await actions.activate("increment")`; 成功和失败将遵循以下约定。                                                              |
| 临时网页回退与清理 | 自动管理不支持的内容、覆盖层、导航暂停以及源代码移除。                                                       |
| 应用程序控制的暂停   | 使用 shell 处理器的 `suspend()` 方法，返回的令牌的 `resume()` 方法，以及 JavaScript 中的 `destroy()` 方法。                                                     |

例如，当原生按钮的原始操作不可用时，禁用该按钮：

```swift
Button("Increment") {
    Task { @MainActor in
        do { try await actions.activate("increment") }
        catch { /* Present an application-appropriate error. */ }
    }
}
.disabled(!actions.isAvailable("increment"))
```

可用性是快照, 不是保留 : 目标可以在激活前消失, 所以处理错误 。 自定义文本、 选定状态、 字体、 颜色和徽章属于您的扩展名中 `props` 和 SwiftUI 视图; shell 不推断自定义部件的视觉结构 CSS。在读者中读取想要的元素的计算样式和属性。使用共享图像和颜色转换 APIs 而不是重新实施这些转变。

## 安排源代码检查

DOM属性、文本、子元素、观察到的元素大小、滚动以及支持的生命周期事件会触发自动检查。Shell不会轮询JavaScript变量或任意的DOM属性。在更改了读者无需通过DOM操作即可使用的状态时，请请求进行检查：

```ts
source.playbackPosition = newPosition; // An application-defined property read by your extension.
shell.markForCheck();
```

`markForCheck(): void` 会安排重新读取和几何测量；它不会更新应用程序的DOM或强制进行原生重绘。重复调用会被合并处理，且未改变的快照不会被发送。在桥梁更新期间调用该函数会之后安排另一次检查。暂停的投影会一直保持暂停状态，直到恢复。在`destroy()`之后或在没有投影运行环境的环境中调用该函数则不会产生任何效果。

在框架完成任何相关的DOM更改之后调用此方法。此API不会触发Angular的变更检测、React的渲染或Vue的渲染，也不是一个等待原生操作完成的 Promise。它适用于标准控件，当它们的属性发生变化而不会发生 observable 突变时也能正常工作。

## 复用原生插画和颜色转换

读者的第二个论点揭示了标准的SVG捕获和光栅化路径。它接受一个本地`svg`或解析后的`ion-icon`作为源，并返回一个**不透明图像引用**，对于不支持的艺术作品则返回`null`。以`props`形式返回引用；不要尝试同步读取图像字节。

```ts
const badge = defineNativeUI({
  name: 'app.badge',
  selector: '[data-badge]',
  read(element, context) {
    return {
      props: {
        icon: context.image(element.querySelector<HTMLElement>('ion-icon')),
        color: getComputedStyle(element).color,
      },
    };
  },
});
```

在发送快照之前，shell会将引用解析为 `{ data, width, height, template }`：base64 格式的 PNG 数据、CSS 尺寸以及渲染模式。嵌套引用和副本被支持；`$nativeUIImage` 键被保留用于由当前读取上下文返回的引用。当 SwiftUI 需要对图标进行着色时，将 `{ template: true }` 作为 `image()` 的第二个参数使用；默认情况下，源颜色会被保留。标准的本地 SVG 限制、RTL 捕获、显示比例栅格化以及图像缓存功能仍然适用。外部资源以及不受支持的 SVG 内容会返回 `null`；未解析的 `ion-icon` 内容应保留为 Web  fallback 状态，直到被加载。如果栅格化失败或属性超过大小限制，该扩展件仍会保留在 Web 上。

在 iOS 上，使用 `NativeUIImage` 解码得到的值，并使用共享的转换器。

```swift
struct BadgeProps: Decodable {
    let icon: NativeUIImage?
    let color: String
}

struct BadgeView: View {
    let props: BadgeProps
    var body: some View {
        if let icon = props.icon, let image = NativeUIRendering.image(icon) {
            Image(uiImage: image)
                .foregroundStyle(Color(uiColor: NativeUIRendering.color(props.color)))
        }
    }
}
```

`NativeUIRendering.image` 对于无效的图片数据会返回 `nil`。`NativeUIRendering.color` 接受计算得到的 `rgb()`/`rgba()` 值；不支持的格式则使用 `.label`，或者您传递的 `fallback:` 颜色。这两种方式都与标准的原生渲染器共享。它们不会评估 CSS 选择器、变量、命名颜色或任意样式表。

## 生命周期与操作完成

Shell负责发现、几何定位、状态同步、原生控制器管理、覆盖层拆除、暂停和拆卸。扩展模块不实现附加/分离钩子。仅当原生模块接受投影后，网络源才会被隐藏。未注册的渲染器、故障的props解码器、不支持的放置方式或失败的读取器会使该实例留在网络上。现有的shell覆盖层策略仍然适用；扩展模块会在网络覆盖层覆盖页面时返回到网络上。

元素放置要求源完全位于视口内，并且其祖先元素的溢出裁剪范围也要包含在内，包括Ionic的阴影滚动容器。部分被裁剪的源会保留在网页上，并在完全显示时再次变得可显示。Tab配件则使用系统宿主的放置方式。

### 操作完成

| 事件                                                              | `try await actions.activate(name)`的返回值 |
| ------------------------------------------------------------------ | -------------------------------------------- |
| 原始网页元素接收点击操作                            | 已完成。                                   |
| Handler启动网络请求、导航或模态窗口展示 | 不会等待该应用程序运行。     |
| 动作已禁用、删除或失效                               | 拒绝者。                                     |
| 拆除任务、原生任务取消或桥接超时               | 解决待处理的呼叫。                       |

桥接确认是一个Capacitor Promise方法。

[演示阅读器](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/src/native-ui/counter.ts)和[演示 SwiftUI 视图](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/ios/App/App/NativeUICounter.swift)展示了使用应用本地文件进行布局的效果。打开 Native UI 演示页面，可以比较原生投影与 Web 回退模式下的效果。

## 示例：迷你播放器

演示迷你播放器展示了与音轨元数据及播放操作相关的相同模式：一个[DOM读取器与Web备用方案](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/src/native-ui/mini-player.ts)与[应用本地SwiftUI视图](https://github.com/webview-native-ui/ionic-theme-ios27/blob/ios27-v2.1.0/demo/ios/App/App/NativeMiniPlayer.swift)相结合。Web应用负责播放状态和模态展示；原生`open`和`toggle`操作会激活其原始按钮。这是一个UI示例，而非音频引擎。在完成[扩展设置](native-ui-extensions.md)后，可以调整相关文件。
