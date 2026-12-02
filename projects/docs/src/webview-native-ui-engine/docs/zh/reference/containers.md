---
title: "投影容器支持"
sourceRevision: "2b43932d67b363d7b94387fa7a9040a0c925ee4962f62b0c30bd2debf064a431"
---

# 投影容器支持

选择占据原生表面预定位置的现有DOM元素和Web层。这些规则适用于`projectionSelector`以及传递给`createWebProjectionScope`的元素，适用于Capacitor和Cordova。

**⭕️** 表示在指定条件下，该元素可以包含 Engine 的投影图像。**❌** 表示这不是一个受支持的直接目标；请选择合适的周围容器。这是一个 DOM 展示契约，并不保证 Engine 会实现该组件的原生控制、交互或动画功能。原生捕获资格是另一个独立的要求。

## 共享需求

- 提供一个具有非零、未分割布局框的连接HTML元素。其大小、位置和层位由应用程序决定。对于内联主机，使用`display: inline-block`或`block`，并为其指定适当的尺寸。
- `projectionSelector` 使用文档的 CSS 选择器（ID、类、属性或后代选择器）。它必须精确匹配一个元素，并且不会进入 Shadow DOM。如果找不到匹配的元素，可以在之后创建该元素；零个或多个匹配项都可以保持原生元素的隐藏状态。
- 保留的图像会被插入到元素的开放 ShadowRoot 中，或者作为 light DOM 的子元素。封闭 Shadow DOM 内的内容必须继承宿主元素的可见性，并需提供一个可以显示图像的插槽。
- 只有具有可见布局框的覆盖层、折叠项或非活动页面才符合此条件。不要为了将其用作目的地而强制显示隐藏的配置元素。
- 主机/祖先的裁剪、不透明度、变换和滤镜仍然会影响图像。该图像是非交互式的，会固定捕获的外观。有关原生捕获限制，请参阅[投影参考](projection.md#dom-and-native-surface-requirements)，有关DOM突变观察器的排除情况，请参阅[渲染器指南](../advanced/web-projection.md)。

## HTML容器

| 容器元素                                         | 示例                                                              | 支持 | 注意事项                                                                                                                                     |
| --------------------------------------------------------- | -------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 块容器                                           | `div`, `section`, `nav`, `article`, `header`, `footer`               | ⭕️      | 为容器指定所需的大小和Web层。                                                                                       |
| 内联容器                                          | `span`, `a`, `label`                                                 | ⭕️      | 使用 `inline-block` 或 `block`；包裹的内嵌文本并非单一投影面。                                                    |
| 按钮                                                    | `button`                                                             | ⭕️      | 原有的按钮、监听器和值仍然保留；图片不会接收到点击事件。                                                      |
| 没有 Shadow DOM 的自定义元素                         | `native-ad`                                                          | ⭕️      | 提供一个布局框，并允许包含一个图片子元素。                                                                                            |
| 具有开放 Shadow DOM 的自定义元素                       | `native-control`                                                     | ⭕️      | 引擎会直接将图片插入到开放的根元素中，并在投影过程中隐藏备用内容。                                      |
| 具有封闭 Shadow DOM 和合适插槽的自定义元素 | 默认插槽的`native-control`                                 | ⭕️      | 图片必须有明显的插槽；内部内容必须继承宿主的可见性。引擎无法在封闭的根目录下执行规则。 |
| 具有不可访问渲染内容的自定义元素        | 没有合适位置的封闭根节点                                  | ❌      | 使用外部容器；light-DOM图像将无法显示。                                                                          |
| 原生表单控件                                       | `select`, `input`, `textarea`                                        | ❌      | 直接作用域被拒绝。将控件包裹起来；其值和监听器会被保留。                                                      |
| 替换媒体或绘图表面                         | `img`, `canvas`, `video`, `audio`, `iframe`, `embed`, `object`       | ❌      | 直接作用域被拒绝。请使用容器来包裹内容。                                                                           |
| 空元素                                              | `br`, `hr`, `area`, `base`, `link`, `meta`, `source`, `track`, `wbr` | ❌      | 直接作用域被拒绝；这些作用域不能包含投影图像。                                                                       |
| 配置或特殊子渲染元素          | `option`, `optgroup`, `template`                                     | ❌      | 通过 HTMLElement 的 accept 方法并不能使图片成为可渲染的子元素。建议使用普通的容器。                                       |
| 非HTML元素                                          | `svg`, SVG `g`, MathML `math`                                        | ❌      | 使用 HTML 包装器，而不是 SVG/MathML 节点本身。                                                                                      |
| 没有可用框的元素                              | `display: none`, `display: contents`, 零大小                      | ❌      | 选择一个具有预期尺寸的可见容器。                                                                                  |
| 伪元素                                            | `::before`, `::after`                                                | ❌      | 不是DOM元素，无法作为范围进行选择。两者都可供应用程序的CSS使用。                                       |

## Ionic 元素

以下清单涵盖了[Ionic API索引](https://ionicframework.com/docs/api)中的所有组件，每个元素对应一行。该清单已针对`@ionic/core` **9.0.9**版本进行了验证；`ion-icon`由Ionicons提供。最后的表格单独列出了该版本中附带的其他内部组件。

Ionic自定义元素并非与HTML中同名元素：例如`ion-select`、`ion-input`、`ion-textarea`和`ion-img`可以作为图片容器，而HTML中的`select`、`input`、`textarea`和`img`则无法作为图片容器。下面的每个⭕️元素仍然需要遵循上述共享布局条件以及Ionic组件的正常父级/上下文。

### 按钮和工具栏

| 容器元素   | 示例                         | 支持 | 注意事项                                                                                |
| ------------------- | ------------------------------- | ------- | ------------------------------------------------------------------------------------ |
| `ion-button`        | `ion-button#native-slot`        | ⭕️      | 使用具有预期布局框的可见主机。                                   |
| `ion-buttons`       | `ion-buttons#native-slot`       | ⭕️      | 使用具有预期布局框的可见主机。                                   |
| `ion-back-button`   | `ion-back-button#native-slot`   | ⭕️      | 需要有一个返回目的地或 defaultHref 以保持可见。                        |
| `ion-menu-button`   | `ion-menu-button#native-slot`   | ⭕️      | 需要有一个可用的菜单，或者设置为 autoHide=false。                                       |
| `ion-toolbar`       | `ion-toolbar#native-slot`       | ⭕️      | 使用具有预期布局框的可见主机。                                   |
| `ion-header`        | `ion-header#native-slot`        | ⭕️      | 使用具有预期布局框的可见主机。                                   |
| `ion-footer`        | `ion-footer#native-slot`        | ⭕️      | 使用具有预期布局框的可见主机。                                   |
| `ion-title`         | `ion-title#native-slot`         | ⭕️      | 使用具有预期布局框的可见主机。                                   |
| `ion-ripple-effect` | `ion-ripple-effect#native-slot` | ⭕️      | 一个被捕获的装饰性表面，而不是一个按钮。建议使用拥有该表面的按钮作为控件。 |

### 表单与选择

| 容器元素           | 示例                                 | 支持 | 注意事项                                                                                               |
| --------------------------- | --------------------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| `ion-checkbox`              | `ion-checkbox#native-slot`              | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-input`                 | `ion-input#native-slot`                 | ⭕️      | 主机受到支持；其内部的HTML输入不是目标。                                |
| `ion-input-otp`             | `ion-input-otp#native-slot`             | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-input-password-toggle` | `ion-input-password-toggle#native-slot` | ⭕️      | 在 ion-input 内部使用；给宿主一个内联块级盒子，以避免内联基线偏移。           |
| `ion-textarea`              | `ion-textarea#native-slot`              | ⭕️      | 主机受到支持；其内部的HTML文本区域并非目标位置。                             |
| `ion-radio`                 | `ion-radio#native-slot`                 | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-radio-group`           | `ion-radio-group#native-slot`           | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-range`                 | `ion-range#native-slot`                 | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-searchbar`             | `ion-searchbar#native-slot`             | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-select`                | `ion-select#native-slot`                | ⭕️      | 该主机得到了支持。其单独提供的选项不是主机镜像的一部分。      |
| `ion-select-option`         | `ion-select-option#native-slot`         | ❌      | 离子选择配置；没有独立的渲染框。请选择离子选择。                |
| `ion-toggle`                | `ion-toggle#native-slot`                | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-datetime`              | `ion-datetime#native-slot`              | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-datetime-button`       | `ion-datetime-button#native-slot`       | ⭕️      | 连接预定的离子-日期时间；打开的选择器是一个独立的界面。                         |
| `ion-picker`                | `ion-picker#native-slot`                | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-picker-column`         | `ion-picker-column#native-slot`         | ⭕️      | 使用具有预期布局框的可见主机。                                                  |
| `ion-picker-column-option`  | `ion-picker-column-option#native-slot`  | ⭕️      | 渲染后的选择项，与非渲染的离子选择项不同。保留其选择列父级。 |

### 内容和布局

| 容器元素 | 示例                      | 支持 | 注意事项                                                                                          |
| ----------------- | ---------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `ion-app`         | `ion-app#native-slot`        | ⭕️      | 适用于整个应用级别的盒子，而不是单个嵌套控件。                                       |
| `ion-content`     | `ion-content#native-slot`    | ⭕️      | 针对外部内容表面；对于单个滚动控件，请选择其自身的容器。 |
| `ion-grid`        | `ion-grid#native-slot`       | ⭕️      | 使用具有预期布局框的可见主机。                                             |
| `ion-row`         | `ion-row#native-slot`        | ⭕️      | 使用具有预期布局框的可见主机。                                             |
| `ion-col`         | `ion-col#native-slot`        | ⭕️      | 使用具有预期布局框的可见主机。                                             |
| `ion-split-pane`  | `ion-split-pane#native-slot` | ⭕️      | 适用于全分割布局；选择一个子容器来容纳一个面板。                          |

### 卡片、文本和媒体

| 容器元素   | 示例                         | 支持 | 注意事项                                                                                 |
| ------------------- | ------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `ion-card`          | `ion-card#native-slot`          | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-card-content`  | `ion-card-content#native-slot`  | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-card-header`   | `ion-card-header#native-slot`   | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-card-title`    | `ion-card-title#native-slot`    | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-card-subtitle` | `ion-card-subtitle#native-slot` | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-text`          | `ion-text#native-slot`          | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-label`         | `ion-label#native-slot`         | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-note`          | `ion-note#native-slot`          | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-badge`         | `ion-badge#native-slot`         | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-chip`          | `ion-chip#native-slot`          | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-avatar`        | `ion-avatar#native-slot`        | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-thumbnail`     | `ion-thumbnail#native-slot`     | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-img`           | `ion-img#native-slot`           | ⭕️      | 请选择Ionic主机，而不是内部的HTML图片。请等待指定的图片尺寸出现。   |
| `ion-icon`          | `ion-icon#native-slot`          | ⭕️      | 使用具有预期布局框的可见主机。                                    |
| `ion-skeleton-text` | `ion-skeleton-text#native-slot` | ⭕️      | 该图像仅保存了一种捕获状态，不会继续显示指示动画。 |
| `ion-spinner`       | `ion-spinner#native-slot`       | ⭕️      | 该图像仅保存了一种捕获状态，不会继续显示指示动画。 |
| `ion-progress-bar`  | `ion-progress-bar#native-slot`  | ⭕️      | 该图像仅保存了一种捕获状态，不会继续显示指示动画。 |

### 列表和手势

| 容器元素             | 示例                                   | 支持 | 注意事项                                                                                   |
| ----------------------------- | ----------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `ion-accordion`               | `ion-accordion#native-slot`               | ⭕️      | 适用于当前的折叠箱；扩展变化需要更新几何结构。         |
| `ion-accordion-group`         | `ion-accordion-group#native-slot`         | ⭕️      | 针对分组框，包括其当前的展开状态。                           |
| `ion-list`                    | `ion-list#native-slot`                    | ⭕️      | 使用具有预期布局框的可见主机。                                      |
| `ion-list-header`             | `ion-list-header#native-slot`             | ⭕️      | 使用具有预期布局框的可见主机。                                      |
| `ion-item`                    | `ion-item#native-slot`                    | ⭕️      | 使用具有预期布局框的可见主机。                                      |
| `ion-item-divider`            | `ion-item-divider#native-slot`            | ⭕️      | 使用具有预期布局框的可见主机。                                      |
| `ion-item-group`              | `ion-item-group#native-slot`              | ⭕️      | 使用具有预期布局框的可见主机。                                      |
| `ion-item-sliding`            | `ion-item-sliding#native-slot`            | ⭕️      | 针对整个滑动行；该图片没有实现滑动手势功能。          |
| `ion-item-options`            | `ion-item-options#native-slot`            | ⭕️      | 只有当选项由父级滑动项显示时。                         |
| `ion-item-option`             | `ion-item-option#native-slot`             | ⭕️      | 仅在父项选项显示时。                                         |
| `ion-infinite-scroll`         | `ion-infinite-scroll#native-slot`         | ⭕️      | 需要有一个可见的、非零的框；加载和滚动行为仍由 Ionic 处理。           |
| `ion-infinite-scroll-content` | `ion-infinite-scroll-content#native-slot` | ⭕️      | 该图片会冻结当前的加载指示器。                                        |
| `ion-refresher`               | `ion-refresher#native-slot`               | ⭕️      | 仅在其可见的活跃状态下位于 ion-content 内；隐藏的闲置状态不符合要求。 |
| `ion-refresher-content`       | `ion-refresher-content#native-slot`       | ⭕️      | 适用于需要实时更新的场景；该图片会冻结当前的指示符。                |
| `ion-reorder`                 | `ion-reorder#native-slot`                 | ⭕️      | 保留项目/重新排序组的上下文；该图片不支持拖动功能。             |
| `ion-reorder-group`           | `ion-reorder-group#native-slot`           | ⭕️      | 适用于整个团队；排序和拖拽行为仍遵循Ionic的规范。                  |

### 导航和标签

| 容器元素     | 示例                           | 支持 | 注意事项                                                                                        |
| --------------------- | --------------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `ion-breadcrumb`      | `ion-breadcrumb#native-slot`      | ⭕️      | 使用具有预期布局框的可见主机。                                           |
| `ion-breadcrumbs`     | `ion-breadcrumbs#native-slot`     | ⭕️      | 使用具有预期布局框的可见主机。                                           |
| `ion-nav`             | `ion-nav#native-slot`             | ⭕️      | 针对导航视口；使用当前页面容器来创建特定页面的界面。 |
| `ion-nav-link`        | `ion-nav-link#native-slot`        | ⭕️      | 给这个操作包装器一个内联块/块级盒子。                                          |
| `ion-router`          | `ion-router#native-slot`          | ❌      | 路由配置，不是可见的界面。选择已渲染的页面容器。            |
| `ion-router-link`     | `ion-router-link#native-slot`     | ⭕️      | 给这个操作包装器一个内联块/块级盒子。                                          |
| `ion-router-outlet`   | `ion-router-outlet#native-slot`   | ⭕️      | 针对输出视口；使用当前页面容器进行特定页面的放置。      |
| `ion-route`           | `ion-route#native-slot`           | ❌      | 路径定义，并非可见表面。选择已渲染的页面容器。                 |
| `ion-route-redirect`  | `ion-route-redirect#native-slot`  | ❌      | 重定向定义，不是可见的表面。选择渲染后的页面容器。              |
| `ion-tabs`            | `ion-tabs#native-slot`            | ⭕️      | 针对标签页视口。仅使用 ion-tab-bar 作为栏。                                 |
| `ion-tab`             | `ion-tab#native-slot`             | ⭕️      | 只有处于活动状态且可见的标签页才符合条件。                                                    |
| `ion-tab-bar`         | `ion-tab-bar#native-slot`         | ⭕️      | 该条条状区域是一个整体；可以使用 ion-tab-button 来分别控制各个标签页。                              |
| `ion-tab-button`      | `ion-tab-button#native-slot`      | ⭕️      | 使用具有预期布局框的可见主机。                                           |
| `ion-segment`         | `ion-segment#native-slot`         | ⭕️      | 该片段是一个整体；如需单独控制，请使用 ion-segment-button。                |
| `ion-segment-button`  | `ion-segment-button#native-slot`  | ⭕️      | 使用具有预期布局框的可见主机。                                           |
| `ion-segment-view`    | `ion-segment-view#native-slot`    | ⭕️      | 适用于视图视口；单个页面使用 ion-segment-content。                         |
| `ion-segment-content` | `ion-segment-content#native-slot` | ⭕️      | 使用可见的页面，而不是隐藏页面。                                         |

### 覆盖层、菜单和FAB

| 容器元素  | 示例                        | 支持 | 注意事项                                                                                                                                         |
| ------------------ | ------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `ion-action-sheet` | `ion-action-sheet#native-slot` | ⭕️      | 仅在展示时生效。适用于覆盖主机框，而非其内部面板；建议在覆盖主机框内使用容器来放置一个控件。 |
| `ion-alert`        | `ion-alert#native-slot`        | ⭕️      | 仅在展示时生效。适用于覆盖主机框，而非其内部面板；建议在覆盖主机框内使用容器来放置一个控件。 |
| `ion-modal`        | `ion-modal#native-slot`        | ⭕️      | 仅在展示时生效。适用于覆盖主机框，而非其内部面板；建议在覆盖主机框内使用容器来放置一个控件。 |
| `ion-popover`      | `ion-popover#native-slot`      | ⭕️      | 仅在展示时生效。适用于覆盖主机框，而非其内部面板；建议在覆盖主机框内使用容器来放置一个控件。 |
| `ion-loading`      | `ion-loading#native-slot`      | ⭕️      | 仅在展示时生效。适用于覆盖主机框，而非其内部面板；建议在覆盖主机框内使用容器来放置一个控件。 |
| `ion-toast`        | `ion-toast#native-slot`        | ⭕️      | 仅在展示时生效。适用于覆盖主机框，而非其内部面板；建议在覆盖主机框内使用容器来放置一个控件。 |
| `ion-backdrop`     | `ion-backdrop#native-slot`     | ⭕️      | 一种装饰性覆盖表面。该表面不配置覆盖检测或原生z序。                                                   |
| `ion-menu`         | `ion-menu#native-slot`         | ⭕️      | 仅在显示可见的框时；其打开/关闭行为仍由 Ionic 控制。                                                          |
| `ion-menu-toggle`  | `ion-menu-toggle#native-slot`  | ⭕️      | 需要可见的内容；使用内联块/块布局，并考虑 autoHide 的因素。                                                                    |
| `ion-fab`          | `ion-fab#native-slot`          | ⭕️      | 使用具有预期布局框的可见主机。                                                                                            |
| `ion-fab-button`   | `ion-fab-button#native-slot`   | ⭕️      | 该按钮是一个独立于其父FAB组的独立界面。                                                                                |
| `ion-fab-list`     | `ion-fab-list#native-slot`     | ⭕️      | 仅在展开时显示；保留其 Ion-Fab 父级和侧边位置。                                                                            |

### 内部组件

| 容器元素  | 示例                         | 支持 | 注意事项                                                                                                                              |
| ------------------ | ------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ion-select-modal` | 内部选择覆盖内容 | ❌      | 使用 Ionic 9.0.9 进行部署，但并未使用公共的目标合同。请选择公共的离子选择主机或应用程序自有的容器。 |

## 包裹不支持的元素

请选择 `#seat-projection`，而不是 HTML 和 `select`。

```html
<span id="seat-projection" style="display: inline-block; width: 12rem; height: 2.75rem">
  <select aria-label="Seat" style="width: 100%; height: 100%">
    <option>Any seat</option>
  </select>
</span>
```

该控件的DOM、值和事件监听器在切换过程中仍然保留；准备好的图片
不接受输入。原生行为和应用程序事件保持不变。
插件。可选的[值绑定](../configuration/values.md)可以反映原生值。
选定的主机。使用上述包装器时，该主机是span，而不是内部select。
包装器的组件适配器必须将反射的值转发到其控件。

## 验证范围

临时 Chromium 和 WebKit 探测通过明确的布局框、必需的父元素以及可见状态来测试 Ionic 库存。纯色准备好的图像用于检查放置和可见像素覆盖情况；探测还检查原始子元素的身份/值是否保留，以及在卸载时是否移除了 Engine 图像。配置元素会检查是否存在可渲染的框。刷新探测会选择其活跃的 CSS 状态；它不会验证拉取手势。动画加载指示器可以在捕获前后发生变化。

在这两个浏览器中，所有90个支持的公共Ionic元素在图像框架方面没有差异，内部检查区域具有完整的纯色覆盖，保留了原始子元素/值，并且在销毁后没有保留引擎图像。四个公共配置元素没有可渲染的框。内部组件也进行了探测，但仍然不在支持的公共契约范围内。HTML探测涵盖了41种元素/布局组合，包括开放和封闭的 shadow root。

这些是DOM容器检查，并非原生捕获、SDK资格验证或完整的Ionic交互测试。它们不能保证适用于所有主题、闭包阴影实现或应用程序样式表。这些探针不属于库的永久测试套件。
