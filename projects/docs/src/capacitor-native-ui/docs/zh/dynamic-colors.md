---
title: "Android Dynamic Color"
sourceRevision: "3d9cdf6921c1c187a0a76004aa608a2d818d1828b1bd1dd1c689b53da7492e8e"
---

# Android Dynamic Color

<a id="android-dynamic-colors"></a>

Android Dynamic Color 是可按需使用的 API。应用可读取设备的 Material You 调色板，无需启用 Native UI 投影、更改 Activity 主题或申请壁纸及存储权限。读取颜色无需使用 Ionic。应用内的 SwiftUI/Compose 扩展仍为实验性功能。

## 安装和导入

将插件作为直接的应用程序依赖项进行安装，同步后重新构建。
Android应用。仅更新JavaScript并不能为已安装的APK添加原生方法。

```sh
npm install @webview-native-ui/capacitor-plugin@next
npx cap sync android
npx cap run android
```

使用包根来定义函数和类型：

```ts
import {
  getDynamicColorScheme,
  addDynamicColorListener,
  materialColorRoles,
  type DynamicColorScheme,
  type MaterialColorScheme,
  type MaterialColorRole,
} from '@webview-native-ui/capacitor-plugin';
```

在2.1.3版本中包含了原生获取器和根对象导出功能。较旧的安装版本则…
as 2.1.1需要更新和重新构建原生版本。本指南描述了当前的源代码。
API；取消实验性标识后，该功能将在包含此更新的版本中生效
此更改。请勿使用之前的 `/dynamic-colors` 插件子路径。

## 阅读方案

```ts
const result = await getDynamicColorScheme();
if (result.available) {
  const colors = result.systemDark ? result.dark : result.light;
  console.log(colors.primary, colors.onPrimary);
}
```

`getDynamicColorScheme(): Promise<DynamicColorScheme>` 读取两种表现形式
一次本地调用。它返回一个快照，不会缓存该快照，也不会应用CSS。

| 平台               | 结果                                                           |
| ---------------------- | ---------------------------------------------------------------- |
| Android 12+ (API 31+)  | `{ available: true, systemDark, light, dark }`                   |
| Android 11及更早版本 | `{ available: false, systemDark }`                               |
| iOS / 网页              | `{ available: false, systemDark }`，无需使用原生桥接进行读取 |

`systemDark` 表示 Android 配置中的夜间模式。在 iOS 和 Web 上，其值来自 `prefers-color-scheme: dark`；如果 `matchMedia` 不可用，则为 false。当 `available` 为 false 时，结果不包含 `light` 和 `dark`，请继续使用应用现有的调色板。如果原生读取失败，Promise 会被拒绝，不会返回 `available: false`。

### 颜色合同

每个`MaterialColorScheme`包含不透明的六位数字`#RRGGBB`字符串。十六进制
字母大小写无关。`primary`、`secondary`、`tertiary`、`error`
需要`surface`和`onSurface`；其他角色在公共环境中是可选的。
让开发者能够接受部分模式的类型。当前的 Android 实现
返回每个外观中 `materialColorRoles` 的 46 个名称：

- 强调和前景角色，包括主要/次要/第三级容器。
- 错误与错误容器对。
- Surface、surface-container层级以及surface前景。
- 轮廓（outline）、轮廓变体（outlineVariant）、遮罩（scrim）、反色和固定颜色角色。

使用 `MaterialColorRole` 表示角色名称，使用 `materialColorRoles` 来枚举这些角色。
支持的名称。保留如`primary`这样的背景/前景对。
在渲染它们时使用`onPrimary`。这些值来自AndroidX Material 3的动态版本。
明暗方案；该插件不会从一种种子颜色生成新的调色板
或者展示原始的色调调色板。具体数值取决于设备的系统调色板。

## 观察变化并进行清理

`addDynamicColorListener(listener: () => void)` 返回一个 Promise。其结果为 `PluginListenerHandle`，可调用该句柄的 `remove(): Promise<void>` 方法移除监听器。

Android会在活动恢复和配置发生变化时发出通知。通知
意味着**重新阅读**，而不是说颜色一定改变了。它不包含
这是一个方案，并非连续的壁纸更换订阅。在iOS/Web平台上
该函数返回一个可移除的空操作句柄；请单独查看浏览器显示效果。
在实现自己的控制器时。

在初次读取之前进行注册，以避免在启动过程中发生任何更改而错过这些信息：

```ts
const refresh = async () => {
  const result = await getDynamicColorScheme();
  // Apply or store result here, retaining your fallback when unavailable.
  console.log(result);
};
const handle = await addDynamicColorListener(() => {
  void refresh().catch(console.error);
});
try {
  await refresh();
} catch (error) {
  await handle.remove();
  throw error;
}

// During application teardown:
await handle.remove();
```

对于自定义控制器，合并并发读取操作，并保留最后一次成功操作的结果。
如果刷新失败，可以使用 palette 来处理。下面的 Ionic 控制器负责处理这些细节。

## 适用于Ionic

该插件负责获取颜色；主题则负责转换和CSS生命周期管理。无需调用。
需要调用 `enableNativeUI()` 或其他投影设置。

```ts
import { getDynamicColorScheme, addDynamicColorListener } from '@webview-native-ui/capacitor-plugin';
import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';

const theme = await enableDynamicColors({
  getScheme: getDynamicColorScheme,
  listen: addDynamicColorListener,
  mode: 'system',
  onError: console.error,
});

// On a user appearance preference change:
theme.setMode('dark'); // 'light' and 'system' are also supported.

// During application teardown:
await theme.destroy();
```

安装 MD3 主题，并将 Ionic 的 `dark.class.css` 导入到全局样式表中。
请勿与 `dark.system.css` 或 `dark.always.css` 结合使用。需单独初始化。
浏览器文档中的控制器，在DOM可用后执行；切勿在运行过程中运行它
服务器渲染。请参阅[主题设置与映射指南](/ionic-theme-md3/docs/dynamic-colors)
用于完整的样式表设置、回退规则、错误和外观控制。

没有这个功能，Ionic 调色板仍然足够使用。Material 的角色功能则能提升体验。
在保留明确的Ionic颜色选择的同时，可选标记默认为白色
表面以及独立的浅色/中色/深色调板。成功和警告保持不变
他们的Ionic值。

## 故障排除

- **原生方法未实现：** 更新插件依赖，运行 Capacitor
  同步、重新构建并重新安装 Android 应用程序。同时检查原生二进制文件。
  JavaScript版本。
- **在iOS/Web/旧版Android中无颜色支持：** 预期为`available: false`；保持不变
  现有的调色板。这不是安装失败的情况。
- **壁纸更改不会立即出现：** 返回后再次阅读
  该应用，或请求显式刷新。通知属于生命周期/配置相关。
  无效情况并不保证会立即出现壁纸事件。
- **颜色已读取，但 UI 保持不变：** 此 API 不用于编写 CSS。连接
  主题控制器或在自己的渲染器中应用这些值。
