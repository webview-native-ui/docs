---
title: "Android 动态配色"
sourceRevision: "673b964a9b140c6feb69bcddda8f9cbb4174ec888563fb91ebd93ba735383345"
---

# Android Dynamic Color

<a id="android-dynamic-colors"></a>

Android、Dynamic Color是自愿参与的。Android 12+提供明暗两种材质颜色。
方案；此包使用 Ionic Docs 颜色生成器来转换它们的角色
算法。较旧的 Android、iOS 和 Web 版本使用现有的 Ionic 调色板和组件颜色默认值。
查看[颜色系统](color-system.md)：仅使用Ionic调色板就足够了；原生
材料角色仅用于细化可选的CSS标记。

导入 `getDynamicColorScheme` 和 `addDynamicColorListener`
来自 `@webview-native-ui/capacitor-plugin` 根入口点的 APIs。不激活原生功能。
需要UI预览。主题转换工具仍然可用。
`@rdlabo/ionic-theme-md3/dynamic-colors`.

## 设备颜色示例

Pixel 8a运行Android 17系统，可启用Material You颜色主题。默认设置
该主题与 Ionic 自带的调色板兼容；这些截图展示了额外的原生功能。
在明暗外观中的颜色整合。

<img src="../screenshots/android17-light.png" alt="Optional Material You colors in light appearance" width="270"> <img src="../screenshots/android17-dark.png" alt="Optional Material You colors in dark appearance" width="270">

## 设置

在您的 Capacitor 应用中安装主题和原生提供者：

```sh
npm install @rdlabo/ionic-theme-md3 @webview-native-ui/capacitor-plugin@next
npx cap sync android
npx cap run android
```

该插件的根出口和原生获取器已包含在2.1.3版本中；这是一个较旧的原生版本。
二进制版本（例如 2.1.1）必须重新构建，而不仅仅是提供新的 JavaScript。
请使用 9.2.0 或更高版本的主题来进行以下映射操作。
[插件指南](/capacitor-native-ui/docs/dynamic-colors)
文档的可用性、角色类型以及原生通知。

请遵循[Ionic的主题安装指南](../README.md)以及主题样式表的排序规则。
在全局样式表中包含基于类的深色调色板：

```scss
@import '@ionic/core/css/palettes/dark.class.css';
```

对于 Ionic Angular，`@ionic/angular/css/palettes/dark.class.css` 与之对应。
在浏览器中，应用程序启动时初始化一次，前提是DOM已经存在。
此辅助工具会写入文档，且不得在服务器渲染期间运行。

```ts
import { getDynamicColorScheme, addDynamicColorListener } from '@webview-native-ui/capacitor-plugin';
import { enableDynamicColors } from '@rdlabo/ionic-theme-md3/dynamic-colors';

const theme = await enableDynamicColors({
  getScheme: getDynamicColorScheme,
  listen: addDynamicColorListener,
  mode: 'system',
  onError: console.error,
});

// These switches use the cached palettes without a native call.
theme.setMode('dark');
theme.setMode('light');
theme.setMode('system');

await theme.refresh(); // Optional explicit wallpaper/palette refresh.

// During application teardown, not immediately after initialization:
await theme.destroy(); // Unsubscribe and restore original root properties/class.
```

## 外观和生命周期

也不要导入 `dark.system.css`
`dark.always.css`：此控制器拥有`ion-palette-dark`类。
`document.documentElement` 和根 `color-scheme` 属性。保持全局性
该根节点的调色板覆盖；主体或单个组件上的变量
可以覆盖继承的根值。

- `system`（默认）：遵循设备的外观风格。
- `light`：即使设备切换到暗模式，也能保持明亮。
- `dark`：即使设备切换到光线较暗的环境，仍然保持深色状态。

原生应用恢复运行或配置发生变化、文档恢复运行或可见性改变，以及浏览器外观变化都会触发刷新。并发请求共享一个桥接读取。
两种方案会一起获取；未改变的调色板将跳过转换。
未更改的属性会跳过CSS重写。刷新错误会保留最后生效的状态。
调色板。自动刷新失败时会触发`onError`事件；调用者可以手动调用`theme.refresh()`来手动处理这种情况。
初始化错误会拒绝并清理相关资源。
每个文档可能只有一个控制器。在应用程序卸载时调用`destroy()`方法。

| 控制器方法 | 行为                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `setMode(mode)`   | 通过缓存方案同步选择`system`、`light`或`dark`模式；不支持原生读取。           |
| `refresh()`       | 再次阅读并应用所选的外观；失败时则拒绝。                              |
| `destroy()`       | 移除监听器，并恢复原始的内联属性和深色类；可以再次安全调用。 |

当`available`为false时，控制器会保留/恢复应用程序的状态。
在仍然管理所选外观的同时，使用调色板。初始化失败
会使 `enableDynamicColors()` 返回的 Promise 被拒绝，并清理了监听器；`onError`
处理自动刷新错误，而不处理初始化或显式的`refresh()`调用。
不要让第二个外观控制器编写相同的基础类/属性。
可选的`document`选项用于指定特定的浏览器文档。

## 映射

| 材料角色                                                                     | Ionic令牌               |
| --------------------------------------------------------------------------------- | ------------------------- |
| 主要/次要/第三级                                                    | 对应的命名颜色 |
| 错误                                                                             | 危险                    |
| 浅色背景下的surfaceContainerLowest / 深色背景下的surfaceContainerLow（深色背景时的替代方案）  | 背景颜色          |
| 浅色模式使用 surfaceContainerLow，深色模式使用 surfaceContainerHighest（表面样式回退） | 光线                     |
| 概述（表面/onSurface中点替代方案）                                     | 中等                    |
| onSurface                                                                         | 深色                      |
| onSurface                                                                         | 文本颜色                |

原生桥接为两种模式提供了支持的 Material 颜色角色；
原有的六个字段仍然是兼容性输入，而额外的角色则……
在 TypeScript 合约中是可选的。命名颜色可以生成基础颜色、RGB 颜色、对比度等。
与RGB、阴影和色调进行对比。主要色、次要色、第三色和危险色的使用方式如下。
提供了 `onPrimary`、`onSecondary`、`onTertiary` 和 `onError` 这些角色，以便进行对比
并对比 RGB。缺失的角色将分别采用 Ionic 的黑色/白色进行替代。
对比比例比较。阴影/色调生成以及浅色/中色/深色调色板
保留Ionic计算。当存在时，MD3组件也会使用提供的`on*`角色。背景和文本会生成独立的步骤50到步骤950的标记。
还提供了旧的`--ion-color-step-*`别名。成功和警告状态仍保留原有的Ionic颜色值。浅色、中色和深色遵循设备中性调色板；它们的RGB值、对比度、阴影和色调值是共同生成的。浅色基础使用surfaceContainerLowest（白色），而深色基础使用surfaceContainerLow。较旧的六角色方案在背景/浅色情况下会回退到surface，而在中色情况下则使用surface/onSurface作为中间值。

默认光表面仍为白色:内容、菜单、工具栏、TabBar、卡片、列表/物件和Modal/Popover/Alert/ActionSheet。 在暗模式下,页面和上覆贝壳使用surfaceContainerLow,而工具栏、TabBar、卡和列表/物件使用surfaceContainerHigh。命名的光调色盘在暗模式下使用surfaceContainerHighest,保存页面、面板和浅色表面的顺序,而不是将其全部平整为黑色。这些作用在每一个组成部分中都得到了解析,因此本地覆盖将继续工作。没有可选的角色,现有的Ionic背景变量仍然处于后退状态。

显式的Material变量（填充/勾勒的卡片以及具有色调/高亮效果的按钮）、搜索字段、加载指示器以及反向Toast界面仍保持其特定的功能。显式的颜色属性以及md3-disabled属性将继续优先于默认组件的颜色设置。

提供的原生角色也变成了可选的 `--md-sys-color-*` 标记，这些标记由...使用。
MD3组件。缺少可选角色时，将回退到本地/用户覆盖设置。
基于Ionic的CSS回退方案，包括在切换模式或刷新时使用。
例如，明确的`color="light"`会保持Ionic的浅色角色，同时遵循其生成的设备中性调色板。

对于不需要修改DOM的转换，可以使用`materialToIonicColors(scheme)`来实现。
Ionic变量和`materialToMd3Colors(partialRoles)`用于可选的MD3令牌。
这两个转换函数都返回 `Record<string, string>` 类型的 CSS 变量映射。
`materialToIonicColors` 需要六个必需的 `MaterialColorScheme` 角色；
`materialToMd3Colors` 接受 `MaterialColorRole` 名称的任何子集，并输出
仅包含提供的角色。输入为不透明的`#RRGGBB`字符串；提供的输入无效。
颜色设置会抛出`TypeError`。该函数既不会写入DOM，也不会调用桥接层。
未使用任何运行时颜色库依赖项。
算法归属和上游许可证在 `THIRD_PARTY_NOTICES.md` 中有所说明。

## 故障排除与验证

- **不支持动态颜色：**需要Android 12及以上版本。在其他平台上使用Ionic
  调色板保持激活状态；这是预期中的回退行为。
- **未实现原生获取器：** 请更新插件、同步、重新构建
  重新安装原生应用。仅更新网页资源是不够的。
- **深色模式冲突：** 仅使用基于类的深色调色板，并让一个
  控制器拥有根类。检查可能覆盖的本体/组件，这些覆盖可能会产生阴影效果。
  根变量。
- **刷新失败：** 自动失败会触发`onError`函数，并保留最后一次的状态。
  工作调色板。在调用者中捕获明确的`refresh()`失败情况。
- **一个组件忽略了一个角色：**检查其明确的`color`、`md3-disabled`属性。
  组件CSS变量以及[消费者表格](color-system.md#component-assignments)。

演示包括系统/浅色/深色控制选项。其输入的桥接适配器也
支持仅限浏览器的构建版本；Android仍需要包含原生插件的版本。
`getDynamicColorScheme`。该适配器是演示性基础设施，并非公开导入的内容。
应用程序的模板。

在安装 root 和 demo 依赖项后，运行 `npm run test:dynamic-colors`。
浏览器图像测试使用的是录制的 Android 颜色，因此不需要附加任何东西。
设备。截图基线更新会贯穿 PR 的 `/update-screenshots` 和 CI 阶段。

[前景对变化](https://github.com/webview-native-ui/ionic-theme-md3/pull/67)
在运行 Android 17 的 Pixel 8a 上进行了测试：四个具有明确颜色的 Ionic 按钮
两种模式下都匹配了原生背景/前景值。最终版本为Ionic 8和9。
CI 通过了 34 个单元测试和 265 个端到端测试，没有出现异常结果。这是颜色对
验证，而非全设备级别的 UI 或壁纸更换的验收。

## 验证说明

历史集成测量（非完整主题接受度；参见[Android 16评估证据](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/android16-2026-11-07.md)）。在Android 15（API 35）模拟器上验证：两种原生方案与应用方案一致。
Ionic令牌；系统外观遵循Android风格；明确支持明暗模式
在 OS 的变更中进行了修复。浏览器 E2E 测试验证同一套外观策略。单元测试覆盖调色板变化、应用恢复运行和配置变化的通知、请求执行期间失效、跳过无变化的更新、错误处理和资源清理。

在那次历史性的集成测试中，扩展的46角色API得到了验证。
在 Android 模拟器中：每个原生角色都匹配了其 `--md-sys-color-*` 值。Ionic 8 和 9 的浏览器测试仅涵盖 Ionic 版本。
备用方案、可选的覆盖选项、明确的颜色调色板以及每个组件的退出选项；
一个单独的测试会禁用应用程序的JavaScript。
[2026-11-07 截图更新 CI](https://github.com/webview-native-ui/ionic-theme-md3/actions/runs/42332891975)
在 Ionic 8 和 9 版本上分别进行了 141 次测试，其中包括 84 张明暗背景的截图。
请参阅[Ionic颜色继承审查](https://github.com/webview-native-ui/ionic-theme-md3/blob/v9.3.0/docs/validation/ionic-color-inheritance-2026-11-07.md)
针对该历史性的颜色策略修正，以及其仅限浏览器验证的范围。

本地 WebView 对扩展 API 的测量结果（连续 30 次原生读取）
1,000次加热转换迭代后，中位时间约为9毫秒，90%的时间范围约为21毫秒。
用于获取，并将这两种方案转换为 Ionic 大约需要 0.6 毫秒。
MD3变量。这些是调试模拟器的观察结果，并非设备范围内的性能数据。
保证；转换不包括CSS渲染。仅使用Ionic的常规主题设置
CSS直接进行转换，不会执行转换或调用桥接。

物理设备壁纸更换功能尚未得到验证。这是一个由外壳驱动的预设功能。
在这个模拟器上的更改导致 WebView 重新启动，而没有改变原生颜色。
值，因此无法建立端到端的壁纸更换行为。测试
设置已被移除，原始调色板已恢复。
