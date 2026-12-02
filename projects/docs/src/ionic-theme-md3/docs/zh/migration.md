---
title: "迁移"
sourceRevision: "9d19a05d8d1d58ccdb7b77346a83366ed4af95adae5c5d1b7320322b84b9c849"
---

# 迁移

请按照升序顺序，审查所有比当前安装的版本更新的章节。例如，在从 1.x 升级到 9.0.0 时，在完成 2.0.0 的迁移步骤之后，再审查 9.0.0 版本。

版本化的章节列出了需要应用代码或配置更新的更改。以下的设置简化是可选的。

## 可选：简化设置过程

主题样式表和`md3ThemeConfig`提供了更简洁的设置方式。现有的各个组件
stylesheet路径和动画导出仍然被支持。应用程序可以采用这种方式。
主题样式表和配置对象是独立存在的。

### 替换主题样式表导入

```diff
 @import '@ionic/core/css/palettes/dark.system.css';
- @import '@rdlabo/ionic-theme-md3/dist/css/default-variables.css';
- @import '@rdlabo/ionic-theme-md3/dist/css/ionic-theme-md3.css';
+ @import '@rdlabo/ionic-theme-md3/styles/theme.css';
```

保持应用程序已选择的Ionic深色调色板。示例使用了
系统外观；由类控制且始终处于深色状态的应用程序会保持它们的
相应的调色板。在这些导入之前，保持Ionic的基础样式。
在这些之后，应用程序会覆盖设置。MD3提供了一种由这些模式共享的主题样式表。

### 替换动画线路

对于已经使用 Material Design 模式的应用程序，请按照以下步骤进行手动设置。

```diff
- import { mdTransitionAnimation } from '@rdlabo/ionic-theme-md3';
+ import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

- const ionicConfig = {
-   mode: 'md' as const,
-   navAnimation: mdTransitionAnimation,
- };
+ const ionicConfig = {
+   ...md3ThemeConfig,
+   // animated: false,
+ };
```

将对象传递给您现有的框架初始化器。主题配置
设置 `mode: 'md'`，并匹配 MD3 过渡效果。适用于那些选择这种方式的应用程序。
根据平台选择外观，为所选模式配置相应的设置：

```ts
import { isPlatform } from '@ionic/core';
import { md3ThemeConfig } from '@rdlabo/ionic-theme-md3';

const ionicConfig = {
  ...(isPlatform('ios') ? { mode: 'ios' as const } : md3ThemeConfig),
  // animated: false,
};
```

应用程序拥有模式选择功能。通过选择现有的显式模式来保留该模式。
匹配的主题配置。将应用程序设置放在括号之后。
自定义动画具有优先权，包括明确的优先级。
`navAnimation: undefined` 是 Ionic 的默认过渡效果。请参阅 [setup](setup.md)。
用于框架导入以及各个API的[配置](configuration.md)
以及组合主题选择。Android、Dynamic Color继续使用Ionic的
[基于类的调色板](dynamic-colors.md)。

## 迁移至9.2.0：Android设置对齐方式

不需要模板迁移。请查看用于补偿的应用程序CSS。
在采用此更新之前，之前的主题尺寸：

| 组件                   | 上一主题                                | 更新主题                               |
| --------------------------- | --------------------------------------------- | ------------------------------------------- |
| 标准模式切换             | 52×32像素的轨道，24像素的缩略图                     | 52×28px 轨道，20px 缩略图                   |
| 常规工具栏标题       | 20px; 4px start padding beside start controls | 22px / 28px 行；12px 起始填充        |
| 两行内嵌项标题   | 18.4px，字体权重500                            | 16px，字体权重400；注释14px                 |
| 分组项最小高度 | 48像素                                          | 56px; 包含单选按钮的控制项 72px   |
| 带标题的插入列表          | 附加列表边距/填充                | 56px 标题；无需额外的块级边距/填充 |

这些是主题的默认设置，而非固定的内容高度。包装和应用程序
尺寸覆盖仍然可用。请参阅[列表尺寸](using-ion-item-group.md#sizing-and-overrides)
以及[Android 设置外观](android-settings.md)中的示例。

演示不再自动添加横幅/复选框图标。适用于以下应用程序：
明确调用 `applyToggleStateIcons` 以保持该行为；移除该调用并运行
如果需要无图标的切换功能，可以进行清理。Ionic的`enableOnOffLabels`保持不变。
支持的。

现在，主要主题在CSS中包含了其MD字体默认样式。在Ionic核心之后加载它。
样式。现有的`--ion-font-family`覆盖会保留优先级；当没有应用程序时
字体已设置，浏览器会使用本地可用的 Google Sans Flex 字体，然后正常显示。
备用堆栈。不需要TypeScript字体辅助工具或额外的样式表。请查看
在支持的设备和操作系统中实现文本换行功能；字体并未进行捆绑。

返回图标仍由 Ionic 管理。命名颜色、Material You 映射以及
每个按钮的图标覆盖仍然保留其含义。

## 迁移到9.0.0

版本9将主题的主要版本与Ionic Framework 9保持一致。除了之前迁移部分中记录的那些变更外，没有引入其他破坏性变更。

Ionic 8和Ionic 9都仍然受到支持。版本9需要`@ionic/core >=8.8.0 <10`。

## 迁移到2.0.0版本

### 将`.header-item-group`重命名为`.item-group-header`

用作部分标题的`ion-item-group`类已更名，以与其所修饰的元素保持一致。请在所有应用程序模板和样式中替换所有出现的`.header-item-group`。

```diff
- <ion-item-group class="header-item-group">
+ <ion-item-group class="item-group-header">
    ...
  </ion-item-group>
```

旧的类不再受主题的样式影响。此重命名也适用于与`@rdlabo/ionic-theme-ios26`共享的标记。
