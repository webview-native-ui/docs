---
title: "交由原生控件处理"
sourceRevision: "7d0e0f7de1f9aa0d9948181bc17192947c2a98c334baa6abe09fce271e56729a"
---

# 针对自定义渲染器的原生切换功能

现有的渲染器应转发其排序后的`WebProjectionRequest`消息。
到原生快照管理器的`handle`方法中。这样可以保留请求验证功能，
CSS到原生坐标转换、缓存图像转移以及复制 retiring功能
引擎。桥梁仍然使用插件自身的 Capacitor 或 Cordova 方法；
引擎不依赖于任何框架的调用对象。

例如，渲染器已经将工具栏按钮作为一次原生更新发送。
知道哪些视图属于每个按钮组。将图像传递消息转发到
使用`handle`代替重新实现坐标转换和复制退休功能
每个组。保持该组的捕获资格和常规布局不变。
渲染器：引擎无法推断出哪些子视图可以安全地一起隐藏。

在 main/UI 线程上调用 view 和 snapshot 生命周期函数 APIs。提供两个渲染器。
回调：`frames(ids, revision)` 返回当前符合条件的边界，而 `views(ids)`
返回可以安全地一起隐藏的完整原生视图。返回空值。
当该操作不可用时，边界或`nil`/`null`。边界使用 **点数
相对于iOS上的WebView** 和 **相对于 WebView 的物理像素
Android**。该引擎会检查测量到的ID是否与请求中的ID完全匹配。

```swift
snapshots.handle(request, in: webView,
    frames: { ids, revision in renderer.measure(ids, at: revision) },
    views: { ids in renderer.viewsAllowedToHide(ids) },
    complete: reply)
```

```kotlin
snapshots.handle(request, activity.window, webView,
    frames = { ids, revision -> renderer.measure(ids, revision) },
    views = { ids -> renderer.viewsAllowedToHide(ids) },
    complete = { result ->
        result.fold(onSuccess = reply, onFailure = reject)
    })
```

上述的`renderer`和`reply`是插件的现有布局代码和桥梁。
完成回调。在 Android 上，将失败的 `Result` 转发给桥接层。
拒绝回调（上文中的`reject`）；Web利用该失败情况放弃图片
并协调演示。不要将失败的绘图边界视为
成功。在几何结构稳定之前，`frames` 可能会反复运行；必须如此。
重新检查所请求的修订版本，并确认其符合资格。该修订版本不得改变布局。
如果多个控件共享一个原生容器，`views`必须拒绝部分集合。
这会将未捕获的控制项隐藏起来。引擎无法推断出这种关系。
注册快照管理器的窗口观察器，并转发其所有事件；请参阅[预交互捕获](preinteraction-capture.md#window-integration)。不要添加重复的触摸通知。

`cover`在隐藏这些视图之前会安装准备好的像素。目标部分是
已与缓存令牌进行验证，并用于封面和恢复操作，因此可以进行移动
准备好的表面不会重复使用旧的位置。无效或无法使用的交接
返回 `shown: false`。`painted` 和 `restored` 仅删除对应的副本；
Android 等待 Web 绘图准备就绪。`release` 和 `reset` 会释放所占用的资源。
资源。没有捕获从封面或恢复路径开始的捕获。

渲染器在`restore`和之后仍然会进行常规的本地更新。
已接受的更新确认。在更新之前，调用`restoreControls()`方法。
在 iOS 或 Android 上调用 `restoreViews()` 仅撤销引擎的隐藏操作。
这不是用于布局或显示任意插件内容的命令。请保持正常操作。
渲染器的可见性和放置策略。

### 直接快照基础功能

仅在您的集成在移交过程中具有原生放置功能时，才使用这些操作。`NativeUIProjection` 使用与注册特定的放置和不透明视图策略相同的操作。在将请求转发到 `handle` 时，不要重复转换或复制退休操作。

- 将目标区域的`parts`从CSS像素转换为实际尺寸，在iOS平台上使用`webView.bounds.width / viewportWidth`，在Android平台上使用`webView.width / viewportWidth`。将转换后的尺寸传递给`cover`和`restore`函数；如果没有进行覆盖操作，则保留原始位置。这两种操作都不会重新生成新的像素。
- `transient: true` 将移动的前景表面与背景的 `coveringToken` 区分开来。在源大小及其相对于范围的位置保持不变的情况下，可以重复使用像素；但在固定范围内移动会使布局失效。
- 在网页绘制完成后，可以使用 `retireCopy(token)` 在 iOS 上，或 `retireCopyAfterWebDraw` 在 Android 上，来移除条目副本。
- 对于返回操作，调用`restore`函数，撤销通过`restoreControls()`或`restoreViews()`实现的引擎隐藏功能，并应用正常的原生布局。在接受的原生更新和Web绘图准备就绪后，使用`retireCopy`函数并设置`entry: false`或`entry = false`来移除返回的副本。Android可以将`painted`和`restored`状态传递给`handle`函数，以便重新使用准备就绪和拒绝处理的逻辑。
- 使用`release(token)`发布令牌。仅使用`reset()`进行所有者清理，并使用Android的`close()`来释放编码器。切勿重置其他表面的捕获数据。

如果缺少捕获或位置使用渲染器的普通回退机制。有关负载信息，请参阅[Web请求合同](web-projection.md#multiple-fallbacks-in-one-native-transaction)。

在原生输入之前进行获取时，采用“停止测量再继续”的排序方式，并进行无效处理。
对于计时事件，请使用[预交互捕获](preinteraction-capture.md)。
关于捕获限制，包括与背景材料相关的限制，已在文档中有说明。
[平台限制](../reference/platforms.md)。

## 原生滚动跟踪

在网页滚动列表中，原生控件 otherwise 需要新的放置方式。
消息随着列表的移动而移动。仅在渲染器已经
拥有滚动对齐功能：可以匹配独特的 iOS 溢出滚动视图
携带原生内容。嵌套或模糊的滚动必须使用普通方式。
使用回退选项，而不是将内容附加到错误的滚动所有者上。

`readScrollPlacement(element, owner, identify)`表示一个未转换的溢出所有者。`createScrollBindings()`用于验证重复使用的状态，并在获取ACK时检测移动情况。请避免将`reuse`包含在布局去重签名中；它描述的是确认状态，而非布局信息。

在 iOS 上，`NativeUIScrollBindings.replace` 会根据所有者对源文件进行分组，并仅绑定一个明确的 `UIScrollView` 实例。`update()` 方法会应用位置和裁剪信息，而不会重新构建内容。`NativeUIClippedView` 在限制可见像素和点击测试的同时，保留了完整的内容尺寸。

被原生绑定拒绝的已建立绑定将失去所有权，可以通过**相同的**更新/确认路径重新获取。失败的重新获取行为将一直停留在备用状态，直到发生相关的布局/滚动结束事件。切勿添加立即重试循环或重新执行用户操作。框架/属性的变更不会重新校准已建立的坐标原点。

该文档使用了 WKWebView 的内部溢出层次结构，未显示私有类名称。无法绑定缺失/不明确的视图、嵌套滚动、文档滚动、不支持的变换、形状裁剪或移动中的未确认所有者。不要仅仅因为存在 `UIScrollView` 就声称支持。对于在 SDK 视图内部开始的手势，应选择[原生滚动托管](native-scroll-hosting.md)，而不是添加另一个手势转发实现。SDK 的可访问性行为仍然取决于渲染器。

### iOS上的仅渲染器捕获

`prepare`请求可以指定`captureMode: 'view'`，仅绘制由视图选择器返回的渲染器视图，同时保留其材料外的透明像素。默认情况下，仍采用合成窗口捕获方式。仅渲染器捕获可以更改或省略与背景相关的模糊和折射效果；但它不能保证玻璃表面内部的透明度。缺失、隐藏或分离的渲染器视图将不会被接受用于准备。Android和较旧的原生二进制文件将保持原有的捕获方式。

移动 DOM 表面可以通过 `WebProjectionOptions.imageSurface`（`HTMLElement`）提供一个固定的视口传输层。Web 投影使用 `imageSurface: 'web'` 来标记其准备请求，从而确保 Native 隐藏效果能够保留渲染器的布局。这改变了放置方式，但传输协议保持不变：每个表面都使用相同的临时 Native 入口和返回副本。在运动过程中，解码后的 DOM 图像仍然保留在其原始表面上，因此其变换会携带这些图像。这种转换并不会使这些可重复使用的捕获数据失效；尺寸比较是在显示像素分辨率下进行的，而实际尺寸和原始尺寸的变化仍然会导致捕获数据的失效。在 iOS 上，每个图像部分都包含相对于图像裁剪的可选 `anchorBounds` 坐标，这些坐标以视口单位表示。渲染器可以为复合控制项提供 `anchorFrames` 数据，例如组中的第一个实际工具栏项。移动目标时，可以使用这些边界来保留捕获数据，而不会将捕获时的 Native 坐标与后续的 DOM 放置坐标混合在一起。

在投影过程中保持渲染器和源代码的归属。常见的输入和
上述返回协议仍然适用；`imageSurface` 的放置位置发生了变化，但图像本身没有变化。
生命周期。`layoutFrame(target, part, parts)` 提供当前的锚点位置
从捕获的群体中获取，但不拥有可见性。调用
`updated(token, ids, revision)` 仅适用于被接受的原生更新；一个修订版本
比返回请求更新的情况下，会移除已显示的图像。缓存的再利用资格
当前显示的图像租约保持分离状态。

在 iOS 上，当布局必须保持可测量时，在主线程中使用 `NativeUICoveredSnapshots.concealPixels(in:)`。它会遮罩像素并禁用交互/可访问性，而不会改变 `isHidden` 或几何属性。其返回的恢复闭包是幂等的；重叠的租约会在最后一个租约结束后恢复原始遮罩和标志。无论是组合渲染还是仅渲染，都使用相同的原生副本和绘图完成契约。

## 图像编码与复用

PNG编码已集成到原生包中；用户无需使用Rust语言。
一个 NDK。iOS 保留了 16 位的 Display P3 和 ICC 元数据。Android 使用 Rust。
用于不透明 sRGB 图像的编码器，以及适用于不支持输入的平台编码器。
编码失败时会保留平台回退方案。

显式渲染器-视图捕获可以在内容允许的情况下重新使用不可变图像。
修订号和符合条件的查看状态保持不变。每当有增改时，都需要更新修订号。
美术作品变更，包括影响材料的动画或背景的变更。
在重新使用与背景相关的内容时，必须跟踪这些更改。
默认的iOS合成捕获并不启用此渲染器-视图缓存。

原生回复会使用`reused: true`来标识可重复使用的像素。只有在这种情况下，才允许使用。
Web会将其解码后的图像用于相同的URL和目的地；其他回复则保持不变
现有的加载/解码行为。令牌对共享文件拥有独立的租约。
继续释放已退役的令牌，并在所有者清理过程中重置管理器。
