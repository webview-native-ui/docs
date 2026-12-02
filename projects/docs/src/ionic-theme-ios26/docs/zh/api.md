---
title: "API"
sourceRevision: "20698e514a301ae6b7cdb44964a1f1a1fb6b1f4898ac452f64ec8f44c17da4e7"
---

参考 `@rdlabo/ionic-theme-ios26` v9.5.0 导出的 JavaScript API。CSS 和 Sass 的入口点已在 README 文档中详细说明。

## 效果

#### `function` registerTabBarEffect

`(targetElement: HTMLElement) => registeredEffect | undefined`

为 Ionic 标签栏注册了液体玻璃选择效果。

#### `function` registerSegmentEffect

`(targetElement: HTMLElement) => registeredEffect | undefined`

为Ionic片段注册液体玻璃选择效果。

#### `interface` registeredEffect

| 成员        | 类型         | 描述                                                    |
| ------------- | ------------ | -------------------------------------------------------------- |
| **`destroy`** | `() => void` | 移除通过注册创建的监听器和效果元素。 |

#### `interface` EffectScales

| 属性         | 类型     | 描述               |
| ------------ | -------- | ------------------------- |
| **`small`**  | `string` | 小效果规模。       |
| **`medium`** | `string` | 中等效果规模。      |
| **`large`**  | `string` | 大规模效应。       |
| **`xlarge`** | `string` | 超大型效果规模。 |

## 可搜索的标签栏

#### `function` attachTabBarSearchable

`(ionTabBar: HTMLElement, ionFabButton: HTMLElement, ionFooter: HTMLElement) => TabBarSearchableFunction`

附加可搜索的标签栏过渡效果，并返回其事件处理程序。

#### `enum` TabBarSearchableType

| 成员      | 值     | 描述             |
| ----------- | --------- | ----------------------- |
| **`Enter`** | `"enter"` | 进入可搜索模式。 |
| **`Leave`** | `"leave"` | 离开可搜索模式。 |

#### `type alias` TabBarSearchableFunction

`(event: Event, type: TabBarSearchableType) => Promise<void>`

## 动画效果

#### `function` iosTransitionAnimation

`(navEl: HTMLElement, opts: TransitionOptions) => Animation`

构建该包的iOS导航过渡。

#### `function` popoverEnterAnimation

`(baseEl: HTMLElement, opts?: any) => Animation`

构建 iOS 弹出窗口进入动画。

#### `function` popoverLeaveAnimation

`(baseEl: HTMLElement) => Animation`

构建 iOS 弹出窗口离开动画。

## 主题配置预设

#### `constant` ios26ThemeConfig

`IonicConfig`

一个可立即使用的Ionic配置对象。将`ios26ThemeConfig`对象注入到你的框架的Ionic初始化函数中，然后根据需要覆盖个别属性。请参阅[主题设置](/docs/setup)和[主题配置](/docs/configuration)。
