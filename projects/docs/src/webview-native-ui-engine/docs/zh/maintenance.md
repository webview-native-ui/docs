---
title: "开发与发布"
sourceRevision: "5a3174b50ea047c18e35195e9d624a4c6dcd96189d08997b0fde00c9401eef63"
---

# 开发与发布

在更改或发布引擎本身时，请使用本指南。原生消费者
该工具可以在没有 Node.js 的情况下构建，因此源代码的更改必须重新生成捆绑的运行时环境。
某个版本可能在 Maven 工件可下载之前就发布到 npm 上，因此发布情况
接受性和消费者下载准备情况将在下方单独进行核查。

## 开发

公共入口点分别是 `src/index.ts` 和 `src/ionic.ts`，共享合约位于 `src/types.ts` 中。实现按照责任进行分组：

- `src/native/`:桥梁交通、本地会议、启动和资源 URLs.
- `src/projection/`: 图像传递、投影所有权、事件和样式。
- `src/dom/`: 几何形状、滚动、可见性以及覆盖层的协调。

`npm run build` 将 `src/native/bootstrap.ts` 打包为共享的 WebView 运行时 `runtime/native-ui-engine.js`。Android 直接将它作为资源打包。SwiftPM 要求资源位于目标目录内，因此构建过程还会将它复制到 `ios/Sources/WebViewNativeUIEngine/Resources`。开发时这两个生成文件都由 Git 忽略，但发布标签会包含它们，因此使用 SwiftPM 时无需安装 Node.js。从源码用 Xcode 构建前，请先运行 `npm run build`。请修改 TypeScript 源文件。CI 会重新生成运行时，并验证 npm 和 Maven 包中的文件。

测试遵循它们所保护的职责：

- 位于`tests/native`、`tests/projection`和`tests/dom`下的浏览器测试包含自己的桥接层。
  几何和图像生命周期合约。`tests/cordova/` 对真实消费者进行了测试。
- 在 `tests/controls` 下控制测试，该模块负责Ionic的发现、源/代理选择。
  页面/模态隔离和适配器事件转发。保留通用的引擎计时器。
  图像状态测试在所属层中进行，而不是通过控件重复进行。
- Swift和Android测试自身的原生获取、原始SDK输入、裁剪等。
  拆卸。浏览器模拟无法证明原生绘图或点击/长按操作的效果。

回归测试应因用户可见的契约违反而失败。建议使用输出结果。
私有状态下的资源所有权与输入传递，精确的回调次数
或者 void 方法的返回值。当合同有承诺时，计数非常有用。
一次注册或一次输入传递。使用命名固定选项；扩展
现有情况可以无需其他设置来保护相同的边界。进行测试。
使用可控时钟设置较长的浏览器计时边界；保留实际的SDK输入
在原生测试中识别。

使用 Node.js 24，与 CI 兼容。来自此仓库：

```sh
npm ci
npm run build
npm run lint
npx playwright install chromium
npm test
```

Lint结合了严格的TypeScript检查、标准的ESLint/TypeScript推荐规则，以及对`src`中类型化Promise的检查。脚本和测试会进行语法级别的检查；格式化则由Prettier负责。`npm run format`仅执行格式化操作。Bridge负载和测试模拟对象可以使用显式的`any`；生产边界验证仍然是必要的。显式的`void`标记了后台工作，但不处理被拒绝的Promise。

在 CI 平台上，原生检查会在相应的任务中运行：`npm run lint:swift` 使用 node-swiftlint，并采用 Capacitor 配置；macOS 和 `brew install swiftlint` 则运行 Kotlin 格式检查；`npm run lint:android` 运行 Kotlin 格式化检查，而 Android 则使用 Lint 工具，将警告视为错误（JDK 21 和 Android SDK 36）。使用 `npm run format:swift` 和 `npm run format:kotlin` 来进行原生格式化的处理。Kotlin 使用 ktfmt，因为 Prettier Kotlin 插件无法解析现有的原生测试夹具。

Swift CI将独立工作分配给`swift-package`、`ios-integration`和`ios-consumers`；现有的`swift`检查要求这三个组件都成功完成。包级测试涵盖确定性原生视图、所有权确认以及编码合约的验证。实际的WKWebView导航/滚动跟踪功能以及活跃的UIKit演示功能在`NativeUIHostedTests`环境中与UIApplication一起运行，同时还会处理真实屏幕图像的传输过程。CocoaPod和Cordova的消费者级检查在`ios-consumers`下的并行矩阵作业中执行；而`swift`的验证则要求这两个组件都成功完成。两种原生测试方式都会执行各自的测试套件，包括仅针对应用程序的测试。模拟器的启动在Node.js配置和运行时生成之后进行，以避免与依赖项配置产生冲突；每个作业都会在其选定的设备上进行串行测试。模拟器的准备时间对于包级和托管套件测试限制在两分钟内，每个套件的测试执行时间限制在五分钟内，包级作业的测试执行时间限制在十二分钟内，而托管集成和消费者作业的测试执行时间则限制在二十分钟内。后者的作业包括冷启动的Xcode构建以及模拟器安装；它们之前设定的十二分钟限制可能会导致在验证完成之前就出现构建失败的情况。失败的测试运行会保留其`.xcresult`测试包。`-collect-test-diagnostics never`避免了在系统诊断收集过程中出现的延迟，因为…… [由苹果公司记录](https://developer.apple.com/forums/thread/698054)测试失败、捕获的断言以及固定装置的状态仍然出现在结果包中。没有自动重试功能可以隐藏失败情况。

具体的包排除项位于`.github/workflows/native-ui-engine.yml`中；而托管的选择项则位于`ios/Tests/project.yml`中，具体使用[XcodeGen的测试选择](https://github.com/yonaskolb/XcodeGen/blob/master/Docs/ProjectSpec.md#test-target)。在在不同环境之间移动测试时，请确保它们执行的测试集保持不相交，并且它们的并集仍然包含完整的测试套件。请使用以下命令在本地运行托管的选择项：

```sh
xcodegen generate --spec ios/Tests/project.yml
xcodebuild -project ios/Tests/NativeUIControlsHostedTests.xcodeproj -scheme NativeUIHostedTests -destination 'platform=iOS Simulator,id=<booted simulator UUID>' -parallel-testing-enabled NO test
```

这些检查包括原生测试和Cordova固定装置。Swift API文档使用`///`作为注释；实现说明使用`//`。Swift的大小/复杂性启发式算法不会强制进行状态机拆分或公共API变更；仅使用固定装置的强制解引用/类型转换是允许的，而生产环境则保留这些检查。Swift还在iOS模拟器上进行编译和测试。

该引擎的版本管理与其消费者独立进行。发布顺序为：Maven 发布确认 → npm 引擎；消费者需单独进行升级。npm 版本的发布需要成功通过 Maven 发布流程，且提交的内容需符合标签要求。Maven Central 的发布可能仍处于待定状态：Android 消费者需等待 POM 和 AAR 版本可下载后，才能进行升级；而 iOS 和 Web 消费者则可以立即进行升级。构建或测试命令不会执行任何发布操作。测试内容包括普通 DOM、分数/RTL 几何结构、过时的 ACKs、图像所有权以及原生 WKWebView 滚动跟踪功能；消费者测试仍负责 Ionic/SDK 的集成工作。

仅用于持续集成（CI）的设置、打包命令以及 GitHub 输出都定义在 `.github/workflows/` 目录下。这些脚本保留了运行时构建、可复用的消费者/包验证功能，以及经过测试发布的逻辑（中央状态处理以及 npm 工件比较）。

## Maven发布

在发布标签上手动运行 `Native UI Engine Maven Release` 工作流，并指定准确的 Engine 包版本。标签对应的提交必须先通过 `Native UI Engine` CI。工作流对 AAR、源码归档、生成的 Kotlin API 文档和 Maven 元数据进行签名，只上传一次。Central 报告 `PUBLISHING` 或 `PUBLISHED` 时工作流结束，运行摘要会记录部署 ID 和状态变化。`PUBLISHING` 表示 Central 已验证并接受发布，文件可能仍在分发。npm 发布前会检查同一提交的工作流是否成功，无需等待 Maven Central 分发完成。已发布的坐标不会被覆盖；如果上传超时，请先在 Central 中查看此次部署的状态。

通过 `CENTRAL_USERNAME`、`CENTRAL_PASSWORD`（中央用户的令牌）、`MAVEN_SIGNING_KEY`（ASCII-armored 私钥）和 `MAVEN_SIGNING_PASSWORD` 配置仓库的 Actions 密钥。签名公钥必须对中央用户可用。GitHub 密钥仅适用于此仓库。

对于本地打包验证，请运行 `python3 scripts/native-ui-engine-release/verify.py`，并指定参数：JDK=21，Android、SDK=36，GnuPG。该工具会生成一次性密钥，验证签名和校验和，并删除测试用的 ZIP，而无需上传到服务器。发布时，系统始终会从干净的输出结果中重新生成文件，并使用真实的签名密钥进行发布。请在相应的 npm 版本发布之前，先发布其 Maven 工件，包括预发布版本。

## 维护者发布设置

为 npm、SwiftPM 和 Maven 发布相同版本；消费者会固定使用匹配的版本
这些发行版之间的版本差异。

npm 组织中的 `webview-native-ui` 和 Maven Central 命名空间中的 `io.github.webview-native-ui` 已注册。请维护 `webview-native-ui/engine` 的 npm 可信发布，维护 `release.yml` 工作流程，并在本仓库中提供上述 Maven 密钥。凭据不会通过移动源文件来复制。

1. 运行 **准备发布** (`prepare-release.yml`) on `main` and select `major`, `minor`, `patch` 或者 `revision`. No local build, commit or tag is needed.
2. 该工作流程通过 npm 更新版本，构建并验证包，然后推送一个仅包含版本的 main 提交，以及一个包含生成资源的单独发布提交/标签。该流程会显式地在该标签上启动 `Native UI Engine` 验证，并创建一个包含生成发布说明的 GitHub 发布草稿。
3. 审核并编辑发布说明。在标签验证通过之后，使用该标签发送`native-ui-engine-release.yml`，并附带精确的软件包版本。
4. 一旦Maven发布成功，就发布GitHub版本草稿。这里的`PUBLISHING`指的是上传接受状态，而不是下载准备状态；在备注中提及任何未完成的Android分发工作。`release.yml`会在发布到npm之前验证标签、包版本、CI以及Maven接受情况（`next`用于修订版本，`latest`用于稳定版本）。

版本递增遵循 npm SemVer 规则；`revision` 对应 `prerelease`：

| 当前   | 选择 | 下一页      |
| --------- | --------- | --------- |
| `1.2.3`   | 主要版本     | `2.0.0`   |
| `1.2.3`   | 小问题     | `1.3.0`   |
| `1.2.3`   | 补丁     | `1.2.4`   |
| `1.2.3`   | 修订版  | `1.2.4-0` |
| `1.2.4-0` | 修订版  | `1.2.4-1` |
| `1.2.4-2` | 补丁     | `1.2.4`   |
| `1.3.0-2` | 小问题     | `1.3.0`   |
| `2.0.0-2` | 主要版本     | `2.0.0`   |

生成的运行时提交不会进入主分支的历史记录。CI准备阶段会原子性地推送主分支和发布标签，不会强制操作。发布仅接受包含两个生成资源且未修改其他文件的子分支。npm会在发布前重新构建并检查运行时；Maven会从相同的测试标签中打包运行时。

如果在推送之前准备失败，请重新执行准备操作。如果主版本和标签已经推送，请不要重新执行准备操作（该操作会请求另一个版本），也不要移动标签。如果验证没有开始，请手动在现有标签上运行`Native UI Engine`，如果缺少该标签，请为该标签创建发布草稿。这还可以恢复在推送、验证分发和草稿创建之间的失败。现有的标签和已发布的工件不会被覆盖。

没有构建或测试命令会发布包。现有的 npm/Maven 版本永远不会被覆盖。

要重新运行现有标签的发布验证，请选择该标签作为工作流程引用和`tag`输入：`gh workflow run release.yml --ref vX.Y.Z -f tag=vX.Y.Z`。这将使用保存在该发布中的工作流程，包括那些早于仅发布提交布局的旧标签。它会检查原始带标签的提交，并且只有当现有包内容匹配时，才会跳过npm发布。保持标签不变。发布工具会使用与CI匹配的Node.js 24内置的npm。

[文档概述](README.md)

## 原生PNG文件格式

已检入的原生工件让消费者能够构建
无需Rust或NDK。对Rust编解码器、C头文件或JNI接口所做的更改
在同一次变更中重新生成所有二进制文件。

使用 Rust 1.99.1（CI 固定的工具链），在 macOS 上使用 Xcode，在 Android NDK 29 上运行。
Rust的`aarch64-apple-ios`、`aarch64-apple-ios-sim`、`x86_64-apple-ios`
`aarch64-linux-android`、`armv7-linux-androideabi`、`i686-linux-android`
`x86_64-linux-android` 目标。然后运行：

```sh
cargo test --locked --manifest-path native/png/Cargo.toml
cargo clippy --locked --manifest-path native/png/Cargo.toml --all-targets -- -D warnings
python3 scripts/build-native-png.py --ndk "$ANDROID_NDK_HOME"
python3 scripts/verify-native-png.py
npm run build
npm run test:package
```

提交 `native/png`、`native/include`、`native/android`、`native/artifacts`
将`native/licenses`与共享的iOS许可证资源整合在一起。
XCFramework 支持 arm64 设备和 arm64/x86_64 模拟器。Android
该工件包含 arm64-v8a、armeabi-v7a、x86 和 x86_64 架构，采用 16 KiB 的 ELF 对齐方式。
以及保留 JNI 类/方法名称的消费者规则。Rust 依赖项和标准库说明仅保留在
`ios/Sources/WebViewNativeUIEngine/Resources/NativeUIPngLicenses`，由 SwiftPM 提供
并直接将其打包到 CocoaPods 中。Android 会将同一个目录复制到其系统中。
生成的资源和源档案。`native/licenses` 仅包含
Android NDK已注意到。请勿提交共享通知的副本。在源/二进制哈希清单会拒绝过时的组合之前。
打包。 `--platform ios` 或 `android` 可以帮助进行本地迭代；发布版本必须
完成完整构建，并验证`all-build.json`文件。

Android连接测试必须在选择目标模拟器时明确指定。
其他设备已连接：

```sh
ANDROID_SERIAL=emulator-5554 android/gradlew -p android :connectedDebugAndroidTest
```

图像复用集成测试包括移动性、内容无效处理以及数据交接方面的验证。
以及指定 iOS 模拟器上的文件清理：

```sh
python3 scripts/verify-image-reuse.py --device <booted-simulator-UUID>
```
