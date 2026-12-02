---
title: "捕获与平台限制"
sourceRevision: "c6556771ed52237e7c10f90555c3fe868004eea01a813d1d58544503419b7446"
---

# 捕获与平台限制

为实际的原生界面选择捕获和回退设置。从...开始
[项目合同](projection.md)和[配置指南](../configuration/README.md);
此参考文档描述了平台的行为和限制条件，并未包含额外的设置步骤。

在提要中使用的不透明卡片与半透明的玩家控制需要不同的捕获方式。
choices. 单独抽取卡片可以避免捕获相邻内容；抽取
仅透明的控件就失去了与其融合的背景。使用外壳
在下方选择捕获行为，对于内容，保留一个网络回退选项。
无法捕获。这些选择仅保留可用的像素，而不是实时视频。
平台合成器的所有效果。

## Android 拍摄模式

对于不透明的、可软件渲染的 Android SDK 视图，请使用
`captureMode = NativeUIProjection.CaptureMode.VIEW` 与明确的
`failedFallback`策略（`WEB`，除非消费者使用原生放置方式）。这只适用于视图部分。
没有周围填充的像素，因此裁剪部分可见的广告时无法保留其效果
在工具栏或相邻的内容中。视频、SurfaceView、半透明视图以及内容
需要窗口组合必须保持默认的`COMPOSITED`模式。消费者
必须为完整的不可见视图提供一个匹配的、裁剪后的DOM宿主；任意原生实现
大纲遮罩、转换和自定义裁剪功能并未被复制。

VIEW像素由原生View身份、尺寸和内容版本进行缓存。
普通滚动方式保留了解码后的网页图片，并更新了位置显示。
捕获、PNG编码或图像解码。图像覆盖了宿主的边界框。
本地原点（0, 0），与原生放置确认延迟无关。
在滚动页面之间，不透明的图片仍然会显示在原生 View 的下方。
在隐藏该视图之前，引擎会等待 WebView 的视觉准备状态以及绘制操作完成；
VIEW不会创建原生入口或返回图像副本。返回确认会等待。
在原生绘制和接下来的动画帧之间。生成检查可以防止这种情况发生。
在恢复或暂停后，隐藏内容后的延迟封面回调。

在VIEW模式下，PNG编码后，原生位图会被回收；PNG编码后的图像会被解码。
网页图片仍被缓存。插件更新通知会推动内容版本的更新：
在内容发生变化时通知更新，但不替换视图。替换视图
注册、WebView 导航、重置或关闭会清除缓存。编码保持不变。
关闭 UI 线索线; 查看绘图和缓存所有权, 与现有
800万像素的封顶。

COMPOSITED保留了半透明内容的原生切换副本。条目副本正在等待。
为了 WebView 的视觉呈现和在退役前的绘制。如果进入时间为 500 毫秒
截止日期到期时，在删除副本之前会恢复原生视图，并且会出现延迟情况。
paint 确认被拒绝。

## Android 库

Android 端使用 Gradle 构建 Android 库，并通过 Maven 以 AAR 的形式分发。它不通过 Capacitor 的插件注册机制安装。发布坐标为 `io.github.webview-native-ui:engine:<version>`。使用以下命令构建并验证本地 Maven 发布：

```sh
android/gradlew -p android testDebugUnitTest assembleRelease connectedDebugAndroidTest publishReleasePublicationToVerificationRepository
```

`NativeUIClippedView`是一个低级辅助工具，它应用调用者提供的位置和裁剪设置，而不会重置未更改的尺寸。`NativeUIProjection`负责处理图片的切换和恢复；它不会使用这个辅助工具来布局渲染器。使用此工具的插件负责正常的原生放置和尺寸更新。Android不会采用WKWebView风格的原生溢出绑定方式。高级注册会共享一个窗口观察者，该观察者会保留原始SDK输入，并在销毁时仅移除该注册。

`NativeUISnapshots` 会准备合成的 PixelCopy 图像和本地 PNG 文件，然后从该缓存中覆盖/恢复这些文件。编码操作在 UI 线程上执行；每个所有者只进行一次准备操作。当发生视觉变化和交互时，需要通知该插件，并在卸载时释放令牌。所有视图/生命周期操作都在 UI 线程上执行。该插件保留了修订版本、适用性和回退策略。

对于 SDK 输入顺序、自定义窗口观察以及待处理的视觉无效情况
有关清理工作，请参阅[预交互捕获](../advanced/preinteraction-capture.md)。
该合同与 SDK 注册共享；自定义主机会转发其全部内容。
使用事件字典，而不是维护第二个触摸观察者。

在准备好的 Web 像素显示或退役后，`NativeUIWebReadiness.prepare` 会检查后续 WebView 绘制的准备情况。其 `current` 谓词必须验证所属会话、源生成和图像修订。临时生成的原生副本负责完成这种异步切换；覆盖启动本身并不等待。无论是桥接的确认还是此回调，都无法证明物理显示呈现已经完成。

在切换之间，一个不透明的图像可以保留在另一个不透明的原生视图之下，但是
该政策不得应用于半透明控件：绘制半透明效果
通过查看其自身捕获的外观，可以两次组合内容。选择
针对实际视图和背景的捕获行为，并验证完整性
集成。切勿通过投影图像来合成点击量。

### 半透明 Android 表面

使用COMPOSITED来处理半透明表面，并在背景发生变化时使其失效
更改。条目副本会阻止实时控制覆盖其自身的网页。
image；返回副本可以覆盖原生恢复。调用顺序和清理操作如下
在[原生切换](../advanced/native-handoff.md)中指定。这些图像保留了
捕获的是背景画面，而不是实时视频或不断变化的场景。

消费者集成测试分别属于各自的仓库。引擎CI会执行其浏览器、Swift和Android合约测试，而无需同时检查其他渲染器。

## iOS 上的图像颜色精度

准备好的窗口快照在捕获过程中使用扩展的 Display P3 Float16 位图。
并且被编码为 16 位的 Display P3 PNGs，位于后台队列中。网络投影
直接显示准备好的图像，无需进行 Canvas 或 WebGPU 转换。原生支持
进入和返回副本也使用解码后的PNG格式，因此双方共享相同的资源。
颜色转换后的准备像素。编码与解码
不要进入覆盖转移范围；消费者不需要新的设置或依赖项。

这可以减少宽色域内容中的颜色损失，但无法保证与Liquid完全一致
玻璃外观：原生合成和转换为整数 PNG 仍然可以发生变化
像素。更高的精度也会增加捕获内存和图像大小。现有的
如果准备失败，将应用回退策略。Android会保留其平台捕获路径。

### Liquid Glass的捕获差异

捕获到的 Liquid Glass 控件可能与实时的原生控件有所不同。
当被投射到 WebView 中时。反射边缘高亮和背景
折射或模糊并未被捕获路径完全保留。更高的颜色
单纯的精确度并不能解决这一差异。

![设备截图，对比了在iPhone和iPad上捕获的UIKit标签栏与实时显示的标签栏](../assets/ios-native-capture-comparison.png)

左侧： **iPhone 15 Pro Max，iOS 27.2**. 右侧: **iPad mini（第6代）
iPadOS 27.2**. 每个设备截图都显示了所捕获的内容 **16位显示P3 PNG格式
在 WKWebView 中** 以及 **下方的 live UIKit 标签页**，在相同的尺寸内
那个设备。在这次比较中，iPhone的截图被调整大小，以与iPad的尺寸相匹配。
截图的高度；它们共享的颜色配置文件被保留了下来。这些是物理设备的测试结果，并非模拟器的捕获结果。

系统截图保留了实时外观，但应用程序层面
捕获并不能完全再现它。在测试的 iPhone 上，存在差异。
在未编码的捕获图像以原生形式显示时也会存在
`UIImageView`，在PNG编码或WebView显示之前。绘制整个图像
将`UIWindow`转换为全窗口位图，然后对其进行裁剪，并没有改善效果。
与引擎裁剪后的位图相比的结果。

系统截图是进行此比较的证据，而非替代的引擎。
捕获后端。这些截图是通过开发者工具获取的。
设备已启用开发者模式。应用程序屏幕截图功能，例如 APIs。
ReplayKit需要用户的同意；手动截图同样需要用户的同意。
操作。裁剪系统截图可以保留其捕获的像素，但会
不移除这些收购要求。因此，引擎不会采用这些要求。
这种自动UI切换的路径：普通的投影不应依赖于
开发者模式、截图操作或屏幕录制权限流程。详见
[苹果的 ReplayKit 安全文档](https://support.apple.com/guide/security/replaykit-security-seca5fc039dd/web)。

我们已经向苹果报告了这一限制，并请求提供一种受支持的捕获方式。
无需启动屏幕录制会话即可查看完整外观。请参阅
[Apple 开发者论坛讨论](https://developer.apple.com/forums/thread/853543)。
苹果建议捕获一个包含必要背景的祖先元素；
上述的全窗口对比测试了这种方法。这仍然是一个观察到的现象。
捕获限制，并非苹果公司确认的修复方案或承诺。请进行验证。
在支持背景色的物理设备上，使用半透明的控件。

## 临时存储和应用权限

Prepared images stay in the app's private temporary storage. iOS uses `FileManager.default.temporaryDirectory`. On Android, construct `NativeUISnapshots` 里面有目录 `context.cacheDir`; do not use shared or external storage. Neither platform needs a photo-library or storage permission prompt for this path. No Capacitor Filesystem plugin is required. See [苹果的沙箱目录](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html) 和 [Android的应用特定存储](https://developer.android.com/training/data-storage/app-specific).

`Capacitor.convertFileSrc`将返回的文件URL映射到现有的WebView本地服务器。它不授予任何文件系统权限，也不会上传该图片。如果应用程序设置了内容安全策略，其`img-src`必须允许该URL使用的本地应用来源；不要启用广泛的`file:`访问权限，也不要设置与WebView文件访问无关的设置。

`release(token)` 和 owner teardown 会删除所拥有的快照文件。突然的进程终止可能会导致临时镜像保留，直到操作系统清除缓存或应用程序被卸载；在崩溃后立即删除并不保证能实现。请保持这种存储数据的私密性，并将其视为一次性数据，而非持久性的应用程序数据。

## 与文档绑定的 SDK 视图

使用 `measureProjectionFrame(element)` 测量 DOM 宿主元素。返回的边框和裁剪区域使用视口 CSS 像素，并考虑经过缩放且与坐标轴对齐的溢出祖先元素，包括 slot 和 shadow host。管理原生滚动的渲染器可以传入 `scrollOwner`，将结果转换为容器坐标。使用 `observeProjectionLayout(window, hosts, update)` 监听属性变化、文档和 shadow tree 内的滚动，以及视口大小或位置的变化。只有 DOM 滚动会将事件传给 `update`。需要时可使用 `ResizeObserver` 监听元素尺寸。在清理时，或更换宿主或祖先集合并重新绑定之前，调用返回的函数。

如果应用提供视口裁剪区域，请将同一个回调传给 `bindSnapshotVisibleArea(element, visibleArea)`，并将它当前的返回值作为 `visibleArea` 传给 `measureProjectionFrame`。Engine 在快照移动时按视口坐标裁剪图像。如果回调抛出异常，裁剪区域将保持为空，直到后续读取成功。插件分离宿主时请解除绑定。

在 Android 上，`NativeUIPixelFrame.fromCss(rect, density)` 会验证通过桥接传入的矩形分量，并舍入为设备像素。它接受空裁剪区域，值无效时返回 null。对于固定尺寸的 SDK 视图，`NativeUIScrollHosting.place` 使用与 `NativeUIClippedView.place` 相同的裁剪几何，同时保留 SDK 的轻触操作和 WebView 的拖动手势。

在 iOS 上，第一次启动与文档绑定的会话时，请保留 `NativeUIDocumentObservation(webView:onReplacement:)` 实例。此 WebView 开始加载下一个主文档时会执行其闭包，包括 WebContent 进程终止后重新加载的情况。此时应释放旧文档的资源，丢弃待处理的桥接响应，并通过弱引用捕获会话所有者。

在 Android 上，请在插件销毁回调中释放 SDK 资源（在 Capacitor 中为 `handleOnDestroy`）。使用 `NativeUIActivityLifecycle.runOnUiThread(activity, unavailable, action)` 将 SDK 显示操作加入队列，以便在实际执行时检查 Activity 是否正在结束或已销毁。插件负责清理 SDK 资源并对已取消的操作作出响应。
