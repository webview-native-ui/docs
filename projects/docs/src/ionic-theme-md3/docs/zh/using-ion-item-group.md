---
title: "使用 ion-item-group"
sourceRevision: "cf42c4c83670a9128eafecfa9ec8f91412ddc4b83902958f5ab7c1d75ceee683"
---

# 在内嵌列表中使用`ion-item-group`

MD3主题使用了与`@rdlabo/ionic-theme-ios27`相同的内嵌列表结构，使得一个模板可以在Ionic的不同模式下使用。当`ion-list`使用`inset="true"`时，将其项包裹在`ion-item-group`中，并将`ion-list-header`放在该组之外。

这些示例使用了与框架无关的 Web 组件标记。在 React 或 Vue 中，请使用相应的组件和属性语法。

```html
<ion-list inset="true">
  <ion-list-header><ion-label>Connections</ion-label></ion-list-header>
  <ion-item-group>
    <ion-item>...</ion-item>
    <ion-item>...</ion-item>
  </ion-item-group>
</ion-list>
```

对于不使用`inset="true"`的列表，不需要使用包装器。

[使用 ESLint 的检查列表结构](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/eslint)。

## 为什么需要这个包装器

共享结构将`ion-list-header`与项目表面分离。这与iOS 27的布局相匹配，同时允许MD3使用相同的标记样式，而无需使用特定于平台的模板。

因此，这个主题就是：

- 使内嵌的`ion-list`背景透明；
- 将 item surface 应用于 `ion-item-group`；并且
- 将 `ion-list-header` 放在该表面之外。

对于两行项目和部分标题组，请参见[特殊标记](https://docs.rdlabo.dev/projects/ionic-theme-md3/docs/special-markup)。

## 尺寸调整与覆盖

MD分组行的高度至少为56像素，如果包含单选按钮，则高度为72像素。
控制。两行项使用16px的标题、14px的注释和16px的块内边距；它们的
高度会随着内容的变化而增长。标题的行高与普通文本相同。
项目，因此辅助注释不会增加包裹标题行之间的间距。带标题的插入列表使用56像素的章节标题。
分组行之间有2像素的间隔。将标题放在`ion-item-group`之外。

在主题之后，在应用程序样式表中使用Ionic的公共CSS变量：

```css
ion-item.app-setting {
  --min-height: 64px;
}
```

最低高度无法裁剪长文本。应避免使用固定行高或位置固定的方式。
用于补偿特定设备字体的转换。Ionic的常规功能
尾注（`slot="end"`）以及无线电/切换标签 APIs 保持其原有含义。
[CSS 字体默认设置](android-settings.md#default-font-css-only)适用于应用程序
字体覆盖。行文本遵循正常的浏览器度量标准，无需进行设备像素补偿。
