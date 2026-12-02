---
title: "API"
sourceRevision: "8b90aa3e684fdc511bdebd5cb5d359937b9e33a762e950c7cbca34010fae8df6"
---

参考 `@rdlabo/ionic-theme-md3` v9.3.0 导出的 JavaScript API。CSS 相关入口点已在 README 文档中详细说明。

## 动画

#### `function` mdTransitionAnimation

`(_: HTMLElement, opts: TransitionOptions) => Animation`

为Ionic构建Material Design 3导航过渡效果。

## 动态颜色

#### `function` enableDynamicColors

`(options: DynamicColorThemeOptions) => Promise<DynamicColorTheme>`

将所选方案应用于文档根元素。该元素将拥有生成的内联属性和深色类，直到清理操作完成。有关设置、生命周期和回退行为的信息，请参见[Android动态颜色](/docs/dynamic-colors)。

#### `function` materialToIonicColors

`(scheme: MaterialColorScheme) => IonicColorVariables`

将 Maps 中的材料颜色角色映射到 Ionic CSS 变量中。

#### `function` materialToMd3Colors

`(scheme: Partial<Record<MaterialColorRole, string>>) => IonicColorVariables`

地图将材料颜色角色映射到 MD3 CSS 变量中。

### 公开颜色合同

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

## 切换状态图标

#### `function` applyToggleStateIcons

`(toggle: HTMLElement) => Promise<() => void>`

为某个渲染的Ionic开关添加了Android设置状态图标。Ionic的开关标签具有优先级。返回的函数会移除此功能。请参阅[Android设置外观](/docs/android-settings)。

## 主题配置预设

#### `constant` md3ThemeConfig

`IonicConfig`

一个可立即使用的Ionic配置对象。将`md3ThemeConfig`对象注入到你的框架的Ionic初始化函数中，然后根据需要覆盖个别属性。请参阅[主题设置](/docs/setup)和[主题配置](/docs/configuration)。
