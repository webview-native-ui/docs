---
title: "动画"
sourceRevision: "165b184fd4cd2f23315982e52bcd68ea1061be29e4fbe39be0f4029a50c2715d"
---

# 动画

这些手势和动画辅助工具已准备好用于生产环境，并且是可选的。即使没有这些工具，主题也能正常工作。

## 带有 `ion-tab-button` / `ion-segment-button` 的玻璃板

注册一个 `ion-tab-bar` 或 `ion-segment` 元素，为其按钮添加移动选择效果。

`registerTabBarEffect` 会遵守 `prefers-reduced-motion` 的设置，包括在页面打开期间进行的更改。减少运动效果会移除移动镜头和标签缩放，同时保留标准的 Ionic 选择功能。关闭此效果会恢复可选效果，直到注册操作被取消为止。

`registerSegmentEffect`仅增加了视觉效果；Ionic仍然负责选择、拖动、键盘操作以及事件处理。未选中的片段在释放时开始移动，而已选中的片段会原地展开，包括短按时的情况。该动画遵循iOS 27的展示层尺寸。减少动画效果时，此可选效果将被跳过；原生玻璃折射效果通过CSS进行近似处理。

[![离子标签按钮和离子段按钮上的玻璃动画](https://i.gyazo.com/fafd726b520827f042c76b6c73abd81c.gif)](https://gyazo.com/fafd726b520827f042c76b6c73abd81c)

```ts
import { registerTabBarEffect, registerSegmentEffect } from '@rdlabo/ionic-theme-ios27';

/**
 * Register initialized Ionic DOM elements.
 */
const tabBar = document.querySelector<HTMLElement>('ion-tab-bar');
const segment = document.querySelector<HTMLElement>('ion-segment');
const registeredTabBarEffect = tabBar ? registerTabBarEffect(tabBar) : undefined;
const registeredSegmentEffect = segment ? registerSegmentEffect(segment) : undefined;

const destroy = () => {
  /**
   * If the registered DOM element is removed (e.g., due to page navigation),
   * make sure to destroy the gesture and animation. This will also remove the event listeners.
   * You can re-register them if needed.
   */
  registeredTabBarEffect?.destroy();
  registeredSegmentEffect?.destroy();
};
```

## 搜索栏取消图标

Ionic 8和9仅在Material设计模式下渲染`cancelButtonIcon`。注册一个搜索栏，以便在iOS模式下使用相同的属性。如果没有这个可选的辅助功能，主题将保留Ionic的取消文本按钮。

这是一个临时的渲染辅助工具，计划在支持的Ionic版本在iOS DOM中渲染`cancelButtonIcon`之后被移除。如果图标已经存在，则不会进行插入操作。它不会改变按钮的键盘操作、焦点、可访问性属性，也不会改变取消/清除行为；这些功能仍由Ionic负责。CSS设计和动画与这个辅助工具无关，同样适用于Ionic自身渲染的图标。

```ts
import { supportSeachbarCancelButtonIcon } from '@rdlabo/ionic-theme-ios27';
import { closeOutline } from 'ionicons/icons';

const searchbar = document.querySelector<HTMLIonSearchbarElement>('ion-searchbar')!;
searchbar.animated = true;
searchbar.showCancelButton = 'focus'; // 'always' and 'never' also work
searchbar.cancelButtonIcon = closeOutline;
searchbar.clearIcon = closeOutline;
searchbar.cancelButtonText = 'Close search'; // accessible name of the icon button
const effect = supportSeachbarCancelButtonIcon(searchbar);

// After changing cancelButtonIcon as a JavaScript property, call effect.refresh().
// When the component/page is destroyed:
// effect.destroy();
```

### 注册与排除条款

在 Ionic 元素初始化后注册（例如，Angular 的 `ngAfterViewInit`）。

| 条件                                                              | 行为                                                                                        |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 支持的iOS模式搜索栏                                           | 保留了Ionic的按钮和事件处理器；`destroy()`方法会恢复文本内容。                 |
| MD模式、`searchbar-classic`、`ios-theme-disabled`或`ios26-disabled` | 辅助功能不适用。                                                                          |
| `animated` / `prefers-reduced-motion`                                  | 受到CSS动画的推崇。                                                                 |
| CSS 自定义设置                                                      | `--background`、`--box-shadow`、`--border-radius`和`--cancel-button-color`仍然可用。 |

### 清除和取消按钮

| 按钮 | Ionic外观设置                              | 操作                              |
| ------ | ------------------------------------------------------ | ----------------------------------- |
| 清除  | `clearIcon`, `showClearButton`, `--clear-button-color` | 在保留输入焦点的情况下清除。 |
| 取消 | `cancelButtonIcon`, `--cancel-button-color`            | 结束搜索。                    |

这两个图标可以一起出现在输入旁边。请将`clearIcon`和`cancelButtonIcon`设置为相同的图标，以实现外观的匹配。

两个外部玻璃按钮都采用44像素的静止尺寸，在按下时会展开。减少移动功能会禁用缩放效果。清除按钮会出现在文本字段之外；图标由Ionic提供。

在按下时，玻璃背景会变得不透明，图标的不透明度为0.55，同时保留其配置的颜色。可以使用`--background-activated`选项来独立自定义按下时的背景效果，而无需使用`--background`选项。

## TabBarSearchable：可使用 `ion-tab-bar` 和 `ion-fab-button` 实现搜索功能

在 `ion-tabs` 内部使用以下结构，将搜索按钮动画化为搜索工具栏。

[![TabBarSearchable：从 ion-fab-button 将搜索功能扩展到标签栏的动画效果](https://i.gyazo.com/06bc63f4a474f9f19f5b1d865f5c2a85.gif)](https://gyazo.com/06bc63f4a474f9f19f5b1d865f5c2a85)

```html
<ion-content>...</ion-content>
<ion-fab vertical="bottom" horizontal="end" slot="fixed">
  <ion-fab-button aria-label="Search" (click)="present($event)">
    <ion-icon name="search"></ion-icon>
  </ion-fab-button>
</ion-fab>
<ion-footer [translucent]="true">
  <ion-toolbar>
    <ion-buttons slot="start">
      <!-- ion-icon name is set dynamically by the animation -->
      <ion-button fill="default"><ion-icon slot="icon-only"></ion-icon> </ion-button>
    </ion-buttons>
    <!-- User set `ionChange` or other events. -->
    <ion-searchbar aria-label="Search" (ionChange)="example($event)"></ion-searchbar>
  </ion-toolbar>
</ion-footer>
```

```ts
import { attachTabBarSearchable, TabBarSearchableType } from '@rdlabo/ionic-theme-ios27';
import type { TabBarSearchableFunction } from '@rdlabo/ionic-theme-ios27';

let searchableFun: TabBarSearchableFunction | undefined;
const initialize = () => {
  // attachTabBarSearchable has state. You should initialize per page.
  const tabBar = document.querySelector<HTMLElement>('ion-tab-bar');
  const fabButton = document.querySelector<HTMLElement>('ion-fab-button');
  const footer = document.querySelector<HTMLElement>('ion-footer');
  if (!tabBar || !fabButton || !footer) {
    return;
  }
  searchableFun = attachTabBarSearchable(tabBar, fabButton, footer);
};

const present = (event: Event) => {
  searchableFun!(event, TabBarSearchableType.Enter);
};

const dismiss = (event: Event) => {
  searchableFun!(event, TabBarSearchableType.Leave);
};
```
