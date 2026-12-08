---
title: "API"
sourceRevision: "8868c3791565f6f13ccf4b4e622f4e8493fcccb751d251e3a2745d3725d93dee"
headingAliases:
  "%E5%8A%A8%E6%80%81%E9%A2%9C%E8%89%B2": "android-dynamic-color"
  "%E5%85%AC%E5%BC%80%E9%A2%9C%E8%89%B2%E5%90%88%E5%90%8C": "%E5%85%AC%E5%85%B1%E9%A2%9C%E8%89%B2%E7%B1%BB%E5%9E%8B"
  "%E5%88%87%E6%8D%A2%E7%8A%B6%E6%80%81%E5%9B%BE%E6%A0%87": "%E5%BC%80%E5%85%B3%E7%9A%84%E7%8A%B6%E6%80%81%E5%9B%BE%E6%A0%87"
---

参考 `@rdlabo/ionic-theme-md3` v9.3.1 导出的 JavaScript API。CSS 相关入口点已在 README 文档中详细说明。

## 动画

#### `function` mdTransitionAnimation

`(_: HTMLElement, opts: TransitionOptions) => Animation`

为Ionic构建Material Design 3导航过渡效果。

## Android Dynamic Color

#### `function` enableDynamicColors

`(options: DynamicColorThemeOptions) => Promise<DynamicColorTheme>`

将所选配色方案应用于文档根元素。控制器负责管理生成的内联样式属性和深色模式类，直到清理资源。有关设置、生命周期和回退行为，请参阅 [Android Dynamic Color](/docs/dynamic-colors)。

#### `function` materialToIonicColors

`(scheme: MaterialColorScheme) => IonicColorVariables`

将 Material 颜色角色映射为 Ionic 的 CSS 变量。

#### `function` materialToMd3Colors

`(scheme: Partial<Record<MaterialColorRole, string>>) => IonicColorVariables`

将传入的 Material 颜色角色映射为 MD3 的 CSS 变量。

### 公共颜色类型

公开的 `materialColorRoles` 数组列出了支持的角色。`MaterialColorRole` 是其元素类型。一个 `MaterialColorScheme` 需要以下六个角色；其他角色是可选的。

```ts
type MaterialColorRole = (typeof materialColorRoles)[number];
interface MaterialColorScheme extends Partial<Record<MaterialColorRole, string>> {
  primary: string;
  secondary: string;
  tertiary: string;
  error: string;
  surface: string;
  onSurface: string;
}
type DynamicColorScheme = {
  available: false;
  systemDark: boolean;
} | {
  available: true;
  systemDark: boolean;
  light: MaterialColorScheme;
  dark: MaterialColorScheme;
};
type ColorMode = 'system' | 'light' | 'dark';
type IonicColorVariables = Record<string, string>;
```

控制器更改颜色模式，刷新方案，并释放其监听器和所属样式。

```ts
interface DynamicColorThemeOptions {
  getScheme: () => Promise<DynamicColorScheme>;
  listen?: (listener: () => void) => Promise<{
    remove(): Promise<void>;
  }>;
  mode?: ColorMode;
  document?: Document;
  onError?: (error: unknown) => void;
}
interface DynamicColorTheme {
  setMode(mode: ColorMode): void;
  refresh(): Promise<void>;
  destroy(): Promise<void>;
}
```

## 开关的状态图标

#### `function` applyToggleStateIcons

`(toggle: HTMLElement) => Promise<() => void>`

为某个渲染的Ionic开关添加了Android设置状态图标。Ionic的开关标签具有优先级。返回的函数会移除此功能。请参阅[Android设置外观](/docs/android-settings)。

## 主题配置预设

#### `constant` md3ThemeConfig

`IonicConfig`

一个可立即使用的Ionic配置对象。在框架的 Ionic 初始化配置中展开 `md3ThemeConfig` 对象，然后根据需要覆盖个别属性。请参阅[主题设置](/docs/setup)和[主题配置](/docs/configuration)。
